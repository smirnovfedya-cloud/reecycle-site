import { readdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { build, createServer } from "vite-pages";
import { generateSolutionPages } from "./generate-solution-pages.mjs";
import { generateProductPages } from "./generate-product-pages.mjs";
import { generateProductCases } from "./generate-product-cases.mjs";

await generateSolutionPages();
await generateProductPages();
await generateProductCases();

const separator = process.platform === "win32" ? ";" : ":";

// esbuild-wasm starts its service through `node`. Include the currently
// running Node installation even in environments that only expose node.exe by
// absolute path (such as Codex's bundled runtime).
process.env.PATH = [path.dirname(process.execPath), process.env.PATH]
  .filter(Boolean)
  .join(separator);

const config = { configFile: "vite.pages.config.mjs", configLoader: "native" };
await build(config);

const out = path.resolve("pages-dist");
const routeDirs = (await readdir("static-site", { withFileTypes: true }))
  .filter((entry) => entry.isDirectory() && existsSync(path.join("static-site", entry.name, "index.html")))
  .map((entry) => entry.name);
const routes = [["home", "index.html"], ...routeDirs.map((route) => [route, path.join(route, "index.html")])];

// Use the same Vite/React module pipeline as the browser bundle, without
// listening on a port or leaving a separate renderer in the published files.
const renderer = await createServer({
  ...config,
  appType: "custom",
  publicDir: false,
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false, watch: null },
});

try {
  const { renderMarketingPage } = await renderer.ssrLoadModule("/prerender.tsx");
  const rootSlot = /<div id="root">(?:<main>[\s\S]*?<\/main>)?<\/div>(?:\s*<noscript><main>[\s\S]*?<\/main><\/noscript>)?/g;
  for (const [route, file] of routes) {
    const target = path.join(out, file);
    const html = await readFile(target, "utf8");
    if ([...html.matchAll(rootSlot)].length !== 1) throw new Error(`Expected one React root in ${file}`);
    const content = renderMarketingPage(route);
    const rendered = html.replace(rootSlot, () => `<div id="root" data-ree-route="${route}">${content}</div>`);
    await writeFile(target, rendered);
  }
  console.log(`Pre-rendered ${routes.length} marketing pages with full HTML content.`);
} finally {
  await renderer.close();
}

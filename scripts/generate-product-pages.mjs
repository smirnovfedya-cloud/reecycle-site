import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

const siteUrl = "https://reecycle.app";
const generatedMarker = "<!-- Generated from content/products.json; edit the catalogue, not this shell. -->";
const escapeHtml = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");

// The catalogue is the only product-content source. Reuse the existing product
// page shell so analytics and verification tags stay aligned with the landing.
export async function generateProductPages() {
  const { products } = JSON.parse(await readFile("content/products.json", "utf8"));
  const template = await readFile("static-site/products/index.html", "utf8");
  const slugs = new Set();
  for (const product of products) {
    if (!/^recycled-plastic-[a-z0-9-]+$/.test(product.slug) || slugs.has(product.slug)) throw new Error(`Invalid/duplicate product slug: ${product.slug}`);
    slugs.add(product.slug);
    const canonical = `${siteUrl}/${product.slug}/`;
    const structuredData = {
      "@context": "https://schema.org", "@graph": [
        { "@type": "Product", name: product.name, description: product.summary, image: `${siteUrl}/assets/${product.image}`, url: canonical,
          material: "Recycled plastic components", brand: { "@type": "Brand", name: "REE" },
          additionalProperty: Object.entries(product.specs).map(([name, value]) => ({ "@type": "PropertyValue", name, value })) },
        { "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "Products", item: `${siteUrl}/products/` },
          { "@type": "ListItem", position: 3, name: product.name, item: canonical },
        ] },
      ],
    };
    const html = template
      .replace("<!doctype html>", `<!doctype html>\n${generatedMarker}`)
      .replace(/<title>.*?<\/title>/, `<title>${escapeHtml(product.seoTitle)}</title>`)
      .replace(/(<meta name="description" content=")[^"]*("\s*\/>)/, `$1${escapeHtml(product.seoDescription)}$2`)
      .replace(/https:\/\/reecycle\.app\/products\//g, canonical)
      .replace(/(<meta property="og:title" content=")[^"]*("\s*\/>)/, `$1${escapeHtml(product.seoTitle)}$2`)
      .replace(/(<meta property="og:description" content=")[^"]*("\s*\/>)/, `$1${escapeHtml(product.seoDescription)}$2`)
      .replace(/(<meta property="og:image" content=")[^"]*("\s*\/>)/, `$1${siteUrl}/assets/${escapeHtml(product.image)}$2`)
      .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, () => `<script type="application/ld+json">${JSON.stringify(structuredData).replaceAll("<", "\\u003c")}</script>`)
      .replace(/<noscript><main>[\s\S]*?<\/main><\/noscript>/, "");
    const directory = path.join("static-site", product.slug);
    const target = path.resolve(directory, "index.html");
    if (process.platform === "win32" && target.length > 200) throw new Error(`Product output path is too long: ${target}`);
    await mkdir(directory, { recursive: true });
    await writeFile(target, html);
  }
  // Remove only our marked shells when a product is retired from the data.
  // Other routes and files in these directories remain untouched.
  const staticRoot = path.resolve("static-site");
  for (const entry of await readdir(staticRoot, { withFileTypes: true })) {
    if (!entry.isDirectory() || !entry.name.startsWith("recycled-plastic-") || slugs.has(entry.name)) continue;
    const target = path.resolve(staticRoot, entry.name, "index.html");
    if (!target.startsWith(staticRoot + path.sep)) throw new Error("Product route escaped static-site");
    let existing;
    try { existing = await readFile(target, "utf8"); } catch (error) { if (error.code === "ENOENT") continue; throw error; }
    if (existing.includes(generatedMarker)) await unlink(target);
  }
}

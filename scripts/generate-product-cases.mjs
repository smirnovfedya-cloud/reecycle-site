import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const siteUrl = "https://reecycle.app";
const escapeHtml = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");

export async function generateProductCases() {
  const cases = JSON.parse(await readFile("content/product-cases.json", "utf8"));
  const template = await readFile("static-site/products/index.html", "utf8");
  const { products } = JSON.parse(await readFile("content/products.json", "utf8"));
  const slugs = new Set();
  for (const item of cases) {
    if (!/^project-[a-z0-9-]+$/.test(item.slug) || slugs.has(item.slug)) throw new Error(`Invalid/duplicate case slug: ${item.slug}`);
    if (!products.some((product) => product.slug === item.relatedProduct)) throw new Error(`Unknown related product: ${item.relatedProduct}`);
    slugs.add(item.slug);
    const canonical = `${siteUrl}/${item.slug}/`;
    const structuredData = {
      "@context": "https://schema.org", "@graph": [
        { "@type": "CreativeWork", name: item.seoHeading, description: item.summary, genre: "Product case study", url: canonical,
          image: `${siteUrl}/assets/${item.image}`, text: item.sections.map((section) => `${section.title} ${section.text}`).join("\n\n"),
          publisher: { "@type": "Organization", name: "REE — The Waste Reduction Company", url: siteUrl } },
        { "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "Products", item: `${siteUrl}/products/` },
          { "@type": "ListItem", position: 3, name: item.client, item: canonical },
        ] },
      ],
    };
    const html = template
      .replace("<!doctype html>", "<!doctype html>\n<!-- Generated from content/product-cases.json; edit the data, not this shell. -->")
      .replace(/<title>.*?<\/title>/, `<title>${escapeHtml(item.seoTitle)}</title>`)
      .replace(/(<meta name="description" content=")[^"]*("\s*\/>)/, `$1${escapeHtml(item.seoDescription)}$2`)
      .replace(/https:\/\/reecycle\.app\/products\//g, canonical)
      .replace(/(<meta property="og:title" content=")[^"]*("\s*\/>)/, `$1${escapeHtml(item.seoTitle)}$2`)
      .replace(/(<meta property="og:description" content=")[^"]*("\s*\/>)/, `$1${escapeHtml(item.seoDescription)}$2`)
      .replace(/(<meta property="og:image" content=")[^"]*("\s*\/>)/, `$1${siteUrl}/assets/${escapeHtml(item.image)}$2`)
      .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, () => `<script type="application/ld+json">${JSON.stringify(structuredData).replaceAll("<", "\\u003c")}</script>`)
      .replace(/<noscript><main>[\s\S]*?<\/main><\/noscript>/, "");
    const directory = path.join("static-site", item.slug);
    const target = path.resolve(directory, "index.html");
    if (process.platform === "win32" && target.length > 200) throw new Error(`Case output path is too long: ${target}`);
    await mkdir(directory, { recursive: true });
    await writeFile(target, html);
  }
}

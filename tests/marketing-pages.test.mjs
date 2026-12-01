import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { createProductBriefUrl } from "../app/product-brief.mjs";

const root = new URL("../", import.meta.url);
const solutionData = JSON.parse(await readFile(new URL("content/solutions.json", root), "utf8"));
const catalogue = JSON.parse(await readFile(new URL("content/products.json", root), "utf8"));
const productData = catalogue.products;
const caseData = JSON.parse(await readFile(new URL("content/product-cases.json", root), "utf8"));
const routes = [
  ["static-site/index.html", "https://reecycle.app/"],
  ["static-site/recycling/index.html", "https://reecycle.app/recycling/"],
  ["static-site/consulting/index.html", "https://reecycle.app/consulting/"],
  ["static-site/products/index.html", "https://reecycle.app/products/"],
  ["static-site/workshops/index.html", "https://reecycle.app/workshops/"],
  ["static-site/about/index.html", "https://reecycle.app/about/"],
  ...solutionData.map((solution) => [`static-site/${solution.slug}/index.html`, `https://reecycle.app/${solution.slug}/`]),
  ...productData.map((product) => [`static-site/${product.slug}/index.html`, `https://reecycle.app/${product.slug}/`]),
  ...caseData.map((item) => [`static-site/${item.slug}/index.html`, `https://reecycle.app/${item.slug}/`]),
];

test("every published marketing route has a complete SEO head", async () => {
  for (const [file, canonical] of routes) {
    const html = await readFile(new URL(file.replace("static-site/", "pages-dist/"), root), "utf8");
    assert.match(html, /<title>[^<]{20,70}<\/title>/);
    assert.match(html, /<meta name="description" content="[^\"]{80,180}"/);
    assert.ok(html.includes(`<link rel="canonical" href="${canonical}"`));
    assert.match(html, /property="og:title"/);
    assert.match(html, /property="og:description"/);
    assert.match(html, /property="og:image"/);
    assert.match(html, /name="twitter:card"/);
    assert.match(html, /application\/ld\+json/);
    const jsonLd = html.match(/<script type="application\/ld\+json">(.+?)<\/script>/s)?.[1];
    assert.ok(jsonLd, `${file} is missing JSON-LD`);
    assert.doesNotThrow(() => JSON.parse(jsonLd));
  }
});

test("every published route exposes its full main content and mobile navigation before JavaScript", async () => {
  const destinations = ["recycling", "consulting", "products", "workshops", "about"];
  const representativeCopy = [
    "recover value from what remains", "Reports show collection, not material outcome", "Most businesses are flying blind",
    "Jumeirah Eco Village", "One ordinary outlet", "See the sorting, the data and the products",
    ...solutionData.map(({ title }) => title),
    ...productData.map(({ name }) => name),
    ...caseData.map(({ seoHeading }) => seoHeading),
  ];

  for (const [index, [file, canonical]] of routes.entries()) {
    const copy = representativeCopy[index];
    const outputFile = file.replace("static-site/", "pages-dist/");
    const html = await readFile(new URL(outputFile, root), "utf8");
    const slug = new URL(canonical).pathname.split("/").filter(Boolean)[0] ?? "home";
    const page = html.split(`<div id="root" data-ree-route="${slug}">`)[1];
    assert.ok(page, `${outputFile} has no rendered root`);
    assert.doesNotMatch(html, /<noscript>\s*<main\b/);
    const main = page.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
    assert.ok(main, `${outputFile} has no rendered main`);
    assert.equal((main.match(/<h1\b/g) ?? []).length, 1, outputFile);
    const text = main.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ");
    assert.ok(text.length > 1000 && text.toLowerCase().includes(copy.toLowerCase()), `${outputFile} lost its route content: ${copy}`);
    const menu = page.match(/<details class="nav-mobile-menu"><summary>Menu[\s\S]*?<\/details>/)?.[0];
    assert.ok(menu, `${outputFile} has no native mobile menu`);
    for (const destination of destinations) {
      const prefix = slug === "home" ? "" : "../";
      assert.ok(menu.includes(`href="${prefix}${destination}/"`), `${outputFile} missing navigation to ${destination}`);
    }
    assert.ok(page.includes('class="site-footer"'), `${outputFile} has no rendered footer`);
  }
});

test("the sitemap covers every canonical route", async () => {
  const sitemap = await readFile(new URL("public/sitemap.xml", root), "utf8");
  for (const [, canonical] of routes) assert.ok(sitemap.includes(`<loc>${canonical}</loc>`));
});

test("commercial priorities are present and the calculator stays archived", async () => {
  const [home, blocks, pages, workshops] = await Promise.all([
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("app/MarketingBlocks.tsx", root), "utf8"),
    readFile(new URL("app/ServicePages.tsx", root), "utf8"),
    readFile(new URL("app/WorkshopsPage.tsx", root), "utf8"),
  ]);
  assert.match(home, /The Waste/);
  assert.match(home, /Reduction Company/);
  assert.match(home, /We help businesses reduce waste and recover value from what remains/);
  assert.match(home, /Diagnose/);
  assert.match(home, /Action\. Control/);
  assert.match(home, /Hands-on workshops/);
  assert.match(home, /Chat with REE/);
  assert.match(blocks, /Book a free site visit/);
  assert.match(blocks, /Waste Control Panel/);
  assert.match(blocks, /We do not own a landfill/);
  assert.match(blocks, /Keep your current provider\. Add independent control\./);
  assert.match(blocks, /WHAT REE IS \/ IS NOT/);
  assert.match(blocks, /WHO DOES WHAT \/ WHERE MATERIAL GOES/);
  assert.match(pages, /19,679 kg reported/);
  assert.match(pages, /5,230 kg verified/);
  assert.doesNotMatch(pages, /STANDARD COLLECTION/);
  assert.match(workshops, /One ordinary outlet/);
  assert.match(workshops, /Can we use plastic collected in our own office/);
  assert.doesNotMatch(home, /ArchivedImpactCalculator|ImpactCalculator/);
  assert.doesNotMatch(home, /Where does it/);
  assert.doesNotMatch(home, /DacPhysics|FrameworkInteractive/);
  assert.match(pages, /SortGame/);
  assert.match(pages, /FrameworkInteractive/);
  assert.match(pages, /SolutionsLibrary/);
  assert.doesNotMatch(pages, /CASE NOTE|before production publication|before the final portfolio launch/);
});

test("the consulting library keeps every legacy SEO capability discoverable", async () => {
  const [pages, library] = await Promise.all([
    readFile(new URL("app/ServicePages.tsx", root), "utf8"),
    readFile(new URL("app/SolutionPages.tsx", root), "utf8"),
  ]);
  assert.match(pages, /SolutionsLibrary/);
  for (const solution of solutionData) assert.ok(library.includes(solution.slug) || library.includes("allSolutions"));
  assert.equal(solutionData.filter((item) => item.cluster === "diagnose").length, 6);
  assert.equal(solutionData.filter((item) => item.cluster === "action").length, 7);
  assert.equal(solutionData.filter((item) => item.cluster === "control").length, 6);
});

test("consulting content follows the approved credibility sequence", async () => {
  const pages = await readFile(new URL("app/ServicePages.tsx", root), "utf8");
  const sequence = [
    "Most businesses are flying blind",
    "We do not study waste from a cosy office",
    "A PRACTICAL ROUTE",
    "REAL WASTE. REAL NUMBERS.",
    "OPERATIONAL FIT",
  ];
  let cursor = -1;
  for (const phrase of sequence) {
    const next = pages.indexOf(phrase);
    assert.ok(next > cursor, `${phrase} is out of sequence`);
    cursor = next;
  }
});

test("public contact details are normalized", async () => {
  const files = ["app/page.tsx", "app/MarketingBlocks.tsx", "app/ServicePages.tsx", ...routes.map(([file]) => file)];
  const text = (await Promise.all(files.map((file) => readFile(new URL(file, root), "utf8")))).join("\n");
  const phoneLike = [...text.matchAll(/\+971[\d\s-]{8,}/g)].map((match) => match[0].trim());
  assert.ok(phoneLike.length > 0);
  for (const value of phoneLike) assert.equal(value.replace(/\D/g, ""), "971528518783");
  assert.doesNotMatch(text, /507\s*330\s*530/);
});

test("the production build contains every direct GitHub Pages route", async () => {
  const socialImage = await readFile(new URL("pages-dist/og.png", root));
  assert.equal(socialImage.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(socialImage.readUInt32BE(16), 1200);
  assert.equal(socialImage.readUInt32BE(20), 630);
  for (const [file] of routes) {
    const outputFile = file.replace("static-site/", "pages-dist/");
    const html = await readFile(new URL(outputFile, root), "utf8");
    const product = [...productData, ...caseData].find((item) => file === `static-site/${item.slug}/index.html`);
    const socialUrl = product ? `https://reecycle.app/assets/${product.image}` : "https://reecycle.app/og.png?v=2";
    assert.ok(html.includes(`property="og:image" content="${socialUrl}"`), outputFile);
    assert.match(html, /assets\/main-[^\"]+\.js/);
    assert.match(html, /assets\/main-[^\"]+\.css/);
  }
});

test("the product collection is visible without scripts and links to every product", async () => {
  const html = await readFile(new URL("pages-dist/products/index.html", root), "utf8");
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
  assert.ok(main);
  assert.ok(main.indexOf('class="product-case-gallery') >= 0);
  assert.ok(main.indexOf('class="product-case-gallery') < main.indexOf('id="catalogue"'));
  assert.doesNotMatch(main, /HANDS-ON WORKSHOPS|THREE WAYS TO START|Where should we send it|THE PEOPLE BEHIND THE DATA|Independent enough to check/);
  assert.doesNotMatch(main, /product-idea-preview|Generate a concept|Generation is not connected/);
  assert.match(main, /Continue in WhatsApp/);
  assert.match(main, /Example WhatsApp brief/);
  assert.match(main, /conference for 250 people/);
  assert.match(main, /Budget: AED 30 per person/);
  for (const image of ["gift-sketch.webp", "gift-design.webp", "gift-made.webp"]) {
    assert.ok(main.includes(`src="../assets/process/${image}"`), `Process image must ship in HTML: ${image}`);
    assert.ok((await readFile(new URL(`public/assets/process/${image}`, root))).length > 1000);
  }
  for (const category of catalogue.categories) assert.ok(main.includes(`id="${category.id}"`));
  for (const product of productData) assert.ok(main.includes(`href="../${product.slug}/"`));
});

test("every product has a real local image, honest quote data and its own customisation form", async () => {
  const slugs = new Set();
  for (const product of productData) {
    assert.ok(!slugs.has(product.slug), `Duplicate product: ${product.slug}`);
    slugs.add(product.slug);
    assert.ok(catalogue.categories.some((category) => category.id === product.category));
    assert.ok((await readFile(new URL(`public/assets/${product.image}`, root))).length > 1000);
    const html = await readFile(new URL(`pages-dist/${product.slug}/index.html`, root), "utf8");
    const data = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/s)[1]);
    const item = data['@graph'].find((entry) => entry['@type'] === 'Product');
    assert.equal(item.name, product.name);
    assert.equal(item.url, `https://reecycle.app/${product.slug}/`);
    assert.equal(item.offers, undefined, 'Do not invent a price or availability for quote-only products');
    assert.match(html, /Minimum order/);
    assert.match(html, /id="custom-project"/);
    assert.match(html, /<form class="product-brief-form"/);
    assert.match(html, /name="email"[^>]*type="email"|type="email"[^>]*name="email"/);
    assert.match(html, /required=""/);
    assert.match(html, /Opens WhatsApp with your brief/);
    assert.match(html, /100% recycled<br\s*\/>plastic/);
    assert.doesNotMatch(html, /D:\\|Google Drive|catalog-assets|source\.pdf/);
  }
});

test("the gallery exposes all case links without scripts and each case ships its own story and metadata", async () => {
  const landing = await readFile(new URL("pages-dist/products/index.html", root), "utf8");
  assert.match(landing, /aria-roledescription="carousel"/);
  assert.equal((landing.match(/class="case-slide"/g) ?? []).length, caseData.length);
  const slugs = new Set();
  for (const [index, item] of caseData.entries()) {
    assert.ok(!slugs.has(item.slug));
    slugs.add(item.slug);
    assert.ok(landing.includes(`href="../${item.slug}/"`));
    assert.ok(landing.includes(`href="#case-${index + 1}"`));
    assert.ok(productData.some((product) => product.slug === item.relatedProduct));
    assert.ok((await readFile(new URL(`public/assets/${item.image}`, root))).length > 1000);
    const html = await readFile(new URL(`pages-dist/${item.slug}/index.html`, root), "utf8");
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/s)[1]);
    const story = schema['@graph'].find((entry) => entry['@type'] === 'CreativeWork');
    assert.equal(story.name, item.seoHeading);
    assert.equal(story.url, `https://reecycle.app/${item.slug}/`);
    for (const section of item.sections) assert.ok(story.text.includes(section.text));
    assert.ok(html.includes('href="../products/#custom-project"'));
    assert.doesNotMatch(html, /D:\\|Google Drive|quotation\.pdf|delivery note/);
  }
});

test("the custom brief preserves the selected product and encodes all contact fields for review in WhatsApp", () => {
  const href = createProductBriefUrl("https://wa.me/971528518783", {
    product: "Coffee table", name: "Draft & QA", email: "draft+qa@example.com", company: "R&D",
    quantity: "250", brief: "Green / white\nReference: https://example.com/?a=1&b=2",
  });
  const url = new URL(href);
  assert.equal(url.origin, "https://wa.me");
  assert.equal(url.pathname, "/971528518783");
  assert.equal([...url.searchParams.keys()].join(), "text");
  const text = url.searchParams.get("text");
  for (const expected of ["Starting point: Coffee table", "Name: Draft & QA", "Work email: draft+qa@example.com", "Company: R&D", "Quantity: 250", "Green / white\nReference: https://example.com/?a=1&b=2"]) assert.ok(text.includes(expected));
  const custom = new URL(createProductBriefUrl("https://wa.me/971528518783", {})).searchParams.get("text");
  assert.match(custom, /Starting point: Custom project/);
  assert.match(custom, /Quantity: To discuss/);
});

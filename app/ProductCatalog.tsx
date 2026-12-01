"use client";

import { useEffect, useState, type FormEvent } from "react";
import catalogue from "../content/products.json";
import { createProductBriefUrl } from "./product-brief.mjs";
import { assetHref, routeHref, SiteFooter, SiteHeader, whatsappHref } from "./MarketingBlocks";

export type CatalogProduct = {
  slug: string;
  name: string;
  category: string;
  summary: string;
  description: string;
  useCase: string;
  image: string;
  imageAlt: string;
  specs: Record<string, string>;
  minimumOrder: string;
  seoTitle: string;
  seoDescription: string;
};

export const products: CatalogProduct[] = catalogue.products.map((product) => ({
  ...product,
  specs: Object.fromEntries(Object.entries(product.specs).filter((entry): entry is [string, string] => typeof entry[1] === "string")),
}));
export const productCategories = catalogue.categories;
export const findProduct = (slug: string) => products.find((product) => product.slug === slug);
const productHref = (slug: string) => `../${slug}/`;

function ProductCard({ product, categoryAnchor }: { product: CatalogProduct; categoryAnchor?: string }) {
  return <article className="catalog-card" id={categoryAnchor}>
    <a href={productHref(product.slug)} aria-label={`View ${product.name}`}>
      <div className="catalog-card-image"><img src={assetHref(product.image, "products")} alt={product.imageAlt} loading="lazy" width="800" height="800" /></div>
      <div className="catalog-card-copy"><span className="catalog-card-category">{productCategories.find((category) => category.id === product.category)?.name}</span><h3>{product.name}</h3><p>{product.summary}</p>
        <div className="catalog-card-meta"><span>Price on request</span><span>View product</span></div>
      </div>
    </a>
  </article>;
}

export function ProductCatalogue() {
  const [active, setActive] = useState("all");
  const visible = active === "all" ? products : products.filter((product) => product.category === active);
  return <section className="product-catalog section-pad" id="catalogue" aria-labelledby="catalogue-title">
    <div className="catalog-heading"><div><span className="section-index">USEFUL OBJECTS. MADE TO ORDER.</span><h2 id="catalogue-title">Recycled plastic<br />product catalog.</h2></div><p>100% recycled plastic.<br />Made in the UAE.<br />Made for your brief.</p></div>
    <nav className="catalog-filters" aria-label="Product categories">
      {[{ id: "all", name: "All products" }, ...productCategories].map((category) => <a key={category.id} href={category.id === "all" ? "#catalogue" : `#${category.id}`} aria-current={active === category.id ? "true" : undefined} onClick={(event) => { event.preventDefault(); setActive(category.id); }}>
        {category.name}<span>{category.id === "all" ? products.length : products.filter((product) => product.category === category.id).length}</span>
      </a>)}
    </nav>
    <p className="catalog-status" role="status">{visible.length} products · Made to order · Prices on request</p>
    {active !== "all" && <p className="catalog-category-description">{productCategories.find((category) => category.id === active)?.description}</p>}
    <div className="catalog-grid catalog-results">{visible.map((product) => <ProductCard key={product.slug} product={product} categoryAnchor={visible.find((item) => item.category === product.category)?.slug === product.slug ? product.category : undefined} />)}</div>
  </section>;
}

function BenefitIcon({ kind }: { kind: "material" | "local" | "cycle" }) {
  return <svg viewBox="0 0 96 96" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {kind === "material" ? <>
      {[0, 120, 240].map((angle) => <g key={angle} transform={`rotate(${angle} 48 48)`}><path d="m33 27 10-17a6 6 0 0 1 10 0l15 26" /><path d="m51 32 17 4 4-17" /></g>)}
    </> : kind === "local" ? <>
      <path d="M14 80V40l23 13V40l23 13v27H14Z" />
      <path d="M60 53 65 16h11l6 64H60M26 66v3m17-3v3" />
    </> : <path d="M48 48C38 34 32 27 23 27 12 27 6 36 6 48s6 21 17 21c9 0 15-7 25-21s16-21 25-21c11 0 17 9 17 21s-6 21-17 21c-9 0-15-7-25-21Z" />}
  </svg>;
}

export function ProductBenefits() {
  const benefits = [
    { kind: "material" as const, title: <>100% recycled<br />plastic.</> },
    { kind: "local" as const, title: <>Made in<br />the UAE.</> },
    { kind: "cycle" as const, title: <>Complete<br />circular solution.</> },
  ];
  return <section className="product-benefits section-pad" aria-label="Why choose REE products">
    {benefits.map((benefit) => <article className={`benefit-${benefit.kind}`} key={benefit.kind}><BenefitIcon kind={benefit.kind} /><h2>{benefit.title}</h2></article>)}
  </section>;
}

export function CustomProductBrief({ product }: { product?: CatalogProduct }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const submitBrief = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const href = createProductBriefUrl(whatsappHref, { ...Object.fromEntries(data), product: product?.name || data.get("product") });
    window.open(href, "_blank", "noopener,noreferrer");
  };
  return <section className="custom-product section-pad" id="custom-project" aria-labelledby="custom-title">
    <div className="custom-product-copy"><span className="section-index">MAKE IT YOURS</span>
      <h2 id="custom-title">{product ? <>Your version.<br />Your story.</> : <>Not quite what<br />you had in mind?</>}</h2>
      <p>{product ? `Use this ${product.name.toLowerCase()} as a starting point, or ask us to design something different. Tell us who it is for, how it will be used and what you would change.` : "Let's make something around your brief. A different shape, your brand colours or an entirely new product — we will help find a practical way to make it."}</p>
      <p className="custom-product-note">A sketch, a reference<br />or one rough idea is enough.</p>
      <p>We will discuss feasibility, minimum quantity, timing and price before anything goes into production.</p>
    </div>
    <form className="product-brief-form" onSubmit={submitBrief}>
      <div className="brief-form-row"><label>Your name<input name="name" autoComplete="name" maxLength={100} required /></label><label>Work email<input name="email" type="email" autoComplete="email" maxLength={200} required /></label></div>
      <div className="brief-form-row"><label>Company <span>(optional)</span><input name="company" autoComplete="organization" maxLength={150} /></label><label>Quantity <span>(roughly)</span><input name="quantity" placeholder="e.g. 250, or let's discuss" maxLength={80} /></label></div>
      {product ? <div className="brief-starting-point"><span>Starting point</span><b>{product.name}</b></div> : <label>Starting point<select name="product" defaultValue="Custom project"><option>Custom project</option>{products.map((item) => <option key={item.slug}>{item.name}</option>)}</select></label>}
      <label>What would you like to make?<textarea name="brief" rows={4} maxLength={1800} placeholder="Purpose, colours, branding, deadline, or a link to your reference…" required /></label>
      <button className="product-button" type="submit" disabled={!ready}>Continue in WhatsApp</button>
      <p className="brief-transfer-note">Opens WhatsApp with your brief. Review it there and send it to REE when you are ready.</p>
      <noscript><p>To discuss your brief, <a href={whatsappHref}>chat with REE on WhatsApp</a> or email <a href="mailto:jaskaran@reecycle.app">jaskaran@reecycle.app</a>.</p></noscript>
    </form>
  </section>;
}

export function ProductIdeaPreview() {
  return <section className="product-idea-preview section-pad" aria-labelledby="idea-title">
    <div><span className="section-index">PRODUCT IDEAS / CONCEPT PREVIEW</span><h2 id="idea-title">Describe it.<br />Imagine what it could become.</h2><p>A future space to explore a product idea with AI, shaped by REE's materials, processes and design rules.</p><span className="idea-preview-label">Preview only · Generation is not connected</span></div>
    <div className="idea-workbench"><label htmlFor="product-idea">What would you like to make?</label><textarea id="product-idea" rows={3} placeholder="A desk organiser in our brand colours, made from our office's plastic waste…" disabled /><div className="idea-constraints"><span>Recycled plastic</span><span>REE design rules</span><span>Made for fabrication</span></div><button className="product-button" type="button" disabled>Generate a concept · Coming later</button><div className="idea-result"><BenefitIcon kind="material" /><p>Your concept would appear here.</p><small>Every concept would need a feasibility check before production.</small></div></div>
  </section>;
}

export function ProductDetailPage({ slug }: { slug: string }) {
  const product = findProduct(slug);
  if (!product) throw new Error(`Unknown product: ${slug}`);
  const category = productCategories.find((item) => item.id === product.category)!;
  const related = [...products.filter((item) => item.category === product.category && item.slug !== slug), ...products.filter((item) => item.category !== product.category)].slice(0, 3);
  return <><SiteHeader current="products" /><main className="product-detail-page">
    <section className="product-detail-hero section-pad">
      <nav className="product-breadcrumbs" aria-label="Breadcrumb"><a href={routeHref("", "products")}>Home</a><span>/</span><a href={`${routeHref("products", "products")}#catalogue`}>Products</a><span>/</span><span>{product.name}</span></nav>
      <figure className="product-detail-image"><img src={assetHref(product.image, "products")} alt={product.imageAlt} width="1000" height="1000" fetchPriority="high" /><figcaption>Catalogue reference · Colour and finish agreed with your brief</figcaption></figure>
      <div className="product-detail-copy"><a className="product-category-link" href={`${routeHref("products", "products")}#${product.category}`}>{category.name}</a><h1>{product.name}</h1><p className="product-material-line">Recycled plastic. Made in the UAE.</p><p>{product.summary}</p>
        <dl className="product-order-details"><div><dt>Price</dt><dd>On request</dd></div><div><dt>Minimum order</dt><dd>{product.minimumOrder}</dd></div></dl>
        <a className="product-button" href="#custom-project">Request this product</a><a className="product-custom-link" href="#custom-project">Have a different idea? Let's customise it.</a>
      </div>
    </section>
    <section className="product-details section-pad"><div><span className="section-index">THE OBJECT, IN DETAIL</span><h2>{product.useCase}</h2><p>{product.description}</p><p>Colours and patterns depend on the recovered material. Share your preferred finish, quantity and deadline so we can confirm a suitable production route.</p></div><dl>{Object.entries(product.specs).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}<div><dt>Production</dt><dd>Made to order in the UAE</dd></div><div><dt>Price & lead time</dt><dd>Quoted for your quantity, finish and branding</dd></div></dl></section>
    <ProductBenefits />
    <CustomProductBrief product={product} />
    <section className="related-products section-pad"><div className="catalog-heading"><h2>More starting points.</h2><a href={`${routeHref("products", "products")}#catalogue`}>Browse the whole collection</a></div><div className="catalog-grid">{related.map((item) => <ProductCard key={item.slug} product={item} />)}</div></section>
  </main><SiteFooter current="products" /></>;
}

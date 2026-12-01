"use client";

import { useRef, useState, type CSSProperties } from "react";
import caseData from "../content/product-cases.json";
import { assetHref, routeHref, SiteFooter, SiteHeader, whatsappHref } from "./MarketingBlocks";

export const productCases = caseData;
export const findProductCase = (slug: string) => productCases.find((item) => item.slug === slug);

function Chevron({ back = false }: { back?: boolean }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d={back ? "m14 5-7 7 7 7" : "m10 5 7 7-7 7"} /></svg>;
}

export function ProductCaseGallery() {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const navigate = (index: number) => {
    const target = Math.max(0, Math.min(index, productCases.length - 1));
    if (!track.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.current.scrollTo({ left: target * track.current.clientWidth, behavior: reduce ? "instant" : "smooth" });
  };
  return <section className="product-case-gallery section-pad" id="selected-work" aria-labelledby="portfolio-title">
    <div className="case-gallery-heading"><div><span className="section-index">SELECTED WORK</span><h2 id="portfolio-title">Made for a reason.</h2></div><p>Real briefs.<br /> Objects with a story.</p></div>
    <div className="case-gallery-track" ref={track} role="region" aria-roledescription="carousel" aria-label="Product project gallery" tabIndex={0} onScroll={(event) => { const element = event.currentTarget; setActive(Math.round(element.scrollLeft / element.clientWidth)); }} onKeyDown={(event) => { if (event.target !== event.currentTarget) return; if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); navigate(active + (event.key === "ArrowRight" ? 1 : -1)); } if (event.key === "Home" || event.key === "End") { event.preventDefault(); navigate(event.key === "Home" ? 0 : productCases.length - 1); } }}>
      {productCases.map((item, index) => <article className="case-slide" id={`case-${index + 1}`} key={item.slug} role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${productCases.length}: ${item.client}`}>
        <div className="case-slide-copy"><span className="case-slide-kind">{item.category}</span><div><p className="case-slide-client">{item.client}</p><h3>{item.title}</h3><p className="case-slide-summary">{item.summary}</p></div><a className="case-story-link" href={`../${item.slug}/`}>Explore the project<span className="sr-only">: {item.client}</span></a></div>
        <a className="case-slide-image" href={`../${item.slug}/`} aria-label={`View ${item.client} project`} tabIndex={-1} style={{ "--case-position": item.imagePosition } as CSSProperties}><img src={assetHref(item.image, "products")} alt={item.imageAlt} loading="lazy" /><span>{item.imageLabel}</span></a>
      </article>)}
    </div>
    <div className="case-gallery-controls"><div className="case-selectors" aria-label="Choose a project">{productCases.map((item, index) => <a key={item.slug} href={`#case-${index + 1}`} aria-label={`Show ${item.client}`} aria-current={active === index ? "true" : undefined} onClick={(event) => { event.preventDefault(); navigate(index); }}><span>{String(index + 1).padStart(2, "0")}</span><b>{item.client}</b></a>)}</div><div className="case-paging"><span role="status" aria-live="polite">{String(active + 1).padStart(2, "0")} / {String(productCases.length).padStart(2, "0")}</span><button type="button" aria-label="Previous project" disabled={active === 0} onClick={() => navigate(active - 1)}><Chevron back /></button><button type="button" aria-label="Next project" disabled={active === productCases.length - 1} onClick={() => navigate(active + 1)}><Chevron /></button></div></div>
  </section>;
}

export function ProductCasePage({ slug }: { slug: string }) {
  const item = findProductCase(slug);
  if (!item) throw new Error(`Unknown product case: ${slug}`);
  const next = productCases[(productCases.indexOf(item) + 1) % productCases.length];
  return <><SiteHeader current="products" /><main className="product-case-page">
    <header className="case-page-intro section-pad"><nav className="product-breadcrumbs" aria-label="Breadcrumb"><a href={routeHref("", "products")}>Home</a><span>/</span><a href="../products/#selected-work">Product projects</a><span>/</span><span>{item.client}</span></nav><div><span className="section-index">{item.category} / {item.client}</span><h1>{item.seoHeading}</h1><p>{item.summary}</p></div></header>
    <figure className="case-page-image"><img src={assetHref(item.image, "products")} alt={item.imageAlt} fetchPriority="high" style={{ objectPosition: item.imagePosition }} /><figcaption>{item.imageLabel}</figcaption></figure>
    <section className="case-page-details section-pad"><div className="case-page-story"><span className="section-index">THE PROJECT</span>{item.sections.map((section) => <article key={section.title}><h2>{section.title}</h2><p>{section.text}</p></article>)}</div><aside className="case-page-facts"><span className="section-index">PROJECT DETAILS</span><dl>{Object.entries(item.facts).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><a href={`../${item.relatedProduct}/`}>Explore a related product</a></aside></section>
    {item.additionalImage && <figure className="case-page-extra section-pad"><img src={assetHref(item.additionalImage, "products")} alt={item.additionalImageAlt} loading="lazy" /><figcaption>{item.additionalImageAlt}</figcaption></figure>}
    <section className="case-project-cta section-pad"><span className="section-index">YOUR NEXT PROJECT</span><h2>A different brief?<br />Let's make it yours.</h2><p>Tell us what you want to make, who it is for and when you need it. We will discuss the material, design and practical production route with you.</p><a className="product-button" href={`../products/#custom-project`}>Discuss a custom project</a><a className="case-chat-link" href={`${whatsappHref}?text=${encodeURIComponent(`Hi REE, I saw the ${item.client} project and would like to discuss a product idea.`)}`} target="_blank" rel="noreferrer">Chat with REE</a></section>
    <a className="case-next-project section-pad" href={`../${next.slug}/`}><span className="section-index">NEXT PROJECT</span><h2>{next.client}</h2><span>{next.title}</span></a>
  </main><SiteFooter current="products" /></>;
}

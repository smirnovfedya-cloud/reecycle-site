"use client";

import { useEffect, useRef, useState } from "react";
import { assetHref } from "./MarketingBlocks";

const stages = [
  { name: "Idea", line: "Start with a reason to make it.", image: "process/gift-sketch.webp", alt: "Illustrative pencil sketches of conference gift ideas: a spiral notebook and pen, a name badge and a coaster." },
  { name: "Design", line: "Give the idea its own shape.", image: "process/gift-design.webp", alt: "Illustrative notebook and pen design options in green and turquoise, with recycled-plastic samples and sketches of cover corners and pen shapes." },
  { name: "Make", line: "Put the material to work.", image: "process/gift-made.webp", alt: "Concept render of a matching recycled-plastic spiral notebook and pen on a conference desk. The cover reads World Sustainability Conference 2026." },
];

export default function ProductProcess() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    setReady(true);
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => { setReducedMotion(preference.matches); setPlaying(!preference.matches); };
    updatePreference();
    preference.addEventListener("change", updatePreference);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .25 });
    if (section.current) observer.observe(section.current);
    return () => { observer.disconnect(); preference.removeEventListener("change", updatePreference); };
  }, []);

  useEffect(() => {
    if (!playing || !visible || reducedMotion) return;
    // Give the message longer than the image-only frames so it can be read.
    const timer = window.setTimeout(() => setActive((value) => (value + 1) % stages.length), active === 0 ? 12000 : 6500);
    return () => window.clearTimeout(timer);
  }, [active, playing, visible, reducedMotion]);

  const choose = (index: number) => { setActive(index); setPlaying(false); };
  return <section ref={section} className="product-process-film section-pad" id="product-process" aria-labelledby="process-title">
    <div className="process-film-heading"><h2 id="process-title">Start with <em>a message.</em></h2></div>
    <div className="process-film-layout">
      <div className="process-stages" aria-label="Explore the product process">
        {stages.map((stage, index) => <button key={stage.name} type="button" className={active === index ? "is-active" : ""} aria-pressed={active === index} aria-controls={`process-frame-${index}`} disabled={!ready} onClick={() => choose(index)}>
          <span className="process-stage-name">{stage.name}<i aria-hidden="true">.</i></span>
          <span className="process-stage-line">{stage.line}</span>
        </button>)}
      </div>
      <div className="process-screen">
        {stages.map((stage, index) => <figure key={stage.name} id={`process-frame-${index}`} className={`process-frame process-frame-${index}${active === index ? " is-active" : ""}`} aria-label={`${stage.name}: illustrative conference gift-set example`}>
          <img className="process-frame-image" src={assetHref(stage.image, "products")} alt={stage.alt} width="1254" height="1254" loading="lazy" />
          {index === 0 ? <blockquote className="process-message" aria-label="Example WhatsApp brief">
            <p>Hi! We have a sustainability conference for 250 people.</p>
            <p>Budget: AED 30 per person. We’d like a simple, sustainable gift set that’s useful during the conference and worth keeping afterwards. Any ideas?</p>
          </blockquote> : <span className="process-art-word" aria-hidden="true">{index === 1 ? "Design." : "Made."}</span>}
        </figure>)}
        {ready && !reducedMotion && <button className="process-motion" type="button" aria-label={playing ? "Pause process animation" : "Play process animation"} onClick={() => setPlaying((value) => !value)}>
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">{playing ? <path d="M6 5h4v14H6zm8 0h4v14h-4z" /> : <path d="m8 4 12 8-12 8z" />}</svg>
        </button>}
        <noscript><style>{`.product-process-film .process-frame:not(.is-active){display:block}.product-process-film .process-frame+.process-frame{margin-top:16px}.product-process-film .process-stages{justify-content:flex-start;gap:24px}`}</style></noscript>
      </div>
    </div>
  </section>;
}

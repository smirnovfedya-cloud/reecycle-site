"use client";

import { useEffect, useRef, useState } from "react";
import { assetHref } from "./MarketingBlocks";

const stages = [
  { name: "Idea", line: "Start with a reason to make it.", copy: "Who is it for? What should it do? Bring a reference, a purpose or a rough idea." },
  { name: "Design", line: "Give the idea its own shape.", copy: "Explore the form, colour mix, finish and branding. Build the object around your brief." },
  { name: "Make", line: "Put the material to work.", copy: "Local fabrication turns the agreed design into a finished product, ready to use, gift or install." },
];

export default function ProductProcess() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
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
    const timer = window.setInterval(() => setActive((value) => (value + 1) % stages.length), 5000);
    return () => window.clearInterval(timer);
  }, [playing, visible, reducedMotion]);

  const choose = (index: number) => { setActive(index); setPlaying(false); };
  return <section ref={section} className="product-process-film section-pad" id="product-process" aria-labelledby="process-title">
    <div className="process-film-heading"><span className="section-index">FROM IDEA TO OBJECT</span><h2 id="process-title">Design the story.<br /><em>Then make it tangible.</em></h2></div>
    <div className="process-film-layout">
      <div className="process-stages" aria-label="Explore the product process">
        {stages.map((stage, index) => <button key={stage.name} type="button" className={active === index ? "is-active" : ""} aria-pressed={active === index} aria-controls="process-visual" onClick={() => choose(index)}>
          <span className="process-stage-name">{stage.name}<i aria-hidden="true">.</i></span>
          <span className="process-stage-line">{stage.line}</span>
          <span className="process-stage-copy">{stage.copy}</span>
        </button>)}
      </div>
      <div className={`process-screen stage-${active}`} id="process-visual" aria-label={`${stages[active].name}: ${stages[active].line}`}>
        <div className="process-screen-top"><span>REE / PRODUCT STUDIO</span><span>{stages[active].name.toUpperCase()}</span></div>
        <div className="process-artboard" key={active} aria-hidden="true">
          {active === 0 ? <div className="process-brief-art"><span className="brief-art-label">THE BRIEF</span><strong>What if<br />waste became<br /><em>your next<br />great object?</em></strong><div className="brief-art-tags"><span>Purpose</span><span>People</span><span>Place</span></div><span className="brief-art-stamp">IT STARTS<br />WITH YOU.</span></div> : active === 1 ? <div className="process-design-art"><span className="process-art-word">Design.</span><div className="design-material"><img src={assetHref("products/coaster.webp", "products")} alt="" /></div><div className="design-register register-top" /><div className="design-register register-bottom" /><div className="design-swatches"><i /><i /><i /><i /></div><span className="design-art-label">FORM / COLOUR / FINISH</span></div> : <div className="process-make-art"><span className="process-art-word">Made.</span><img className="make-object" src={assetHref("products/coffee-table.webp", "products")} alt="" /><div className="make-art-caption"><img src={assetHref("ree-logo.svg", "products")} alt="" /><b>LOCAL WASTE.<br />LOCAL MAKING.</b></div><span className="make-art-label">FROM THE PRODUCT COLLECTION</span></div>}
        </div>
        <div className="process-screen-bottom"><div className="process-beats" aria-hidden="true">{stages.map((stage, index) => <span key={stage.name} className={index === active ? "is-active" : ""}><i key={`${active}-${playing}-${visible}`} className={playing && visible && !reducedMotion ? "is-playing" : ""} /></span>)}</div><button type="button" aria-label={playing ? "Pause process animation" : "Play process animation"} onClick={() => setPlaying((value) => !value)} disabled={reducedMotion}>{reducedMotion ? "Manual view" : playing ? "Pause" : "Play"}</button></div>
      </div>
    </div>
  </section>;
}

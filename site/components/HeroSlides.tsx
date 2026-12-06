"use client";
import { useEffect, useState } from "react";
import ProductShot from "./ProductShot";

const SLIDES = ["How Sembl works", "Without vs with Sembl", "What's next"];

// The hero's right side: three pictures that rotate on their own (paused on hover, off for reduced motion),
// with tabs so anyone can jump to one.
export default function HeroSlides() {
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  useEffect(() => {
    if (hold || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((n) => (n + 1) % SLIDES.length), 7000);
    return () => clearTimeout(t);
  }, [i, hold]);
  return (
    <div className="slides" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      <div className="slide-tabs" role="tablist" aria-label="Pictures">
        {SLIDES.map((s, k) => (
          <button key={s} role="tab" aria-selected={k === i} className={k === i ? "on" : ""} onClick={() => setI(k)}>
            {s}<span className="bar" aria-hidden="true">{k === i && !hold && <i key={i} />}</span>
          </button>
        ))}
      </div>
      <div className="slide-stage">
        <div className={`slide${i === 0 ? " on" : ""}`} aria-hidden={i !== 0}><ProductShot /></div>
        <div className={`slide${i === 1 ? " on" : ""}`} aria-hidden={i !== 1}><BeforeAfterSite /></div>
        <div className={`slide${i === 2 ? " on" : ""}`} aria-hidden={i !== 2}><WhatsNext /></div>
      </div>
    </div>
  );
}

// The homepage everyone has seen a hundred times, next to a realistic one for the same money tracker.
function BeforeAfterSite() {
  return (
    <div className="bas">
      <div className="bas-col">
        <p className="bas-label bad">Without Sembl</p>
        <div className="site slop-site" role="img" aria-label="A generic AI-made landing page for a money app">
          <div className="ss-nav"><b>💸 FinFlow AI</b><span>Get Started 🚀</span></div>
          <p className="ss-pill">✨ Powered by AI</p>
          <p className="ss-h">Take Control of Your Finances with AI-Powered Insights</p>
          <p className="ss-sub">Unlock the power of smart money management. Seamless. Intelligent. Revolutionary.</p>
          <span className="ss-btn">Get Started Free 🚀</span>
          <p className="ss-stats">⭐⭐⭐⭐⭐ Trusted by 10,000+ users</p>
          <div className="ss-feats"><span>📊<b>Smart Analytics</b></span><span>🤖<b>AI Insights</b></span><span>🔒<b>Bank-Level Security</b></span></div>
        </div>
      </div>
      <div className="bas-col">
        <p className="bas-label good">With Sembl</p>
        <div className="site real-site" role="img" aria-label="A realistic landing page for the same money app">
          <div className="rs-nav"><b>Pocketbook</b><span>How it works</span><span>Sign in</span></div>
          <p className="rs-h">See where your money went this month</p>
          <p className="rs-sub">Upload a bank statement and get your spending by category in under a minute. It never leaves your phone.</p>
          <div className="rs-ctas"><span className="rs-btn">Upload a statement</span><span className="rs-link">See a sample</span></div>
          <div className="rs-card">
            <div className="rs-top"><span>November</span><b>₹42,180</b></div>
            {[["Rent", 18000], ["Food delivery", 7240], ["Groceries", 5910], ["Travel", 3460], ["Subscriptions", 1870]].map(([k, v]) => (
              <div className="rs-row" key={k as string}><span>{k}</span><i style={{ width: `${((v as number) / 18000) * 100}%` }} /><em>₹{(v as number).toLocaleString("en-IN")}</em></div>
            ))}
            <p className="rs-note">Food delivery is up 22% on October</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Coming next: start from a real consumer problem, check it's worth building, then plan it with Sembl.
function WhatsNext() {
  return (
    <div className="wn">
      <p className="wn-tag">Coming next</p>
      <div className="wn-step">
        <p className="wn-k">1 · A real problem, from the consumer tension fabric</p>
        <p className="wn-q">&ldquo;I want to know what suits me before I spend&rdquo;</p>
        <p className="wn-m">One of the needs found across 11M+ data points on what people struggle with</p>
      </div>
      <div className="wn-arrow" aria-hidden="true" />
      <div className="wn-step">
        <p className="wn-k">2 · Is it worth building?</p>
        <ul className="wn-checks">
          <li>People keep running into it</li>
          <li>They patch it with workarounds today</li>
          <li>Nothing they use solves it well</li>
        </ul>
      </div>
      <div className="wn-arrow" aria-hidden="true" />
      <div className="wn-step dark">
        <p className="wn-k">3 · Plan it with Sembl</p>
        <p className="wn-plan">A skin-match quiz that ends in a trial-size pack: 5 parts, a component for each, one prompt</p>
      </div>
    </div>
  );
}

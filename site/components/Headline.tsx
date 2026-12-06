"use client";
import { useEffect, useState } from "react";

const LINES = [
  "Build the app you actually had in mind",
  "Build a product that actually stands out",
  "Skip the AI slop. Start from proven parts",
  "Every AI app looks the same. Same builders, same prompts",
  "Plan your app properly. It takes two minutes",
];

// The home headline swaps every few seconds. Stays on the first line for reduced motion.
export default function Headline() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % LINES.length), 4500);
    return () => clearInterval(t);
  }, []);
  return (
    <h1 className="rotate" aria-label={LINES.join(" ")}>
      {LINES.map((l, k) => <span key={l} aria-hidden="true" className={k === i ? "on" : ""}>{l}</span>)}
    </h1>
  );
}

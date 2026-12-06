import Image from "next/image";
import bsChecker from "@/public/case/bs-checker.png";
import noFluff from "@/public/case/no-fluff.png";

// A real test with me as the user: the same idea built twice, once straight in an AI builder, once from a Sembl plan.
export default function CaseStudy() {
  return (
    <div className="case">
      <div className="case-head">
        <p className="eyebrow">Case study: me</p>
        <h3>I tested it on my own idea first</h3>
        <p>The idea: paste a LinkedIn post or a marketing claim and find out whether research actually backs it. I vibe-coded it twice: once straight into an AI builder, and once by vibing on Sembl first and taking the plan to the builder. Both are live, so you can open them and compare.</p>
      </div>
      <div className="case-grid">
        <figure className="case-col">
          <figcaption><span className="dot bad" />Vibe-coded straight in an AI builder</figcaption>
          <a href="https://marketingbschecker2.vercel.app/" target="_blank" rel="noopener noreferrer" className="case-shot" aria-label="Open the AI-builder version in a new tab">
            <Image src={bsChecker} alt="Marketing BS Detector: dark page, glowing green accents and a stat strip" sizes="(max-width: 860px) 100vw, 540px" placeholder="blur" />
          </a>
          <ul className="case-notes bad">
            <li>The familiar dark template, with glowing green accents</li>
            <li>Badges and a stat strip doing the talking: 200M+ papers, 13 AI model fallbacks</li>
            <li>The AI providers listed on the page, as if that&apos;s the feature</li>
          </ul>
          <a className="case-link" href="https://marketingbschecker2.vercel.app/" target="_blank" rel="noopener noreferrer">Open it ↗</a>
        </figure>
        <figure className="case-col">
          <figcaption><span className="dot good" />Vibed on Sembl, then built from the plan</figcaption>
          <a href="https://no-fluff.vercel.app/" target="_blank" rel="noopener noreferrer" className="case-shot" aria-label="Open the Sembl version in a new tab">
            <Image src={noFluff} alt="No Fluff: a nutrition-label design with a fluff polygraph and an A to E grade" sizes="(max-width: 860px) 100vw, 540px" placeholder="blur" />
          </a>
          <ul className="case-notes good">
            <li>A look of its own: a &ldquo;nutrition label&rdquo; for posts, Fluff Facts and all</li>
            <li>A worked example on arrival, so you see the result before pasting anything</li>
            <li>A plain A to E grade, a line that spikes on every fluffy sentence, and a reason to come back</li>
          </ul>
          <a className="case-link" href="https://no-fluff.vercel.app/" target="_blank" rel="noopener noreferrer">Open it ↗</a>
        </figure>
      </div>
    </div>
  );
}

import Link from "next/link";
import Headline from "@/components/Headline";
import HomeAsk from "@/components/HomeAsk";
import SlopDemo from "@/components/SlopDemo";

const WHY = [
  { t: "It doesn't know what's already built", d: "AI builders write everything from scratch unless you tell them otherwise. I name the open-source component that already does each job well." },
  { t: "It picks parts that don't fit together", d: "I choose components as a set: one database for data and sign-in, and parts known to work with each other." },
  { t: "It stops at the demo", d: "The brief asks for a check on every part, proper empty and error states, and one step at a time, so it works for real people." },
];

export default function Home() {
  return (
    <>
      <section className="h-hero first">
        <Headline />
        <p className="h-say">
          Sembl plans your app before your AI builder writes any code. Describe your idea, and I&apos;ll split it into parts,
          pick a proven open-source component for each, and give you one prompt to paste into Claude Code, Cursor or Lovable.
        </p>
        <HomeAsk />
        <p className="h-trust">Free · No sign-up · About two minutes</p>
      </section>

      <section>
        <div className="h-title"><p className="eyebrow">How it works</p><h2>Three steps, one prompt</h2></div>
        <ol className="flow">
          <li>
            <p className="flow-n">1</p>
            <h3>Tell me your idea</h3>
            <p>A sentence or two. I&apos;ll ask a couple of quick questions, like who will use it.</p>
            <div className="flow-mini"><div className="fm-input">A recipe app that saves recipes from any website and plans my week</div></div>
          </li>
          <li>
            <p className="flow-n">2</p>
            <h3>I plan it, part by part</h3>
            <p>Each part of your app gets the component that does it best. You can switch parts off or swap them.</p>
            <div className="flow-mini">
              <div className="fm-row"><span>Save recipes from a link</span><b>recipe-scrapers</b></div>
              <div className="fm-row"><span>Plan the week</span><b>FullCalendar</b></div>
              <div className="fm-row"><span>Sync across devices</span><b>Supabase</b></div>
            </div>
          </li>
          <li>
            <p className="flow-n">3</p>
            <h3>Paste one prompt</h3>
            <p>A complete build brief your AI builder follows step by step, checking each part as it goes.</p>
            <div className="flow-mini mono"><span># Build brief</span><span>## Build order</span><span>### 1. Save a recipe from a link</span><span>- Done when: a clean card appears</span><em>Copy prompt</em></div>
          </li>
        </ol>
      </section>

      <section>
        <div className="h-title">
          <p className="eyebrow">Before and after</p>
          <h2>Same idea, same AI builder. Only the prompt is different.</h2>
          <p>The idea: &ldquo;an app where I save recipes from any website and plan my week&apos;s meals&rdquo;.</p>
        </div>
        <SlopDemo />
      </section>

      <section>
        <div className="h-title"><p className="eyebrow">Why not just ask the AI?</p><h2>Because it builds the toy version</h2></div>
        <ul className="why3">
          {WHY.map((w) => <li key={w.t}><b>{w.t}</b><span>{w.d}</span></li>)}
        </ul>
        <p className="h-source">Every component I suggest is an open-source project from GitHub or an open AI model from Hugging Face, and I check each one by hand before it goes in.</p>
      </section>

      <section className="h-end">
        <h2>Plan your app properly. It takes two minutes.</h2>
        <Link href="/plan" className="btn primary big">Plan my app</Link>
        <p className="muted small">Just exploring? <Link href="/explore">Ask about one feature</Link>, <Link href="/tools">browse components</Link> or <Link href="/quick">try a 10-minute upgrade</Link>.</p>
      </section>
    </>
  );
}

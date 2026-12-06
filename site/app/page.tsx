import Link from "next/link";
import Headline from "@/components/Headline";
import HomeAsk from "@/components/HomeAsk";
import HeroSlides from "@/components/HeroSlides";
import SlopDemo from "@/components/SlopDemo";
import CaseStudy from "@/components/CaseStudy";
import Socials from "@/components/Socials";

const STEPS = [
  { t: "Vibe it out", d: "Throw the idea at me, half-formed is fine. A sentence or two in your own words, no technical terms needed." },
  { t: "Riff on it together", d: "I ask a few questions, one at a time: who uses it, what it must do well, whether people pay. Then I sum up what I understood, and you correct me." },
  { t: "Lock the plan", d: "Your vibe, turned into parts. Each part gets a ready-made open-source component, or the logic written out where none fits. Switch parts off or swap them." },
  { t: "Build it for real", d: "Copy the one prompt into a new chat in your AI builder. It builds the serious version, one checked part at a time." },
];
const GAINS = [
  { t: "It works for real people", d: "Data that survives a refresh, sign-in that holds, payments that go through. The plan names a proven component for each, instead of letting the builder improvise." },
  { t: "It looks designed", d: "Every plan includes a design part, and the prompt rules out the default look: no purple gradients, glassy cards or emoji icons." },
  { t: "The parts fit together", d: "Components are picked as a set, like one database for both data and sign-in, so you don't spend the weekend untangling them." },
  { t: "You stay in control", d: "The prompt tells your builder to plan first, ask before assuming, and show you a check after every part." },
];

export default function Home() {
  return (
    <>
      <section className="hx first">
        <div className="hx-copy">
          <p className="free-badge"><span aria-hidden="true">✓</span> Free to use · No sign-up needed</p>
          <p className="kicker">Keep the vibe. Lose the slop.</p>
          <Headline />
          <p className="hx-say">
            Still vibe coding ~ just with a plan in between. Vibe your idea out with me, as loosely as you like. I turn it into a proper
            plan built on open-source parts that already work, and you take that to Claude Code, Cursor or Lovable to build the serious version.
          </p>
          <HomeAsk />
          <p className="hx-sub"><a href="#how">See how it works</a> <Link href="/about">Why I built this</Link></p>
        </div>
        <HeroSlides />
      </section>

      <section className="hx-compare">
        <div className="hx-head">
          <p className="eyebrow">Why every AI app looks the same</p>
          <h2>They&apos;re all made by the same few AI builders, from the same short prompts</h2>
          <p>Change what goes in, and you change what comes out. Here&apos;s one idea, an app where I save recipes from any website and plan my week&apos;s meals, built twice.</p>
        </div>
        <SlopDemo />
        <CaseStudy />
      </section>

      <section id="how" className="hx-how">
        <div className="hx-how-l">
          <p className="eyebrow">How it works</p>
          <h2>Vibe here. Build there.</h2>
          <p className="muted">The loose, creative part happens with me. The serious part goes to your AI builder. About three minutes from idea to prompt.</p>
          <Link href="/plan" className="btn primary">Plan my app</Link>
        </div>
        <ol className="steps">
          {STEPS.map((s, i) => (
            <li key={s.t}><span className="st-n">{i + 1}</span><div><b>{s.t}</b><p>{s.d}</p></div></li>
          ))}
        </ol>
      </section>

      <section className="hx-gains">
        <div className="hx-head left">
          <p className="eyebrow">Keep the vibe, lose the slop</p>
          <h2>What changes when your builder gets a plan, not a vibe</h2>
        </div>
        <dl className="gains">
          {GAINS.map((g) => <div key={g.t}><dt>{g.t}</dt><dd>{g.d}</dd></div>)}
        </dl>
        <p className="hx-source">The components come from GitHub (open-source projects) and Hugging Face (open AI models). I check each one by hand before it goes in.</p>
      </section>

      <section className="hx-about">
        <div>
          <p className="eyebrow">Who&apos;s behind this</p>
          <h2>Built by someone who listens to consumers for a living</h2>
        </div>
        <div>
          <p>I&apos;m Sooraj Ram, from consumer insights ~ years of listening to consumers is how I learnt to pick problems. AI finally let me build the solutions myself. Except everything I built came back looking the same. Sembl is the step I was missing.</p>
          <p>Next ~ a consumer tension fabric, 11 million+ data points on what people struggle with. So you start from the right problem, not just the right prompt.</p>
          <div className="about-links"><Link href="/about" className="link">Read the full story</Link><Socials compact /></div>
        </div>
      </section>

      <section className="h-end">
        <h2>Start with the idea you have</h2>
        <Link href="/plan" className="btn primary big">Plan my app</Link>
        <p className="muted small">Only need one thing? <Link href="/explore">Ask about a single feature</Link>, <Link href="/tools">browse components</Link> or <Link href="/quick">try a 10-minute upgrade</Link>.</p>
      </section>
    </>
  );
}

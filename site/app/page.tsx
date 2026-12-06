import Link from "next/link";
import Headline from "@/components/Headline";
import HomeAsk from "@/components/HomeAsk";
import ProductShot from "@/components/ProductShot";
import SlopDemo from "@/components/SlopDemo";

const STEPS = [
  { t: "Describe your idea", d: "A sentence or two, in your own words. No technical terms needed." },
  { t: "Talk it through", d: "I ask a few questions, one at a time: who uses it, what it must do well, whether people pay. Then I sum up what I understood, and you correct me." },
  { t: "Review the plan", d: "Your app, split into parts. Each part gets a ready-made open-source component, or the logic written out where none fits. Switch parts off or swap them." },
  { t: "Copy your prompt", d: "One prompt is the result. Paste it into a new chat in your AI builder, and it builds the app one checked part at a time." },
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
          <Headline />
          <p className="hx-say">
            For people who build apps with AI but don&apos;t write code. Tell me your idea, and I&apos;ll plan it with you, part by part,
            using open-source components that already work. You leave with one prompt for Claude Code, Cursor or Lovable.
          </p>
          <HomeAsk />
          <p className="hx-sub"><a href="#how">See how it works</a> <span>Free, no sign-up</span></p>
        </div>
        <ProductShot />
      </section>

      <section className="hx-compare">
        <div className="hx-head">
          <p className="eyebrow">Before and after</p>
          <h2>Same idea, same AI builder, a very different app</h2>
          <p>The idea: an app where I save recipes from any website and plan my week&apos;s meals. The only difference is what goes into the builder.</p>
        </div>
        <SlopDemo />
      </section>

      <section id="how" className="hx-how">
        <div className="hx-how-l">
          <p className="eyebrow">How it works</p>
          <h2>A short conversation, then a plan, then your prompt</h2>
          <p className="muted">About three minutes from idea to prompt.</p>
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
          <p className="eyebrow">What you get from planning first</p>
          <h2>An app other people can actually use</h2>
        </div>
        <dl className="gains">
          {GAINS.map((g) => <div key={g.t}><dt>{g.t}</dt><dd>{g.d}</dd></div>)}
        </dl>
        <p className="hx-source">The components come from GitHub (open-source projects) and Hugging Face (open AI models). I check each one by hand before it goes in.</p>
      </section>

      <section className="h-end">
        <h2>Start with the idea you have</h2>
        <Link href="/plan" className="btn primary big">Plan my app</Link>
        <p className="muted small">Only need one thing? <Link href="/explore">Ask about a single feature</Link>, <Link href="/tools">browse components</Link> or <Link href="/quick">try a 10-minute upgrade</Link>.</p>
      </section>
    </>
  );
}

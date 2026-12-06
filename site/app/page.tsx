import Link from "next/link";
import Headline from "@/components/Headline";
import HomeAsk from "@/components/HomeAsk";
import QuickWins from "@/components/QuickWins";
import SlopDemo from "@/components/SlopDemo";
import { toolById } from "@/lib/catalog";
import { KINDS, TIME, type Kind } from "@/lib/plan";

// The worked example: a recipe app where every part has a component in the catalog.
const SAMPLE: { kind: Kind; name: string; id: string; shapes: string; check: string }[] = [
  { kind: "core", name: "Save a recipe from any link", id: "hhursev-recipe-scrapers", shapes: "Paste a link, get a clean recipe card without the ads and life story.", check: "Paste a recipe link; a card with ingredients and steps appears." },
  { kind: "look", name: "A warm kitchen look", id: "heydamir-unslop", shapes: "Feels like a cookbook, not like every other AI-made app.", check: "No gradients or emoji; one type scale and one icon set." },
  { kind: "screens", name: "Plan the week", id: "fullcalendar-fullcalendar", shapes: "Drag recipes onto the days of the week.", check: "Drag a recipe to Wednesday; it stays there after a refresh." },
  { kind: "data", name: "Recipes on every device, with sign-in", id: "supabase-supabase", shapes: "Your recipes follow you from laptop to phone.", check: "Save on the laptop; it shows up on the phone." },
  { kind: "live", name: "On your phone's home screen", id: "pwa-builder-pwabuilder", shapes: "Installs like a real app, with its own icon.", check: "Add to home screen; it opens full screen." },
];
const POINTS = [
  { t: "The right component for each job", d: "Your app is split into parts. Each part gets the open-source project or open AI model that does that job best, not the first one that turns up in a search." },
  { t: "Chosen to work together", d: "Components are picked as a set: one database for data and sign-in, tools that are known to fit each other, and a note on how they connect." },
  { t: "Logic where nothing fits", d: "When I don't have a component I trust, I say so and write out how the part should work, step by step, so your builder doesn't guess." },
  { t: "Built to ship, not to demo", d: "Every part has a \"done when\" check, and the prompt asks for empty, loading and error states, safe keys, and one step at a time." },
];

export default function Home() {
  return (
    <>
      <section className="hero first">
        <div className="hero-copy">
          <Headline />
          <p className="lede">
            AI builders do exactly what you type. Five lines gets you a demo that looks like every other AI app and breaks the first time
            someone else uses it. Describe your app and I&apos;ll plan it properly, then hand you the one prompt your builder can follow to ship it.
          </p>
          <p className="kb"><b>Sembl</b>, from <i>assemble</i>. Good apps aren&apos;t written from scratch; they&apos;re put together from parts that already work.</p>
        </div>
        <HomeAsk />
      </section>

      <section>
        <div className="sechead">
          <div>
            <p className="eyebrow">No AI slop</p>
            <h2>Same idea. Same AI builder. Different plan.</h2>
          </div>
          <p>&ldquo;An app where I save recipes from any website and plan my week&apos;s meals&rdquo;, built twice.</p>
        </div>
        <SlopDemo />
      </section>

      <section>
        <div className="sechead">
          <div>
            <p className="eyebrow">Why it works</p>
            <h2>Not a list of tools. A stack that ships.</h2>
          </div>
          <p>Anyone can search for tools. The hard part is knowing which one fits each job, and which ones fit together. Everything I suggest is an open-source project from GitHub or an open AI model from Hugging Face, checked by hand.</p>
        </div>
        <ul className="points">
          {POINTS.map((p) => <li key={p.t}><b>{p.t}</b><span>{p.d}</span></li>)}
        </ul>
      </section>

      <section>
        <div className="sechead">
          <div>
            <p className="eyebrow">What you get</p>
            <h2>A plan you can read, and a prompt you can paste</h2>
          </div>
          <p>The recipe app from above, planned. You review each part, swap what you don&apos;t like, then approve it.</p>
        </div>
        <ol className="pcards sample">
          {SAMPLE.map((s, i) => {
            const t = toolById(s.id)!;
            const k = KINDS[s.kind];
            return (
              <li key={s.name} className="pcard">
                <div className="pc-top">
                  <span className="pc-num">{String(i + 1).padStart(2, "0")}</span>
                  <div className="pc-title"><p className="pc-kind">{k.label} · {k.tech}</p><h3>{s.name}</h3></div>
                </div>
                <div className="pc-tool">
                  <Link href={`/tool/${t.id}`}>{t.name}</Link>
                  <span className="badge">Open-source project</span>
                  <span className="badge">{TIME[t.effort]} setup</span>
                </div>
                <dl className="pc-facts"><dt>In your app</dt><dd>{s.shapes}</dd><dt>Done when</dt><dd>{s.check}</dd></dl>
              </li>
            );
          })}
        </ol>
        <p className="more"><Link href="/plan?q=An%20app%20where%20I%20save%20recipes%20from%20any%20website%20and%20plan%20my%20meals%20for%20the%20week">Plan this app yourself →</Link></p>
      </section>

      <section className="how">
        <div className="sechead"><div><p className="eyebrow">How it works</p><h2>About two minutes, start to prompt</h2></div><p>No sign-up. No coding.</p></div>
        <ol className="howsteps">
          <li><b>Describe it</b>A sentence or two, the way you&apos;d tell a friend.</li>
          <li><b>Answer a few questions</b>Who uses it, phone or laptop. Pick an answer, write your own, or skip.</li>
          <li><b>Review the plan</b>Each part, its component and why, and how you&apos;ll know it works. Swap or leave out anything.</li>
          <li><b>Approve and paste</b>One brief, written the way AI builders follow best: context, build order, checks and rules.</li>
        </ol>
      </section>

      <section className="tiles">
        <Link href="/explore" className="tile"><b>Explore</b><span>Ask about one feature: &ldquo;what should I use for sign-in?&rdquo;</span></Link>
        <Link href="/tools" className="tile"><b>Browse</b><span>Every component, filtered by topic and setup time.</span></Link>
        <Link href="/quick" className="tile"><b>Try in 10 min</b><span>Small upgrades any project can take today.</span></Link>
      </section>

      <QuickWins limit={3} />
    </>
  );
}

import Link from "next/link";
import Headline from "@/components/Headline";
import HomeAsk from "@/components/HomeAsk";
import QuickWins from "@/components/QuickWins";
import { toolById, tools } from "@/lib/catalog";
import { KINDS, TIME, type Kind } from "@/lib/plan";

// The worked example: a recipe app where every part has a real repo in the catalog.
const SAMPLE: { kind: Kind; name: string; id: string; shapes: string }[] = [
  { kind: "core", name: "Save a recipe from any link", id: "hhursev-recipe-scrapers", shapes: "Paste a link, get a clean recipe card without the ads and life story." },
  { kind: "look", name: "A warm kitchen look", id: "heydamir-unslop", shapes: "Makes it feel like a cookbook, not like every other AI-made app." },
  { kind: "screens", name: "Plan the week", id: "fullcalendar-fullcalendar", shapes: "Drag recipes onto the days of the week." },
  { kind: "data", name: "Recipes on every device", id: "supabase-supabase", shapes: "Your recipes follow you from laptop to phone." },
  { kind: "live", name: "On your phone's home screen", id: "pwa-builder-pwabuilder", shapes: "Installs like a real app, right next to the camera." },
  { kind: "learn", name: "How the pros do it", id: "mealie-recipes-mealie", shapes: "Borrow the best ideas from a mature recipe manager instead of guessing." },
];
const SLOP = ["Purple-blue gradients", "Glassy cards", "Emoji for icons", "The same hero on every page", "A login that breaks", "Data lost on refresh"];

export default function Home() {
  return (
    <>
      <section className="hero first">
        <div className="hero-copy">
          <Headline />
          <p className="lede">
            Five lines in an AI builder gets you a demo that looks like everyone else&apos;s. Tell me what you&apos;re building. I&apos;ll break it
            into parts, match each part to an open-source repo that already works, and write the one prompt that builds it properly. No coding needed.
          </p>
          <p className="kb"><b>Sembl</b>, from <i>assemble</i>. Great apps aren&apos;t written from scratch; they&apos;re put together from parts that already work.</p>
        </div>
        <HomeAsk />
      </section>

      <section className="slop">
        <div className="slop-copy">
          <p className="eyebrow">The big difference</p>
          <h2>No AI slop.</h2>
          <p>Apps built from a five-line prompt all look and break the same way. Every plan I write gives your app its own look from a design-rules repo, proven repos for the hard parts, and the logic spelled out where no repo exists. It looks designed and works like a product.</p>
        </div>
        <ul className="slop-list" aria-label="What I keep out of your app">
          {SLOP.map((s) => <li key={s}><span aria-hidden="true">✕</span>{s}</li>)}
        </ul>
      </section>

      <section>
        <div className="sechead">
          <h2>What you get</h2>
          <p>For &ldquo;an app where I save recipes from any website and plan my week&apos;s meals&rdquo;. A real repo for every part, all in my catalog.</p>
        </div>
        <ol className="parts sample">
          {SAMPLE.map((s, i) => {
            const t = toolById(s.id)!;
            return (
              <li key={s.name} className="partrow fit">
                <div className="num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</div>
                <div className="partbody">
                  <p className="kind">{KINDS[s.kind].label} <span>({KINDS[s.kind].tech})</span></p>
                  <h4>{s.name}</h4>
                  <div className="toolline"><Link href={`/tool/${t.id}`} className="repo">{t.name}</Link><span className="time">{TIME[t.effort]}</span></div>
                  <p className="shapes"><b>In your app:</b> {s.shapes}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="more">Then one prompt that holds every part, in order. <Link href="/plan?q=An%20app%20where%20I%20save%20recipes%20from%20any%20website%20and%20plan%20my%20meals%20for%20the%20week">Make this plan yourself</Link></p>
      </section>

      <section className="how">
        <div className="sechead"><h2>Four steps, about two minutes</h2><p>No sign-up. No coding.</p></div>
        <ol className="howsteps">
          <li><b>Describe it.</b> A sentence or two, in your own words.</li>
          <li><b>Answer a few taps.</b> Who uses it, phone or laptop. Skip any you like.</li>
          <li><b>Review the parts.</b> I check {tools.length} hand-picked repos for each part. Untick what you don&apos;t want, swap what doesn&apos;t fit. If I have no repo I trust, I say so and write out the logic instead.</li>
          <li><b>Copy one prompt.</b> Paste it into Claude Code, Cursor or Antigravity and build one part at a time.</li>
        </ol>
      </section>

      <section className="tiles">
        <Link href="/explore" className="tile"><b>Explore repos</b><span>Ask about one need: &ldquo;something for a search bar?&rdquo;</span></Link>
        <Link href="/tools" className="tile"><b>Browse</b><span>All {tools.length} repos, filtered by topic and setup time.</span></Link>
        <Link href="/quick" className="tile"><b>Try in 10 min</b><span>Small upgrades any project can take today.</span></Link>
      </section>

      <QuickWins limit={3} />
    </>
  );
}

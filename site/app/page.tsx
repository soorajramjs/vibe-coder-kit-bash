import Link from "next/link";
import HomeAsk from "@/components/HomeAsk";
import QuickWins from "@/components/QuickWins";
import { toolById, tools } from "@/lib/catalog";
import { KINDS, TIME, type Kind } from "@/lib/plan";

// A worked example of what a plan looks like, built from real catalog entries.
const SAMPLE: { kind: Kind; name: string; id?: string; shapes: string }[] = [
  { kind: "core", name: "Predicting the next period", shapes: "No repo I trust for this, so your AI builder writes it, and the prompt says so." },
  { kind: "look", name: "A calm look, not a template", id: "heydamir-unslop", shapes: "Gives your tracker its own look instead of the default AI one." },
  { kind: "data", name: "Private data on every device", id: "supabase-supabase", shapes: "Her log survives a lost phone and syncs to her laptop." },
  { kind: "charts", name: "A calendar of past cycles", id: "fullcalendar-fullcalendar", shapes: "Shows cycles as a calendar she can tap through." },
  { kind: "trust", name: "A privacy page", id: "nisrulz-app-privacy-policy-generator", shapes: "Adds the privacy policy app stores and sign-in ask for." },
];

export default function Home() {
  return (
    <>
      <section className="hero first">
        <div className="hero-copy">
          <h1>Turn a five-line prompt into a proper app plan.</h1>
          <p className="lede">
            AI builders do exactly what you ask, and they rarely mention that a proven open-source repo already does the hard part.
            Tell me what you&apos;re building. I&apos;ll split it into parts, find a repo for each part (or tell you honestly when I don&apos;t have one),
            and give you one prompt to paste into Claude Code, Cursor or Antigravity.
          </p>
        </div>
        <HomeAsk />
      </section>

      <section>
        <div className="sechead">
          <h2>What you get</h2>
          <p>An example plan for &ldquo;an app for women to track their period cycle&rdquo;. Every repo is real and in my catalog.</p>
        </div>
        <ol className="parts sample">
          {SAMPLE.map((s, i) => {
            const t = s.id ? toolById(s.id) : undefined;
            return (
              <li key={s.name} className={`partrow ${t ? "fit" : "none"}`}>
                <div className="num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</div>
                <div className="partbody">
                  <p className="kind">{KINDS[s.kind].label} <span>({KINDS[s.kind].tech})</span></p>
                  <h4>{s.name}</h4>
                  {t ? (
                    <div className="toolline">
                      <Link href={`/tool/${t.id}`} className="repo">{t.name}</Link>
                      <span className="time">{TIME[t.effort]}</span>
                    </div>
                  ) : <p className="why"><b>No repo I trust for this.</b></p>}
                  <p className="shapes"><b>In your app:</b> {s.shapes}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="more">Plus one prompt that holds every part, in order. <Link href="/plan?q=An%20app%20for%20women%20to%20track%20their%20period%20cycle%20and%20predict%20the%20next%20one">See the full plan</Link></p>
      </section>

      <section className="how">
        <div className="sechead"><h2>How it works</h2></div>
        <ol className="howsteps">
          <li><b>You describe it.</b> Plain words are fine. If something important is missing, I ask one to three quick questions you answer with a tap.</li>
          <li><b>I split it into parts.</b> The main feature, how it looks, saving data, sign-in, reminders, going live: only the parts your app needs.</li>
          <li><b>I check {tools.length} repos for each part.</b> Each one is checked by hand. If none fits, I say so instead of guessing.</li>
          <li><b>You paste one prompt.</b> It names each repo, says why, and tells your AI builder to go one part at a time.</li>
        </ol>
      </section>

      <QuickWins />

      <section>
        <div className="sechead">
          <h2>Rather browse?</h2>
          <p>Every tool, filtered by topic and setup time. <Link href="/tools">Browse all {tools.length} tools</Link></p>
        </div>
      </section>
    </>
  );
}

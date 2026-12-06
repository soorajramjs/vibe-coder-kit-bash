"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import CopyButton from "./CopyButton";
import { TIME } from "@/lib/plan";
import type { ExploreReply } from "@/app/api/explore/route";

type Msg = { id: number; q: string; r?: ExploreReply; error?: string };
const IDEAS = [
  "Is there something for adding a search bar to my app?",
  "What should I use for sign-in?",
  "Free icon sets that don't look generic",
  "What does PWABuilder do?",
  "Anything to count steps?",
];
let nextId = 1;

// Chat about one need at a time. Answers come only from repos I've checked.
export default function Explore({ topics }: { topics: { slug: string; label: string; count: number }[] }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const busy = msgs.some((m) => !m.r && !m.error);
  const lastId = msgs[msgs.length - 1]?.id;

  async function ask(raw: string) {
    const q = raw.trim();
    if (!q || busy) return;
    const id = nextId++;
    const context = msgs.slice(-2).map((m) => m.q).join(" / ");
    setMsgs((m) => [...m, { id, q }]);
    setText("");
    try {
      const res = await fetch("/api/explore", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: q, context }) });
      const data = await res.json();
      setMsgs((m) => m.map((x) => (x.id === id ? (res.ok ? { ...x, r: data } : { ...x, error: data.error ?? "Something went wrong." }) : x)));
    } catch {
      setMsgs((m) => m.map((x) => (x.id === id ? { ...x, error: "I couldn't connect. Try again." } : x)));
    }
  }

  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { if (lastId) document.getElementById(`q${lastId}`)?.scrollIntoView({ block: "start" }); }, [lastId]);

  return (
    <div className="explore">
      <div className="ex-main">
        <h1>Explore repos</h1>
        <p className="lede">Ask about one thing: a feature, a kind of app, or a repo you&apos;ve heard of. I answer only from repos I&apos;ve checked by hand, and I say so when I have none.</p>
        <div className="thread">
          {msgs.map((m) => (
            <div key={m.id} className="ex-turn" id={`q${m.id}`}>
              <div className="you">{m.q}</div>
              {m.error ? <div className="kit err"><p>{m.error}</p></div>
                : !m.r ? <div className="kit working" role="status"><ol><li className="now">Checking my repos</li></ol></div>
                : <Answer r={m.r} />}
            </div>
          ))}
          <div ref={end} />
        </div>
        <form className="composer" onSubmit={(e) => { e.preventDefault(); ask(text); }}>
          <textarea rows={1} value={text} maxLength={300} aria-label="Your question" placeholder="Ask about a feature, a kind of app, or a repo name"
            onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(text); } }} />
          <button className="go" disabled={busy || !text.trim()}>Ask</button>
        </form>
      </div>
      <aside className="ex-side">
        <div className="sheet">
          <h2>Ask me things like</h2>
          <div className="ideas">{IDEAS.map((i) => <button type="button" key={i} onClick={() => ask(i)} disabled={busy}>{i}</button>)}</div>
          <h2>Or browse a topic</h2>
          <div className="chips">
            {topics.slice(0, 8).map((t) => <Link key={t.slug} href={`/job/${t.slug}`}>{t.label} <span>{t.count}</span></Link>)}
            <Link href="/tools">All topics →</Link>
          </div>
          <p className="muted small">Building a whole app? <Link href="/plan">Plan it part by part</Link>.</p>
        </div>
      </aside>
    </div>
  );
}

function Answer({ r }: { r: ExploreReply }) {
  return (
    <div className="kit">
      <p className="ex-answer">{r.answer}</p>
      {r.picks.map((p) => (
        <div className="ex-pick" key={p.id}>
          <div className="toolline">
            <a href={p.url} target="_blank" rel="noreferrer" className="repo">{p.name} <span aria-hidden="true">↗</span></a>
            <span className="time">{TIME[p.effort] ?? "?"}</span>
            {p.fit === "closest" && <span className="tag">Closest I have</span>}
          </div>
          <p className="why">{p.why}{p.when && <span className="muted"> Best when: {p.when}.</span>}</p>
          <div className="part-actions">
            <CopyButton text={p.prompt} label="Copy its prompt" />
            <Link href={`/tool/${p.id}`} target="_blank">About this repo</Link>
          </div>
        </div>
      ))}
      {r.build && (
        <div className="spec">
          <p><b>I can give your AI builder the logic instead:</b> {r.build.goal}</p>
          {r.build.steps.length > 0 && <ol>{r.build.steps.map((s) => <li key={s}>{s}</li>)}</ol>}
          <CopyButton text={`Build this directly, no extra library needed unless you tell me why: ${r.build.goal}\nHow it should work:\n${r.build.steps.map((s) => `- ${s}`).join("\n")}`} label="Copy as a prompt" />
        </div>
      )}
    </div>
  );
}

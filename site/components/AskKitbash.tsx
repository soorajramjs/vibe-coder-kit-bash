"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import CopyButton from "./CopyButton";

type Pick = { id: string; name: string; part: string; why: string; prompt: string; url: string; effort: string };
type Answer = { iWantTo: string; picks: Pick[]; combined: string; noMatch: boolean; instead: string; related: Pick[]; mode: string };

const EXAMPLES = [
  "I made a habit tracker. It works on my laptop, but I want friends to use it too.",
  "My survey gets very few replies. How do I make people actually answer?",
  "My outlet map looks messy and I can't tell where sales cluster.",
  "My pitch deck looks like every other AI-made deck.",
];
const STARTERS = ["my deck looks generic", "my survey gets few replies", "my app breaks and I don't notice"];

// The hero: browse (left, passed in from the server) + the Step 1 chat (right), with the answer below.
export default function AskKitbash({ left }: { left: ReactNode }) {
  const box = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState("");
  const [placeholder, setPlaceholder] = useState(EXAMPLES[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [answer, setAnswer] = useState<Answer | null>(null);

  // Typing animation inside the empty prompt box, so people see they can type. Off for reduced motion.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let i = 0, j = 0, back = false, timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const el = box.current;
      if (el && (document.activeElement === el || el.value)) {
        setPlaceholder("Describe your project in your own words");
        timer = setTimeout(tick, 600);
        return;
      }
      const s = EXAMPLES[i];
      setPlaceholder(s.slice(0, j) + "|");
      if (!back && j < s.length) j++;
      else if (!back) { back = true; timer = setTimeout(tick, 1800); return; }
      else if (j > 0) j = Math.max(0, j - 3);
      else { back = false; i = (i + 1) % EXAMPLES.length; }
      timer = setTimeout(tick, back ? 16 : 40);
    };
    tick();
    return () => clearTimeout(timer);
  }, []);

  async function ask(e?: React.FormEvent) {
    e?.preventDefault();
    if (!text.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/match", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
      const data = await res.json();
      if (!res.ok) setError(data.error ?? "Something went wrong. Try again, or browse the jobs list.");
      else {
        setAnswer(data);
        setTimeout(() => document.getElementById("answer")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
      }
    } catch {
      setError("Couldn't reach Kitbash. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="hero">
        <div>{left}</div>
        <form className="step1" id="ask" onSubmit={ask}>
          <span className="n">1</span>
          <label htmlFor="q">Tell us what you&apos;re building, in your own words</label>
          <p className="sub">We&apos;ll find the open-source tools that make it better, with prompts ready to paste.</p>
          <textarea id="q" ref={box} value={text} maxLength={400} placeholder={placeholder} onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) ask(); }} />
          <button className="find" disabled={busy}>{busy ? "Finding tools..." : "Find tools"}</button>
          {error && <p className="err" role="alert">{error}</p>}
          <div className="starters">
            <b>Or start from:</b>
            {STARTERS.map((s) => (
              <button type="button" key={s} onClick={() => { setText(s); box.current?.focus(); }}>{s}</button>
            ))}
          </div>
        </form>
      </div>

      {answer && (
        <div className="answer" id="answer" aria-live="polite">
          <div className="ahead"><span className="n">2</span><h2>Get the right tools</h2></div>
          {answer.iWantTo ? (
            <p className="readas">Read as: I want to <em>{answer.iWantTo}</em></p>
          ) : (
            <p className="readas">Closest matches for what you wrote</p>
          )}
          {answer.noMatch ? (
            <>
              <p className="instead">{answer.instead}</p>
              {answer.related.length > 0 && (
                <p className="works">Closest parts in the kit: {answer.related.map((r, k) => (
                  <span key={r.id}>{k > 0 && ", "}<Link href={`/tool/${r.id}`}>{r.name}</Link></span>
                ))}</p>
              )}
            </>
          ) : (
            <>
              <div className="picks">
                {answer.picks.map((p) => (
                  <div className="pick" key={p.id}>
                    <span className="c">{p.part}</span>
                    <h3><Link href={`/tool/${p.id}`}>{p.name}</Link></h3>
                    <p>{p.why}</p>
                    <div className="prompt">
                      <div className="k">Prompt <CopyButton text={p.prompt} /></div>
                      <span>{p.prompt}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="ahead"><span className="n">3</span><h2>Paste it into your AI builder</h2></div>
              <div className="all">
                <div className="k">All {answer.picks.length === 1 ? "of it" : answer.picks.length}, as one prompt <CopyButton text={answer.combined} label="Copy everything" /></div>
                <pre>{answer.combined}</pre>
              </div>
              <p className="works">Works in Claude Code, Cursor, Antigravity and any other AI builder.</p>
            </>
          )}
        </div>
      )}
    </>
  );
}

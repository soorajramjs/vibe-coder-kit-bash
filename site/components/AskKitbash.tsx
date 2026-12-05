"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import CopyButton from "./CopyButton";

type Tool = { id: string; name: string; why: string; prompt: string; url: string; effort: string; forNeed?: string };
type Answer = { iWantTo: string; lead?: string; picks: Tool[]; gaps?: string[]; combined: string; noMatch: boolean; instead: string; related: Tool[]; mode: string };
type Msg =
  | { role: "you"; text: string }
  | { role: "kit"; state: "working" }
  | { role: "kit"; state: "done"; answer: Answer; ask: string }
  | { role: "kit"; state: "error"; error: string };

const TIME: Record<string, string> = { "click and use": "5 min", "install once": "20 min", "needs setup": "1 hr+" };
const EXAMPLES = [
  "I made a habit tracker. It works on my laptop, but I want friends to use it too.",
  "My survey gets very few replies. How do I make people actually answer?",
  "My outlet map looks messy and I can't tell where sales cluster.",
  "My pitch deck looks like every other AI-made deck.",
];
const STARTERS = ["My deck looks generic", "My survey gets few replies", "My app breaks and I don't notice"];
const STEPS = ["Understanding what you want to build", "Breaking it into parts", "Finding the best tool for each part"];

// Hero (browse on the left, the ask box on the right). Asking opens a full-screen chat you can keep talking in.
export default function AskKitbash({ left }: { left: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [first, setFirst] = useState("");
  const busy = msgs.some((m) => m.role === "kit" && m.state === "working");

  async function send(text: string, opts: { exclude?: string[]; easy?: boolean } = {}) {
    const t = text.trim();
    if (!t || busy) return;
    if (!open) {
      setOpen(true);
      history.pushState({ kitbashChat: true }, "");
    }
    const earlier = msgs.filter((m): m is Extract<Msg, { role: "you" }> => m.role === "you").map((m) => m.text);
    const label = opts.exclude ? "Show me other options" : opts.easy ? "Only the quick ones, please" : t;
    setMsgs((m) => [...m, { role: "you", text: label }, { role: "kit", state: "working" }]);
    try {
      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: t, context: earlier.filter((e) => e !== t).slice(-3).join(" / "), exclude: opts.exclude, easy: opts.easy }),
      });
      const data = await res.json();
      const reply: Msg = res.ok ? { role: "kit", state: "done", answer: data, ask: t } : { role: "kit", state: "error", error: data.error ?? "Something went wrong. Try again." };
      setMsgs((m) => [...m.slice(0, -1), reply]);
    } catch {
      setMsgs((m) => [...m.slice(0, -1), { role: "kit", state: "error", error: "Couldn't reach Kitbash. Check your connection and try again." }]);
    }
  }

  function close() {
    setOpen(false);
    if (history.state?.kitbashChat) history.back();
  }

  // Browser back closes the chat; the page underneath scrolls again.
  useEffect(() => {
    const onPop = () => setOpen(false);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      <div className="hero">
        <div>{left}</div>
        <AskBox value={first} onChange={setFirst} onSend={(t) => { send(t); setFirst(""); }} busy={busy} />
      </div>
      {open && <ChatScreen msgs={msgs} busy={busy} onSend={send} onClose={close} onNew={() => setMsgs([])} />}
    </>
  );
}

function AskBox({ value, onChange, onSend, busy }: { value: string; onChange: (v: string) => void; onSend: (t: string) => void; busy: boolean }) {
  const box = useRef<HTMLTextAreaElement>(null);
  const [placeholder, setPlaceholder] = useState(EXAMPLES[0]);

  // Typing animation in the empty box, so people see they can type here. Off for reduced motion.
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

  return (
    <form className="step1" id="ask" onSubmit={(e) => { e.preventDefault(); onSend(value); }}>
      <label htmlFor="q">What are you building?</label>
      <p className="sub">Say it in your own words. We&apos;ll find free, proven tools that make it better, and write the prompt for you.</p>
      <textarea id="q" ref={box} value={value} maxLength={400} placeholder={placeholder} onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); onSend(value); } }} />
      <button className="find" disabled={busy || !value.trim()}>Find my tools</button>
      <div className="starters">
        <b>Or try:</b>
        {STARTERS.map((s) => <button type="button" key={s} onClick={() => onSend(s)}>{s}</button>)}
      </div>
    </form>
  );
}

function ChatScreen({ msgs, busy, onSend, onClose, onNew }: {
  msgs: Msg[]; busy: boolean; onSend: (t: string, o?: { exclude?: string[]; easy?: boolean }) => void; onClose: () => void; onNew: () => void;
}) {
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const shown = msgs.flatMap((m) => (m.role === "kit" && m.state === "done" ? m.answer.picks.map((p) => p.id) : []));

  // While working, keep the progress in view; when an answer lands, show it from its first line.
  useEffect(() => {
    const last = msgs[msgs.length - 1];
    const node = end.current?.previousElementSibling as HTMLElement | null;
    if (last?.role === "kit" && last.state === "done" && node) node.scrollIntoView({ behavior: "smooth", block: "start" });
    else end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs]);
  useEffect(() => {
    input.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = () => { if (text.trim()) { onSend(text); setText(""); } };

  return (
    <div className="chat" role="dialog" aria-modal="true" aria-label="Kitbash chat">
      <div className="chat-top">
        <span className="chat-brand">Kitbash</span>
        <div className="chat-actions">
          <button type="button" onClick={() => { onNew(); setText(""); input.current?.focus(); }} disabled={busy}>New question</button>
          <button type="button" onClick={onClose} aria-label="Close chat">Close</button>
        </div>
      </div>

      <div className="chat-log" aria-live="polite">
        <div className="chat-inner">
          {msgs.length === 0 && <p className="chat-empty">Ask about a new project, or a different part of this one.</p>}
          {msgs.map((m, i) =>
            m.role === "you" ? (
              <div className="you" key={i}>{m.text}</div>
            ) : m.state === "working" ? (
              <Working key={i} />
            ) : m.state === "error" ? (
              <div className="kit err" key={i}>{m.error}</div>
            ) : (
              <Reply key={i} answer={m.answer} last={i === msgs.length - 1} busy={busy}
                onMore={() => onSend(m.ask, { exclude: shown })} onEasy={() => onSend(m.ask, { easy: true, exclude: shown })} />
            ),
          )}
          <div ref={end} />
        </div>
      </div>

      <form className="chat-compose" onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <div className="chat-inner row">
          <textarea ref={input} rows={1} value={text} maxLength={400} placeholder="Ask a follow-up, or describe another project"
            aria-label="Your message" onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }} />
          <button disabled={busy || !text.trim()}>Send</button>
        </div>
      </form>
    </div>
  );
}

function Working() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 1100);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="kit working" role="status">
      <ul>
        {STEPS.map((s, i) => (
          <li key={s} className={i < step ? "done" : i === step ? "now" : "todo"}>
            <span aria-hidden="true">{i < step ? "✓" : ""}</span>{s}{i === step && <span className="dots" aria-hidden="true"><i /><i /><i /></span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Reply({ answer, last, busy, onMore, onEasy }: { answer: Answer; last: boolean; busy: boolean; onMore: () => void; onEasy: () => void }) {
  return (
    <div className="kit">
      {answer.iWantTo ? (
        <p className="goal">{answer.lead ?? "I want to"} <em>{answer.iWantTo}</em></p>
      ) : (
        <p className="goal">Here&apos;s what matches what you wrote</p>
      )}

      {answer.noMatch ? (
        <>
          <p className="instead">{answer.instead}</p>
          {answer.related.length > 0 && (
            <p className="near">Closest tools: {answer.related.map((r, k) => (
              <span key={r.id}>{k > 0 && ", "}<a href={`/tool/${r.id}`} target="_blank" rel="noreferrer">{r.name}</a></span>
            ))}</p>
          )}
        </>
      ) : (
        <>
          <p className="lead-in">{answer.picks.some((p) => p.forNeed)
            ? "Here's a tool for each part, most important first:"
            : answer.picks.length === 1 ? "This is the tool that fits best:" : `These ${answer.picks.length} tools fit best. Start with the first.`}</p>
          <div className="cards">
            {answer.picks.map((p) => (
              <div className="card" key={p.id}>
                {p.forNeed && <p className="for">For {p.forNeed.replace(/\.$/, "")}</p>}
                <div className="card-head">
                  <span className="time">{TIME[p.effort] ?? "?"}</span>
                  <h3><a href={`/tool/${p.id}`} target="_blank" rel="noreferrer">{p.name}</a></h3>
                </div>
                <p>{p.why}</p>
                <div className="paste">
                  <div className="paste-k">Paste into your AI builder <CopyButton text={p.prompt} /></div>
                  <p>{p.prompt}</p>
                </div>
              </div>
            ))}
          </div>
          {answer.gaps && answer.gaps.length > 0 && (
            <div className="gaps">
              <b>No tool in Kitbash for {answer.gaps.length === 1 ? "this part" : "these parts"} yet:</b>
              <ul>{answer.gaps.map((g) => <li key={g}>{g}</li>)}</ul>
              <p>Ask your AI builder to build {answer.gaps.length === 1 ? "it" : "them"} directly. We&apos;ve noted it, so Kitbash can look for a tool.</p>
            </div>
          )}
          {answer.instead && <p className="instead">{answer.instead}</p>}
          {answer.picks.length > 1 && (
            <details className="together">
              <summary>Want them all at once? Get one combined prompt</summary>
              <div className="together-body">
                <CopyButton text={answer.combined} label="Copy the combined prompt" className="copy big" />
                <pre>{answer.combined}</pre>
              </div>
            </details>
          )}
        </>
      )}

      {last && (
        <div className="next">
          {!answer.noMatch && <button type="button" onClick={onMore} disabled={busy}>Show me other options</button>}
          {!answer.noMatch && answer.picks.some((p) => p.effort === "needs setup") && <button type="button" onClick={onEasy} disabled={busy}>Only quick ones</button>}
        </div>
      )}
    </div>
  );
}

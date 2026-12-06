"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import CopyButton from "./CopyButton";
import { KINDS, TIME, combinedPrompt, partPrompt, type PlanPart, type PlanReply, type Question, type Reply } from "@/lib/plan";

type Ask = { text: string; answers: string[]; context: string };
type Msg =
  | { id: number; role: "you"; text: string }
  | { id: number; role: "kit"; state: "working" }
  | { id: number; role: "kit"; state: "error"; error: string; ask: Ask }
  | { id: number; role: "kit"; state: "clarify"; ask: Ask; iWantTo: string; questions: Question[] }
  | { id: number; role: "kit"; state: "plan"; ask: Ask; plan: PlanReply; seen: string[] };

export const EXAMPLES = [
  "An app for women to track their period cycle and predict the next one",
  "A habit tracker my friends can use too",
  "A booking page for my home tutoring classes",
  "A survey that people actually finish",
];

let nextId = 1;

async function callApi(body: object): Promise<Reply | { error: string }> {
  try {
    const res = await fetch("/api/match", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json();
    return res.ok ? (data as Reply) : { error: data.error ?? "Something went wrong. Try again." };
  } catch {
    return { error: "I couldn't connect. Check your internet and try again." };
  }
}

export default function Planner() {
  const params = useSearchParams();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const started = useRef(false);
  const busy = msgs.some((m) => m.role === "kit" && m.state === "working");
  const lastAsk = [...msgs].reverse().find((m): m is Extract<Msg, { ask: Ask }> => "ask" in m)?.ask;

  async function run(ask: Ask, label: string | null, extra: { skipQuestions?: boolean; easy?: boolean } = {}) {
    const working: Msg = { id: nextId++, role: "kit", state: "working" };
    setMsgs((m) => [...m, ...(label ? [{ id: nextId++, role: "you" as const, text: label }] : []), working]);
    const r = await callApi({ ...ask, ...extra });
    const reply: Msg =
      "error" in r ? { id: working.id, role: "kit", state: "error", error: r.error, ask }
      : r.stage === "clarify" ? { id: working.id, role: "kit", state: "clarify", ask, iWantTo: r.iWantTo, questions: r.questions }
      : { id: working.id, role: "kit", state: "plan", ask, plan: r, seen: r.parts.flatMap((p) => (p.tool ? [p.tool.id] : [])) };
    setMsgs((m) => m.map((x) => (x.id === working.id ? reply : x)));
  }

  function sendNew(raw: string) {
    const t = raw.trim();
    if (!t || busy) return;
    // A follow-up keeps the earlier project in view, so "add sign-in" still knows what the app is.
    const context = lastAsk ? [lastAsk.text, ...lastAsk.answers].join(" / ").slice(0, 500) : "";
    run({ text: t, answers: [], context }, t);
    setText("");
  }

  async function swap(msgId: number, index: number) {
    const m = msgs.find((x) => x.id === msgId);
    if (!m || m.role !== "kit" || m.state !== "plan") return;
    const part = m.plan.parts[index];
    const r = await callApi({ ...m.ask, iWantTo: m.plan.iWantTo, parts: [part], exclude: m.seen, skipQuestions: true });
    setMsgs((all) => all.map((x) => {
      if (x.id !== msgId || x.role !== "kit" || x.state !== "plan") return x;
      const got = !("error" in r) && r.stage === "plan" ? r.parts[0] : undefined;
      const parts = [...x.plan.parts];
      parts[index] = got && got.tool ? got : { ...parts[index], noMore: true } as PlanPart & { noMore?: boolean };
      return { ...x, plan: { ...x.plan, parts }, seen: got?.tool ? [...x.seen, got.tool.id] : x.seen };
    }));
  }

  // Start from ?q= (the home page box) once.
  useEffect(() => {
    const q = params.get("q");
    if (q && !started.current) {
      started.current = true;
      run({ text: q, answers: [], context: "" }, q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // When a reply lands, bring its first line into view once. No scroll-chasing while it works.
  const lastKit = [...msgs].reverse().find((m) => m.role === "kit");
  const lastKey = lastKit ? `${lastKit.id}-${"state" in lastKit ? lastKit.state : ""}` : "";
  useEffect(() => {
    if (!lastKit) return;
    document.getElementById(`m${lastKit.id}`)?.scrollIntoView({ block: "start" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastKey]);

  const empty = msgs.length === 0;

  return (
    <div className={empty ? "planner empty" : "planner"}>
      {empty ? (
        <div className="plan-start">
          <h1>What are you building?</h1>
          <p className="lede">Tell me in a sentence or two. I&apos;ll split it into parts, find a proven open-source repo for each part, and write one prompt you paste into Claude Code, Cursor or Antigravity.</p>
          <Composer value={text} onChange={setText} onSend={sendNew} busy={busy} big />
          <div className="examples">
            <span>Try one:</span>
            {EXAMPLES.map((e) => <button type="button" key={e} onClick={() => sendNew(e)}>{e}</button>)}
          </div>
        </div>
      ) : (
        <>
          <div className="thread">
            {msgs.map((m, i) =>
              m.role === "you" ? (
                <div className="you" key={m.id} id={`m${m.id}`}>{m.text}</div>
              ) : m.state === "working" ? (
                <Working key={m.id} id={m.id} />
              ) : m.state === "error" ? (
                <div className="kit err" key={m.id} id={`m${m.id}`}>
                  <p>{m.error}</p>
                  <button type="button" className="btn" onClick={() => run(m.ask, null)} disabled={busy}>Try again</button>
                </div>
              ) : m.state === "clarify" ? (
                <Clarify key={m.id} id={m.id} m={m} active={i === msgs.length - 1 && !busy}
                  onDone={(answers, label) => run({ ...m.ask, answers }, label, { skipQuestions: answers.length === 0 })} />
              ) : (
                <PlanView key={m.id} id={m.id} plan={m.plan} last={i === msgs.length - 1} busy={busy}
                  onSwap={(k) => swap(m.id, k)}
                  onEasy={() => run(m.ask, "Only the quick ones, please", { skipQuestions: true, easy: true })} />
              ),
            )}
          </div>
          <div className="dock">
            <Composer value={text} onChange={setText} onSend={sendNew} busy={busy} />
            <div className="dock-row">
              <span>Change a part (&ldquo;add sign-in&rdquo;, &ldquo;make it work offline&rdquo;) or describe another project.</span>
              <button type="button" className="link" onClick={() => { setMsgs([]); setText(""); history.replaceState(null, "", "/plan"); }} disabled={busy}>Start over</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Composer({ value, onChange, onSend, busy, big = false }: { value: string; onChange: (v: string) => void; onSend: (t: string) => void; busy: boolean; big?: boolean }) {
  return (
    <form className={big ? "composer big" : "composer"} onSubmit={(e) => { e.preventDefault(); onSend(value); }}>
      <textarea value={value} rows={big ? 3 : 1} maxLength={500} aria-label="Describe your project"
        placeholder={big ? "e.g. An app for women to track their period cycle and get a reminder before the next one" : "Ask a follow-up, or describe another project"}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); onSend(value); } }} />
      <button className="go" disabled={busy || !value.trim()}>{big ? "Plan my app" : "Send"}</button>
    </form>
  );
}

const STEPS = ["Reading what you're building", "Splitting it into parts", "Checking my repos for each part", "Writing your prompt"];

function Working({ id }: { id: number }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 2200);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="kit working" id={`m${id}`} role="status">
      <ol>
        {STEPS.map((s, i) => (
          <li key={s} className={i < step ? "done" : i === step ? "now" : "todo"}>{s}</li>
        ))}
      </ol>
    </div>
  );
}

function Clarify({ id, m, active, onDone }: {
  id: number; m: Extract<Msg, { state: "clarify" }>; active: boolean; onDone: (answers: string[], label: string) => void;
}) {
  const [picked, setPicked] = useState<Record<number, string>>({});
  const answers = m.questions.flatMap((q, i) => (picked[i] ? [`${q.q} ${picked[i]}`] : []));
  return (
    <div className="kit clarify" id={`m${id}`}>
      {m.iWantTo && <p className="goal">Your goal: <em>I want to {m.iWantTo}</em></p>}
      <p className="muted">{m.questions.length === 1 ? "One quick question" : `${m.questions.length} quick questions`} so I pick the right parts. Tap an answer, or skip.</p>
      <div className="qs">
        {m.questions.map((q, i) => (
          <fieldset key={q.q} disabled={!active}>
            <legend>{q.q}</legend>
            <div className="opts">
              {q.options.map((o) => (
                <button type="button" key={o} aria-pressed={picked[i] === o} className={picked[i] === o ? "on" : ""}
                  onClick={() => setPicked((p) => ({ ...p, [i]: p[i] === o ? "" : o }))}>{o}</button>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      {active && (
        <div className="row-actions">
          <button type="button" className="btn primary" disabled={!answers.length} onClick={() => onDone(answers, Object.values(picked).filter(Boolean).join(" · "))}>Show my plan</button>
          <button type="button" className="btn" onClick={() => onDone([], "Skip the questions")}>Skip, just show me</button>
        </div>
      )}
    </div>
  );
}

function PlanView({ id, plan, last, busy, onSwap, onEasy }: {
  id: number; plan: PlanReply; last: boolean; busy: boolean; onSwap: (index: number) => Promise<void> | void; onEasy: () => void;
}) {
  const parts = plan.parts;
  const fit = parts.filter((p) => p.status === "fit" && p.sameAs === undefined).length + parts.filter((p) => p.sameAs !== undefined).length;
  const closest = parts.filter((p) => p.status === "closest").length;
  const none = parts.filter((p) => p.status === "none").length;
  const prompt = combinedPrompt(plan.iWantTo, parts);
  const promptId = `prompt${id}`;

  if (!parts.length) {
    return (
      <div className="kit" id={`m${id}`}>
        {plan.iWantTo && <p className="goal">Your goal: <em>I want to {plan.iWantTo}</em></p>}
        <p className="none-box">{plan.note ?? "I don't have a repo that fits this yet. Try describing one part of it, like sign-in, a map or a survey."}</p>
      </div>
    );
  }

  return (
    <div className="kit plan" id={`m${id}`}>
      <p className="goal">{plan.iWantTo ? <>Your goal: <em>I want to {plan.iWantTo}</em></> : "Here's what I found."}</p>
      <p className="summary">
        I split it into {parts.length} {parts.length === 1 ? "part" : "parts"}.{" "}
        {fit > 0 && <>I have a proven repo for <b>{fit}</b>. </>}
        {closest > 0 && <>For <b>{closest}</b>, I only have the closest thing. </>}
        {none > 0 && <><b>{none}</b> {none === 1 ? "has" : "have"} no repo I trust, so your AI builder should make {none === 1 ? "it" : "them"} directly. </>}
        <a href={`#${promptId}`}>Jump to your one prompt</a>
      </p>
      {plan.note && <p className="note">{plan.note}</p>}

      <ol className="parts">
        {parts.map((p, k) => <PartRow key={`${p.kind}-${k}-${p.tool?.id ?? "none"}`} p={p} n={k + 1} last={last} busy={busy} onSwap={() => onSwap(k)} />)}
      </ol>

      <div className="one" id={promptId}>
        <div className="one-head">
          <div>
            <h3>Your one prompt</h3>
            <p>Every part above, in order. Paste it into Claude Code, Cursor or Antigravity.</p>
          </div>
          <CopyButton text={prompt} label="Copy the prompt" className="copy big" />
        </div>
        <pre>{prompt}</pre>
      </div>

      {last && parts.some((p) => p.tool?.effort === "needs setup") && (
        <div className="row-actions">
          <button type="button" className="btn" onClick={onEasy} disabled={busy}>Only quick ones (under 20 min)</button>
        </div>
      )}
    </div>
  );
}

function PartRow({ p, n, last, busy, onSwap }: { p: PlanPart & { noMore?: boolean }; n: number; last: boolean; busy: boolean; onSwap: () => Promise<void> | void }) {
  const [swapping, setSwapping] = useState(false);
  const k = KINDS[p.kind];
  return (
    <li className={`partrow ${p.status}`}>
      <div className="num" aria-hidden="true">{String(n).padStart(2, "0")}</div>
      <div className="partbody">
        <p className="kind">{k.label} <span>({k.tech})</span></p>
        <h4>{p.name}</h4>
        {p.tool && p.sameAs !== undefined ? (
          <p className="why">Covered by part {String(p.sameAs + 1).padStart(2, "0")}: <b>{p.tool.name}</b> does this too, so there&apos;s nothing extra to add.</p>
        ) : p.tool ? (
          <>
            <div className="toolline">
              <a href={p.tool.url} target="_blank" rel="noreferrer" className="repo">{p.tool.name} <span aria-hidden="true">↗</span></a>
              <span className="time" title="Time to set up with an AI builder">{TIME[p.tool.effort] ?? "?"}</span>
              {p.status === "closest" && <span className="tag">Closest I have</span>}
            </div>
            <p className="why">{p.why}</p>
            {p.shapes && <p className="shapes"><b>In your app:</b> {p.shapes}</p>}
            <div className="part-actions">
              <details>
                <summary>This part&apos;s prompt only</summary>
                <div className="mini"><p>{partPrompt(p)}</p><CopyButton text={partPrompt(p)} /></div>
              </details>
              <Link href={`/tool/${p.tool.id}`} target="_blank">About this repo</Link>
              {last && !p.noMore && (
                <button type="button" className="link" disabled={busy || swapping}
                  onClick={async () => { setSwapping(true); await onSwap(); setSwapping(false); }}>
                  {swapping ? "Looking…" : "Show another option"}
                </button>
              )}
              {p.noMore && <span className="muted">That&apos;s the only one I trust for this part.</span>}
            </div>
          </>
        ) : (
          <>
            <p className="why"><b>No repo I trust for this.</b> {p.need.replace(/\.$/, "")}.</p>
            <p className="shapes"><b>Ask your AI builder:</b> {p.diy || `build this part directly: ${p.need}`}</p>
          </>
        )}
      </div>
    </li>
  );
}

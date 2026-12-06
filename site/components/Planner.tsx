"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import CopyButton from "./CopyButton";
import { KINDS, TIME, combinedPrompt, partPrompt, type PlanPart, type PlanReply, type Question, type Reply } from "@/lib/plan";

export const EXAMPLES = [
  "An app where I save recipes from any website and plan my meals for the week",
  "A booking page for my yoga classes where students pick a slot",
  "A habit tracker my friends can use too",
  "A walking app that counts my steps and shows a weekly chart",
];

type Step = 1 | 2 | 3 | 4;
type Part = PlanPart & { noMore?: boolean };
const RAIL = ["Describe", "Quick questions", "Review parts", "Copy prompt"];
const WORKING: Record<number, string[]> = {
  1: ["Reading what you're building", "Working out what to ask you"],
  2: ["Splitting your app into parts", "Checking my repos for each part", "Writing the logic where there's no repo"],
};

async function callApi(body: object): Promise<Reply | { error: string }> {
  try {
    const res = await fetch("/api/match", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json();
    return res.ok ? (data as Reply) : { error: data.error ?? "Something went wrong. Try again." };
  } catch {
    return { error: "I couldn't connect. Check your internet and try again." };
  }
}

// Four short screens, one decision each: describe, answer, review the parts, copy.
export default function Planner() {
  const params = useSearchParams();
  const top = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<Step>(1);
  const [reached, setReached] = useState<Step>(1);
  const [text, setText] = useState(params.get("q") ?? "");
  const [ask, setAsk] = useState("");
  const [goal, setGoal] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [picked, setPicked] = useState<Record<number, string>>({});
  const [parts, setParts] = useState<Part[]>([]);
  const [off, setOff] = useState<Set<number>>(new Set());
  const [seen, setSeen] = useState<string[]>([]);
  const [note, setNote] = useState<string | undefined>();
  const [busy, setBusy] = useState<0 | 1 | 2>(0);
  const [error, setError] = useState("");
  const [extra, setExtra] = useState("");
  const [adding, setAdding] = useState(false);
  const started = useRef(false);

  const answers = questions.flatMap((q, i) => (picked[i] ? [`${q.q} ${picked[i]}`] : []));

  function go(s: Step) {
    setStep(s);
    setReached((r) => (s > r ? s : r));
    requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start" }));
  }

  function takePlan(r: PlanReply) {
    setGoal(r.iWantTo || goal);
    setParts(r.parts);
    setOff(new Set());
    setSeen(r.parts.flatMap((p) => (p.tool ? [p.tool.id] : [])));
    setNote(r.note);
    go(3);
  }

  async function describe(raw: string) {
    const t = raw.trim();
    if (!t || busy) return;
    setAsk(t); setError(""); setQuestions([]); setPicked({}); setBusy(1);
    const r = await callApi({ text: t });
    setBusy(0);
    if ("error" in r) return setError(r.error);
    setReached(1);
    if (r.stage === "clarify") { setGoal(r.iWantTo); setQuestions(r.questions); go(2); }
    else takePlan(r);
  }

  async function answer(skip: boolean) {
    setError(""); setBusy(2);
    const r = await callApi({ text: ask, answers: skip ? [] : answers, skipQuestions: true });
    setBusy(0);
    if ("error" in r) return setError(r.error);
    if (r.stage === "plan") takePlan(r);
  }

  async function swap(i: number) {
    const r = await callApi({ text: ask, answers, iWantTo: goal, parts: [parts[i]], exclude: seen, skipQuestions: true });
    const got = !("error" in r) && r.stage === "plan" ? r.parts[0] : undefined;
    setParts((ps) => ps.map((p, k) => (k !== i ? p : got?.tool ? got : { ...p, noMore: true })));
    if (got?.tool) setSeen((s) => [...s, got.tool!.id]);
  }

  async function addPart() {
    const t = extra.trim();
    if (!t || adding) return;
    setAdding(true);
    const r = await callApi({ text: t, context: [ask, ...answers].join(" / "), exclude: seen, skipQuestions: true });
    setAdding(false);
    if ("error" in r || r.stage !== "plan") return setError("error" in r ? r.error : "Try saying it another way.");
    // Keep only what's new for this app: drop parts the plan already has.
    const have = new Set(parts.map((p) => p.kind));
    const fresh = r.parts.filter((p) => p.kind === "core" || !have.has(p.kind)).filter((p) => p.kind !== "learn" && p.kind !== "look").slice(0, 2);
    if (!fresh.length) return setError("Your plan already covers that. Tick or swap the matching part instead.");
    setParts((ps) => [...ps, ...fresh]);
    setSeen((s) => [...s, ...fresh.flatMap((p) => (p.tool ? [p.tool.id] : []))]);
    setExtra(""); setError("");
  }

  function restart() {
    setStep(1); setReached(1); setText(""); setAsk(""); setGoal(""); setQuestions([]); setParts([]); setError("");
    history.replaceState(null, "", "/plan");
  }

  // Start from ?q= (the home page box) once.
  useEffect(() => {
    const q = params.get("q");
    if (q && !started.current) { started.current = true; describe(q); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chosen = parts.filter((_, i) => !off.has(i));
  const prompt = combinedPrompt(goal, chosen.map((p) => (p.sameAs !== undefined && off.has(p.sameAs) ? { ...p, sameAs: undefined } : p)));
  const withRepo = parts.filter((p) => p.tool).length;
  const written = parts.length - withRepo;

  return (
    <div className="wizard" ref={top}>
      <ol className="rail" aria-label="Steps">
        {RAIL.map((label, i) => {
          const s = (i + 1) as Step;
          const state = s === step ? "now" : s < step || s <= reached ? "done" : "todo";
          const can = s !== step && s <= reached && !busy && !(s === 2 && !questions.length);
          return (
            <li key={label} className={state}>
              {can ? <button type="button" onClick={() => setStep(s)}>{s} {label}{state === "done" ? " ✓" : ""}</button> : <span aria-current={s === step ? "step" : undefined}>{s} {label}{state === "done" && s !== step ? " ✓" : ""}</span>}
            </li>
          );
        })}
      </ol>

      {busy ? (
        <Working lines={WORKING[busy]} />
      ) : step === 1 ? (
        <div className="stepbody">
          <h1>What are you building?</h1>
          <p className="lede">A sentence or two is enough. I&apos;ll split it into parts, find a proven open-source repo for each, and write the one prompt that builds it properly.</p>
          <form className="composer big" onSubmit={(e) => { e.preventDefault(); describe(text); }}>
            <textarea value={text} rows={3} maxLength={500} aria-label="Describe your app" autoFocus
              placeholder="e.g. An app where I save recipes from any website and plan my meals for the week"
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); describe(text); } }} />
            <button className="go" disabled={!text.trim()}>Plan my app</button>
          </form>
          {error && <p className="errline">{error}</p>}
          <div className="examples">
            <span>Try one:</span>
            {EXAMPLES.map((e) => <button type="button" key={e} onClick={() => { setText(e); describe(e); }}>{e}</button>)}
          </div>
        </div>
      ) : step === 2 ? (
        <div className="stepbody">
          {goal && <p className="goal">Your goal: <em>I want to {goal}</em></p>}
          <p className="muted">{questions.length === 1 ? "One tap" : `${questions.length} taps`} so I pick the right parts. Skip any you&apos;re not sure about.</p>
          <div className="qs">
            {questions.map((q, i) => (
              <fieldset key={q.q}>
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
          {error && <p className="errline">{error}</p>}
          <div className="row-actions">
            <button type="button" className="btn primary" onClick={() => answer(false)}>Next: see the parts</button>
            <button type="button" className="btn" onClick={() => answer(true)}>Skip the questions</button>
            <button type="button" className="link" onClick={() => go(1)}>Change my description</button>
          </div>
        </div>
      ) : step === 3 ? (
        <div className="stepbody">
          {goal && <p className="goal">Your goal: <em>I want to {goal}</em></p>}
          {parts.length ? (
            <p className="summary">
              {parts.length} parts. {withRepo > 0 && <>A proven repo for <b>{withRepo}</b>. </>}
              {written > 0 && <>For <b>{written}</b> I have no repo I trust, so I&apos;ve written out how it should work. </>}
              Untick anything you don&apos;t want.
            </p>
          ) : (
            <p className="none-box">{note ?? "I don't have repos that fit this yet. Try describing it another way, or one part of it."}</p>
          )}
          {note && parts.length > 0 && <p className="note">{note}</p>}
          <ol className="parts">
            {parts.map((p, k) => (
              <PartRow key={`${k}-${p.tool?.id ?? "none"}`} p={p} n={k + 1} on={!off.has(k)}
                onToggle={() => setOff((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; })}
                onSwap={() => swap(k)} />
            ))}
          </ol>
          <form className="addpart" onSubmit={(e) => { e.preventDefault(); addPart(); }}>
            <label htmlFor="extra">Anything missing?</label>
            <div className="composer">
              <textarea id="extra" rows={1} value={extra} maxLength={200} placeholder="e.g. share a recipe with a friend" onChange={(e) => setExtra(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); addPart(); } }} />
              <button className="go" disabled={adding || !extra.trim()}>{adding ? "Adding…" : "Add a part"}</button>
            </div>
          </form>
          {error && <p className="errline">{error}</p>}
          <div className="row-actions">
            <button type="button" className="btn primary" disabled={!chosen.length} onClick={() => go(4)}>Next: write my prompt ({chosen.length} {chosen.length === 1 ? "part" : "parts"})</button>
            <button type="button" className="link" onClick={restart}>Start a new plan</button>
          </div>
        </div>
      ) : (
        <div className="stepbody">
          <p className="goal">Your prompt is ready.</p>
          <p className="muted">{chosen.length} parts, in order. Paste it into Claude Code, Cursor or Antigravity, then build one part at a time.</p>
          <div className="one">
            <div className="one-head">
              <div>
                <h3>Your one prompt</h3>
                <p>Repos where they exist, the logic spelled out where they don&apos;t, and no generic AI look.</p>
              </div>
              <CopyButton text={prompt} label="Copy the prompt" className="copy big" />
            </div>
            <pre>{prompt}</pre>
          </div>
          <ul className="after">
            <li><b>Paste it</b> into a fresh chat in your AI builder.</li>
            <li><b>Let it go one part at a time.</b> The prompt asks it to wait for your OK before each change.</li>
            <li><b>Something didn&apos;t fit?</b> Go back to the parts, swap it, and copy again.</li>
          </ul>
          <div className="row-actions">
            <button type="button" className="btn" onClick={() => setStep(3)}>Back to the parts</button>
            <button type="button" className="link" onClick={restart}>Start a new plan</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Working({ lines }: { lines: string[] }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setN((s) => Math.min(s + 1, lines.length - 1)), 2600);
    return () => clearInterval(t);
  }, [lines.length]);
  return (
    <div className="stepbody working" role="status">
      <ol>{lines.map((s, i) => <li key={s} className={i < n ? "done" : i === n ? "now" : "todo"}>{s}</li>)}</ol>
    </div>
  );
}

function PartRow({ p, n, on, onToggle, onSwap }: { p: Part; n: number; on: boolean; onToggle: () => void; onSwap: () => Promise<void> | void }) {
  const [swapping, setSwapping] = useState(false);
  const k = KINDS[p.kind];
  return (
    <li className={`partrow ${p.status}${on ? "" : " off"}`}>
      <div className="num" aria-hidden="true">{String(n).padStart(2, "0")}</div>
      <div className="partbody">
        <label className="pick">
          <input type="checkbox" checked={on} onChange={onToggle} />
          <span className="kind">{k.label} <span>({k.tech})</span></span>
        </label>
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
              <Link href={`/tool/${p.tool.id}`} target="_blank">About this repo</Link>
              {!p.noMore && (
                <button type="button" className="link" disabled={swapping} onClick={async () => { setSwapping(true); await onSwap(); setSwapping(false); }}>
                  {swapping ? "Looking…" : "Swap for another repo"}
                </button>
              )}
              {p.noMore && <span className="muted">That&apos;s the only one I trust for this part.</span>}
              <details>
                <summary>This part&apos;s prompt only</summary>
                <div className="mini"><p>{partPrompt(p)}</p><CopyButton text={partPrompt(p)} /></div>
              </details>
            </div>
          </>
        ) : (
          <>
            <p className="why"><b>No repo I trust for this, so I&apos;ve written out how it should work.</b></p>
            {p.build ? (
              <div className="spec">
                {p.build.goal && <p><b>End goal:</b> {p.build.goal}</p>}
                {p.build.steps.length > 0 && <ol>{p.build.steps.map((st) => <li key={st}>{st}</li>)}</ol>}
                {p.build.done && <p className="muted">Done when: {p.build.done}</p>}
              </div>
            ) : (
              <p className="shapes"><b>Ask your AI builder:</b> {p.diy || `build this part directly: ${p.need}`}</p>
            )}
          </>
        )}
      </div>
    </li>
  );
}

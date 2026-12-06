"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import CopyButton from "./CopyButton";
import Logo from "./Logo";
import { KINDS, TIME, combinedPrompt, partPrompt, type Brief, type PlanPart, type PlanReply, type Reply } from "@/lib/plan";
import type { InterviewReply } from "@/app/api/interview/route";

export const EXAMPLES = [
  "An app where I save recipes from any website and plan my meals for the week",
  "A booking page for my yoga classes where students pick a slot",
  "A journaling app where I speak my entries and it writes them down",
  "A habit tracker my friends can use too",
];

type Part = PlanPart & { noMore?: boolean };
// describe -> chat (one question at a time) -> summary (what I understood) -> plan (review) -> prompt (copy it)
type Stage = "describe" | "chat" | "summary" | "plan" | "prompt";
type Think = { id: number; steps: string[]; start: number; end?: number; pace: number };
type Msg =
  | { id: number; who: "you"; text: string }
  | { id: number; who: "me"; text: string; tone?: "error" }
  | { id: number; who: "think"; think: Think }
  | { id: number; who: "chips"; options: string[]; done?: boolean }
  | { id: number; who: "summary"; items: string[]; done?: boolean }
  | { id: number; who: "approve"; done?: boolean }
  | { id: number; who: "ready" };

const STEPS = {
  read: ["Reading what you're building", "Working out what to ask first"],
  answer: ["Reading your answer", "Deciding what matters next"],
  plan: ["Breaking the app into parts", "Finding the right component for each part", "Checking the parts work together", "Writing out logic where nothing fits", "Ordering the parts so each one builds on the last"],
  add: ["Reading your change", "Finding a component that fits the rest of the plan", "Checking it works with the other parts"],
  brief: ["Writing who it's for", "Writing what people can do, most important first", "Listing the screens", "Deciding what to leave for later", "Putting the brief together"],
};
// Minimum time per stage. The work often takes this long anyway; a plan that appears in a second doesn't feel considered.
const MIN = { read: 4500, answer: 3000, plan: 20000, add: 8000, brief: 12000 };
const STAGES: { key: Stage; label: string }[] = [
  { key: "describe", label: "Describe" }, { key: "chat", label: "Chat" }, { key: "plan", label: "Plan" }, { key: "prompt", label: "Your prompt" },
];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let nextId = 1;
const clock = () => Date.now(); // called from event handlers only, never during render

async function post<T>(url: string, body: object): Promise<T | { error: string }> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json();
    return res.ok ? (data as T) : { error: data.error ?? "Something went wrong. Try again." };
  } catch {
    return { error: "I couldn't connect. Check your internet and try again." };
  }
}

// A workspace like Lovable's: the conversation on the left, the plan and the finished prompt on the right.
export default function Planner() {
  const params = useSearchParams();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [stage, setStage] = useState<Stage>("describe");
  const [text, setText] = useState("");
  const [idea, setIdea] = useState("");
  const [qa, setQa] = useState<{ q: string; a: string }[]>([]);
  const [question, setQuestion] = useState("");
  const [summary, setSummary] = useState<string[]>([]);
  const [goal, setGoal] = useState("");
  const [parts, setParts] = useState<Part[]>([]);
  const [together, setTogether] = useState("");
  const [brief, setBrief] = useState<Brief | undefined>();
  const [note, setNote] = useState<string | undefined>();
  const [off, setOff] = useState<Set<number>>(new Set());
  const [seen, setSeen] = useState<string[]>([]);
  const [tab, setTab] = useState<"plan" | "prompt">("plan");
  const [view, setView] = useState<"chat" | "panel">("chat"); // phones: one side at a time
  const [busy, setBusy] = useState(false);
  const started = useRef(false);
  const log = useRef<HTMLDivElement>(null);

  const push = (m: Msg | Msg[]) => setMsgs((all) => [...all, ...(Array.isArray(m) ? m : [m])]);
  const say = (text: string, tone?: "error") => push({ id: nextId++, who: "me", text, tone });
  const close = (who: "chips" | "summary" | "approve") => setMsgs((all) => all.map((m) => (m.who === who ? ({ ...m, done: true } as Msg) : m)));
  // The summary is the clean version of the conversation; fall back to the raw answers only if there isn't one.
  const answers = summary.length ? summary : qa.map((x) => x.a);

  async function think<T>(steps: string[], job: () => Promise<T>, min: number): Promise<T> {
    const id = nextId++;
    push({ id, who: "think", think: { id, steps, start: clock(), pace: min / steps.length } });
    setBusy(true);
    const [out] = await Promise.all([job(), sleep(min)]);
    setBusy(false);
    setMsgs((all) => all.map((m) => (m.id === id && m.who === "think" ? { ...m, think: { ...m.think, end: clock() } } : m)));
    return out;
  }

  function onInterview(r: InterviewReply | { error: string }) {
    if ("error" in r) return say(r.error, "error");
    if (r.goal) setGoal(r.goal);
    if (r.done) {
      setSummary(r.summary);
      setStage("summary");
      say(r.message || "Here's what I've got.");
      push({ id: nextId++, who: "summary", items: r.summary });
    } else {
      setQuestion(r.message);
      setStage("chat");
      say(r.message);
      if (r.options.length) push({ id: nextId++, who: "chips", options: r.options });
    }
  }

  async function describe(raw: string) {
    const t = raw.trim();
    if (!t || busy) return;
    setIdea(t); setQa([]); setText("");
    push({ id: nextId++, who: "you", text: t });
    onInterview(await think(STEPS.read, () => post<InterviewReply>("/api/interview", { idea: t, qa: [] }), MIN.read));
  }

  async function answer(raw: string, finish = false) {
    const a = raw.trim();
    if ((!a && !finish) || busy) return;
    close("chips");
    setText("");
    if (a) push({ id: nextId++, who: "you", text: a });
    const next = a ? [...qa, { q: question || "Anything else?", a }] : qa;
    setQa(next);
    onInterview(await think(STEPS.answer, () => post<InterviewReply>("/api/interview", { idea, qa: next, finish }), MIN.answer));
  }

  // From the summary: "add something" goes back into the conversation and sums up again.
  async function addToSummary(raw: string) {
    const a = raw.trim();
    if (!a || busy) return;
    close("summary");
    setText("");
    push({ id: nextId++, who: "you", text: a });
    const next = [...qa, { q: "Anything else to add?", a }];
    setQa(next);
    onInterview(await think(STEPS.answer, () => post<InterviewReply>("/api/interview", { idea, qa: next, finish: true }), MIN.answer));
  }

  async function plan() {
    close("summary");
    push({ id: nextId++, who: "you", text: "Looks right. Plan it." });
    const r = await think(STEPS.plan, () => post<Reply>("/api/match", { text: idea, answers, skipQuestions: true }), MIN.plan);
    if ("error" in r) return say(r.error, "error");
    if (r.stage === "plan") takePlan(r);
  }

  function takePlan(r: PlanReply) {
    if (r.iWantTo) setGoal(r.iWantTo);
    setParts(r.parts);
    setTogether(r.together ?? "");
    setNote(r.note);
    setOff(new Set());
    setSeen(r.parts.flatMap((p) => (p.tool ? [p.tool.id] : [])));
    setStage("plan");
    setTab("plan");
    if (!r.parts.length) return say(r.note ?? "I couldn't build a plan from that. Try describing what the app does in another way.");
    const tools = r.parts.filter((p) => p.tool).length;
    const written = r.parts.length - tools;
    say(`Here's the plan: ${r.parts.length} parts, ${tools} with a ready-made component${written ? `, ${written} with the logic written out` : ""}. Look it over on the right and switch off anything you don't need. When you're happy, approve it and I'll write your prompt.`);
    push({ id: nextId++, who: "approve" });
  }

  async function change(raw: string) {
    const t = raw.trim();
    if (!t || busy) return;
    setText("");
    push({ id: nextId++, who: "you", text: t });
    const r = await think(STEPS.add, () => post<Reply>("/api/match", { text: t, context: [idea, ...answers].join(" / ").slice(0, 600), exclude: seen, skipQuestions: true }), MIN.add);
    if ("error" in r) return say(r.error, "error");
    if (r.stage !== "plan") return say("I didn't follow that. Try saying what the app should do, e.g. \"let people share a recipe\".");
    const have = new Set(parts.map((p) => p.kind));
    const fresh = r.parts.filter((p) => (p.kind === "core" || !have.has(p.kind)) && p.kind !== "learn" && p.kind !== "look").slice(0, 2);
    if (!fresh.length) return say("Your plan already covers that. Find the matching part on the right and swap its component if you'd like a different one.");
    setParts((ps) => [...ps, ...fresh]);
    setSeen((s) => [...s, ...fresh.flatMap((p) => (p.tool ? [p.tool.id] : []))]);
    setBrief(undefined);
    setStage("plan"); setTab("plan");
    say(`Added ${fresh.map((p) => `"${p.name}"`).join(" and ")} to the plan. Approve again when you're ready and I'll rewrite the prompt.`);
    push({ id: nextId++, who: "approve" });
  }

  async function swap(i: number) {
    const r = await post<Reply>("/api/match", { text: idea, answers, iWantTo: goal, parts: [parts[i]], exclude: seen, skipQuestions: true });
    const got = !("error" in r) && r.stage === "plan" ? r.parts[0] : undefined;
    setParts((ps) => ps.map((p, k) => (k !== i ? p : got?.tool ? got : { ...p, noMore: true })));
    if (got?.tool) setSeen((s) => [...s, got.tool!.id]);
  }

  async function approve() {
    close("approve");
    const chosenNow = parts.filter((_, i) => !off.has(i));
    const b = await think(STEPS.brief, async () => {
      const r = await post<Brief>("/api/brief", { goal, answers, parts: chosenNow.map((p) => ({ name: p.name, need: p.need, tool: p.tool?.name })) });
      return "error" in r ? undefined : r;
    }, MIN.brief);
    setBrief(b);
    setStage("prompt"); setTab("prompt");
    push({ id: nextId++, who: "ready" });
  }

  function restart() {
    setMsgs([]); setStage("describe"); setParts([]); setGoal(""); setIdea(""); setQa([]); setSummary([]); setTogether(""); setBrief(undefined);
    history.replaceState(null, "", "/plan");
  }

  useEffect(() => {
    const q = params.get("q");
    if (q && !started.current) { started.current = true; describe(q); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" }); }, [msgs]);

  const chosen = parts.filter((_, i) => !off.has(i));
  const prompt = combinedPrompt(goal, chosen.map((p) => (p.sameAs !== undefined && off.has(p.sameAs) ? { ...p, sameAs: undefined } : p)), { answers, together, brief });
  const send = stage === "describe" ? describe : stage === "chat" ? (t: string) => answer(t) : stage === "summary" ? addToSummary : change;
  const placeholder = stage === "describe" ? "Describe your app" : stage === "chat" ? "Type your answer, or tap one above" : stage === "summary" ? "Add anything I missed" : "Ask for a change, e.g. let people share a recipe";
  const stageAt = stage === "summary" ? "chat" : stage;

  if (msgs.length === 0) {
    return (
      <div className="plan-home">
        <h1>What are you building?</h1>
        <p className="lede">Vibe it out ~ describe it loosely, the way you&apos;d tell a friend. I&apos;ll ask a few questions, turn it into a plan, and write the serious prompt for your AI builder.</p>
        <Composer value={text} onChange={setText} onSend={describe} busy={busy} big placeholder="e.g. An app where I save recipes from any website and plan my meals for the week" />
        <div className="examples">
          {EXAMPLES.map((e) => <button type="button" key={e} onClick={() => describe(e)}>{e}</button>)}
        </div>
      </div>
    );
  }

  return (
    <div className={`ws show-${view}`}>
      <div className="ws-switch" role="tablist">
        <button role="tab" aria-selected={view === "chat"} onClick={() => setView("chat")}>Chat</button>
        <button role="tab" aria-selected={view === "panel"} onClick={() => setView("panel")}>{stage === "prompt" ? "Your prompt" : `Plan${parts.length ? ` · ${chosen.length}` : ""}`}</button>
      </div>

      <section className="ws-chat" aria-label="Conversation">
        <div className="ws-log" ref={log}>
          {msgs.map((m) => {
            if (m.who === "you") return <div key={m.id} className="msg-you">{m.text}</div>;
            if (m.who === "think") return <Thinking key={m.id} t={m.think} />;
            if (m.who === "chips") return m.done ? null : (
              <div key={m.id} className="chips-reply">
                {m.options.map((o) => <button type="button" key={o} disabled={busy} onClick={() => answer(o)}>{o}</button>)}
                <button type="button" className="skip" disabled={busy} onClick={() => answer("", true)}>Skip the questions</button>
              </div>
            );
            if (m.who === "summary") return (
              <div key={m.id} className="sumcard">
                <p className="sum-h">What I understood</p>
                <ul>{m.items.map((x) => <li key={x}>{x}</li>)}</ul>
                {!m.done && (
                  <div className="qactions">
                    <button type="button" className="btn primary" disabled={busy} onClick={plan}>Looks right, plan it</button>
                    <span className="muted small">or type below to add something</span>
                  </div>
                )}
              </div>
            );
            if (m.who === "approve") return (
              <div key={m.id} className="msg-actions">
                {m.done ? <span className="done-chip">Plan approved</span> : (
                  <>
                    <button type="button" className="btn primary" disabled={busy || !chosen.length} onClick={approve}>Approve plan and write my prompt</button>
                    <button type="button" className="btn ghost show-sm" onClick={() => setView("panel")}>See the plan</button>
                  </>
                )}
              </div>
            );
            if (m.who === "ready") return <Ready key={m.id} prompt={prompt} onShow={() => { setTab("prompt"); setView("panel"); }} />;
            return <div key={m.id} className={`msg-me${m.tone === "error" ? " error" : ""}`}><Logo size={18} /><p>{m.text}</p></div>;
          })}
        </div>
        <div className="ws-compose">
          <Composer value={text} onChange={setText} busy={busy} onSend={send} placeholder={placeholder} />
          <div className="ws-compose-foot">
            <span>{stage === "chat" ? <button type="button" className="link" disabled={busy} onClick={() => answer("", true)}>Enough questions, sum it up</button> : ""}</span>
            <button type="button" className="link" onClick={restart} disabled={busy}>Start a new plan</button>
          </div>
        </div>
      </section>

      <section className="ws-panel" aria-label="Plan and prompt">
        <div className="panel-bar">
          <div className="tabs" role="tablist">
            <button role="tab" aria-selected={tab === "plan"} onClick={() => setTab("plan")}>Plan</button>
            <button role="tab" aria-selected={tab === "prompt"} disabled={stage !== "prompt"} onClick={() => setTab("prompt")}>Your prompt</button>
          </div>
          <ol className="stages" aria-label="Progress">
            {STAGES.map((s, i) => {
              const at = STAGES.findIndex((x) => x.key === stageAt);
              return <li key={s.key} className={i === at ? "now" : i < at ? "done" : ""}>{s.label}</li>;
            })}
          </ol>
          {stage === "prompt" && <CopyButton text={prompt} label="Copy prompt" className="btn primary sm" />}
        </div>

        <div className="panel-body">
          {!parts.length ? (
            stage === "describe" || stage === "chat" || stage === "summary" ? (
              busy && stage === "summary" ? <Skeleton /> : (
                <div className="panel-empty">
                  <p className="h">{stage === "summary" ? "Ready to plan" : "Let's talk it through first"}</p>
                  <p>{stage === "summary" ? "Check what I understood on the left. When it's right, I'll plan the app here, part by part." : "Answer a few questions on the left. The better I understand the app, the better the plan."}</p>
                  {goal && <p className="goal-pill">I want to {goal}</p>}
                </div>
              )
            ) : busy ? <Skeleton /> : <div className="panel-empty"><p className="h">No plan yet</p></div>
          ) : tab === "plan" ? (
            <>
              <header className="plan-head">
                <p className="eyebrow">The plan</p>
                <h2>{goal ? `${goal.charAt(0).toUpperCase()}${goal.slice(1)}` : "Your app"}</h2>
              </header>
              <p className="guide">{stage === "prompt" ? "Changed something? Approve again in the chat to rewrite the prompt." : "Each card is one part of your app. Switch off anything you don't need, or swap the component. Then approve in the chat."}</p>
              {together && <div className="together"><b>How the parts fit together</b><p>{together}</p></div>}
              {note && <p className="note">{note}</p>}
              <ol className="pcards">
                {parts.map((p, k) => (
                  <PartCard key={`${k}-${p.tool?.id ?? "none"}`} p={p} n={k + 1} on={!off.has(k)}
                    onToggle={() => setOff((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; })}
                    onSwap={() => swap(k)} />
                ))}
              </ol>
            </>
          ) : (
            <div className="prompt-view">
              <div className="out-banner">
                <div>
                  <p className="out-h">This is your output: one prompt for your AI builder</p>
                  <ol>
                    <li>Copy it with the button.</li>
                    <li>Open Claude Code, Cursor, Lovable or Antigravity and start a new chat.</li>
                    <li>Paste it and send. Your builder will ask its questions, then build part 1.</li>
                  </ol>
                </div>
                <CopyButton text={prompt} label="Copy the prompt" className="btn primary big" />
              </div>
              <pre>{prompt}</pre>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function Ready({ prompt, onShow }: { prompt: string; onShow: () => void }) {
  return (
    <div className="readycard">
      <p className="ready-h">Your prompt is ready</p>
      <p className="muted small">This prompt is what you take away. Three steps:</p>
      <ol>
        <li><b>Copy the prompt</b> <CopyButton text={prompt} label="Copy" className="btn primary sm" /></li>
        <li><b>Open your AI builder</b> (Claude Code, Cursor, Lovable or Antigravity) and start a new chat.</li>
        <li><b>Paste and send.</b> It will ask you a few things, then build the app one part at a time.</li>
      </ol>
      <button type="button" className="link" onClick={onShow}>Read the prompt first</button>
    </div>
  );
}

function Composer({ value, onChange, onSend, busy, big = false, placeholder }: {
  value: string; onChange: (v: string) => void; onSend: (t: string) => void; busy: boolean; big?: boolean; placeholder: string;
}) {
  return (
    <form className={big ? "composer big" : "composer"} onSubmit={(e) => { e.preventDefault(); onSend(value); }}>
      <textarea value={value} rows={big ? 3 : 2} maxLength={500} aria-label={placeholder} placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); onSend(value); } }} />
      <div className="composer-bar">
        <span className="hint">Enter to send · Shift+Enter for a new line</span>
        <button className="send" disabled={busy || !value.trim()} aria-label="Send">{big ? "Start" : "Send"}</button>
      </div>
    </form>
  );
}

// Like Claude's "Thinking…": a live timer and the steps as they happen, folding into "Thought for 12s".
function Thinking({ t }: { t: Think }) {
  const [now, setNow] = useState(() => t.start);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (t.end) return;
    const i = setInterval(() => setNow(clock()), 250);
    return () => clearInterval(i);
  }, [t.end]);
  const ms = (t.end ?? now) - t.start;
  const secs = Math.max(1, Math.round(ms / 1000));
  const reached = t.end ? t.steps.length : Math.min(t.steps.length - 1, Math.floor(ms / t.pace));
  if (t.end) {
    return (
      <div className="think done">
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}>Thought for {secs}s <span aria-hidden="true">{open ? "▴" : "▾"}</span></button>
        {open && <ul>{t.steps.map((s) => <li key={s} className="ok">{s}</li>)}</ul>}
      </div>
    );
  }
  return (
    <div className="think" role="status">
      <p><span className="shimmer">Thinking</span> <span className="secs">{secs}s</span></p>
      <ul>{t.steps.map((s, i) => <li key={s} className={i < reached ? "ok" : i === reached ? "now" : "todo"}>{s}</li>)}</ul>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="skeleton" aria-hidden="true">
      <i style={{ width: "40%" }} /><i style={{ width: "70%", height: 22 }} />
      {[0, 1, 2, 3].map((k) => <div key={k} className="sk-card"><i style={{ width: "30%" }} /><i style={{ width: "55%" }} /><i /><i style={{ width: "80%" }} /></div>)}
    </div>
  );
}

function PartCard({ p, n, on, onToggle, onSwap }: { p: Part; n: number; on: boolean; onToggle: () => void; onSwap: () => Promise<void> | void }) {
  const [swapping, setSwapping] = useState(false);
  const k = KINDS[p.kind];
  const model = p.tool?.source === "huggingface";
  const what = p.tool?.what ? p.tool.what.replace(/^[^:]{1,40}:\s*/, "") : "";
  return (
    <li className={`pcard${on ? "" : " off"}${p.tool ? "" : " written"}`}>
      <div className="pc-top">
        <span className="pc-num">{String(n).padStart(2, "0")}</span>
        <div className="pc-title">
          <p className="pc-kind">{k.label}</p>
          <h3>{p.name}</h3>
        </div>
        <label className="switch" title={on ? "Included in the prompt" : "Left out of the prompt"}>
          <input type="checkbox" checked={on} onChange={onToggle} /><span aria-hidden="true" /><b className="sr">Include this part</b>
        </label>
      </div>
      {p.tool && p.sameAs !== undefined ? (
        <p className="pc-line">Handled by part {String(p.sameAs + 1).padStart(2, "0")} ({p.tool.name}), so there&apos;s nothing extra to add.</p>
      ) : p.tool ? (
        <>
          <div className="pc-tool">
            <a href={p.tool.url} target="_blank" rel="noreferrer">{p.tool.name}</a>
            <span className="badge">{model ? "Open AI model" : "Open-source project"}</span>
            <span className="badge">{TIME[p.tool.effort] ?? "?"} to set up</span>
            {p.status === "closest" && <span className="badge warn">Closest match</span>}
          </div>
          {what && <p className="pc-line"><b>What it is:</b> {what}</p>}
          {p.shapes && <p className="pc-line"><b>What it does in your app:</b> {p.shapes}</p>}
          <details className="pc-more">
            <summary>Why I picked it</summary>
            <p>{p.why}</p>
            {p.check && <p><b>You&apos;ll know it works when:</b> {p.check}</p>}
          </details>
          <div className="pc-actions">
            {!p.noMore ? (
              <button type="button" className="link" disabled={swapping} onClick={async () => { setSwapping(true); await onSwap(); setSwapping(false); }}>
                {swapping ? "Looking for another…" : "Swap component"}
              </button>
            ) : <span className="muted">This is the only one I trust for this part.</span>}
            <Link href={`/tool/${p.tool.id}`} target="_blank" className="link">More about it</Link>
            <details>
              <summary className="link">Prompt for this part only</summary>
              <div className="mini"><p>{partPrompt(p)}</p><CopyButton text={partPrompt(p)} className="btn sm" /></div>
            </details>
          </div>
        </>
      ) : (
        <>
          <p className="pc-line">No ready-made component I trust fits this part. Your builder will make it from these steps:</p>
          {p.build ? (
            <div className="spec">
              {p.build.goal && <p><b>End goal:</b> {p.build.goal}</p>}
              {p.build.steps.length > 0 && <ol>{p.build.steps.map((st) => <li key={st}>{st}</li>)}</ol>}
              {p.build.done && <p className="muted">You&apos;ll know it works when: {p.build.done}</p>}
            </div>
          ) : <p className="pc-line"><b>Your builder will:</b> {p.diy || p.need}</p>}
        </>
      )}
    </li>
  );
}

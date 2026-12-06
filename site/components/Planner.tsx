"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import CopyButton from "./CopyButton";
import Logo from "./Logo";
import { KINDS, TIME, combinedPrompt, partPrompt, type Brief, type PlanPart, type PlanReply, type Question, type Reply } from "@/lib/plan";

export const EXAMPLES = [
  "An app where I save recipes from any website and plan my meals for the week",
  "A booking page for my yoga classes where students pick a slot",
  "A journaling app where I speak my entries and it writes them down",
  "A habit tracker my friends can use too",
];

type Part = PlanPart & { noMore?: boolean };
type Stage = "describe" | "questions" | "plan" | "prompt";
type Think = { id: number; steps: string[]; start: number; end?: number; pace: number };
type Msg =
  | { id: number; who: "you"; text: string }
  | { id: number; who: "me"; text: string; tone?: "error" }
  | { id: number; who: "think"; think: Think }
  | { id: number; who: "ask"; questions: Question[]; done?: string }
  | { id: number; who: "approve"; done?: boolean };

const STEPS = {
  read: ["Reading what you're building", "Working out what I still need to know"],
  plan: ["Breaking the app into parts", "Finding the right component for each part", "Checking the parts work together", "Writing out logic where nothing fits"],
  add: ["Reading your change", "Finding a component that fits the rest of the plan", "Checking it works with the other parts"],
  brief: ["Writing who it's for", "Writing what people can do, most important first", "Listing the screens", "Deciding what to leave for later", "Putting the brief together"],
};
// Minimum time per stage. Real work often takes this long anyway; a plan that appears in one second doesn't feel considered.
const MIN = { read: 4500, plan: 14000, add: 7000, brief: 9000 };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let nextId = 1;
const clock = () => Date.now(); // called from event handlers only, never during render

async function callApi(body: object): Promise<Reply | { error: string }> {
  try {
    const res = await fetch("/api/match", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json();
    return res.ok ? (data as Reply) : { error: data.error ?? "Something went wrong. Try again." };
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
  const [ask, setAsk] = useState("");
  const [answers, setAnswers] = useState<string[]>([]);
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

  async function think<T>(steps: string[], job: () => Promise<T>, min: number): Promise<T> {
    const id = nextId++;
    push({ id, who: "think", think: { id, steps, start: clock(), pace: min / steps.length } });
    setBusy(true);
    const [out] = await Promise.all([job(), sleep(min)]);
    setBusy(false);
    setMsgs((all) => all.map((m) => (m.id === id && m.who === "think" ? { ...m, think: { ...m.think, end: clock() } } : m)));
    return out;
  }

  function takePlan(r: PlanReply, intro: string) {
    setGoal(r.iWantTo || goal);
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
    say(`${intro} ${r.parts.length} parts, ${tools} with a component${written ? `, ${written} with the logic written out` : ""}. Check it on the right. Switch off anything you don't need, then approve.`);
    push({ id: nextId++, who: "approve" });
  }

  async function describe(raw: string) {
    const t = raw.trim();
    if (!t || busy) return;
    setAsk(t); setAnswers([]); setText("");
    push({ id: nextId++, who: "you", text: t });
    const r = await think(STEPS.read, () => callApi({ text: t }), MIN.read);
    if ("error" in r) return say(r.error, "error");
    if (r.stage === "clarify") {
      setGoal(r.iWantTo); setStage("questions");
      say(r.iWantTo ? `Got it. Your goal: "I want to ${r.iWantTo}." A few quick questions first.` : "A few quick questions first.");
      push({ id: nextId++, who: "ask", questions: r.questions });
    } else takePlan(r, "Here's the plan:");
  }

  async function submitAnswers(msgId: number, given: string[], summary: string) {
    setMsgs((all) => all.map((m) => (m.id === msgId && m.who === "ask" ? { ...m, done: summary } : m)));
    setAnswers(given);
    const r = await think(STEPS.plan, () => callApi({ text: ask, answers: given, skipQuestions: true }), MIN.plan);
    if ("error" in r) return say(r.error, "error");
    if (r.stage === "plan") takePlan(r, given.length ? "Here's the plan:" : "Here's the plan, with sensible defaults:");
  }

  async function change(raw: string) {
    const t = raw.trim();
    if (!t || busy) return;
    setText("");
    push({ id: nextId++, who: "you", text: t });
    const r = await think(STEPS.add, () => callApi({ text: t, context: [ask, ...answers].join(" / "), exclude: seen, skipQuestions: true }), MIN.add);
    if ("error" in r) return say(r.error, "error");
    if (r.stage !== "plan") return say("I didn't follow that. Try saying what the app should do, e.g. \"let people share a recipe with a friend\".");
    const have = new Set(parts.map((p) => p.kind));
    const fresh = r.parts.filter((p) => (p.kind === "core" || !have.has(p.kind)) && p.kind !== "learn" && p.kind !== "look").slice(0, 2);
    if (!fresh.length) return say("Your plan already covers that. Find the matching part on the right and swap its component if you'd like a different one.");
    setParts((ps) => [...ps, ...fresh]);
    setSeen((s) => [...s, ...fresh.flatMap((p) => (p.tool ? [p.tool.id] : []))]);
    setBrief(undefined);
    setStage("plan"); setTab("plan");
    say(`Added ${fresh.map((p) => `"${p.name}"`).join(" and ")} to the plan${fresh.some((p) => !p.tool) ? ", with the logic written out" : ""}. Approve the plan again when you're ready.`);
    push({ id: nextId++, who: "approve" });
  }

  async function swap(i: number) {
    const r = await callApi({ text: ask, answers, iWantTo: goal, parts: [parts[i]], exclude: seen, skipQuestions: true });
    const got = !("error" in r) && r.stage === "plan" ? r.parts[0] : undefined;
    setParts((ps) => ps.map((p, k) => (k !== i ? p : got?.tool ? got : { ...p, noMore: true })));
    if (got?.tool) setSeen((s) => [...s, got.tool!.id]);
  }

  async function approve(id: number) {
    setMsgs((all) => all.map((m) => (m.id === id && m.who === "approve" ? { ...m, done: true } : m)));
    const chosenNow = parts.filter((_, i) => !off.has(i));
    const b = await think(STEPS.brief, async () => {
      try {
        const res = await fetch("/api/brief", { method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ goal, answers, parts: chosenNow.map((p) => ({ name: p.name, need: p.need, tool: p.tool?.name })) }) });
        return res.ok ? ((await res.json()) as Brief) : undefined;
      } catch { return undefined; }
    }, MIN.brief);
    setBrief(b);
    setStage("prompt"); setTab("prompt"); setView("panel");
    say("Your prompt is ready on the right. Copy it into a new chat in your AI builder. It tells the builder to plan first and go one part at a time.");
  }

  function restart() {
    setMsgs([]); setStage("describe"); setParts([]); setGoal(""); setAsk(""); setAnswers([]); setTogether(""); setBrief(undefined);
    history.replaceState(null, "", "/plan");
  }

  useEffect(() => {
    const q = params.get("q");
    if (q && !started.current) { started.current = true; describe(q); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [msgs]);

  const chosen = parts.filter((_, i) => !off.has(i));
  const prompt = combinedPrompt(goal, chosen.map((p) => (p.sameAs !== undefined && off.has(p.sameAs) ? { ...p, sameAs: undefined } : p)), { answers, together, brief });
  const empty = msgs.length === 0;

  if (empty) {
    return (
      <div className="plan-home">
        <h1>What are you building?</h1>
        <p className="lede">Describe it like you would to a friend. I&apos;ll ask a few questions, plan it part by part with the right open-source components, and write the prompt your AI builder should have got.</p>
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
        <button role="tab" aria-selected={view === "panel"} onClick={() => setView("panel")}>Plan{parts.length ? ` · ${chosen.length}` : ""}</button>
      </div>

      <section className="ws-chat" aria-label="Conversation">
        <div className="ws-log" ref={log}>
          {msgs.map((m) => {
            if (m.who === "you") return <div key={m.id} className="msg-you">{m.text}</div>;
            if (m.who === "think") return <Thinking key={m.id} t={m.think} />;
            if (m.who === "ask") return <Questions key={m.id} m={m} onDone={(a, s) => submitAnswers(m.id, a, s)} />;
            if (m.who === "approve") return (
              <div key={m.id} className="msg-actions">
                {m.done ? <span className="done-chip">Plan approved</span> : (
                  <>
                    <button type="button" className="btn primary" disabled={busy || !chosen.length} onClick={() => approve(m.id)}>Approve plan and write prompt</button>
                    <button type="button" className="btn ghost show-sm" onClick={() => setView("panel")}>Review the plan</button>
                  </>
                )}
              </div>
            );
            return <div key={m.id} className={`msg-me${m.tone === "error" ? " error" : ""}`}><Logo size={18} /><p>{m.text}</p></div>;
          })}
        </div>
        <div className="ws-compose">
          <Composer value={text} onChange={setText} busy={busy}
            onSend={stage === "describe" ? describe : change}
            placeholder={stage === "describe" ? "Describe your app" : "Ask for a change, e.g. let people share a recipe"} />
          <div className="ws-compose-foot">
            <span>{stage === "questions" ? "Answer the questions above, or skip them." : stage === "describe" ? "" : "Changes add parts to the plan."}</span>
            <button type="button" className="link" onClick={restart} disabled={busy}>New plan</button>
          </div>
        </div>
      </section>

      <section className="ws-panel" aria-label="Plan and prompt">
        <div className="panel-bar">
          <div className="tabs" role="tablist">
            <button role="tab" aria-selected={tab === "plan"} onClick={() => setTab("plan")}>Plan</button>
            <button role="tab" aria-selected={tab === "prompt"} disabled={!parts.length} onClick={() => setTab("prompt")}>Prompt</button>
          </div>
          <ol className="stages" aria-label="Progress">
            {(["describe", "questions", "plan", "prompt"] as Stage[]).map((s, i) => (
              <li key={s} className={s === stage ? "now" : ["describe", "questions", "plan", "prompt"].indexOf(stage) > i ? "done" : ""}>{["Describe", "Questions", "Plan", "Prompt"][i]}</li>
            ))}
          </ol>
          {tab === "prompt" && parts.length > 0 && <CopyButton text={prompt} label="Copy prompt" className="btn primary sm" />}
        </div>

        <div className="panel-body">
          {!parts.length ? (
            busy ? <Skeleton /> : (
              <div className="panel-empty">
                <p className="h">Your plan will appear here</p>
                <p>Each part of your app, the component I&apos;d use for it and why, and how you&apos;ll know it works.</p>
              </div>
            )
          ) : tab === "plan" ? (
            <>
              <header className="plan-head">
                <p className="eyebrow">Plan</p>
                <h2>{goal ? `${goal.charAt(0).toUpperCase()}${goal.slice(1)}` : "Your app"}</h2>
                {answers.length > 0 && <p className="muted small">{answers.join(" · ")}</p>}
              </header>
              <p className="guide">{stage === "prompt" ? "Changed something? Approve again in the chat to rewrite the prompt." : "Check each part. Switch off what you don't need, or swap a component. Then approve in the chat."}</p>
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
              <p className="muted small">Structured the way AI builders follow best: context, the parts in order, what &ldquo;done&rdquo; looks like for each, and the rules to work by.</p>
              <pre>{prompt}</pre>
            </div>
          )}
        </div>
      </section>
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
        <button className="send" disabled={busy || !value.trim()} aria-label="Send">{big ? "Start planning" : "Send"}</button>
      </div>
    </form>
  );
}

// Like Claude's "Thinking…": a live timer and the steps as they happen, folding into "Thought for 12s".
function Thinking({ t }: { t: Think }) {
  const [now, setNow] = useState(() => Date.now());
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (t.end) return;
    const i = setInterval(() => setNow(Date.now()), 250);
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
      <ul>
        {t.steps.map((s, i) => <li key={s} className={i < reached ? "ok" : i === reached ? "now" : "todo"}>{s}</li>)}
      </ul>
    </div>
  );
}

function Questions({ m, onDone }: { m: Extract<Msg, { who: "ask" }>; onDone: (answers: string[], summary: string) => void }) {
  const [picked, setPicked] = useState<Record<number, string>>({});
  const [other, setOther] = useState<Record<number, string>>({});
  if (m.done) return <div className="qdone"><span>Answered:</span> {m.done}</div>;
  const val = (i: number) => (picked[i] === "__other" ? other[i]?.trim() ?? "" : picked[i] ?? "");
  const given = m.questions.flatMap((q, i) => (val(i) ? [`${q.q} ${val(i)}`] : []));
  return (
    <form className="qcard" onSubmit={(e) => { e.preventDefault(); onDone(given, m.questions.map((_, i) => val(i)).filter(Boolean).join(" · ")); }}>
      {m.questions.map((q, i) => (
        <fieldset key={q.q}>
          <legend>{q.q}</legend>
          {[...q.options, "__other"].map((o) => (
            <label key={o} className={picked[i] === o ? "opt on" : "opt"}>
              <input type="radio" name={`q${m.id}-${i}`} checked={picked[i] === o} onChange={() => setPicked((p) => ({ ...p, [i]: o }))} />
              {o === "__other" ? (
                <input type="text" className="other" placeholder="Something else" value={other[i] ?? ""} maxLength={80}
                  onFocus={() => setPicked((p) => ({ ...p, [i]: "__other" }))} onChange={(e) => setOther((x) => ({ ...x, [i]: e.target.value }))} />
              ) : <span>{o}</span>}
            </label>
          ))}
        </fieldset>
      ))}
      <div className="qactions">
        <button className="btn primary" disabled={!given.length}>Continue</button>
        <button type="button" className="btn ghost" onClick={() => onDone([], "Skipped")}>Skip, use sensible defaults</button>
      </div>
    </form>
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
  return (
    <li className={`pcard${on ? "" : " off"}${p.tool ? "" : " written"}`}>
      <div className="pc-top">
        <span className="pc-num">{String(n).padStart(2, "0")}</span>
        <div className="pc-title">
          <p className="pc-kind">{k.label} · {k.tech}</p>
          <h3>{p.name}</h3>
        </div>
        <label className="switch" title={on ? "Included in the prompt" : "Left out of the prompt"}>
          <input type="checkbox" checked={on} onChange={onToggle} /><span aria-hidden="true" /><b className="sr">Include this part</b>
        </label>
      </div>
      {p.tool && p.sameAs !== undefined ? (
        <p className="pc-why">Covered by part {String(p.sameAs + 1).padStart(2, "0")}: {p.tool.name} handles this too, so there&apos;s nothing extra to add.</p>
      ) : p.tool ? (
        <>
          <div className="pc-tool">
            <a href={p.tool.url} target="_blank" rel="noreferrer">{p.tool.name}</a>
            <span className="badge">{model ? "Open AI model · Hugging Face" : "Open-source project"}</span>
            <span className="badge">{TIME[p.tool.effort] ?? "?"} setup</span>
            {p.status === "closest" && <span className="badge warn">Closest match</span>}
          </div>
          {p.shapes && <p className="pc-why">{p.shapes}</p>}
          <details className="pc-more">
            <summary>Why this component</summary>
            <p>{p.why}</p>
            {p.check && <p><b>Done when:</b> {p.check}</p>}
          </details>
          <div className="pc-actions">
            {!p.noMore ? (
              <button type="button" className="link" disabled={swapping} onClick={async () => { setSwapping(true); await onSwap(); setSwapping(false); }}>
                {swapping ? "Looking for another…" : "Swap component"}
              </button>
            ) : <span className="muted">This is the only one I trust for this part.</span>}
            <Link href={`/tool/${p.tool.id}`} target="_blank" className="link">Details</Link>
            <details>
              <summary className="link">Prompt for this part only</summary>
              <div className="mini"><p>{partPrompt(p)}</p><CopyButton text={partPrompt(p)} className="btn sm" /></div>
            </details>
          </div>
        </>
      ) : (
        <>
          <p className="pc-why">No component I trust fits this part, so your builder makes it from this spec.</p>
          {p.build ? (
            <div className="spec">
              {p.build.goal && <p><b>End goal:</b> {p.build.goal}</p>}
              {p.build.steps.length > 0 && <ol>{p.build.steps.map((st) => <li key={st}>{st}</li>)}</ol>}
              {p.build.done && <p className="muted">Done when: {p.build.done}</p>}
            </div>
          ) : <p className="pc-why"><b>Ask your builder:</b> {p.diy || p.need}</p>}
        </>
      )}
    </li>
  );
}

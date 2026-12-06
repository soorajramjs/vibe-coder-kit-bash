import { askJson, limited } from "@/lib/llm";

// POST { idea, qa: [{ q, a }], finish? } -> { done, message, options, summary, goal }
// A short conversation before planning, one question at a time, like a product designer would ask.
// Each question builds on the last answer. After 2-4 questions (or when asked to finish) it sums up what it understood.

export const maxDuration = 60;
export type InterviewReply = { done: boolean; message: string; options: string[]; summary: string[]; goal: string };

const MAX_Q = 4;
const SYSTEM = [
  "You are a thoughtful product designer chatting with a non-technical person about the app they want to build, before anything is",
  "planned. You see their idea and the conversation so far. Decide whether to ask ONE more question or to finish.",
  "Ask about what most changes what gets built: who uses it, the one thing it must do well, what data it keeps, phone or computer,",
  "sign-in, sharing, payments, how it should feel. Never ask about technology, code, frameworks or tools. Never repeat a topic.",
  "- message: 1 or 2 short, warm sentences. Briefly reflect what you just heard, then ask the question. Plain words, no exclamation marks.",
  "- options: 2 to 4 short suggested answers (max 6 words each). They can also type their own.",
  "- Finish (done true) once you have enough to plan, after at least 2 questions, or when told to finish.",
  "- When done: summary = 3 to 6 short bullets of what you understood, in their words; message = one short sentence handing over.",
  "- goal: always, one line continuing 'I want to ...' that captures the idea as understood so far (lowercase, no full stop).",
  'Reply as JSON only: {"done": boolean, "message": string, "options": [string], "summary": [string], "goal": string}.',
].join("\n");

const FALLBACK = [
  { q: "Who will use it: just you, people you know, or anyone?", options: ["Just me", "Family and friends", "Anyone"] },
  { q: "Will people mostly use it on a phone or a computer?", options: ["Phone", "Computer", "Both"] },
];

// "i want a booking page…" -> "build a booking page…", so the page can always say "I want to …".
const cleanGoal = (g: string) => {
  const x = g.trim().replace(/^i\s+want\s+(to\s+)?/i, "").replace(/\.$/, "").trim().slice(0, 160);
  return /^(a|an|my|the|some)\s/i.test(x) ? `build ${x}` : x;
};

type Raw = { done?: boolean; message?: string; options?: unknown; summary?: unknown; goal?: string };
const list = (x: unknown, n: number, len = 140) => (Array.isArray(x) ? x.map((s) => String(s).trim().slice(0, len)).filter(Boolean).slice(0, n) : []);

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) return Response.json({ error: "That's a lot of messages in one minute. Give it a moment." }, { status: 429 });
  let idea = "", qa: { q: string; a: string }[] = [], finish = false;
  try {
    const b = await request.json();
    idea = String(b?.idea ?? "").trim().slice(0, 500);
    qa = Array.isArray(b?.qa) ? b.qa.slice(0, 8).map((x: { q?: unknown; a?: unknown }) => ({ q: String(x?.q ?? "").slice(0, 300), a: String(x?.a ?? "").slice(0, 300) })) : [];
    finish = b?.finish === true;
  } catch {
    return Response.json({ error: "Bad request." }, { status: 400 });
  }
  if (idea.length < 4) return Response.json({ error: "Tell me a little more about what you're building." }, { status: 400 });

  const mustFinish = finish || qa.length >= MAX_Q;
  const convo = qa.map((x, i) => `Q${i + 1}: ${x.q}\nA${i + 1}: ${x.a}`).join("\n") || "(no questions yet)";
  const raw = await askJson<Raw>(SYSTEM, `IDEA: ${idea}\n\nCONVERSATION:\n${convo}\n\n${mustFinish ? "FINISH NOW: set done true and write the summary." : qa.length < 2 ? "Ask your next question (do not finish yet)." : "Ask one more question only if it really matters; otherwise finish."}`);

  // Model unavailable: two plain questions, then a summary made from the answers.
  if (!raw) {
    const next = FALLBACK[qa.length];
    if (next && !mustFinish) return Response.json({ done: false, message: next.q, options: next.options, summary: [], goal: "" } satisfies InterviewReply);
    return Response.json({ done: true, message: "Here's what I've got.", options: [], summary: [idea, ...qa.map((x) => `${x.q} ${x.a}`)].slice(0, 6), goal: "" } satisfies InterviewReply);
  }
  const done = mustFinish || (raw.done === true && qa.length >= 2);
  const summary = list(raw.summary, 6);
  return Response.json({
    done,
    message: String(raw.message ?? "").trim().slice(0, 320) || (done ? "Here's what I've got." : "Tell me a bit more."),
    options: done ? [] : list(raw.options, 4, 40).map((o) => o.charAt(0).toUpperCase() + o.slice(1)),
    summary: done ? (summary.length ? summary : [idea, ...qa.map((x) => x.a)].slice(0, 6)) : [],
    goal: cleanGoal(String(raw.goal ?? "")),
  } satisfies InterviewReply);
}

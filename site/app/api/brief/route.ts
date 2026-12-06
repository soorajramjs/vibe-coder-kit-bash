import { askJson, limited } from "@/lib/llm";
import type { Brief } from "@/lib/plan";

// POST { goal, answers, parts: [{ name, need, tool? }] } -> Brief
// After the plan is approved, the model writes the product half of the brief: who it's for, user stories in priority
// order, the screens, and what to leave for later. Guides for AI coding agents (spec-kit, Lovable, Anthropic) all ask
// for these, and a non-technical person rarely writes them. It only works from the approved parts: no new features.

export const maxDuration = 60;

const SYSTEM = [
  "You write the product section of a build brief for a non-technical person's app. Work ONLY from the goal, their answers and",
  "the approved parts. Never add features that aren't in the parts. Plain words, no jargon, no technology names.",
  "- who: 1 sentence: who uses the app and the one thing they most need to do.",
  "- stories: 3 to 5 user stories, most important first, each 'As a <user>, I can <action>, so that <benefit>.'",
  "- screens: 3 to 6 screens, each 'Name: what is on it' in max 14 words.",
  "- later: 2 to 4 things to leave out of the first version (tempting extras the builder might add), max 10 words each.",
  'Reply as JSON only: {"who": string, "stories": [string], "screens": [string], "later": [string]}.',
].join("\n");

type Raw = { who?: string; stories?: unknown; screens?: unknown; later?: unknown };
const list = (x: unknown, n: number) => (Array.isArray(x) ? x.map((s) => String(s).trim().slice(0, 200)).filter(Boolean).slice(0, n) : []);

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) return Response.json({ error: "That's a lot of requests in one minute. Give it a moment." }, { status: 429 });
  let goal = "", answers: string[] = [], parts: { name?: string; need?: string; tool?: string }[] = [];
  try {
    const b = await request.json();
    goal = String(b?.goal ?? "").slice(0, 200);
    answers = Array.isArray(b?.answers) ? b.answers.slice(0, 6).map((a: unknown) => String(a).slice(0, 120)) : [];
    parts = Array.isArray(b?.parts) ? b.parts.slice(0, 10) : [];
  } catch {
    return Response.json({ error: "Bad request." }, { status: 400 });
  }
  if (!goal || !parts.length) return Response.json({ error: "Nothing to write a brief for yet." }, { status: 400 });

  const user = `GOAL: I want to ${goal}\nANSWERS: ${answers.join("; ") || "none"}\nAPPROVED PARTS:\n${parts.map((p, i) => `${i + 1}. ${String(p.name ?? "")}: ${String(p.need ?? "")}`).join("\n")}`;
  const raw = await askJson<Raw>(SYSTEM, user);
  if (!raw) return Response.json({ who: "", stories: [], screens: [], later: [] } satisfies Brief);
  return Response.json({
    who: String(raw.who ?? "").trim().slice(0, 240),
    stories: list(raw.stories, 5),
    screens: list(raw.screens, 6),
    later: list(raw.later, 4),
  } satisfies Brief);
}

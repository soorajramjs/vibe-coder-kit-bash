import { shortlist } from "@/lib/match";
import { askJson, limited } from "@/lib/llm";
import { jobLabel, type Tool } from "@/lib/catalog";

// POST { text, context? } -> { answer, picks[], build? }
// Explore: one question about one need ("something for a search bar?", "what does PWABuilder do?").
// Code shortlists; the model answers only from that list, and says so plainly when nothing fits.

export const maxDuration = 60;

export type ExplorePick = { id: string; name: string; url: string; effort: string; prompt: string; fit: "good" | "closest"; why: string; when: string };
export type ExploreReply = { answer: string; picks: ExplorePick[]; build?: { goal: string; steps: string[] } };

const SYSTEM = [
  "You help a non-technical person who builds apps with AI builders find open-source tools. Answer their question using ONLY the CANDIDATES.",
  "- answer: 1 or 2 short sentences in plain words, first person ('I have two good ones', 'I don't have a repo I trust for that').",
  "- picks: up to 3 candidates that genuinely answer the question, best first. Each: id, fit ('good' if it does the job,",
  "  'closest' if it only helps), why (1 sentence: what it does for them), when (max 8 words: when to choose it over the others).",
  "  If they ask about one named tool, pick just that tool and explain it in 'answer'.",
  "- Never stretch: if nothing genuinely fits, picks is [] and say so. A wrong pick is far worse than none.",
  "- build: only when picks is [] and they asked for a feature: {goal: 1 sentence, steps: 3 to 5 short steps of the logic in plain words,",
  "  never naming a programming language}. Otherwise null.",
  'Reply as JSON only: {"answer": string, "picks": [{"id": string, "fit": string, "why": string, "when": string}], "build": {"goal": string, "steps": [string]} | null}.',
].join("\n");

const EXPAND = [
  "Turn a non-technical person's question about building an app into 6 to 10 search words that an open-source tool's",
  "description would contain: the plain words, the technical term and close synonyms (e.g. 'turn my website into a phone app'",
  "-> phone, mobile, install, installable, app store, pwa, android, iphone, home screen). No sentences.",
  'Reply as JSON only: {"words": [string]}.',
].join("\n");

const line = (t: Tool) =>
  `${t.id} | ${t.name} | topics: ${t.jobs.map(jobLabel).join(", ")} | setup: ${t.effort} | ${t.why} | what: ${t.what} | good when: ${t.useWhen.join("; ")}`;

type Raw = { answer?: string; picks?: { id?: string; fit?: string; why?: string; when?: string }[]; build?: { goal?: string; steps?: unknown } | null };

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) return Response.json({ error: "That's a lot of questions in one minute. Give it a moment and try again." }, { status: 429 });
  let text = "", context = "";
  try {
    const body = await request.json();
    text = String(body?.text ?? "").trim().slice(0, 300);
    context = String(body?.context ?? "").trim().slice(0, 300);
  } catch {
    return Response.json({ error: "Send your question as text." }, { status: 400 });
  }
  if (text.length < 3) return Response.json({ error: "Ask me about a feature, a kind of app, or a repo." }, { status: 400 });

  // People ask in their own words ("turn my webapp into a mobile app"); tool descriptions use other words ("installable on
  // phones"). The model first turns the question into search words, then code shortlists with both.
  const exp = await askJson<{ words?: unknown }>(EXPAND, `QUESTION: ${text}${context ? `\n(Earlier: ${context})` : ""}`);
  const words = Array.isArray(exp?.words) ? exp.words.map(String).slice(0, 10).join(" ") : "";
  const list = shortlist(`${text} ${context} ${words}`, 14);
  const byId = new Map(list.map((s) => [s.tool.id, s.tool]));
  const raw = await askJson<Raw>(SYSTEM, `QUESTION: ${text}${context ? `\n(Earlier they asked: ${context})` : ""}\n\nCANDIDATES:\n${list.map((s) => line(s.tool)).join("\n") || "(none)"}`);

  if (!raw) {
    // Switchboard down: show only strong keyword matches, and say what they are.
    const strong = list.filter((s) => s.score >= 8).slice(0, 3).map((s) => s.tool);
    return Response.json({
      answer: strong.length ? "My AI helper is offline, so these are plain keyword matches. Check each one fits." : "My AI helper is offline and I found no clear match. Try again in a minute.",
      picks: strong.map((t) => ({ id: t.id, name: t.name, url: t.url, effort: t.effort, prompt: t.prompt, fit: "closest", why: t.why, when: "" })),
    } satisfies ExploreReply);
  }

  const picks: ExplorePick[] = (raw.picks ?? [])
    .map((p) => ({ p, t: p?.id ? byId.get(p.id) : undefined }))
    .filter((x): x is { p: NonNullable<Raw["picks"]>[number]; t: Tool } => !!x.t)
    .filter((x, i, a) => a.findIndex((y) => y.t.id === x.t.id) === i)
    .slice(0, 3)
    .map(({ p, t }) => ({
      id: t.id, name: t.name, url: t.url, effort: t.effort, prompt: t.prompt,
      fit: p.fit === "closest" ? "closest" : "good", why: String(p.why || t.why).slice(0, 240), when: String(p.when || "").slice(0, 80),
    }));
  const steps = Array.isArray(raw.build?.steps) ? raw.build!.steps.map(String).filter(Boolean).slice(0, 5) : [];
  const build = !picks.length && raw.build?.goal ? { goal: String(raw.build.goal).slice(0, 200), steps } : undefined;
  const answer = String(raw.answer || (picks.length ? "Here's what I have." : "I don't have a repo I trust for that.")).slice(0, 300);
  if (!picks.length) console.log(JSON.stringify({ sembl: "explore-none", text, at: new Date().toISOString() }));
  return Response.json({ answer, picks, build } satisfies ExploreReply);
}

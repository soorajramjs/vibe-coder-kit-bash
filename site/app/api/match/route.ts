import { combinedPrompt, shortlist } from "@/lib/match";
import { JOBS, jobLabel, type Tool } from "@/lib/catalog";

// POST { text, context?, exclude?, easy? } -> { iWantTo, lead, picks[{...tool, forNeed}], gaps, combined, noMatch, instead, mode }
//
// Two steps so the goal is never bent to fit the tools on hand:
//   1. UNDERSTAND (model sees no tools): restate the goal and break it into 1-4 parts, each with search words.
//   2. MATCH (per part): code shortlists tools for that part; the model picks one id per part from that part's list, or none.
// Ids not on a part's shortlist are thrown away, so the model can never invent a tool.

const MAX_CHARS = 400;
const STRONG = 16; // keyword score that, with a clear lead over the runner-up, counts as a confident match for one part
const hits = new Map<string, number[]>(); // best-effort per-visitor limit (per server instance)

function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 8;
}

// Free model tiers occasionally time out or return broken JSON; one retry fixes most of those.
async function askJson<T>(system: string, user: string): Promise<T | null> {
  return (await askJsonOnce<T>(system, user)) ?? (await askJsonOnce<T>(system, user));
}

async function askJsonOnce<T>(system: string, user: string): Promise<T | null> {
  const url = process.env.SWITCHBOARD_URL;
  const key = process.env.SWITCHBOARD_KEY;
  if (!url || !key) return null;
  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: "json", messages: [{ role: "system", content: system }, { role: "user", content: user }] }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const content: string = data?.choices?.[0]?.message?.content ?? "";
    return JSON.parse(content.slice(content.indexOf("{"), content.lastIndexOf("}") + 1)) as T;
  } catch {
    return null;
  }
}

type Need = { need: string; keywords: string[] };
type Understood = { i_want_to?: string; needs?: Need[] };
type Matched = { choices?: { part: number; id: string | null }[]; instead?: string };

const UNDERSTAND = [
  "You help non-technical people who build apps with AI builders. You do NOT know any tools in this step.",
  "1. Restate their goal faithfully as one sentence continuing 'I want to ...': keep their subject and their own key words",
  "   (e.g. 'build an astrology-based matchmaking app'). Never add technology they didn't mention. Lowercase, no full stop, max 14 words.",
  "2. Break the goal into the 1 to 3 most important PARTS, most important first. Each part must be a job a software tool,",
  "   service, dataset or AI model can do (e.g. 'sign-in and user profiles', 'store and sync data', 'take bookings and payments',",
  "   'translate text into Hindi'). Never a piece of advice (not 'add incentives', not 'analyse results' unless that is the ask).",
  "   For a new app, cover the core feature first, then the most needed building blocks. For improving one thing, 1-2 parts.",
  "   Each part: 'need' in plain words (max 8 words) and 'keywords': 3-6 search words a tool description would contain.",
  'Reply as JSON only: {"i_want_to": string, "needs": [{"need": string, "keywords": [string]}]}.',
].join("\n");

const MATCH = [
  "For each PART, choose the single CANDIDATE tool id whose description or 'good when' directly does that part's job,",
  "or null if none does. Do not stretch: a tool from a different topic that only loosely relates is null.",
  "The same tool may be chosen for two parts if it really does both (e.g. one backend for sign-in and storing data).",
  "Prefer 'click and use' or 'install once' when equally good.",
  "Use only ids listed under that part. If most parts are null, write 'instead': one or two sentences on a simpler first version",
  "worth building, naming only tools that appear in the CANDIDATES (no outside products). Otherwise 'instead' is an empty string.",
  'Reply as JSON only: {"choices": [{"part": number, "id": string or null}], "instead": string}.',
].join("\n");

const line = (t: Tool) =>
  `${t.id} | ${t.name} | topics: ${t.jobs.map(jobLabel).join(", ")} | effort: ${t.effort} | ${t.why} | good when: ${t.useWhen.join("; ")}`;
const publicTool = (t: Tool, forNeed?: string) => ({ id: t.id, name: t.name, why: t.why, prompt: t.prompt, url: t.url, effort: t.effort, forNeed });

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) return Response.json({ error: "That's a lot of questions in one minute. Give it a moment and try again." }, { status: 429 });

  // Follow-ups: `context` = earlier asks in this chat, `exclude` = tool ids already shown, `easy` = quick tools only.
  let text = "", context = "", exclude = new Set<string>(), easy = false;
  try {
    const body = await request.json();
    text = String(body?.text ?? "").trim().slice(0, MAX_CHARS);
    context = String(body?.context ?? "").trim().slice(0, 600);
    exclude = new Set(Array.isArray(body?.exclude) ? body.exclude.slice(0, 30).map(String) : []);
    easy = body?.easy === true;
  } catch {
    return Response.json({ error: "Send your project as text." }, { status: 400 });
  }
  if (text.length < 4) return Response.json({ error: "Tell us a little more about what you're building." }, { status: 400 });

  const usable = (t: Tool) => !exclude.has(t.id) && (!easy || t.effort !== "needs setup");
  const ask = context ? `${text}\n(Earlier in this chat they said: ${context})` : text;

  // Step 1: understand, with no tools in sight.
  const understood = await askJson<Understood>(UNDERSTAND, `PROJECT: ${ask}\n\nTOPICS PEOPLE IMPROVE: ${JOBS.map((j) => j.label).join(", ")}`);
  const needs: Need[] = (understood?.needs ?? [])
    .filter((n) => n && typeof n.need === "string")
    .slice(0, 3)
    .map((n) => ({ need: n.need.trim(), keywords: Array.isArray(n.keywords) ? n.keywords.map(String).slice(0, 6) : [] }));
  const iWantTo = (understood?.i_want_to ?? "").replace(/^i want to\s*/i, "").replace(/\.$/, "").trim();

  let picks: { tool: Tool; forNeed?: string }[] = [];
  const gaps: string[] = [];
  let instead = "";
  let mode: "ai" | "keyword" = "keyword";
  let related: Tool[] = [];

  if (needs.length) {
    // Step 2: shortlist per part in code, then let the model choose one per part from that list only.
    const lists = needs.map((n) => shortlist(`${n.need} ${n.keywords.join(" ")}`, 20).filter((s) => usable(s.tool)).slice(0, 10));
    const user = needs
      .map((n, i) => `PART ${i}: ${n.need}\nCANDIDATES:\n${lists[i].map((s) => line(s.tool)).join("\n") || "(none)"}`)
      .join("\n\n");
    const matched = await askJson<Matched>(MATCH, `PROJECT: ${ask}\n\n${user}`);
    mode = matched ? "ai" : "keyword";
    const seen = new Set<string>();
    needs.forEach((n, i) => {
      const allowed = new Map(lists[i].map((s) => [s.tool.id, s.tool]));
      let tool: Tool | undefined;
      if (matched) {
        const id = matched.choices?.find((c) => Number(c.part) === i)?.id;
        tool = id ? allowed.get(id) : undefined;
      }
      // Guard against an inconsistent free model: if it left this part empty (or the switchboard is down) but the keyword
      // match for the part is very strong, use the top match.
      const [top, next] = lists[i];
      if (!tool && top && top.score >= STRONG && top.score >= 1.3 * (next?.score ?? 0)) tool = top.tool;
      if (!tool) gaps.push(n.need);
      else if (seen.has(tool.id)) {
        const p = picks.find((x) => x.tool.id === tool!.id);
        // Same tool for a second part: keep the first label short, just note it covers more.
        if (p && !p.forNeed?.endsWith("(and more)")) p.forNeed = `${p.forNeed} (and more)`;
      } else { picks.push({ tool, forNeed: n.need }); seen.add(tool.id); }
    });
    if (process.env.KITBASH_DEBUG) console.log(JSON.stringify(needs.map((n, i) => [n.need, lists[i].slice(0, 3).map((s) => `${s.tool.name}:${s.score}`)])));
    // Keep the suggestion short: at most two sentences.
    instead = ((matched?.instead ?? "").trim().match(/[^.!?]+[.!?]+/g) ?? [matched?.instead ?? ""]).slice(0, 2).join(" ").trim();
    // If the model left every part empty but its own suggestion names tools from the shortlists, show those as cards.
    if (!picks.length && instead) {
      const offered = lists.flat().map((s) => s.tool).filter((t, k, a) => a.findIndex((x) => x.id === t.id) === k);
      for (const t of offered) {
        if (t.name.length > 3 && new RegExp(`\\b${t.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(instead) && picks.length < 3)
          picks.push({ tool: t });
      }
    }
    related = lists.flat().map((s) => s.tool).filter((t, k, a) => a.findIndex((x) => x.id === t.id) === k).slice(0, 3);
  } else {
    // Switchboard unavailable: plain keyword matching on the whole ask.
    const scored = shortlist(`${text} ${context}`, 40).filter((s) => usable(s.tool));
    picks = scored.filter((s) => s.score >= 4).slice(0, 3).map((s) => ({ tool: s.tool }));
    related = scored.slice(0, 3).map((s) => s.tool);
  }
  picks = picks.slice(0, 4);

  // The model sometimes returns a noun phrase ("a survey that..."): then it reads "I want ...", not "I want to ...".
  const lead = /^(a|an|my|the|our|your|this|it)\b/i.test(iWantTo) ? "I want" : "I want to";
  const goal = iWantTo ? (lead === "I want" ? `have ${iWantTo}` : iWantTo) : "make this project better";

  const noMatch = picks.length === 0;
  if (noMatch && !instead)
    instead = exclude.size
      ? "That's everything that fits well. Try asking about a different part of your project."
      : "Nothing in Kitbash fits this closely yet. Try describing the one part you want to improve, like sign-in, a map or a survey.";
  if (noMatch || gaps.length) console.log(JSON.stringify({ kitbash: noMatch ? "no-match" : "gaps", text, gaps, mode, at: new Date().toISOString() }));

  return Response.json({
    iWantTo,
    lead,
    picks: picks.map((p) => publicTool(p.tool, p.forNeed)),
    gaps,
    combined: noMatch ? "" : combinedPrompt(goal, picks.map((p) => p.tool), picks.map((p) => p.forNeed)),
    noMatch,
    instead: noMatch || gaps.length >= Math.max(2, picks.length) ? instead : "",
    related: noMatch ? related.map((t) => publicTool(t)) : [],
    mode,
  });
}

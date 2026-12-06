import { shortlist } from "@/lib/match";
import { askJson, limited } from "@/lib/llm";
import { jobLabel, toolById, type Tool } from "@/lib/catalog";
import { KINDS, KIND_KEYS, type BuildSpec, type Kind, type PlanPart, type PlanTool, type Question, type Reply } from "@/lib/plan";

// POST { text, answers?, context?, skipQuestions?, parts?, iWantTo?, exclude?, easy? } -> Reply
//
// 1. UNDERSTAND (the model sees no tools): restate the goal, break it into parts (design, data, sign-in...) and,
//    if a missing answer would change the parts, ask up to 3 short questions with tap-able answers.
// 2. MATCH (per part): code shortlists tools for that part; the model picks one id per part from that list,
//    says if it is a real fit or only the closest thing, and writes why it matters for THIS app.
//    Ids not on a part's shortlist are thrown away, so the model can never invent a tool.
// Passing `parts` skips step 1: used to swap the tool for one part.

export const maxDuration = 60;

const MAX_CHARS = 500;
const STRONG = 16; // keyword score that, with a clear lead over the runner-up, counts as a confident match
type RawPart = { kind?: string; name?: string; need?: string; keywords?: unknown };
type Understood = { i_want_to?: string; kind?: string; questions?: { q?: string; options?: unknown }[]; parts?: RawPart[] };
type Matched = { together?: string; parts?: { part?: number; id?: string | null; fit?: string; why?: string; shapes?: string; task?: string; check?: string; diy?: string; build?: RawBuild }[] };
type RawBuild = { goal?: string; uses?: string; steps?: unknown; shows?: string; done?: string };
type BarePart = Omit<PlanPart, "status" | "why" | "shapes">;

const kindList = KIND_KEYS.map((k) => `${k} = ${KINDS[k].label} (${KINDS[k].hint})`).join("\n");

const UNDERSTAND = [
  "You help non-technical people who build apps with AI builders (Claude Code, Cursor, Antigravity). You do NOT know any tools in this step.",
  "1. i_want_to: restate their goal faithfully as one sentence continuing 'I want to ...'. Keep their subject and key words",
  "   (e.g. 'build an app that tracks my period cycle'). Never add technology they didn't mention. Lowercase, no full stop, max 16 words.",
  "2. kind: 'new' if they are building a new app, site or tool; 'improve' if they want to improve one thing in an existing one.",
  "3. questions: ONLY if no answers are given and a missing answer would change which building blocks they need.",
  "   0 to 3 questions, each max 9 words, each with 2 to 4 short answer options (max 4 words each).",
  "   Good topics: who will use it (just me / friends / anyone), phone or computer, private data or not, free or paid.",
  "   Never ask about technology, code or tools. If the ask is already clear, return [].",
  "4. parts: the building blocks THIS project needs. For 'new': 4 to 7 parts. For 'improve': 1 to 3 parts.",
  "   Each part: 'kind' (one of the KINDS below), 'name' (plain name for this app, max 5 words, e.g. 'Predicting the next period'),",
  "   'need' (what the part must do for this app, max 14 words), 'keywords' (3 to 6 words a tool description would contain).",
  "   Order: the main feature first, then how it looks and its screens, then data and accounts, then reminders, going live, feedback.",
  "   Use 'learn' when a mature open-source app of the same type probably exists (trackers, budgets, recipes, journals, bookings).",
  "   Only include parts this project really needs. Use each kind at most once.",
  `KINDS:\n${kindList}`,
  'Reply as JSON only: {"i_want_to": string, "kind": "new"|"improve", "questions": [{"q": string, "options": [string]}], "parts": [{"kind": string, "name": string, "need": string, "keywords": [string]}]}.',
].join("\n");

const MATCH = [
  "You match building blocks of a non-technical person's app to open-source projects. For each PART:",
  "- id: the single CANDIDATE id that best does that part's job for this app, or null.",
  "- fit: 'good' if the tool directly does the job. 'closest' if nothing does the job but this one genuinely helps",
  "  (e.g. a mature app of the same type to copy ideas from). Use 'closest' sparingly. If nothing genuinely helps: id null, fit 'none'.",
  "  Never stretch: a tool from a different topic that only loosely relates is null. A wrong pick is far worse than none.",
  "- For PARTs marked (The main feature): only 'good' or null. Never 'closest': a look-alike app is not the main feature.",
  "- why: exactly 2 short sentences in plain words about THIS app. Sentence 1: what goes wrong or is hard without it.",
  "  Sentence 2: what this tool does about it. Don't start with 'This app needs'. Use only facts in the tool's line.",
  "- task: 1 or 2 sentences the person pastes into their AI builder: what to do with this tool for THIS app (their data, screens,",
  "  users), in the first person ('Add ... so my ...'). For 'closest', say to use it as a reference and borrow only what fits.",
  "- shapes: 1 sentence starting with a verb: what the person will see change in their app (e.g. 'Gives your tracker a calm, finished look').",
  "- check: 1 sentence, how the person can see this part works in their app ('Paste a recipe link; a card with ingredients appears').",
  "- diy: only when id is null: 1 sentence telling them what to ask their AI builder to build directly for this part.",
  "- build: only when id is null: a short spec the AI builder can follow, in plain words, never naming a language or framework:",
  "  goal (the end result, 1 sentence), uses (what data or input it works from), steps (3 to 5 short steps of the actual logic,",
  "  e.g. for counting steps: 'read the phone's motion sensor', 'count a step at each peak above a set level', 'ignore peaks",
  "  closer than a quarter second apart'), shows (what the user sees), done (how to check it works, 1 sentence).",
  "- Prefer a tool that does the job over a list or directory of links. For 'How it looks', prefer one that gives the app a",
  "  designed, non-generic look (design rules, a theme) over a list of resources.",
  "- Saving data and sign-in should use ONE backend when a candidate does both (e.g. the same database with accounts): don't mix two.",
  "No jargon. Do not mention prices you weren't given. Use only ids listed under that part.",
  "Also write 'together': 2 short sentences on how the chosen tools work together as one app (what stores what, what feeds what).",
  'Reply as JSON only: {"together": string, "parts": [{"part": number, "id": string|null, "fit": "good"|"closest"|"none", "why": string, "shapes": string, "task": string, "check": string, "diy": string, "build": {"goal": string, "uses": string, "steps": [string], "shows": string, "done": string} | null}]}.',
].join("\n");

const line = (t: Tool) =>
  `${t.id} | ${t.name} | topics: ${t.jobs.map(jobLabel).join(", ")} | setup: ${t.effort} | ${t.why} | what: ${t.what} | good when: ${t.useWhen.join("; ")}`;
const planTool = (t: Tool): PlanTool => ({ id: t.id, name: t.name, url: t.url, effort: t.effort, prompt: t.prompt, why: t.why, what: t.what, source: t.source });
const sentences = (s: string, n: number) => ((s ?? "").trim().match(/[^.!?]+[.!?]+/g) ?? [s ?? ""]).slice(0, n).join(" ").trim();
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const isKind = (k: unknown): k is Kind => typeof k === "string" && k in KINDS;

function cleanParts(raw: unknown): BarePart[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: BarePart[] = [];
  for (const p of raw as RawPart[]) {
    if (!p || typeof p.need !== "string") continue;
    const kind: Kind = isKind(p.kind) ? p.kind : "core";
    if (seen.has(kind) && kind !== "core") continue;
    seen.add(kind);
    out.push({
      kind,
      name: String(p.name || KINDS[kind].label).trim().slice(0, 60),
      need: p.need.trim().slice(0, 160),
      keywords: Array.isArray(p.keywords) ? p.keywords.map(String).slice(0, 6) : [],
    });
  }
  // The main feature always leads; "an app like it to learn from" goes after it.
  const rank = (k: Kind) => (k === "core" ? 0 : k === "learn" ? 2 : 1);
  return out.map((p, i) => ({ p, i })).sort((x, y) => rank(x.p.kind) - rank(y.p.kind) || x.i - y.i).map((x) => x.p).slice(0, 7);
}

function cleanBuild(b: RawBuild | undefined): BuildSpec | undefined {
  if (!b || typeof b !== "object") return undefined;
  const str = (x: unknown, n = 200) => (typeof x === "string" ? x.trim().slice(0, n) : "");
  const steps = Array.isArray(b.steps) ? b.steps.map((x) => str(x, 160)).filter(Boolean).slice(0, 6) : [];
  const goal = str(b.goal);
  if (!goal && !steps.length) return undefined;
  return { goal, uses: str(b.uses), steps, shows: str(b.shows), done: str(b.done) };
}

function cleanQuestions(raw: Understood["questions"]): Question[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((q) => q && typeof q.q === "string" && Array.isArray(q.options))
    .map((q) => ({ q: cap(q.q!.trim()), options: (q.options as unknown[]).map(String).map((o) => cap(o.trim())).filter(Boolean).slice(0, 4) }))
    .filter((q) => q.options.length >= 2)
    .slice(0, 3);
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) return Response.json({ error: "That's a lot of questions in one minute. Give it a moment and try again." }, { status: 429 });

  let text = "", answers: string[] = [], skip = false, exclude = new Set<string>(), easy = false, given: unknown = null, givenGoal = "", context = "";
  try {
    const body = await request.json();
    text = String(body?.text ?? "").trim().slice(0, MAX_CHARS);
    answers = Array.isArray(body?.answers) ? body.answers.slice(0, 6).map((a: unknown) => String(a).slice(0, 120)) : [];
    skip = body?.skipQuestions === true;
    exclude = new Set(Array.isArray(body?.exclude) ? body.exclude.slice(0, 40).map(String) : []);
    easy = body?.easy === true;
    given = body?.parts ?? null;
    givenGoal = String(body?.iWantTo ?? "").slice(0, 160);
    context = String(body?.context ?? "").trim().slice(0, 600);
  } catch {
    return Response.json({ error: "Send your project as text." }, { status: 400 });
  }
  if (text.length < 4) return Response.json({ error: "Tell me a little more about what you're building." }, { status: 400 });

  const usable = (t: Tool) => !exclude.has(t.id) && (!easy || t.effort !== "needs setup");
  const ask = text + (answers.length ? `\nTheir answers: ${answers.join("; ")}` : "") + (context ? `\n(Earlier in this chat they said: ${context})` : "");

  // Step 1: understand, with no tools in sight (skipped when swapping one part).
  let iWantTo = givenGoal;
  let parts = cleanParts(given);
  if (!parts.length) {
    const u = await askJson<Understood>(UNDERSTAND, `PROJECT: ${ask}${answers.length || skip ? "\n(Answers are given or not wanted: ask no questions.)" : ""}`);
    iWantTo = (u?.i_want_to ?? "").replace(/^i want to\s*/i, "").replace(/\.$/, "").trim();
    const questions = cleanQuestions(u?.questions);
    if (questions.length && !answers.length && !skip) {
      return Response.json({ stage: "clarify", iWantTo, questions } satisfies Reply);
    }
    parts = cleanParts(u?.parts);
    // No AI slop: every new app gets a "How it looks" part, so the plan never ships the default AI look.
    if (u?.kind !== "improve" && parts.length && !parts.some((p) => p.kind === "look")) {
      const at = parts.findIndex((p) => p.kind !== "core");
      parts.splice(at < 0 ? parts.length : at, 0, { kind: "look", name: "A look of its own", need: "make it look designed, not like every other AI-made app", keywords: ["generic", "ai-made", "look", "design", "theme"] });
    }
  }

  // No switchboard: plain keyword matching on the whole ask, shown as up to three matches.
  if (!parts.length) {
    const scored = shortlist(ask, 40).filter((s) => usable(s.tool) && s.score >= 4).slice(0, 3);
    const out: PlanPart[] = scored.map((s, i) => ({
      kind: "core", name: i === 0 ? "Best match" : "Also fits", need: text, keywords: [],
      status: "fit", tool: planTool(s.tool), why: s.tool.why, shapes: "",
    }));
    return Response.json({
      stage: "plan", iWantTo, parts: out, mode: "keyword",
      note: out.length
        ? "My AI helper is offline right now, so these are plain keyword matches. Check each one fits before you use it."
        : "I don't have a tool that fits this yet. Try describing one part, like sign-in, a map or a survey.",
    } satisfies Reply);
  }

  // Step 2: shortlist per part in code, then let the model choose one per part from that list only.
  const lists = parts.map((p) =>
    shortlist(`${p.need} ${p.keywords.join(" ")} ${p.name} ${KINDS[p.kind].base ?? ""}`, 24, KINDS[p.kind].jobs).filter((s) => usable(s.tool)).slice(0, 8),
  );
  const user = parts
    .map((p, i) => `PART ${i} (${KINDS[p.kind].label}): ${p.name}: ${p.need}\nCANDIDATES:\n${lists[i].map((s) => line(s.tool)).join("\n") || "(none)"}`)
    .join("\n\n");
  // Free models sometimes return a tool's name or a slightly different id: accept those if they clearly point at one
  // candidate on that part's shortlist. Anything else is thrown away, so nothing outside the catalog gets through.
  const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, "");
  const resolve = (i: number, raw?: string | null) => {
    if (!raw || !lists[i]) return undefined;
    const r = norm(raw);
    return lists[i].find((c) => c.tool.id === raw)?.tool
      ?? lists[i].find((c) => [c.tool.id, c.tool.name, c.tool.repo].some((v) => norm(v) === r))?.tool
      ?? lists[i].find((c) => r.length >= 5 && (norm(c.tool.id).endsWith(r) || norm(c.tool.repo).endsWith(r)))?.tool;
  };
  const resolved = (m: Matched | null) => (m?.parts ?? []).filter((x) => resolve(Number(x?.part), x?.id)).length;
  let matched = await askJson<Matched>(MATCH, `PROJECT: ${ask}\n\n${user}`);
  // Nothing usable came back although the shortlists have candidates: ask once more.
  if (matched && resolved(matched) === 0 && lists.filter((l) => l.length).length >= 2) {
    const again = await askJson<Matched>(MATCH, `PROJECT: ${ask}\n\n${user}\n\nUse the exact ids shown before the first "|" on each candidate line.`);
    if (again && resolved(again) > 0) matched = again;
  }

  const used = new Map<string, number>(); // tool id -> index of the part that first used it
  const all: PlanPart[] = parts.map((p, i) => {
    const m = matched?.parts?.find((x) => Number(x.part) === i);
    let tool = resolve(i, m?.id);
    let status: PlanPart["status"] = tool ? (m?.fit === "closest" ? "closest" : "fit") : "none";
    // The main feature only gets a real fit; "the closest thing" there would mislead the whole plan.
    if (p.kind === "core" && status === "closest") { tool = undefined; status = "none"; }
    let why = sentences(m?.why ?? "", 2);
    let shapes = sentences(m?.shapes ?? "", 1);
    // Model down: only accept a very strong, clear keyword match.
    if (!matched && !tool) {
      const [top, next] = lists[i];
      if (top && top.score >= STRONG && top.score >= 1.3 * (next?.score ?? 0)) { tool = top.tool; status = "fit"; }
    }
    // One repo covering two parts (e.g. bookings and saving them) is shown once, then "covered by part N".
    const sameAs = tool && used.has(tool.id) ? used.get(tool.id) : undefined;
    if (tool && sameAs === undefined) used.set(tool.id, i);
    if (tool && !why) why = tool.why;
    if (!tool) { why = ""; shapes = ""; }
    const task = tool ? sentences(m?.task ?? "", 2) || undefined : undefined;
    const check = tool ? sentences(m?.check ?? "", 1) || undefined : undefined;
    return { ...p, status, tool: tool ? planTool(tool) : undefined, why, shapes, task, check, sameAs, diy: tool ? undefined : sentences(m?.diy ?? "", 1) || undefined, build: tool ? undefined : cleanBuild(m?.build) };
  });
  // One backend: if saving data or sign-in has no tool, but the other one's tool is a database with accounts, it covers both.
  const doesBoth = (id?: string) => {
    const t = id ? toolById(id) : undefined;
    const txt = t ? `${t.why} ${t.what} ${t.useWhen.join(" ")}` : "";
    return /account|sign[- ]?in|log[- ]?in|auth/i.test(txt) && /data|database|sav|stor|sync/i.test(txt);
  };
  for (const [empty, full] of [["accounts", "data"], ["data", "accounts"]] as const) {
    const gap = all.find((p) => p.kind === empty && !p.tool);
    const has = all.find((p) => p.kind === full && p.tool);
    if (gap && has?.tool && doesBoth(has.tool.id))
      Object.assign(gap, { tool: has.tool, status: "fit", sameAs: all.indexOf(has), why: "", shapes: "", diy: undefined, build: undefined });
  }
  // "An app like it to learn from" is optional: without a repo it is just noise.
  const out = all.filter((p) => !(p.kind === "learn" && !p.tool));
  out.forEach((p) => { if (p.sameAs !== undefined) p.sameAs = out.findIndex((q) => q.tool?.id === p.tool?.id && q.sameAs === undefined); });

  const gaps = out.filter((p) => p.status === "none");
  if (gaps.length) console.log(JSON.stringify({ sembl: "gaps", text, gaps: gaps.map((p) => p.need), at: new Date().toISOString() }));

  return Response.json({
    stage: "plan", iWantTo, parts: out, mode: matched ? "ai" : "keyword", together: sentences(matched?.together ?? "", 2) || undefined,
    note: matched ? undefined : "My AI helper is busy, so I only kept the matches I'm sure of. Try again in a minute for a fuller plan.",
  } satisfies Reply);
}

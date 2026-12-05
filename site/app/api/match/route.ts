import { combinedPrompt, shortlist } from "@/lib/match";
import { JOBS, jobLabel, type Tool } from "@/lib/catalog";

// POST { text } -> { iWantTo, picks, combined, noMatch, instead, mode }
// The model (via the Inference Switchboard) only rewrites the ask and ranks tools from a code-made shortlist.
// Any id it returns that isn't on the shortlist is thrown away, so it can never invent a tool.

const MAX_CHARS = 400;
const hits = new Map<string, number[]>(); // best-effort per-visitor limit (per server instance)

function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 8;
}

type ModelReply = { i_want_to?: string; picks?: string[]; none_fit?: boolean; instead?: string };

async function askSwitchboard(text: string, candidates: Tool[]): Promise<ModelReply | null> {
  const url = process.env.SWITCHBOARD_URL;
  const key = process.env.SWITCHBOARD_KEY;
  if (!url || !key) return null;
  const list = candidates
    .map((t) => `${t.id} | ${t.name} | jobs: ${t.jobs.map(jobLabel).join(", ")} | effort: ${t.effort} | ${t.why} | good when: ${t.useWhen.join("; ")}`)
    .join("\n");
  const system = [
    "You help non-technical people improve projects they build with AI builders.",
    "1. Rewrite what they said as one natural sentence, the way they'd say it, that continues 'I want to ...'.",
    "   Keep their own key words and their main goal (deck, survey, booking, chatbot...). Lowercase start, no full stop, max 14 words.",
    "2. Pick 1 to 3 tools from CANDIDATES that DIRECTLY solve that need, best first, using only the ids given.",
    "   Match the tool's jobs to the need: a deck problem needs deck tools, a booking app needs booking tools.",
    "   Prefer 'click and use' or 'install once' tools over 'needs setup' when they solve the need equally well.",
    "   Skip a candidate that only touches the topic loosely. Fewer good picks beat three weak ones.",
    "3. Set none_fit true ONLY if no candidate directly helps. Then write 'instead': one or two sentences on something",
    "   worth building, naming only tools from CANDIDATES.",
    'Reply as JSON only: {"i_want_to": string, "picks": [id], "none_fit": boolean, "instead": string}.',
  ].join("\n");
  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: "json",
        messages: [
          { role: "system", content: system },
          { role: "user", content: `PROJECT: ${text}\n\nJOBS PEOPLE DO: ${JOBS.map((j) => j.label).join(", ")}\n\nCANDIDATES:\n${list || "(none)"}` },
        ],
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const content: string = data?.choices?.[0]?.message?.content ?? "";
    return JSON.parse(content.slice(content.indexOf("{"), content.lastIndexOf("}") + 1));
  } catch {
    return null;
  }
}

const publicTool = (t: Tool) => ({ id: t.id, name: t.name, why: t.why, prompt: t.prompt, url: t.url, effort: t.effort });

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

  const scored = shortlist(`${text} ${context}`, 40)
    .filter((s) => !exclude.has(s.tool.id) && (!easy || s.tool.effort !== "needs setup"))
    .slice(0, 25);
  const candidates = scored.map((s) => s.tool);
  const model = await askSwitchboard(context ? `${text}\n(Earlier in this chat they said: ${context})` : text, candidates);

  let picks: Tool[] = [];
  let iWantTo = "";
  let instead = "";
  let mode: "ai" | "keyword" = "keyword";

  if (model) {
    mode = "ai";
    const allowed = new Map(candidates.map((t) => [t.id, t]));
    picks = (model.picks ?? []).map((id) => allowed.get(id)).filter((t): t is Tool => !!t).slice(0, 3);
    iWantTo = (model.i_want_to ?? "").replace(/^i want to\s*/i, "").replace(/\.$/, "").trim();
    if (model.none_fit || !picks.length) instead = (model.instead ?? "").trim();
    // Safety net: the model said nothing fits but gave no alternative, while keywords found strong matches.
    if (!picks.length && !instead && (scored[0]?.score ?? 0) >= 6) picks = scored.filter((s) => s.score >= 6).slice(0, 3).map((s) => s.tool);
  } else {
    picks = scored.filter((s) => s.score >= 4).slice(0, 3).map((s) => s.tool);
  }
  // The model sometimes returns a noun phrase ("a survey that...", "my deck to..."): then it reads "I want ...", not "I want to ...".
  const lead = /^(a|an|my|the|our|your|this|it)\b/i.test(iWantTo) ? "I want" : "I want to";
  const goal = iWantTo ? (lead === "I want" ? `have ${iWantTo}` : iWantTo) : "make this project better";

  const noMatch = picks.length === 0;
  if (noMatch) {
    if (!instead)
      instead = exclude.size
        ? "That's everything that fits well. Try asking about a different part of your project."
        : "Nothing in Kitbash fits this closely yet. Try describing the one part you want to improve, like sign-in, a map or a survey.";
    console.log(JSON.stringify({ kitbash: "no-match", text, mode, at: new Date().toISOString() })); // read in Vercel logs
  }

  return Response.json({
    iWantTo,
    lead,
    picks: picks.map(publicTool),
    combined: noMatch ? "" : combinedPrompt(goal, picks),
    noMatch,
    instead,
    related: noMatch ? candidates.slice(0, 3).map(publicTool) : [],
    mode,
  });
}

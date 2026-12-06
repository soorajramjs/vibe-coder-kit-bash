// Shared by the API and the browser: part kinds, the plan shape and the one combined prompt.
// No catalog import here, so the browser bundle stays small.

export type Kind =
  | "core" | "look" | "screens" | "accounts" | "data" | "content" | "ai" | "reminders"
  | "charts" | "payments" | "live" | "learn" | "feedback" | "trust";

// Plain labels people see, with the techy word in brackets so they learn it.
// `base`: search words always added for that kind, so "calm feminine design" still finds design tools.
export const KINDS: Record<Kind, { label: string; tech: string; hint: string; jobs: string[]; base?: string }> = {
  core: { label: "The main feature", tech: "core logic", hint: "the one thing the app exists to do", jobs: [] },
  look: { label: "How it looks", tech: "design", hint: "theme, fonts, icons, a look that isn't generic", jobs: ["make it look good"], base: "look design theme generic ai-made" },
  screens: { label: "Screens and layout", tech: "frontend", hint: "pages, calendar or list views, landing page", jobs: ["build an app faster", "make it look good"], base: "screens layout landing page" },
  accounts: { label: "Sign-in and accounts", tech: "auth", hint: "sign up, log in, Google sign-in", jobs: ["make it production-ready"], base: "sign-in login accounts" },
  data: { label: "Saving people's data", tech: "backend / database", hint: "data that survives a refresh and syncs across devices", jobs: ["make it production-ready", "build an app faster"], base: "save sync database data" },
  content: { label: "Starting data", tech: "datasets / APIs", hint: "lists, facts or live data the app needs", jobs: ["find data"], base: "dataset data api list" },
  ai: { label: "AI features", tech: "models", hint: "chat, speech, images, translation", jobs: ["use open AI models"], base: "model ai" },
  reminders: { label: "Reminders and alerts", tech: "notifications", hint: "push, email or scheduled nudges", jobs: ["make it production-ready"], base: "reminders notifications push email" },
  charts: { label: "Charts and history", tech: "data visualisation", hint: "progress over time, calendars, totals", jobs: ["analyse data", "make it production-ready"], base: "charts progress calendar history" },
  payments: { label: "Taking payments", tech: "billing", hint: "checkout, subscriptions, invoices", jobs: ["make it production-ready"], base: "payments checkout" },
  live: { label: "Putting it online", tech: "hosting", hint: "a link others can open, installable on phones", jobs: ["make it production-ready"], base: "hosting deploy online install phone" },
  learn: { label: "An app like it to learn from", tech: "reference app", hint: "a mature open-source app doing the same thing", jobs: [], base: "reference app tracker" },
  feedback: { label: "Knowing how it's used", tech: "analytics / feedback", hint: "visitors, errors, what users ask for", jobs: ["make it production-ready", "collect consumer voice"], base: "analytics feedback errors users" },
  trust: { label: "Privacy and safety", tech: "security", hint: "privacy policy, consent, keeping secrets safe", jobs: ["make it production-ready"], base: "privacy policy security secrets" },
};

export const KIND_KEYS = Object.keys(KINDS) as Kind[];

export type PlanTool = { id: string; name: string; url: string; effort: string; prompt: string; why: string; what?: string; source?: string };
// For a part with no repo: enough logic that the AI builder makes it properly, not a toy version.
export type BuildSpec = { goal: string; uses: string; steps: string[]; shows: string; done: string };

export type PlanPart = {
  kind: Kind;
  name: string; // for this app, e.g. "Predicting the next period"
  need: string;
  keywords: string[];
  status: "fit" | "closest" | "none";
  tool?: PlanTool;
  why: string; // 2 short sentences, for this app
  shapes: string; // 1 sentence: what changes in the app
  sameAs?: number; // index of the earlier part that already uses this repo
  check?: string; // how to see it works
  task?: string; // what to ask the AI builder to do with this tool, for this app
  build?: BuildSpec;
  diy?: string; // when there is no tool: what to ask the AI builder to build directly
};
export type Question = { q: string; options: string[] };

// Written by the model after the plan is approved: the product half of the brief.
export type Brief = { who: string; stories: string[]; screens: string[]; later: string[] };

export type ClarifyReply = { stage: "clarify"; iWantTo: string; questions: Question[] };
export type PlanReply = { stage: "plan"; iWantTo: string; parts: PlanPart[]; mode: "ai" | "keyword"; note?: string; together?: string };
export type Reply = ClarifyReply | PlanReply;

export const TIME: Record<string, string> = { "click and use": "5 min", "install once": "20 min", "needs setup": "1 hr+" };

// The one prompt, in the shape published guides recommend for AI coding agents (Anthropic's Claude Code best practices,
// Lovable's prompting guide, Cursor's agent guide, GitHub spec-kit): role, context, how to work, numbered build order with
// "done when" for each step, guardrails, how to check, and where to start. Markdown headings travel across every builder.
export function combinedPrompt(iWantTo: string, parts: PlanPart[], extra: { answers?: string[]; together?: string; brief?: Brief } = {}) {
  const goal = iWantTo || "make my project better";
  const link = (u: string) => u.replace(/^https?:\/\//, "");
  const out: string[] = [];
  out.push("# Build brief", "", "## Your role",
    "You are a senior full-stack developer and product designer building this app with me. I'm not a developer, so explain decisions in plain words.");
  out.push("", "## What we're building", `I want to ${goal}.`);
  if (extra.answers?.length) out.push("", "What I've decided so far:", ...extra.answers.map((a) => `- ${a}`));
  const br = extra.brief;
  if (br?.who) out.push("", br.who);
  if (extra.together) out.push("", `How the parts fit together: ${extra.together}`);
  if (br?.stories.length) out.push("", "## What people can do (most important first)", ...br.stories.map((x, i) => `${i + 1}. ${x}`));
  if (br?.screens.length) out.push("", "## Screens", ...br.screens.map((x) => `- ${x}`));
  out.push("", "## How to work with me",
    "1. Read this whole brief first. If anything is unclear, ask me before you assume.",
    "2. Plan before you code: show me your plan for the current part and wait for my OK.",
    "3. Build one part at a time, in the order below. Finish and check each part before starting the next.",
    "4. Where I name an open-source project or model, read its README or model card first and use it instead of writing that part from scratch. If it doesn't fit how the app is built, tell me why and suggest an alternative before changing anything.");
  out.push("", "## Build order");
  parts.forEach((p, i) => {
    const t = p.tool;
    out.push("", `### ${i + 1}. ${p.name}`);
    if (t && p.sameAs !== undefined) {
      out.push(`- Use: ${t.name}, already set up in step ${p.sameAs + 1}.`, `- What it must do: ${p.need.replace(/\.$/, "")}.`);
    } else if (t && p.status !== "none") {
      out.push(`- Use: ${t.name} (${link(t.url)})${t.source === "huggingface" ? ", an open model on Hugging Face" : ""}${p.status === "closest" ? ". This is the closest match, so check it fits first" : ""}`);
      if (p.shapes) out.push(`- Goal: ${p.shapes}`);
      out.push(`- Task: ${partPrompt(p)}`);
      if (p.check) out.push(`- Done when: ${p.check}`);
    } else {
      out.push("- No existing project fits, so build this part directly from this spec.");
      const b = p.build;
      if (b) {
        if (b.goal) out.push(`- Goal: ${b.goal}`);
        if (b.uses) out.push(`- Works from: ${b.uses}`);
        if (b.steps.length) { out.push("- Logic:"); b.steps.forEach((st, k) => out.push(`  ${k + 1}. ${st}`)); }
        if (b.shows) out.push(`- What the user sees: ${b.shows}`);
        if (b.done) out.push(`- Done when: ${b.done}`);
      } else out.push(`- Task: ${p.diy || p.need}`);
    }
  });
  out.push("", "## Rules",
    "- Give the app its own look: a clear type scale, a small colour palette and one consistent icon set. Use plain, flat colours, real icons and layouts designed for this app instead of gradients, glassy cards or emoji.",
    "- Add only the projects named above. Ask me before adding any other library or paid service.",
    "- Design every screen's empty, loading and error states, not just the happy path.",
    "- Keep keys and passwords in environment variables, never in the code.",
    "- Build screens with sample data first, then connect real saved data as its own step.");
  if (br?.later.length) out.push("", "## Not in the first version", "Leave these out for now, even if they seem easy:", ...br.later.map((x) => `- ${x}`));
  out.push("", "## How to check each step",
    "After each part, tell me exactly what to click or open to see it working, and show me proof (what you ran and what happened) before moving on.");
  out.push("", "## Start here", "Read the brief, ask me any questions you have, then show me your plan for part 1 only.");
  return out.join("\n");
}

// One part's own prompt: the instruction written for this app, else the tool's stock prompt.
export function partPrompt(p: PlanPart) {
  if (!p.tool) return p.diy || p.need;
  if (!p.task) return p.tool.prompt;
  const link = p.tool.url.replace(/^https?:\/\//, "");
  const task = p.task.split(p.tool.id).join(p.tool.name); // the model sometimes writes the internal id
  return task.includes(link) || task.includes(p.tool.name) ? task : `${task.replace(/\.$/, "")} (use ${p.tool.name}: ${link}).`;
}

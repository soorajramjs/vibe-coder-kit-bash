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

export type PlanTool = { id: string; name: string; url: string; effort: string; prompt: string; why: string };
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
  task?: string; // what to ask the AI builder to do with this tool, for this app
  build?: BuildSpec;
  diy?: string; // when there is no tool: what to ask the AI builder to build directly
};
export type Question = { q: string; options: string[] };

export type ClarifyReply = { stage: "clarify"; iWantTo: string; questions: Question[] };
export type PlanReply = { stage: "plan"; iWantTo: string; parts: PlanPart[]; mode: "ai" | "keyword"; note?: string };
export type Reply = ClarifyReply | PlanReply;

export const TIME: Record<string, string> = { "click and use": "5 min", "install once": "20 min", "needs setup": "1 hr+" };

export function combinedPrompt(iWantTo: string, parts: PlanPart[]) {
  const goal = iWantTo || "make my project better";
  const out: string[] = [];
  out.push(`I want to ${goal}. I'm not a developer, so explain each step in plain words.`);
  out.push(
    "",
    "I've split it into parts. Where I name an open-source project, read its README first, then use it (or follow how it does things) instead of writing that part from scratch. If one doesn't fit how my app is built, tell me why and suggest the closest alternative before changing anything. Where I name no project, build that part directly.",
    "",
  );
  parts.forEach((p, i) => {
    const t = p.tool;
    if (t && p.sameAs !== undefined) {
      out.push(`${i + 1}. ${p.name}: covered by step ${p.sameAs + 1} (${t.name}). Make sure it also does this: ${p.need.replace(/\.$/, "")}.`);
    } else if (t && p.status !== "none") {
      out.push(`${i + 1}. ${p.name}: ${t.name} (${t.url.replace(/^https?:\/\//, "")})${p.status === "closest" ? " [closest match: check it fits first]" : ""}`);
      if (p.shapes) out.push(`   Goal: ${p.shapes}`);
      out.push(`   Do this: ${partPrompt(p)}`);
    } else {
      out.push(`${i + 1}. ${p.name} (no project for this, build it directly)`);
      const b = p.build;
      if (b) {
        if (b.goal) out.push(`   End goal: ${b.goal}`);
        if (b.uses) out.push(`   Works from: ${b.uses}`);
        if (b.steps.length) { out.push("   How it should work:"); b.steps.forEach((st) => out.push(`   - ${st}`)); }
        if (b.shows) out.push(`   What the user sees: ${b.shows}`);
        if (b.done) out.push(`   Done when: ${b.done}`);
      } else out.push(`   Do this: ${p.diy || p.need}`);
    }
  });
  out.push(
    "",
    "Keep it free of the generic AI look: no purple-blue gradients, glassy cards, emoji icons or stock dashboard layouts. Every screen should look designed for this app.",
    "",
    "Work one part at a time, in this order. Before each part, tell me what you'll change and wait for my OK. After each part, tell me how to check it works.",
  );
  return out.join("\n");
}

// One part's own prompt: the instruction written for this app, else the tool's stock prompt.
export function partPrompt(p: PlanPart) {
  if (!p.tool) return p.diy || p.need;
  if (!p.task) return p.tool.prompt;
  const link = p.tool.url.replace(/^https?:\/\//, "");
  return p.task.includes(link) ? p.task : `${p.task.replace(/\.$/, "")} (use ${p.tool.name}: ${link}).`;
}

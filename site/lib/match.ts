import { JOBS, tools, type Tool } from "./catalog";

// Keyword shortlist. Code decides which tools are candidates; the model only ranks among them.
const STOP = new Set(
  "the and for with want need how can make made build built app use using into from that this my our your get some more better tool tools its it's i'm have has but just like also what when where who will would should could does dont don't about there their them they then than very really".split(" "),
);
const SYN: Record<string, string[]> = {
  website: ["site", "website", "web"], site: ["site", "website"], down: ["down", "uptime", "outage", "breaks"],
  breaks: ["breaks", "down", "errors", "crash"], users: ["users", "people", "visitors"], friends: ["friends", "people", "users", "others"],
  online: ["online", "hosting", "host", "link", "deploy"], laptop: ["online", "hosting", "deploy"],
  slides: ["slides", "deck", "presentation", "pptx"], deck: ["deck", "slides", "presentation"], ppt: ["deck", "slides", "pptx"],
  survey: ["survey", "form", "questions", "replies"],
  map: ["map", "maps", "location", "coordinates"], outlets: ["outlets", "stores", "shops", "locations"],
  hindi: ["hindi", "indian", "indic"], tamil: ["tamil", "indian", "indic"], voice: ["voice", "speech", "audio", "tts"],
  login: ["sign-in", "login", "auth", "accounts"], payments: ["payments", "checkout", "pay", "billing"],
  chatbot: ["chatbot", "chat", "assistant", "documents"], game: ["game", "games", "pixel"], podcast: ["podcast", "audio", "voice"],
  generic: ["generic", "ai-made", "look", "design", "theme"], ugly: ["look", "design", "theme"], messy: ["clean", "look", "map"],
  book: ["booking", "bookings", "appointments", "schedule"], books: ["booking", "bookings", "appointments", "schedule"],
  booking: ["booking", "bookings", "appointments", "schedule"], appointment: ["appointments", "booking", "schedule"],
  talk: ["speak", "voice", "language", "translate"], speak: ["speak", "voice", "language", "translate"],
  language: ["language", "languages", "translate", "translation"], translate: ["translate", "translation", "languages"],
  pitch: ["deck", "slides", "presentation"], presentation: ["presentation", "slides", "deck"],
  replies: ["survey", "form", "replies", "responses", "feedback"], answer: ["survey", "form", "responses"],
};

const tokens = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Light stemming so "astrology" also finds "astrological", "podcast" finds "podcasting", "speech" finds "speeches".
const stem = (w: string) => {
  const s = w.toLowerCase().replace(/(ically|ical|ies|ing|ers|er|ed|es|ic|al|y|s)$/, "");
  return s.length >= 4 ? s : w.toLowerCase();
};
const hit = (field: string, alts: string[]) =>
  alts.some((a) => (a.includes(" ") || a.includes("-") ? new RegExp(`\\b${esc(a)}`, "i") : new RegExp(`\\b${esc(stem(a))}\\w*`, "i")).test(field));

export type Scored = { tool: Tool; score: number };

export function shortlist(text: string, limit = 25): Scored[] {
  const groups = tokens(text).map((w) => SYN[w] ?? [w]);
  if (!groups.length) return [];
  const scored = tools.map((tool) => {
    const useWhen = tool.useWhen.join(" ");
    const jobs = tool.jobs.join(" ") + " " + JOBS.filter((j) => tool.jobs.includes(j.key)).map((j) => j.label).join(" ");
    let score = 0;
    for (const g of groups) {
      if (hit(useWhen, g)) score += 3;
      if (hit(jobs, g)) score += 2;
      if (hit(tool.name, g)) score += 2;
      if (hit(tool.why + " " + tool.what, g)) score += 1;
    }
    return { tool, score };
  });
  return scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score).slice(0, limit);
}

export function combinedPrompt(goal: string, picks: Tool[], forNeeds: (string | undefined)[] = []) {
  const lines = picks.map((t, i) => `${i + 1}. ${forNeeds[i] ? `For ${forNeeds[i].replace(/\.$/, "")}: ` : ""}${t.prompt}`);
  return (
    `I'm working on a project and I want to ${goal}. Help me with these ${picks.length} things, one at a time, and explain each step in plain words:\n\n` +
    lines.join("\n") +
    `\n\nBefore changing anything, tell me what you'll do and wait for my OK.`
  );
}

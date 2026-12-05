import toolsData from "@/data/tools.json";

export type Tool = {
  id: string;
  repo: string;
  name: string;
  part: string;
  url: string;
  tryUrl: string | null;
  lane: string;
  type: string;
  what: string;
  why: string;
  jobs: string[];
  useWhen: string[];
  effort: "click and use" | "install once" | "needs setup" | string;
  prompt: string;
  promptIsDraft: boolean;
  pairsWith: string[];
  license: string;
  source: "github" | "huggingface";
};

export const tools = toolsData as Tool[];

// Jobs as people say them. Order = order on the home page.
export const JOBS: { key: string; slug: string; label: string; blurb: string }[] = [
  { key: "make it production-ready", slug: "ready-for-people", label: "Make it ready for other people", blurb: "Hosting, sign-in, analytics, alerts, feedback: what takes a project from \"works for me\" to \"works for everyone\"." },
  { key: "collect consumer voice", slug: "customer-voice", label: "Hear what customers say", blurb: "Surveys, interviews, Reddit and YouTube comments: listening to real people at scale." },
  { key: "find data", slug: "find-data", label: "Find data", blurb: "Public datasets and checked directories you can download or browse." },
  { key: "analyse data", slug: "spreadsheets", label: "Make sense of a spreadsheet", blurb: "Explore, clean and chart data without formulas or code." },
  { key: "map locations", slug: "maps", label: "Put things on a map", blurb: "Plot points, see clusters, turn coordinates and pincodes into places." },
  { key: "make slides and visuals", slug: "decks", label: "Make a deck look good", blurb: "Deck makers, diagrams, charts and visuals that don't look generic." },
  { key: "make it look good", slug: "look-and-feel", label: "Give an app character", blurb: "Themes, icons, fonts, effects and design rules against the AI-made look." },
  { key: "use open AI models", slug: "open-models", label: "Add open AI models", blurb: "Speech, voice, translation, images and small language models you can run for free." },
  { key: "automate routine work", slug: "automate", label: "Automate the boring bits", blurb: "Visual automations, scheduling, text shortcuts and file tidying." },
  { key: "make podcasts and content", slug: "podcasts-video", label: "Make a podcast or video", blurb: "Podcast makers, voices, captions, recording and editing." },
  { key: "study a brand or market", slug: "brands-markets", label: "Study a brand or market", blurb: "Teardowns, AI-search visibility, prices and category data." },
  { key: "run field audits", slug: "field-audits", label: "Run a field audit", blurb: "Offline survey apps, photo audits and labelling." },
  { key: "try AI apps", slug: "ai-apps", label: "Try AI apps", blurb: "Open AI apps worth using, or borrowing ideas from." },
  { key: "extend Claude", slug: "ai-builder-skills", label: "Give your AI builder new skills", blurb: "Skills, connectors and plugins that make your AI builder do more." },
  { key: "make games", slug: "games", label: "Make a game", blurb: "No-code engines, pixel art, effects and free game assets." },
  { key: "build an app faster", slug: "build-faster", label: "Build faster", blurb: "Starters, references and shortcuts for common kinds of projects." },
];

export const jobBySlug = (slug: string) => JOBS.find((j) => j.slug === slug);
export const toolsForJob = (key: string) => tools.filter((t) => t.jobs.includes(key));
export const toolById = (id: string) => tools.find((t) => t.id === id);
export const jobLabel = (key: string) => JOBS.find((j) => j.key === key)?.label ?? key;

export const EFFORT: Record<string, string> = {
  "click and use": "Fits in 5 minutes. Runs in your browser or a free plan.",
  "install once": "Fits in about 20 minutes. One install.",
  "needs setup": "Needs an hour or more of setup, done with your AI builder.",
};

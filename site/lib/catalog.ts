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

// Short time labels shown on every tool, instead of internal part codes.
export const TIME: Record<string, string> = { "click and use": "5 min", "install once": "20 min", "needs setup": "1 hr+" };

// "Do it in 10 minutes": small upgrades almost any project can take today.
export const QUICK: { id: string; title: string; result: string }[] = [
  { id: "nisrulz-app-privacy-policy-generator", title: "Add a privacy policy", result: "A proper privacy page, which app stores and Google sign-in ask for." },
  { id: "googlechromelabs-squoosh", title: "Make your pages load faster", result: "Images a fraction of their size, so your site stops feeling slow." },
  { id: "realfavicongenerator-realfavicongenerator", title: "Give your app its own icon", result: "Your logo in browser tabs, bookmarks and phone home screens." },
  { id: "umami-software-umami", title: "See who uses your project", result: "Daily visitors and popular pages, without Google tracking anyone." },
  { id: "formbricks-formbricks", title: "Ask your users what they think", result: "A short feedback form inside your app, with answers you keep." },
  { id: "keplergl-kepler-gl", title: "Turn locations into a map", result: "A clean, filterable map from any spreadsheet with latitude and longitude." },
  { id: "pwa-builder-pwabuilder", title: "Put it on people's home screens", result: "Your web app installs like a real phone app, with its own icon." },
  { id: "kubai087-kubai-icons", title: "Swap emoji for real icons", result: "One matching icon set instead of emoji, the quickest way to look less AI-made." },
  { id: "meodai-farbvelo", title: "Pick a fresh colour palette", result: "A new set of colours in one click, so you skip the default purple-blue." },
  { id: "binwiederhier-ntfy", title: "Get a ping on your phone", result: "A phone alert when someone signs up or something breaks." },
  { id: "mdn-mdn-http-observatory", title: "Get a security grade", result: "A simple grade for your site and a short list of settings to turn on." },
  { id: "microsoft-accessibility-insights-web", title: "Check it works for everyone", result: "Find what blocks people using screen readers or with poor eyesight." },
];

export const EFFORT: Record<string, string> = {
  "click and use": "Fits in 5 minutes. Runs in your browser or a free plan.",
  "install once": "Fits in about 20 minutes. One install.",
  "needs setup": "Needs an hour or more of setup, done with your AI builder.",
};

// "Arctic Shift: an archive of…" -> "An archive of…" (the name is already the heading).
const stripName = (what: string) => {
  const i = what.indexOf(": ");
  return i > 0 && i < 40 ? what.charAt(i + 2).toUpperCase() + what.slice(i + 3) : what;
};

// Slim list for the browse page (no long descriptions), quickest first.
const ORDER: Record<string, number> = { "click and use": 0, "install once": 1, "needs setup": 2 };
export type SlimTool = { id: string; name: string; what: string; why: string; prompt: string; effort: string; jobs: string[]; source: string; find: string };
export function browseData() {
  const list: SlimTool[] = [...tools]
    .sort((a, b) => (ORDER[a.effort] ?? 3) - (ORDER[b.effort] ?? 3))
    .map((t) => ({
      id: t.id, name: t.name, what: stripName(t.what), why: t.why, prompt: t.prompt, effort: t.effort, jobs: t.jobs, source: t.source,
      find: `${t.name} ${t.repo} ${t.what} ${t.why} ${t.useWhen.join(" ")} ${t.jobs.join(" ")}`.toLowerCase(),
    }));
  return { tools: list, topics: JOBS.map((j) => ({ key: j.key, slug: j.slug, label: j.label, blurb: j.blurb })) };
}

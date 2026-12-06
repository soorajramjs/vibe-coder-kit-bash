// Shared by the API (shortlists) and the browser (Browse search): stop words, synonyms and light stemming.
// No catalog import here, so the browser bundle stays small.
export const STOP = new Set(
  "turn convert into the and for with want need how can make made build built app use using into from that this my our your get some more better tool tools its it's i'm have has but just like also what when where who will would should could does dont don't about there their them they then than very really".split(" "),
);
export const SYN: Record<string, string[]> = {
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
  mobile: ["mobile", "phone", "install", "app store", "play store", "android", "iphone", "pwa"],
  phone: ["phone", "mobile", "install", "android", "iphone"], phones: ["phone", "mobile", "install"],
  android: ["android", "play store", "phone", "pwa"], ios: ["iphone", "app store", "phone", "pwa"], iphone: ["iphone", "app store", "phone"],
  webapp: ["web app", "website", "pwa", "site"], web: ["web", "website", "site", "browser"],
  offline: ["offline", "pwa", "install"], install: ["install", "installable", "home screen", "pwa"],
  desktop: ["desktop", "windows", "mac"], search: ["search", "find", "typo"], icons: ["icons", "icon"],
  emails: ["email", "emails", "newsletter"], email: ["email", "emails"], reminders: ["reminder", "reminders", "notification", "schedule"],
  analytics: ["analytics", "visitors", "traffic"], visitors: ["visitors", "analytics", "traffic"],
  signin: ["sign-in", "login", "auth", "accounts"], accounts: ["accounts", "sign-in", "login", "auth"],
  database: ["database", "data", "save", "sync", "backend"], backend: ["backend", "database", "server"],
};

export const tokens = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Light stemming so "astrology" also finds "astrological", "podcast" finds "podcasting", "speech" finds "speeches".
export const stem = (w: string) => {
  const s = w.toLowerCase().replace(/(ically|ical|ies|ing|ers|er|ed|es|ic|al|y|s)$/, "");
  return s.length >= 4 ? s : w.toLowerCase();
};
export const hit = (field: string, alts: string[]) =>
  alts.some((a) => (a.includes(" ") || a.includes("-") ? new RegExp(`\\b${esc(a)}`, "i") : new RegExp(`\\b${esc(stem(a))}\\w*`, "i")).test(field));

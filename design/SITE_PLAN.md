# Site plan (draft 2)

## The gist (Sooraj's words, condensed)
A non-technical person who builds with Claude Code can only do so much with Claude Code alone. Combined with GitHub
repos and Hugging Face open models, they get inspiration for what to build and get better at building, without coding.

## Positioning (Sooraj, 5 Dec)
Not "we help you build". **We help you build better**: take a hobby project made with Claude Code and make it more
professional, closer to production-ready, solving a real problem, using the best open-source resources.
The bigger problem: prompting tools follow instructions but don't tell you a better, proven open-source tool already
exists. We go the extra mile: describe the project, get the right tools, each with a ready prompt that works in any AI
builder (Claude Code, Cursor, Antigravity...). Copy never ties the site to one AI tool.
Hero line in the sketch: "Your AI writes what you ask for. We show you what to ask for."
Catalog field to add: `prompt` (tool-agnostic wording, not "Claude").
Current sketch: `site-sketch.html` (instruction-sheet look, chat-first hero, byline "by Sooraj Ram" next to the name).

## What the site is
A guide to open-source tools and open models for people who build with Claude Code and don't write code.
- Sorted by what you're building (the 14 jobs), never by programming language or topic.
- **Every tool comes with the message to paste into Claude Code** to set it up or use it. This is the core feature:
  it turns "there's a repo for that" into something a non-coder can act on in one step.
- Recipes chain 2-3 tools into one job (from `pairs_with`).
- Checked by hand: no coding agents, no fake installers, honest effort ("5 minutes in the browser", "one installer").

## The chat ("Tell us what you're building")
The hero is a box where a visitor describes their build in their own words. Powered by the Inference Switchboard
(`D:\Musings\inference-switchboard`, free provider tiers, OpenAI-compatible).
1. **Rewrite:** a server route sends the text to the switchboard's `json` lane with the 14 jobs. It returns
   `{"i_want_to": "put my outlets on a map and see where sales cluster", "job": "map locations", "keywords": [...]}`.
2. **Shortlist in code, rank with AI:** code scores catalog tools on job + keywords against `use_when`, `public_why`
   and `jobs` (same idea as `radar.py find`) and keeps the top ~25. The switchboard then picks the best 3 **by ID from
   that shortlist only**; code throws away any ID not on it, so the model can never invent a repo. Keyword search alone
   was too loose in testing (ties between near-matches), which is why the ranking step is there.
3. **Show:** the "I want to…" line, the top 2-3 parts, each with its Claude Code message.
4. **No good match** (score below a floor): "No part in the kit does this yet. Worth building instead: …", a
   suggestion built from 2-3 real catalog tools (second small `smart`-lane call, given only real tool names), or a
   recipe that's close. Every no-match is logged, so the radar knows what people want that the kit lacks.
- **Guardrails:** switchboard key stays server-side (Vercel env); per-visitor rate limit and daily app cap (the
  switchboard already has both); a friendly "busy, try the list below" when it returns 503; input capped at ~300 chars.
- **Fallback when AI is down:** plain keyword match on the same scoring, so the box still works.

## Name (2-3 syllables) — still open
Shortlist in the conversation; "Kitbash" is the working name in the sketch.

## Two directions (rough, in this folder)
- `kitbash.html`: model-kit instruction sheet. Tools are parts on a sprue (A1, A2...), recipes are numbered assembly
  steps, the Claude Code message is the "glue". Cool white, ink, kit-grey plastic, one instruction blue, glue yellow.
  Saira Condensed + Atkinson Hyperlegible (chosen for readability by non-technical readers).
- `fieldkit.html`: naturalist's field guide. Tools are species, jobs are habitats with their own ink colour,
  "Spot it when" and "How to handle it" (the Claude message) on every entry. Phosphor icons (from the catalog).
  Besley + Work Sans on lichen green.

Both were planned against Anthropic's frontend-design skill (its list of AI-made tells), unprompted's anti-slop
filter, and Taste Skill's "ground it in the subject" approach, all in the radar catalog.

## Needed before build
- New catalog field `claude_prompt`: the paste-into-Claude-Code message, public wording, for every tool.
- Hugging Face: add Spaces and open models as a source (a new lane, or a "model" type inside lanes).
- Public rewrite of the few `first_try` lines that mention FMCG or personal projects.

## Data and build
Static Next.js (App Router, TypeScript) inside `D:\Musings\repo-radar`, reading `catalog/repos.json` public fields only
(never `why_for_you`, `notes`, `status`). No database, login, AI or keys. Sooraj pushes with GitHub Desktop; Vercel rebuilds.

## The one number
Prompt copies per visitor: are people taking a tool into Claude Code? (Second: the no-match log, as a to-research list.)

# Kitbash

**by Sooraj Ram**

Your AI writes what you ask for. Kitbash shows you what to ask for.

Describe what you're building in your own words. Kitbash finds the proven open-source tools and open models that would
make it better, and hands you a prompt for each one, ready to paste into Claude Code, Cursor, Antigravity or any AI builder.

## Why
AI builders follow instructions well, but they rarely tell you that a better, tested open-source tool already exists for
the part you're making. That gap is the extra mile between a hobby project that works and one other people can rely on.

## How it works
1. **Ask:** the Step 1 box takes a plain description ("my habit tracker only works on my laptop").
2. **Match:** code shortlists tools from the catalog by keywords. The Inference Switchboard rewrites the ask as an
   "I want to..." sentence and picks the best 3 **from that shortlist only**; any other ID is thrown away, so it can't invent tools.
3. **Paste:** each tool comes with its own prompt, plus one combined prompt with a single Copy button.
4. **No good match:** a "worth building instead" suggestion, and the request is logged so the radar knows what's missing.

## Features
- 16 jobs to browse ("Make it ready for other people", "Hear what customers say", "Put things on a map"...)
- A page for every tool: what it is, when to use it, effort, licence, links, prompt, what it pairs with
- Typing animation in the prompt box and starter questions
- Fully static except the chat API; no database, no login

## Data
The site reads `../catalog/repos.json` (the Repo Radar catalog) at build time through `scripts/export-catalog.mjs`, which
keeps **public fields only**. Personal fields (`why_for_you`, `first_try`, `notes`, `status`) never reach the site.
Tools without a written `prompt` get a plain draft prompt until one is written.

## Run it
```
npm install
npm run dev        # http://localhost:3000 (exports the catalog first)
npm run build
```
Optional: copy `.env.example` to `.env.local` and fill in the switchboard URL and app key. Without them the chat uses keyword matching.

## Deploy (Vercel)
Import the repo, set **Root Directory** to `site`, keep "Include files outside the root directory" on (the build reads
`../catalog`), and add `SWITCHBOARD_URL` and `SWITCHBOARD_KEY` as environment variables.

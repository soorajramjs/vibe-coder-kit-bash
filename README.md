<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.svg">
    <img src="docs/assets/banner-light.svg" alt="Kitbash by Sooraj Ram: your AI writes what you ask for, Kitbash shows you what to ask for" width="100%">
  </picture>
</p>

<p align="center">
  <a href="https://kitbash-bice.vercel.app"><img src="https://img.shields.io/badge/live-kitbash--bice.vercel.app-2350c8?style=flat-square" alt="Live site"></a>
  <img src="https://img.shields.io/badge/tools-306%20hand--checked-1b1e23?style=flat-square" alt="306 hand-checked tools">
  <img src="https://img.shields.io/badge/Next.js-16-1b1e23?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 16">
  <img src="https://img.shields.io/badge/AI%20spend-%E2%82%B90-2f8a3c?style=flat-square" alt="AI spend: zero">
</p>

<p align="center">
  <b>Your AI writes what you ask for. Kitbash shows you what to ask for.</b><br>
  Describe your project in plain words. Get the proven open-source tools that make it better, each with a prompt ready to paste.
</p>

<p align="center">
  <a href="https://kitbash-bice.vercel.app">Try it</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#repo-radar">Repo Radar</a> ·
  <a href="docs/setup.md">Setup guide</a>
</p>

<br>

## What is this

A lot of people now build apps with Claude Code, Cursor or Antigravity without writing code themselves. The AI does exactly what it's told. What it rarely says is: *"a free, proven tool for this already exists, and it's better than what I'm about to write."*

Kitbash fills that gap. You describe what you're building, like *"my habit tracker only works on my laptop, I want friends to use it."* Kitbash reads it as **"I want to make my habit tracker ready for other people"** and suggests the right tools: free hosting, private analytics, a feedback board. Each one comes with a prompt you paste straight into your AI builder.

It's for people with hobby projects who want to go the extra mile: from *works for me* to *something other people can rely on*.

## Why I built it

I'm not a developer. I build with Claude Code, and the biggest jumps in quality never came from better prompts. They came from finding the right open-source tool or open model at the right moment: Hugging Face for free models, a design kit for a better look, a public-API list for data.

That discovery was luck. Kitbash makes it a habit: a hand-checked catalog, sorted by what you want to do, not by programming language.

## Caveats

- **Hand-picked, not complete.** 306 tools today (279 on GitHub, 27 on Hugging Face). If nothing fits, Kitbash says so and suggests something worth building instead.
- **Free AI models vary.** Picks are ranked by free model tiers through the Inference Switchboard, so the same question can get slightly different picks. Code makes the shortlist, so the AI can never suggest a tool that isn't in the catalog.
- **"5 minutes" means for a non-coder with an AI builder.** Tools marked "1 hr+" need a server or more setup.
- **Some tools have conditions.** Scrapers for big platforms are for personal research only, and a few licences need credit (AGPL, CC-BY). Each tool's page says so.

## How it works

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/how-it-works-dark.svg">
    <img src="docs/assets/how-it-works-light.svg" alt="You describe your project, Kitbash shortlists and picks tools, you paste one prompt per tool; Repo Radar keeps the catalog fresh" width="100%">
  </picture>
</p>

1. **You describe it.** In plain words, on the home page or the plan page. If something important is missing (who uses it, phone or computer, private data), I ask up to 3 quick questions you answer with a tap, or skip.
2. **I split it into parts.** The switchboard breaks the app into building blocks, without seeing any tools, so your goal is never bent to fit them: the main feature, how it looks, screens, saving data, sign-in, reminders, going live, and so on.
3. **I check the catalog for each part.** Code shortlists tools per part; the switchboard picks one per part, by ID, from that list only, and marks it a real fit or only the closest thing. The main feature never gets a "closest". If nothing fits, I say "no repo I trust" and tell your AI builder to build that part directly.
4. **You paste one prompt.** Each part shows its repo, two lines on why it matters for your app and one on how it shapes it. Below them sits one prompt that holds every part, in order. You can swap the repo for any part, or ask for only quick ones.

## What you get

| | |
|---|---|
| **A plan, not a list** | Your app broken into parts (design, data, sign-in, reminders…), each with a repo or an honest "none" |
| **One prompt for everything** | Every part in order, each with its repo link, goal and a task written for your app |
| **Quick questions first** | Up to 3 tap-to-answer questions when the ask is vague, always skippable |
| **No invented or stretched repos** | The AI ranks a code-made shortlist; anything else it returns is thrown away. Weak fits are labelled "closest I have" |
| **Swap any part** | "Show another option" re-checks one part without redoing the plan |
| **Browse with a filter that stays put** | All tools on one page; topic, time and search stick under the header while you scroll |
| **A page for every tool** | What it is, when to use it, time to set up, licence, links, the prompt, and what it works well with |
| **Honest time labels** | 5 min, 20 min or 1 hr+ on every tool, so you know what you're signing up for |
| **Zero spend** | Static pages plus one route on free AI tiers. No database, no login |

## Repo Radar

Repo Radar keeps Kitbash fresh. Every Monday, Wednesday and Friday it:
1. searches GitHub for repos created in the last 90 days, plus a few proven older ones
2. reads each README and keeps only tools that pass the filter in [`profile.md`](profile.md): useful without real coding, no coding agents, no fake installers
3. adds the picks to the catalog, prompts included

It also emails a short digest to its owner. The site rebuilds from the catalog on the next push.

```bash
python radar.py find survey      # search the catalog
python radar.py jobs             # tools per topic
python radar.py mark <repo> useful "note"
```

## Run it locally

You need Node 22+ and Python 3.11+.

```bash
cd site
npm install
npm run dev        # http://localhost:3000, exports the catalog first
```

Without switchboard settings the chat uses keyword matching only. The [setup guide](docs/setup.md) covers the switchboard key, Vercel and the radar.

## Files that matter

| File | What it holds |
|---|---|
| [`catalog/repos.json`](catalog/repos.json) | Every tool: what it is, why, topics, when to use it, time, prompt. The source of truth |
| [`profile.md`](profile.md) | The filter: topics, gates, picking rules |
| [`site/`](site) | The Kitbash website (Next.js). [`scripts/export-catalog.mjs`](site/scripts/export-catalog.mjs) copies public fields only |
| [`site/app/api/match/route.ts`](site/app/api/match/route.ts) | The chat: shortlist in code, rank with the switchboard |
| `radar.py`, `scout.py`, `render_email.py` | Repo Radar: catalog commands, fresh-repo search, the email |
| [`RUN_GUIDE.md`](RUN_GUIDE.md) | Step by step for each scheduled radar run |

## License

Not decided yet; the repo is private for now. The tools Kitbash points to each keep their own licence, shown on their page.

# Repo Radar: interest profile

This file is the filter. Every pick must pass it. Trending is a weak signal *inside* these lanes, never a reason on its own.

## Who it's for
A non-technical builder who ships small consumer apps and games with Claude Code, uses open models on Hugging Face,
and works around consumers, brands and FMCG. Wants exposure to useful repos, not a firehose.

## The six lanes
| Lane | Counts | Doesn't count |
|---|---|---|
| **a. Data collection** | New ways to gather consumer voice and market data: survey tools, review/comment readers, scrapers with a UI or a one-line install, research spreadsheets | Scraping SDKs, anti-bot/stealth browsers, proxy tools |
| **b. Public datasets** | Datasets or checked directories that explain consumers, prices, households, categories, India | ML benchmarks, model-training corpora |
| **c. Design themes** | Ready-made looks with character for tools and games: themes, asset packs, effects, anti-"AI look" design rules. **Priority: slide and deck themes** (PPT templates, deck design systems, chart styling that makes presentations look crafted) | Generic SaaS component kits, UI kits for one programming language |
| **d. Consumer AI apps** | AI apps a normal person would use, to use or to borrow ideas from | Coding agents, agent swarms, agent frameworks, model runtimes |
| **e. Consumer and FMCG** | Brand, marketing, shopper and retail tools; marketing measurement; category data | Enterprise ERP/CRM plumbing |
| **f. Plug-and-play trending** | Hot repos with an installer, browser version or extension. Also: documents to clean text (PDF to Markdown), free AI/API building blocks (lists of free model tiers) | Anything trending that fails the gates below |
| **g. Analyse data without code** | Drag-and-drop explorers for CSV/Excel, no-code dashboards, spreadsheet-databases, simple forecasting with a UI (cohorts, repeat, churn, velocity) | Data-engineering pipelines, BI that needs a data team |
| **h. Field and retail ops** | Offline/GPS survey apps for field teams, photo and shelf audit tools, image labelling with a UI, panel and sampling management | Enterprise retail ERP |
| **i. Maps and location** | Plot points from lat-long, turn coordinates into area/city/state, catchments and territories, India pincode/district data | GIS developer libraries |
| **j. Automate routine work** | Workflow automation with a visual builder, email/newsletter and scheduling tools, inbox and Slack helpers | Agent swarms, coding agents |
| **k. Make content** | Podcast makers (NotebookLM-style), local text-to-speech, captions and short video, newsletter publishing | Model-training code |
| **m. Make it production-ready** | What takes a hobby project to something others can rely on: free hosting, simple backends/databases, sign-in, payments, sending email, uptime and error alerts, analytics, SEO and speed checks, accessibility, security scans, backups, privacy/legal pages, changelogs | Enterprise infra, Kubernetes, anything needing a DevOps person |
| **n. Open models and AI parts** | Hugging Face models and Spaces, local model apps, ready AI parts (speech, OCR, image, embeddings, search over your documents) a non-coder can add through an AI builder. Hugging Face entries use `hf:owner/name` | Model-training code, research benchmarks |
| **l. Extend Claude** | Skills, connectors (MCP), plugins and curated lists a non-coder can install | Agent frameworks, coding-agent harnesses |

**Sharpened focus inside lanes:** a. social listening (Reddit, Instagram, YouTube) is a priority; b. includes company and startup financials (DRHPs, funding, listed-company data).

## The three gates (all must pass)
1. **Lane fit:** belongs clearly to one lane above.
2. **Usable within a week without real coding:** browser version, installer, downloadable file, copy-in theme,
   or something Claude Code can install for you in one go. Tag the effort honestly.
3. **Hard no-list:** coding agents, agent swarms, IDEs, frameworks, operating systems, developer CLIs, dev infra.
   Also never: repos offering "Pro"/cracked installers of paid software (a common malware pattern), anti-detect or
   CAPTCHA-bypass tools, and anything that looks up private people.

## Picking rules
- **10-15 per run at most. Fewer is fine.** No padding to reach a number. An empty lane says so.
- **Split:** about 80% created in the last 3 months, about 20% older "evergreen" repos that are still the best at what they do.
- **No repeats:** check `python radar.py seen` before picking. A repo is shown once, ever.
- **Quality floor for fresh repos:** a real README, updated in the last month, and either meaningful stars or a
  clearly working demo. Low stars are fine only when the fit is unusually exact; say so.
- **The "why for you" line must be specific:** tie it to a lane interest or a current project. If no specific line
  can be written, the repo doesn't make the cut.
- **Every pick also gets** (for the public site later):
  - `public_why`: the same reason with no personal projects in it, for any non-technical builder
  - `jobs`: one or more "I want to..." jobs from the fixed list (`python radar.py jobs`)
  - `pairs_with`: other radar repos it chains with in a recipe (can be empty)
  - `prompt`: 1-2 sentences the visitor pastes into ANY AI builder to set up or use the tool for their project. Includes the
    tool's name and short link in brackets, never names a specific AI tool, never mentions personal projects

## Each email
1. **Try this one today (10 min)** at the top: exactly one pick from this run, chosen because it fits what's being
   built right now (check which `D:\Musings` project changed most recently) and has a first step that truly takes
   about 10 minutes. Record it with `python radar.py today <owner/repo>`.
2. The picks, grouped by lane.
3. **Back from the shelf** (only if `python radar.py stale` lists something): at most one older untouched pick that fits
   this week's work, then `python radar.py resurfaced <owner/repo>`. A pick resurfaces once, never twice.
4. Every second email: one line of "your radar so far" (picked, tried, useful, lanes most skipped).
5. "Considered and left out" in one line.

## Current projects (for "why for you" lines)
- **last-bencher**: school-desk nostalgia game
- **notice-period**: quit, find a job in 90 days, survive office politics
- **frontrow**: stand-up sets and crowdwork with comedy personas
- **anasasis**: song-flow research
- **soulscape**, **claude-coach**, **no-fluff**: other musings
- The Daily Reader: a digest built on a selection standard, the same shape as this radar

## Learning from feedback
`python radar.py mark <owner/repo> tried|useful|skip "note"`. Lanes full of skips get a stricter gate next run.
Repos similar to "useful" ones get a closer look.

# Repo Radar

A filtered digest of GitHub repos for a non-technical builder: 10-15 sharp picks per run, never repeated,
chosen by interest (`profile.md`), not by what's trending. Every pick is also kept in a searchable catalog
so it can be found again while building.

## Files
| File | What it is |
|---|---|
| `profile.md` | The filter: six lanes, three gates, picking rules. Edit this to change what gets picked. |
| `catalog/repos.json` | Source of truth: every repo ever picked, with lane, why, "use when", effort and your status |
| `catalog/REPOS.md` | Readable catalog grouped by lane (generated) |
| `catalog/repos.csv` | Same, for Excel (generated) |
| `digests/YYYY-MM-DD.md` | Each run's digest as sent |
| `radar.py` | Adds picks, refuses repeats, searches, marks status |
| `scout.py` | Finds fresh candidates (keyless GitHub search) into `data/` |
| `render_email.py` | Turns a run file into the Outlook email + Markdown copy |
| `RUN_GUIDE.md` | Step-by-step for each scheduled run (Mon/Wed/Fri) |
| `design/` | Site plan and layout sketches |
| `site/` | **Kitbash**, the public site (Next.js). Reads public fields from `catalog/repos.json` at build. See `site/README.md` |

**Privacy:** `catalog/repos.json` holds personal fields (`why_for_you`, `notes`, `status`). The site never shows them, but
anyone can read them if this GitHub repo is public. Keep the repo private (Vercel deploys private repos fine).

## Commands
```
python radar.py find pixel game          # search while building
python radar.py mark jdan/98.css useful "used in last-bencher"
python radar.py seen                     # what's already been picked
python radar.py add picks.json           # add a run's picks (repeats are refused)
```

## How a run works (today by hand, later on a schedule)
1. Read `profile.md` and `python radar.py seen`.
2. Search GitHub (keyless search API: repos created in the last 3 months, per lane) plus known evergreen repos.
3. Read each candidate's README; keep only those that pass all three gates.
4. `radar.py add` the picks, write `digests/<date>.md` in the order set in `profile.md` ("Each email"):
   Try this one today, picks by lane, Back from the shelf, Considered and left out. Email it.

No API keys and no LLM API needed: the picking and "why" lines are done by Claude in a session or scheduled task.

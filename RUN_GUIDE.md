# Repo Radar: how a run works

Runs Monday, Wednesday and Friday (no weekend emails). Work from `D:\Musings\repo-radar`. Never touch the Readings
library, the Daily Reader or its tracker; the only thing borrowed is the Outlook send script (read-only use).

## 1. Get ready
- Read `profile.md` in full: lanes a-l, the three gates, the no-list, picking rules, "Each email".
- `python radar.py seen` is the no-repeat list (the catalog). Never pick anything on it.
- Check what Sooraj is building now: the most recently changed project folder in `D:\Musings` (ignore `_ideas`, `repo-radar`).

## 2. Find candidates
- **New (about 80%):** `python scout.py` writes `data/candidates_<date>.json` (repos created in the last 90 days, not seen).
  It only finds; most of it is noise. Shortlist by lane fit from description and topics.
- **Evergreen (about 20%):** 2-3 older, best-in-class repos not yet in the catalog, from your own knowledge or a web
  search, in the lanes the catalog is thinnest on (`python radar.py jobs`, and lane counts in `catalog/repos.json`).
- Read each shortlisted repo's README (`https://raw.githubusercontent.com/<owner>/<repo>/HEAD/README.md`). Keep only
  what passes all three gates. Drop spam, "Pro installer" repos, coding agents and agent swarms.

## 3. Pick
- **10-15 picks at most. Fewer is fine. No padding.** An empty lane is listed in `empty_lanes` only if it's worth saying.
- Write `data/picks_<date>.json`: a JSON array with every field `radar.py add` requires (repo, lane, type, what,
  why_for_you, public_why, jobs from the fixed list, use_when, effort, first_try, prompt; plus try_url, pairs_with,
  stars_at_pick, created, license). `type` is "latest" if created in the last 90 days, else "evergreen".
- Public fields (what, public_why, use_when, prompt) feed the public Kitbash site: never mention Sooraj's projects in them.
- `python radar.py add data/picks_<date>.json`. If it refuses a repo as a repeat, drop it.

## 4. Try today, shelf, run file
- **Try this one today:** one repo from the whole catalog (this run's picks or the base), status `new`, that fits what
  Sooraj is building right now and has a first step that truly takes about 10 minutes. `python radar.py today <repo>`.
- **Back from the shelf:** `python radar.py stale`. If one fits this week's work, include it and run
  `python radar.py resurfaced <repo>`. At most one. Otherwise null.
- Write `data/run_<date>.json` (shape in `render_email.py`), including a one-line `left_out`.

## 5. Render and send
- `python render_email.py data/run_<date>.json` writes `digests/<date>.html` and `.md` and prints `SUBJECT: ...`.
- Send: `powershell -ExecutionPolicy Bypass -File "D:\OneDrive - CavinKare Private Limited\Readings till date\_library\send_digest.ps1" -HtmlPath "D:\Musings\repo-radar\digests\<date>.html" -Subject "<subject>"`
- It counts as sent **only if the script prints `VERIFIED`**. If not, report the exact error and say plainly the email
  did not reach the inbox. The picks stay in the catalog (they are still useful for nudges); next run continues normally.

## 6. Report
One or two lines: how many picks (new/evergreen), the try-today repo, anything skipped or failed.

"""Find fresh candidate repos for a radar run (keyless GitHub search API).

  python scout.py            -> data/candidates_<date>.json  (created in the last 90 days, not yet in the catalog)

It only finds candidates. Claude still reads each README and applies profile.md before picking.
"""
import json, re, sys, time, urllib.parse, urllib.request
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SINCE = (date.today() - timedelta(days=90)).isoformat()
QUERIES = {
    "a": ["topic:web-scraping", "survey forms", "social listening", "reddit OR youtube comments export"],
    "b": ["topic:dataset", "india data", "open data consumer OR prices"],
    "c": ["topic:css-framework", "topic:design-system", "presentation slides pptx", "topic:game-assets"],
    "d": ["topic:local-first ai app", "desktop app ai"],
    "e": ["topic:marketing", "ecommerce analytics OR retail analytics", "brand seo"],
    "f": ["topic:desktop-app stars:>500", "topic:chrome-extension stars:>200", "pdf markdown convert"],
    "g": ["no-code data analysis OR csv explorer", "spreadsheet database"],
    "h": ["field survey offline OR data collection app", "image annotation OR photo audit"],
    "i": ["topic:maps", "topic:gis", "geocoding OR pincode"],
    "j": ["workflow automation no-code", "email automation OR newsletter"],
    "k": ["podcast generator OR text-to-speech app", "video editor OR subtitles"],
    "l": ["claude skills", "mcp server stars:>100", "claude plugin"],
}
SPAM = re.compile(r"\b(pro for windows|crack|keygen|activat|license key|full version|installer for windows 1[01])\b", re.I)


def search(q):
    url = "https://api.github.com/search/repositories?" + urllib.parse.urlencode(
        {"q": f"{q} created:>{SINCE}", "sort": "stars", "order": "desc", "per_page": 15})
    req = urllib.request.Request(url, headers={"User-Agent": "repo-radar-scout"})
    return json.load(urllib.request.urlopen(req, timeout=30)).get("items", [])


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    store = ROOT / "catalog" / "repos.json"
    seen = {r["repo"].lower() for r in json.loads(store.read_text(encoding="utf-8"))}
    out, errors = {}, 0
    for lane, qs in QUERIES.items():
        for q in qs:
            try:
                for i in search(q):
                    name = i["full_name"]
                    desc = i["description"] or ""
                    if name.lower() in seen or name in out or i["stargazers_count"] < 40 or i["fork"] or SPAM.search(desc):
                        continue
                    out[name] = {"repo": name, "lane_hint": lane, "stars": i["stargazers_count"],
                                 "created": i["created_at"][:10], "pushed": i["pushed_at"][:10],
                                 "homepage": i.get("homepage") or "", "description": desc[:200],
                                 "topics": i.get("topics", [])[:8]}
            except Exception as e:
                errors += 1
                print(f"query failed ({lane}: {q}): {e}")
            time.sleep(7)  # keyless search allows 10 requests a minute
    rows = sorted(out.values(), key=lambda r: -r["stars"])
    (ROOT / "data").mkdir(exist_ok=True)
    path = ROOT / "data" / f"candidates_{date.today().isoformat()}.json"
    path.write_text(json.dumps(rows, indent=1, ensure_ascii=False), encoding="utf-8")
    print(f"{len(rows)} candidates since {SINCE} ({errors} failed queries) -> {path}")


if __name__ == "__main__":
    main()

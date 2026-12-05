"""Draws the README banner and how-it-works diagram (light + dark) in Kitbash's instruction-sheet style.
python docs/make_assets.py -> docs/assets/*.svg
"""
from pathlib import Path

OUT = Path(__file__).resolve().parent / "assets"
OUT.mkdir(exist_ok=True)
COND = "'Saira Condensed','Arial Narrow',Arial,sans-serif"
BODY = "'Atkinson Hyperlegible',Verdana,Arial,sans-serif"
THEMES = {
    "light": {"bg": "#f6f7f5", "card": "#ffffff", "ink": "#1b1e23", "soft": "#5a606a", "line": "#cbd0d6", "blue": "#2350c8", "glue": "#ffd21f", "on_glue": "#1b1e23"},
    "dark": {"bg": "#14161a", "card": "#1d2026", "ink": "#eef0ee", "soft": "#a7adb6", "line": "#3a3f47", "blue": "#7f9cf5", "glue": "#ffd21f", "on_glue": "#1b1e23"},
}


def t(x, y, s, size, c, font=BODY, weight=400, anchor="start", ls=0):
    return f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-family="{font}" font-size="{size}" font-weight="{weight}" letter-spacing="{ls}" fill="{c}">{s}</text>'


def banner(c):
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 370" width="1200" height="370">',
         f'<rect width="1200" height="370" fill="{c["bg"]}"/>',
         f'<rect x="40" y="26" width="1120" height="318" fill="{c["card"]}" stroke="{c["ink"]}" stroke-width="3"/>',
         f'<rect x="88" y="74" width="40" height="40" rx="5" fill="none" stroke="{c["ink"]}" stroke-width="3.5"/>',
         f'<path d="M88 94h40M108 74v40" stroke="{c["ink"]}" stroke-width="3.5"/><rect x="94" y="80" width="8" height="8" fill="{c["blue"]}"/>',
         t(146, 112, "KITBASH", 58, c["ink"], COND, 800, ls=3),
         f'<line x1="402" y1="78" x2="402" y2="112" stroke="{c["ink"]}" stroke-width="3"/>',
         t(420, 104, "by Sooraj Ram", 24, c["ink"], BODY, 700),
         t(88, 160, "Your AI writes what you ask for.", 27, c["ink"], BODY, 700),
         t(88, 196, "Kitbash shows you what to ask for.", 27, c["blue"], BODY, 700),
         t(88, 230, "Describe your project. Get the right open-source tools. Paste one prompt each.", 17, c["soft"]),
         f'<rect x="88" y="256" width="600" height="62" fill="{c["glue"]}" stroke="{c["ink"]}" stroke-width="3"/>',
         t(106, 282, "What are you building?", 22, c["on_glue"], COND, 800),
         t(106, 306, "my habit tracker only works on my laptop|", 16, c["on_glue"]),
         f'<rect x="704" y="256" width="160" height="62" fill="{c["blue"]}" stroke="{c["ink"]}" stroke-width="3"/>',
         t(784, 293, "Find my tools", 17, "#ffffff", BODY, 700, "middle")]
    for i, (label, name) in enumerate([("5 min", "free-for-dev"), ("5 min", "Umami"), ("20 min", "Logto")]):
        y = 150 + i * 62
        s += [f'<rect x="900" y="{y - 30}" width="220" height="50" fill="{c["card"]}" stroke="{c["ink"]}" stroke-width="2"/>',
              f'<rect x="912" y="{y - 18}" width="62" height="26" rx="13" fill="none" stroke="{c["blue"]}" stroke-width="2"/>',
              t(943, y, label, 14, c["blue"], COND, 800, "middle"), t(986, y + 1, name, 20, c["ink"], COND, 800)]
    s.append(t(900, 104, "Picked for you:", 16, c["soft"], BODY, 700))
    s.append("</svg>")
    return "\n".join(s)


def box(x, y, w, h, c, title, lines, fill=None, title_c=None):
    out = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill or c["card"]}" stroke="{c["ink"]}" stroke-width="2.5"/>',
           t(x + 18, y + 36, title, 22, title_c or c["ink"], COND, 800, ls=1)]
    for i, line in enumerate(lines):
        out.append(t(x + 18, y + 68 + i * 26, line, 16, c["on_glue"] if fill else c["soft"]))
    return out


def arrow(x1, y, x2, c, label=""):
    return [f'<line x1="{x1}" y1="{y}" x2="{x2 - 10}" y2="{y}" stroke="{c["ink"]}" stroke-width="2.5"/>',
            f'<path d="M{x2} {y} l-12 -7 v14 z" fill="{c["ink"]}"/>'] + ([t((x1 + x2) / 2, y - 10, label, 13, c["soft"], BODY, 400, "middle")] if label else [])


def how(c):
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 520" width="1200" height="520">', f'<rect width="1200" height="520" fill="{c["bg"]}"/>']
    s += box(30, 40, 300, 200, c, "1  YOU DESCRIBE IT", ["“My habit tracker only works", "on my laptop, I want friends", "to use it too.”", "Plain words, no jargon."], fill=c["glue"], title_c=c["on_glue"])
    s += arrow(330, 140, 440, c, "your words")
    s += box(440, 40, 320, 200, c, "2  KITBASH PICKS", ["Breaks your goal into parts.", "Code shortlists tools per part", "from 306 hand-checked ones;", "the AI picks one per part."])
    s += arrow(760, 140, 870, c, "3 tools")
    s += box(870, 40, 300, 200, c, "3  YOU PASTE", ["One prompt per tool, ready", "for Claude Code, Cursor,", "Antigravity or any builder.", "Ask follow-ups any time."])
    # the feed underneath
    s += box(440, 300, 320, 180, c, "REPO RADAR", ["Mon, Wed, Fri: finds new", "GitHub and Hugging Face", "tools, reads each README,", "adds the ones that pass."])
    s += [f'<line x1="600" y1="300" x2="600" y2="250" stroke="{c["ink"]}" stroke-width="2.5" stroke-dasharray="6 6"/>', f'<path d="M600 240 l-7 12 h14 z" fill="{c["ink"]}"/>',
          t(612, 280, "catalog feeds the site", 13, c["soft"])]
    s += box(30, 300, 300, 180, c, "INFERENCE SWITCHBOARD", ["Free AI model tiers behind", "one endpoint. Rewrites the", "ask as “I want to…” and", "ranks the shortlist."])
    s += [f'<line x1="330" y1="330" x2="440" y2="200" stroke="{c["ink"]}" stroke-width="2.5" stroke-dasharray="6 6"/>']
    s += box(870, 300, 300, 180, c, "NO GOOD MATCH?", ["“Worth building instead”,", "made only from real tools.", "The ask is logged so the", "radar knows what’s missing."])
    s.append("</svg>")
    return "\n".join(s)


for name, c in THEMES.items():
    (OUT / f"banner-{name}.svg").write_text(banner(c), encoding="utf-8")
    (OUT / f"how-it-works-{name}.svg").write_text(how(c), encoding="utf-8")
print("ok")

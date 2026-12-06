"""Draws the README banner and how-it-works diagram (light + dark) in Sembl's blue-and-black style.
python docs/make_assets.py -> docs/assets/*.svg
"""
from pathlib import Path

OUT = Path(__file__).resolve().parent / "assets"
OUT.mkdir(exist_ok=True)
COND = "'Saira Condensed','Arial Narrow',Arial,sans-serif"
BODY = "'Atkinson Hyperlegible',Verdana,Arial,sans-serif"
THEMES = {
    "light": {"bg": "#f6f7f5", "card": "#ffffff", "ink": "#16181d", "soft": "#545a64", "line": "#cbd0d6", "blue": "#2350c8", "hi": "#dfe7fb", "on_hi": "#16181d"},
    "dark": {"bg": "#121417", "card": "#1b1f24", "ink": "#eceee9", "soft": "#a7adb6", "line": "#3a3f47", "blue": "#6f95ff", "hi": "#1f2a44", "on_hi": "#eceee9"},
}


def t(x, y, s, size, c, font=BODY, weight=400, anchor="start", ls=0):
    return f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-family="{font}" font-size="{size}" font-weight="{weight}" letter-spacing="{ls}" fill="{c}">{s}</text>'


def logo(x, y, size, c):
    """The Sembl mark: three parts, a stitched thread along their seams, the last piece being pulled in."""
    k = size / 48
    return (f'<g transform="translate({x} {y}) scale({k})"><g fill="{c["ink"]}"><rect x="4" y="4" width="17" height="17" rx="3"/>'
            f'<rect x="26" y="4" width="17" height="17" rx="3"/><rect x="4" y="26" width="17" height="17" rx="3"/></g>'
            f'<path d="M4 23.5H23.5V4" fill="none" stroke="{c["blue"]}" stroke-width="2" stroke-dasharray="2.6 2.2"/>'
            f'<path d="M23.5 23.5L29.5 29.5" stroke="{c["blue"]}" stroke-width="2"/>'
            f'<rect x="29" y="29" width="15" height="15" rx="3" fill="{c["blue"]}" transform="rotate(-10 36.5 36.5)"/></g>')


def banner(c):
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 370" width="1200" height="370">',
         f'<rect width="1200" height="370" fill="{c["bg"]}"/>',
         f'<rect x="40" y="26" width="1120" height="318" fill="{c["card"]}" stroke="{c["ink"]}" stroke-width="3"/>',
         logo(86, 66, 54, c),
         t(156, 114, "Sembl", 62, c["ink"], COND, 800, ls=1),
         f'<line x1="356" y1="78" x2="356" y2="112" stroke="{c["ink"]}" stroke-width="3"/>',
         t(374, 104, "by Sooraj Ram", 24, c["ink"], BODY, 700),
         t(88, 164, "Don't ship the toy version.", 30, c["ink"], BODY, 700),
         t(88, 200, "Build your app from proven parts. No AI slop.", 27, c["blue"], BODY, 700),
         t(88, 232, "Describe it, answer a few taps, review the parts, copy one prompt.", 17, c["soft"]),
         f'<rect x="88" y="256" width="600" height="62" fill="{c["hi"]}" stroke="{c["ink"]}" stroke-width="3"/>',
         t(106, 282, "What are you building?", 22, c["on_hi"], COND, 800),
         t(106, 306, "an app where I save recipes and plan my week|", 16, c["on_hi"]),
         f'<rect x="704" y="256" width="160" height="62" fill="{c["blue"]}" stroke="{c["ink"]}" stroke-width="3"/>',
         t(784, 293, "Plan my app", 17, "#ffffff", BODY, 700, "middle")]
    for i, (num, label, name) in enumerate([("01", "20 min", "recipe-scrapers"), ("02", "20 min", "unslop"), ("03", "20 min", "Supabase")]):
        y = 150 + i * 62
        s += [f'<rect x="900" y="{y - 30}" width="230" height="50" fill="{c["card"]}" stroke="{c["ink"]}" stroke-width="2"/>',
              t(914, y + 2, num, 24, c["blue"], COND, 800),
              t(950, y + 1, name, 20, c["ink"], COND, 800),
              f'<rect x="1058" y="{y - 18}" width="62" height="26" rx="13" fill="none" stroke="{c["blue"]}" stroke-width="2"/>',
              t(1089, y, label, 14, c["blue"], COND, 800, "middle")]
    s.append(t(900, 104, "A repo for each part:", 16, c["soft"], BODY, 700))
    s.append("</svg>")
    return "\n".join(s)


def box(x, y, w, h, c, title, lines, hi=False):
    out = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c["hi"] if hi else c["card"]}" stroke="{c["ink"]}" stroke-width="2.5"/>',
           t(x + 18, y + 36, title, 22, c["on_hi"] if hi else c["ink"], COND, 800, ls=1)]
    for i, line in enumerate(lines):
        out.append(t(x + 18, y + 66 + i * 25, line, 15.5, c["on_hi"] if hi else c["soft"]))
    return out


def arrow(x1, y, x2, c):
    return [f'<line x1="{x1}" y1="{y}" x2="{x2 - 10}" y2="{y}" stroke="{c["ink"]}" stroke-width="2.5"/>', f'<path d="M{x2} {y} l-12 -7 v14 z" fill="{c["ink"]}"/>']


def how(c):
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 520" width="1200" height="520">', f'<rect width="1200" height="520" fill="{c["bg"]}"/>']
    steps = [("1  DESCRIBE", ["“An app where I save", "recipes and plan my", "week's meals.”"], True),
             ("2  QUICK TAPS", ["Who uses it? Phone or", "laptop? Up to 3 taps,", "all skippable."], False),
             ("3  REVIEW PARTS", ["A repo for each part, or", "the logic written out.", "Untick, swap, add."], False),
             ("4  COPY", ["One prompt for Claude", "Code, Cursor or", "Antigravity. No AI slop."], True)]
    for i, (title, lines, hi) in enumerate(steps):
        x = 24 + i * 294
        s += box(x, 40, 264, 180, c, title, lines, hi)
        if i < 3:
            s += arrow(x + 264, 130, x + 294, c)
    s += box(24, 300, 360, 180, c, "INFERENCE SWITCHBOARD", ["Free AI model tiers behind one", "endpoint. Splits the app into parts", "without seeing any repos, then", "picks only from code's shortlist."])
    s += box(420, 300, 360, 180, c, "REPO RADAR", ["Mon, Wed, Fri: finds new GitHub", "and Hugging Face repos, reads each", "README, adds the ones that pass.", "306 checked by hand so far."])
    s += box(816, 300, 360, 180, c, "NO REPO I TRUST?", ["I say so, and write the logic out", "instead: end goal, steps, how to", "check it works. The gap is logged", "so the radar knows what to find."])
    s += [f'<line x1="600" y1="300" x2="600" y2="230" stroke="{c["ink"]}" stroke-width="2.5" stroke-dasharray="6 6"/>',
          f'<line x1="204" y1="300" x2="204" y2="230" stroke="{c["ink"]}" stroke-width="2.5" stroke-dasharray="6 6"/>',
          f'<line x1="996" y1="300" x2="996" y2="230" stroke="{c["ink"]}" stroke-width="2.5" stroke-dasharray="6 6"/>']
    s.append("</svg>")
    return "\n".join(s)


for name, c in THEMES.items():
    (OUT / f"banner-{name}.svg").write_text(banner(c), encoding="utf-8")
    (OUT / f"how-it-works-{name}.svg").write_text(how(c), encoding="utf-8")
print("ok")

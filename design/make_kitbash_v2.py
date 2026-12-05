"""Kitbash v2 from kitbash.html: browse first (left), Step One chat (right), paste-ready answers below.
python design/make_kitbash_v2.py -> design/kitbash-v2.html
"""
import re
from pathlib import Path

D = Path(__file__).resolve().parent
t = (D / "kitbash.html").read_text(encoding="utf-8")

# CSS: drop the old bench/browse rules, add step-one chat + answer styles
t = re.sub(r"\.browse\{.*?\n\.browse \.trays\{border-width:2px 0 0 2px\}\n", "", t, flags=re.S)
t = re.sub(r"\n\.bench\{.*?\.instead\{[^\n]*\n", "\n", t, flags=re.S)
t = re.sub(r"/\* Direction: a model-kit.*?\*/",
           "/* Kitbash v2: instruction-sheet look. Browse first (left, or top on phones), then the chat as Step 1 in yellow\n"
           "   (right, or below on phones). Yellow marks only where you type. Every answer is paste-ready for any AI builder. */",
           t, flags=re.S)
t = t.replace(".hero{display:grid;grid-template-columns:1fr 1.05fr;gap:40px;align-items:center;padding:46px 0 30px}",
              ".hero{display:grid;grid-template-columns:1fr 1.05fr;gap:40px;align-items:start;padding:40px 0 34px}")
t = t.replace(".mark svg{width:30px;height:30px}",
              ".mark svg{width:30px;height:30px}\n.brand{display:flex;align-items:center;gap:12px;flex-wrap:wrap}"
              ".by{font-weight:700;font-size:17px;padding-left:12px;border-left:2px solid var(--line)}")
NEW_CSS = """
.step1{background:var(--glue);border:3px solid var(--line);padding:20px 20px 16px;position:relative}
.n{position:absolute;top:-3px;left:-3px;background:var(--ink);color:var(--glue);font:800 30px/1 'Saira Condensed';padding:8px 14px}
.step1 label{display:block;font:800 clamp(26px,3vw,34px)/1.05 'Saira Condensed';margin:0 0 4px 54px}
.step1 .sub{margin:0 0 14px 54px;font-size:16px}
.step1 textarea{width:100%;font:19px/1.45 'Atkinson Hyperlegible';border:3px solid var(--line);padding:14px 16px;min-height:120px;resize:vertical;background:#fff;color:var(--ink)}
.step1 textarea::placeholder{color:#6d737c}
.step1 textarea:focus-visible{outline:3px solid var(--blue);outline-offset:2px}
.step1 .find{margin-top:10px;width:100%;font:700 19px 'Atkinson Hyperlegible';background:var(--blue);color:#fff;border:3px solid var(--line);padding:13px;cursor:pointer}
.step1 .find:focus-visible{outline:3px solid var(--ink);outline-offset:2px}
.starters{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px}
.starters b{font-size:15px}
.starters button{font:700 14.5px 'Atkinson Hyperlegible';background:#fff;border:2px solid var(--line);padding:6px 11px;cursor:pointer}
.starters button:hover{background:var(--paper)}
@media(max-width:600px){.step1 label,.step1 .sub{margin-left:0}.step1 label{margin-top:34px}}
.answer{padding:6px 0 44px}
.ahead{position:relative;margin:26px 0 12px}.ahead .n{color:var(--paper)}
.ahead h2{font:800 30px/44px 'Saira Condensed';margin:0 0 0 58px}
.readas{font:700 22px/1.2 'Saira Condensed';margin:0 0 12px}.readas em{font-style:normal;color:var(--blue)}
.picks{display:grid;grid-template-columns:repeat(3,1fr);border:2px solid var(--line);background:#fff}
@media(max-width:860px){.picks{grid-template-columns:1fr}}
.pick{padding:16px;border-right:2px solid var(--line)}.pick:last-child{border-right:0}
@media(max-width:860px){.pick{border-right:0;border-bottom:2px solid var(--line)}.pick:last-child{border-bottom:0}}
.pick .c{width:34px;height:34px;border:2.5px solid var(--blue);border-radius:50%;display:inline-grid;place-items:center;font:800 15px 'Saira Condensed';color:var(--blue)}
.pick h3{font:800 22px 'Saira Condensed';margin:8px 0 2px}.pick>p{margin:0 0 10px;font-size:15.5px}
.prompt{background:var(--paper);border:2px dashed var(--plastic-d);padding:10px 12px;font-size:15px;line-height:1.5}
.prompt .k{display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:13.5px;margin-bottom:4px}
.all{background:#fff;border:3px solid var(--line)}
.all .k{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 14px;border-bottom:2px solid var(--line);background:var(--glue);font-weight:700}
.all pre{margin:0;padding:14px 16px;white-space:pre-wrap;font:16px/1.6 'Atkinson Hyperlegible'}
.all .copy{font-size:15px;padding:9px 14px}
.works{margin:10px 0 0;color:var(--soft);font-size:15px}
"""
t = re.sub(r"@media\(prefers-reduced-motion:no-preference\)\{\.sprue[^\n]*", NEW_CSS, t)

# header byline
t = t.replace('<a class="mark" href="#">', '<div class="brand"><a class="mark" href="#">', 1)
t = t.replace('fill="#2350c8"/></svg>Kitbash</a>', 'fill="#2350c8"/></svg>Kitbash</a><span class="by">by Sooraj Ram</span></div>', 1)
t = t.replace("<title>Kitbash</title>", "<title>Kitbash by Sooraj Ram</title>")

HERO = (D / "kitbash_v2_hero.html").read_text(encoding="utf-8")
t = re.sub(r'<div class="hero">.*?<div class="browse">.*?\n</div>\n', lambda m: HERO, t, flags=re.S)

# tool-agnostic tray copy
t = t.replace("Pick one, copy its message, paste it into Claude Code.", "Pick one, copy its prompt, paste it into your AI builder.")
t = t.replace('Paste into Claude Code <button class="copy">Copy</button>', 'Prompt, ready to paste <button class="copy" data-copy>Copy</button>')
t = t.replace("161 parts so far, each one checked by hand before it goes in. New parts every Monday, Wednesday and Friday.",
              "234 parts so far, each one checked by hand. Prompts work in Claude Code, Cursor, Antigravity and other AI builders. Made by Sooraj Ram.")
t = t.replace("</body>", (D / "kitbash_v2.js.html").read_text(encoding="utf-8") + "\n</body>")
(D / "kitbash-v2.html").write_text(t, encoding="utf-8")
print("bench" in t, "browse" in t, t.count('class="hero"'), t.count("data-copy"))

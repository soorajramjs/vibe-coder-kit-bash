"""Two chat variants on the approved instruction-sheet sketch. Only the hero (chat) changes.
python design/make_chat_variants.py -> design/chat-1-fill-in.html, design/chat-2-step-one.html
"""
from pathlib import Path

D = Path(__file__).resolve().parent
lines = (D / "site-sketch.html").read_text(encoding="utf-8").split("\n")
start = next(i for i, l in enumerate(lines) if l.startswith('<div class="hero">'))
end = next(i for i, l in enumerate(lines) if l.startswith('<div class="browse">'))
head, tail = "\n".join(lines[:start]), "\n".join(lines[end:])

ANSWER = """
  <div class="answer" aria-live="polite">
    <p class="readas">Read as: I want to <em>make my habit tracker ready for other people</em></p>
    <div class="picks">
      <div class="pick"><span class="c">F4</span><h3>free-for-dev</h3><p>Free places to put it online, so friends get a link instead of your laptop.</p><button class="copy">Copy prompt</button></div>
      <div class="pick"><span class="c">A7</span><h3>Umami</h3><p>See who uses it and where they drop off, without Google tracking them.</p><button class="copy">Copy prompt</button></div>
      <div class="pick"><span class="c">A9</span><h3>Fider</h3><p>A board where users suggest and vote on what you fix next.</p><button class="copy">Copy prompt</button></div>
    </div>
    <p class="paste">Paste each prompt into Claude Code, Cursor, Antigravity or whatever you build with.</p>
  </div>"""

DOCK = """<script>addEventListener("scroll",()=>document.querySelector(".dock").classList.toggle("show",scrollY>520))</script>
<div class="dock" role="search"><span>Building something?</span><input aria-label="Describe your project" placeholder="Describe it in your own words"><button>Find tools</button></div>"""

COMMON_CSS = """
.answer{border:2.5px solid var(--ink);background:#fff;padding:20px 22px;margin-top:22px}
.readas{font:700 24px/1.15 'Saira Condensed';margin:0 0 14px}.readas em{font-style:normal;color:var(--blue)}
.picks{display:grid;grid-template-columns:repeat(3,1fr);gap:0;border-top:2px solid var(--ink)}
@media(max-width:820px){.picks{grid-template-columns:1fr}}
.pick{padding:16px 16px 14px 0;border-right:1.5px dashed var(--plastic-d);margin-right:16px}
.pick:last-child{border-right:0;margin-right:0}
@media(max-width:820px){.pick{border-right:0;margin-right:0;border-bottom:1.5px dashed var(--plastic-d)}}
.pick .c{width:34px;height:34px;border:2.5px solid var(--blue);border-radius:50%;display:inline-grid;place-items:center;font:800 15px 'Saira Condensed';color:var(--blue)}
.pick h3{font:800 22px 'Saira Condensed';margin:8px 0 4px}.pick p{margin:0 0 10px;font-size:15.5px}
.paste{margin:12px 0 0;color:var(--soft);font-size:15px}
.starters{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:14px}
.starters b{font-size:15px;margin-right:4px}
.starters button{font:700 15px 'Atkinson Hyperlegible';background:#fff;border:2px solid var(--ink);padding:7px 12px;cursor:pointer}
.starters button:hover{background:var(--glue)}
.starters button:focus-visible{outline:3px solid var(--blue);outline-offset:2px}
.dock{opacity:0;pointer-events:none;transition:opacity .2s;position:fixed;left:50%;bottom:16px;transform:translateX(-50%);width:min(760px,calc(100% - 24px));display:flex;gap:10px;align-items:center;background:var(--ink);color:var(--paper);padding:10px 10px 10px 18px;border:2px solid var(--ink);box-shadow:0 6px 0 var(--glue);z-index:5}
.dock span{font:800 19px 'Saira Condensed';white-space:nowrap}
.dock input{flex:1;min-width:0;font:16px 'Atkinson Hyperlegible';border:0;padding:11px 12px;background:#fff}
.dock button{font:700 15px 'Atkinson Hyperlegible';background:var(--glue);color:var(--ink);border:0;padding:11px 16px;cursor:pointer}
@media(max-width:560px){.dock span{display:none}}
body{padding-bottom:90px}
.dock.show{opacity:1;pointer-events:auto}
"""

# ---- Variant 1: the headline is a fill-in sentence ----
V1_CSS = COMMON_CSS + """
.hero1{padding:40px 0 44px}
.hero1 .invite{font-size:19px;margin:0 0 18px;max-width:40em}
.sentence{font:800 clamp(34px,5.4vw,64px)/1.18 'Saira Condensed';margin:0;letter-spacing:-.3px}
.blank{display:inline;min-width:6ch;box-decoration-break:clone;-webkit-box-decoration-break:clone;font:inherit;color:var(--blue);background:var(--glue);border:0;border-bottom:5px solid var(--ink);padding:0 10px;margin:4px 0;outline:none}
.blank:focus-visible{box-shadow:0 0 0 3px var(--blue)}
.go{margin-top:20px;display:flex;gap:16px;align-items:center;flex-wrap:wrap}
.go .find{font:700 19px 'Atkinson Hyperlegible';background:var(--blue);color:#fff;border:0;padding:15px 26px;cursor:pointer}
.go .find:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
.go a{font-weight:700;font-size:15.5px}
"""
V1 = f"""<div class="hero1">
  <p class="invite">Tell us what you're building, in your own words. We'll find the open-source tools that make it better, each with a prompt for your AI builder.</p>
  <p class="sentence">I'm building <span class="blank" contenteditable="true" role="textbox" aria-label="What you're building">a habit tracker</span> and I want it to <span class="blank" contenteditable="true" role="textbox" aria-label="What it should do better">work for my friends too</span>.</p>
  <div class="go"><button class="find">Find the tools</button><a href="#">Or describe it freely</a></div>
  <div class="starters"><b>Or start from one of these:</b><button>my deck looks generic</button><button>my survey gets few replies</button><button>my outlet map looks messy</button><button>my app breaks and I don't notice</button></div>
  {ANSWER}
</div>
"""

# ---- Variant 2: chat as numbered step 1 in a yellow block ----
V2_CSS = COMMON_CSS + """
.hero2{padding:36px 0 44px}
.hero2 h1{max-width:20ch}
.hero2 .lede{max-width:40em}
.step1{background:var(--glue);border:3px solid var(--ink);padding:22px 22px 18px;margin-top:22px;position:relative}
.step1 .n,.stepn .n{position:absolute;top:-3px;left:-3px;background:var(--ink);color:var(--glue);font:800 30px/1 'Saira Condensed';padding:8px 14px}
.step1 label{display:block;font:800 clamp(26px,3.4vw,38px)/1.05 'Saira Condensed';margin:0 0 4px 56px}
.step1 .sub{margin:0 0 14px 56px;font-size:16px}
@media(max-width:600px){.step1 label,.step1 .sub{margin-left:0;margin-top:30px}.step1 .sub{margin-top:0}}
.askrow{display:flex;gap:10px}
.askrow textarea{flex:1;min-width:0;font:19px/1.45 'Atkinson Hyperlegible';border:3px solid var(--ink);padding:14px 16px;min-height:96px;resize:vertical;background:#fff}
.askrow textarea:focus-visible{outline:3px solid var(--blue);outline-offset:2px}
.askrow button{font:700 19px 'Atkinson Hyperlegible';background:var(--blue);color:#fff;border:3px solid var(--ink);padding:0 26px;cursor:pointer}
@media(max-width:600px){.askrow{flex-direction:column}.askrow button{padding:14px}}
.stepn{position:relative;margin-top:26px}
.stepn h2{font:800 26px 'Saira Condensed';margin:0 0 0 56px;line-height:44px}
.stepn .n{background:var(--ink);color:var(--paper)}
.stepn .answer{margin-top:12px}
"""
V2 = f"""<div class="hero2">
  <h1>Your AI writes what you ask for. We show you what to ask for.</h1>
  <p class="lede">AI builders follow instructions. They rarely tell you a better, proven open-source tool already exists for what you're making.</p>
  <div class="step1"><span class="n">1</span>
    <label for="q">Tell us what you're building, in your own words</label>
    <p class="sub">We'll find the open-source tools that make it better.</p>
    <div class="askrow"><textarea id="q">I made a habit tracker. It works on my laptop, but I want friends to use it too.</textarea><button>Find tools</button></div>
    <div class="starters"><b>Or start from:</b><button>my deck looks generic</button><button>my survey gets few replies</button><button>my outlet map looks messy</button></div>
  </div>
  <div class="stepn"><span class="n">2</span><h2>Get the right tools</h2>{ANSWER}</div>
  <div class="stepn"><span class="n">3</span><h2>Paste the prompt into your AI builder</h2></div>
</div>
"""

for name, css, hero in [("chat-1-fill-in.html", V1_CSS, V1), ("chat-2-step-one.html", V2_CSS, V2)]:
    page = head.replace("</style>", css + "</style>") + "\n" + hero + tail.replace("</body>", DOCK + "\n</body>")
    (D / name).write_text(page, encoding="utf-8")
print("ok")

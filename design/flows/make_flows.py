"""Five user-flow mockups for Kitbash, same content and theme, different flows. Run: python make_flows.py"""
from pathlib import Path

OUT = Path(__file__).parent

# The worked example: a recipe app where every part has a repo in the catalog.
ASK = "An app where I save recipes from any website and plan my meals for the week"
GOAL = "build an app where I save recipes from any website and plan my week's meals"
PARTS = [
    ("The main feature", "core logic", "Save a recipe from any link", "recipe-scrapers", "20 min",
     "Recipe sites bury the ingredients under ads and long stories. recipe-scrapers pulls out just the ingredients, steps and photo from hundreds of sites.",
     "Paste a link, get a clean recipe card."),
    ("Screens and layout", "frontend", "Plan the week", "FullCalendar", "20 min",
     "A meal plan is really a calendar, and building one by hand breaks easily. FullCalendar gives a week view you can drag things onto.",
     "Drag recipes onto days of the week."),
    ("How it looks", "design", "A warm kitchen look", "unslop", "20 min",
     "Apps made with AI tend to look the same. unslop gives your app its own type, colours and spacing.",
     "Makes it feel like a cookbook, not a template."),
    ("Saving people's data", "backend / database", "Recipes on every device", "Supabase", "20 min",
     "Saved recipes that live in one browser vanish when you switch phones. Supabase stores them online with accounts.",
     "Your recipes follow you from laptop to phone."),
    ("Finding things", "search", "Find a recipe fast", "Orama", "20 min",
     "After fifty recipes, scrolling stops working. Orama adds search that forgives typos, with no server.",
     "Type \"paneer\" and see every match as you type."),
    ("Putting it online", "hosting", "On your phone's home screen", "PWABuilder", "5 min",
     "Most cooking happens with a phone on the counter. PWABuilder makes your web app installable like a real app.",
     "Adds an app icon on the home screen."),
    ("An app like it to learn from", "reference app", "How the pros do it", "Mealie", "1 hr+",
     "Mealie is a mature open-source recipe manager. It shows how import, meal plans and shopping lists fit together.",
     "Borrow its best ideas instead of guessing."),
]
QUESTIONS = [("Who will use it?", ["Just me", "My family", "Anyone"], 1),
             ("Mostly on?", ["Phone", "Laptop", "Both"], 2),
             ("Should it make a shopping list?", ["Yes", "Not now"], 0)]
SPEC = ("Shopping list from the week (no repo, so I spell out the logic)", [
    "Collect the ingredients of every recipe planned this week",
    "Merge the same item and add up amounts (2 onions + 1 onion = 3 onions)",
    "Group by aisle: vegetables, dairy, spices, other",
    "Let the user tick items off; keep ticks after a refresh"],
    "Plan two recipes that share onions; the list shows one onion line with the total.")
QUICK = [("Add a privacy policy", "Privacy Policy Generator", "A proper privacy page, which app stores and Google sign-in ask for."),
         ("Make your pages load faster", "Squoosh", "Images a fraction of their size, so your site stops feeling slow."),
         ("Give your app its own icon", "RealFaviconGenerator", "Your logo in browser tabs, bookmarks and phone home screens."),
         ("See who uses your project", "Umami", "Daily visitors and popular pages, without Google tracking anyone."),
         ("Ask users what they think", "Formbricks", "A short feedback form inside your app, with answers you keep."),
         ("Turn locations into a map", "kepler.gl", "A clean, filterable map from any spreadsheet with latitude and longitude.")]

FLOWS = [
    ("a", "Guided steps",
     "Four short screens, one decision each: describe, answer, review the parts, copy. A progress rail shows where you are.",
     "Lowest chance of getting lost. You can untick parts you don't want before the prompt is written.",
     "One more click than the others."),
    ("b", "Split workspace",
     "Chat on the left, your plan on the right. The plan fills in part by part while you talk, and the prompt sits pinned under it.",
     "You see the result growing, and follow-ups (\"add sign-in\") update the same plan instead of making a new one.",
     "Busy on small screens: on phones the plan becomes a tab."),
    ("c", "One box, instant plan",
     "The home page box comes with the three questions already under it as tap-chips (sensible answers pre-picked). One click gives the whole plan as a document.",
     "Least friction: no chat turns at all. Feels like a tool, not a conversation.",
     "Follow-ups happen by editing the box and re-running, not by chatting."),
    ("d", "Start from a kind of app",
     "First pick what you're making (tracker, booking, shop, community, content, something else). I show the usual parts for that kind, already matched to repos, then one line tailors it.",
     "Great for people who can't describe their app well yet. Teaches what parts an app has.",
     "Odd ideas land in \"something else\" and skip the head start."),
    ("e", "Prompt first",
     "The result leads with the finished prompt. Each part of the prompt has a margin note: the repo, why, and a swap button.",
     "For people who only want to copy and go. The prompt is the product.",
     "The reasoning is a side note, so first-timers may not read the why."),
]

HEROES = {
    "a": ("Don't ship the toy version.", "Five lines in an AI builder gets you a demo. Tell me what you're building and I'll find the proven open-source parts, then write the one prompt that builds it properly."),
    "b": ("Your AI can build anything. It just doesn't know what's already built.", "I do. Describe your app and I'll match each part to an open-source repo that already works, then hand you one prompt to paste."),
    "c": ("Build from proven parts, not from scratch.", "One sentence about your app. One click. A plan with a repo for every part and a prompt your AI builder can follow."),
    "d": ("Most of your app has already been built by someone.", "Pick what you're making. I'll show the parts it needs, the open-source repo for each, and write the prompt that puts them together."),
    "e": ("One prompt. Every proven part. Paste and build.", "Tell me your idea. I'll write the prompt your AI builder should have got: the right repos, in the right order, with the logic spelled out where none exists."),
}

CSS = """
:root{--paper:#f6f7f5;--ink:#1b1e23;--soft:#545a64;--pl:#aab1b9;--blue:#2350c8;--glue:#ffd21f;--white:#fff;--fd:'Saira Condensed','Arial Narrow',sans-serif;--fb:'Atkinson Hyperlegible',system-ui,sans-serif}
*{box-sizing:border-box}body{margin:0;background:#e4e6e3;color:var(--ink);font:16px/1.5 var(--fb)}
a{color:inherit}.page{max-width:1240px;margin:0 auto;padding:24px 20px 60px}
.intro{background:var(--white);border:2px solid var(--ink);padding:18px 22px;margin-bottom:26px}
.intro h1{font:800 40px/1 var(--fd);margin:0 0 6px}.intro p{margin:4px 0}.intro .pc{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:10px}
.intro .pc div{border-left:5px solid var(--blue);padding-left:10px}.intro .pc div+div{border-color:var(--pl)}
.switch{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}.switch a{font-weight:700;text-decoration:none;border:2px solid var(--ink);padding:6px 10px;background:var(--white)}.switch a.on{background:var(--ink);color:var(--paper)}
.label{font:800 15px var(--fd);letter-spacing:.8px;text-transform:uppercase;margin:30px 0 8px;color:var(--soft)}
.label b{color:var(--blue)}
.frame{background:var(--paper);border:2px solid var(--ink);box-shadow:6px 6px 0 var(--ink);overflow:hidden}
.url{background:var(--ink);color:#cbd0d6;font:13px monospace;padding:6px 12px}
.bar{display:flex;align-items:center;justify-content:space-between;padding:12px 22px;border-bottom:2px solid var(--ink);background:var(--paper)}
.brand{display:flex;align-items:center;gap:12px}.mark{font:800 26px/1 var(--fd);display:flex;gap:8px;align-items:center}
.mark i{width:24px;height:24px;border:2.5px solid var(--ink);border-radius:4px;display:inline-block;background:linear-gradient(var(--ink),var(--ink)) center/100% 2.5px no-repeat,linear-gradient(var(--ink),var(--ink)) center/2.5px 100% no-repeat;position:relative}
.by{font-weight:700;font-size:14px;padding-left:12px;border-left:2px solid var(--ink)}
.nav{display:flex;gap:4px}.nav span{font-weight:700;font-size:14.5px;padding:8px 11px}.nav span.on{background:var(--ink);color:var(--paper)}
.in{padding:28px 30px}.two{display:grid;grid-template-columns:1.05fr 1fr;gap:30px;align-items:start}
h2.big{font:800 52px/.98 var(--fd);margin:0 0 14px;letter-spacing:-.4px}.lede{font-size:18px;margin:0 0 16px;max-width:34em}
.kb{font-size:14px;color:var(--soft);border-left:3px solid var(--glue);padding-left:10px;margin-top:14px}
.box{background:var(--glue);border:3px solid var(--ink);padding:14px}.box .ta{background:var(--white);border:3px solid var(--ink);padding:12px;min-height:84px;font-size:17px;color:#6d737c}
.box .ta.filled{color:var(--ink)}
.go{display:block;text-align:center;background:var(--blue);color:#fff;border:3px solid var(--ink);padding:11px;font-weight:700;font-size:17px;margin-top:10px}
.chips{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px}.chip{border:2px solid var(--ink);background:var(--white);padding:5px 11px;font-weight:700;font-size:14px;border-radius:999px}
.chip.on{background:var(--ink);color:var(--paper)}.chip.sq{border-radius:0;font-weight:400}
.q{margin:10px 0}.q b{display:block;margin-bottom:6px}
.rail{display:flex;gap:0;margin:0 0 20px;border:2px solid var(--ink)}.rail span{flex:1;padding:8px 12px;font-weight:700;font-size:14px;border-right:2px solid var(--ink);background:var(--white)}
.rail span:last-child{border-right:0}.rail .done{background:var(--paper);color:var(--soft)}.rail .now{background:var(--ink);color:var(--paper)}
.goal{font:800 28px/1.1 var(--fd);margin:0 0 6px}.goal em{font-style:normal;color:var(--blue)}
.parts{list-style:none;margin:12px 0 0;padding:0;border-top:2px solid var(--ink)}
.part{display:grid;grid-template-columns:44px 1fr;gap:12px;padding:14px 0;border-bottom:1.5px dashed var(--pl)}
.num{font:800 26px/1 var(--fd);color:var(--blue)}.kind{font-size:12.5px;font-weight:700;text-transform:uppercase;letter-spacing:.6px;margin:0}.kind s{text-decoration:none;text-transform:none;font-weight:400;color:var(--soft);letter-spacing:0}
.part h4{font:800 21px/1.1 var(--fd);margin:1px 0 5px}.repo{color:var(--blue);font-weight:700;text-decoration:underline}
.time{font:800 12px/1 var(--fd);color:var(--blue);border:2px solid var(--blue);border-radius:999px;padding:4px 7px;margin-left:6px}
.why{margin:4px 0;font-size:15px}.shape{margin:0;padding-left:10px;border-left:4px solid var(--blue);font-size:15px}
.acts{font-size:13.5px;font-weight:700;color:var(--blue);margin-top:6px;display:flex;gap:14px}
.tick{width:20px;height:20px;border:2px solid var(--ink);display:inline-grid;place-items:center;font-size:13px;background:var(--ink);color:var(--paper);margin-right:6px;vertical-align:-3px}
.tick.off{background:var(--white)}
.one{border:3px solid var(--ink);background:var(--white);margin-top:16px}.one .h{background:var(--glue);border-bottom:2px solid var(--ink);padding:10px 14px;display:flex;justify-content:space-between;align-items:center;gap:10px}
.one .h b{font:800 22px var(--fd)}.copy{background:var(--ink);color:var(--paper);font-weight:700;font-size:14px;padding:8px 12px}
.one pre{margin:0;padding:12px 14px;white-space:pre-wrap;font:13.5px/1.55 var(--fb);max-height:260px;overflow:hidden}
.spec{border:2px dashed var(--pl);background:var(--white);padding:10px 14px;margin-top:12px;font-size:14.5px}.spec ol{margin:6px 0;padding-left:20px}
.you{margin-left:auto;max-width:80%;background:var(--ink);color:var(--paper);padding:9px 13px;border-radius:12px 12px 3px 12px;font-size:15px;width:fit-content}
.kit{background:var(--white);border:2px solid var(--ink);padding:12px 14px;margin:10px 0;font-size:15px}
.compose{display:flex;gap:8px;margin-top:12px}.compose div{flex:1;background:var(--white);border:3px solid var(--ink);padding:9px;color:#6d737c}.compose span{background:var(--blue);color:#fff;border:3px solid var(--ink);padding:9px 16px;font-weight:700}
.sheet{background:var(--white);border:2px solid var(--ink);padding:16px}
.toc{position:sticky;top:0;border:2px solid var(--ink);background:var(--white);padding:12px 14px;font-size:14.5px}.toc ol{padding-left:18px;margin:6px 0 12px}
.grid3{display:grid;grid-template-columns:repeat(3,1fr);border-top:2px solid var(--ink);border-left:2px solid var(--ink)}
.grid3>div{border-right:2px solid var(--ink);border-bottom:2px solid var(--ink);padding:14px;background:var(--white)}
.grid3 h5{font:800 21px/1.05 var(--fd);margin:0 0 4px}.grid3 p{margin:0 0 6px;font-size:14.5px}
.kinds{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.kinds div{border:2px solid var(--ink);background:var(--white);padding:14px}.kinds div.on{background:var(--ink);color:var(--paper)}
.kinds b{font:800 22px var(--fd);display:block}.kinds span{font-size:14px}
.margin{display:grid;grid-template-columns:1.25fr 1fr;border:3px solid var(--ink);background:var(--white)}
.margin .l{padding:14px 16px;border-right:2px solid var(--ink);font-size:14px;line-height:1.6}.margin .l p{margin:0 0 10px;padding:4px 6px}.margin .l p.hl{background:#fff4c2}
.margin .r{padding:14px;background:var(--paper);font-size:14px}.note{border-left:4px solid var(--blue);background:var(--white);padding:8px 10px;margin-bottom:10px}
.drawer{position:relative;margin-top:16px;background:var(--ink);color:var(--paper);padding:12px 16px;display:flex;justify-content:space-between;align-items:center;font-weight:700}
.drawer span.c{background:var(--glue);color:var(--ink);padding:8px 12px}
.tag{background:var(--glue);border:2px solid var(--ink);font-size:12px;font-weight:700;padding:2px 6px;margin-left:6px}
.muted{color:var(--soft)}.small{font-size:14px}
@media(max-width:900px){.two,.intro .pc,.margin{grid-template-columns:1fr}.grid3,.kinds{grid-template-columns:1fr 1fr}}
"""

FONTS = '<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Saira+Condensed:wght@500;700;800&display=swap" rel="stylesheet">'


def shell(title, body):
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>{FONTS}<link rel="stylesheet" href="flows.css"></head><body><div class="page">{body}</div></body></html>"""


def bar(on):
    tabs = "".join(f'<span class="{"on" if t == on else ""}">{t}</span>' for t in ["Plan my app", "Explore repos", "Try in 10 min"])
    return f'<div class="bar"><div class="brand"><span class="mark"><i></i>Kitbash</span><span class="by">by Sooraj Ram</span></div><div class="nav">{tabs}</div></div>'


def frame(n, name, url, on, inner):
    return f'<p class="label"><b>Screen {n}</b> · {name}</p><div class="frame"><div class="url">kitbash.app{url}</div>{bar(on)}<div class="in">{inner}</div></div>'


def part_html(i, p, extra="", tick=None):
    kind, tech, name, repo, time, why, shape = p
    t = "" if tick is None else f'<span class="tick {"" if tick else "off"}">{"✓" if tick else ""}</span>'
    return (f'<li class="part"><div class="num">{i:02d}</div><div><p class="kind">{t}{kind} <s>({tech})</s></p><h4>{name}</h4>'
            f'<div><span class="repo">{repo} ↗</span><span class="time">{time}</span>{extra}</div>'
            f'<p class="why">{why}</p><p class="shape"><b>In your app:</b> {shape}</p></div></li>')


def prompt_text(n=7):
    lines = [f"I want to {GOAL}. I'm not a developer, so explain each step in plain words.", "",
             "Where I name an open-source project, read its README first and use it instead of writing that part from scratch...", ""]
    for i, p in enumerate(PARTS[:n], 1):
        lines.append(f"{i}. {p[2]}: {p[3]}\n   Goal: {p[6]}")
    lines += ["", "8. Shopping list (no project, build it directly)", "   How it should work: collect this week's ingredients, merge duplicates, group by aisle...", "",
              "Work one part at a time. Before each part, tell me what you'll change and wait for my OK."]
    return "\n".join(lines)


def one_prompt():
    return f'<div class="one"><div class="h"><div><b>Your one prompt</b><div class="small">All 8 parts, in order. Paste into Claude Code, Cursor or Antigravity.</div></div><span class="copy">Copy the prompt</span></div><pre>{prompt_text()}</pre></div>'


def spec_html():
    t, steps, done = SPEC
    return f'<div class="spec"><b>08 · {t}</b><ol>{"".join(f"<li>{s}</li>" for s in steps)}</ol><span class="muted">Done when: {done}</span></div>'


def hero(key, box_extra=""):
    h, l = HEROES[key]
    return (f'<div class="two"><div><h2 class="big">{h}</h2><p class="lede">{l}</p>'
            f'<p class="kb"><b>kitbash</b> (n.): making something new from parts of existing kits. Model makers have done it for decades.</p></div>'
            f'<div><div class="box"><div class="ta">Describe your app in a sentence or two</div>{box_extra}<span class="go">Plan my app</span></div>'
            f'<div class="chips"><b class="small">Try:</b><span class="chip sq">A recipe saver with a weekly meal plan</span><span class="chip sq">A booking page for my yoga classes</span><span class="chip sq">A habit tracker friends can use</span></div></div></div>')


def questions(prepicked=True):
    return "".join(f'<div class="q"><b>{q}</b><div class="chips">{"".join(f"""<span class="chip {"on" if prepicked and j == k else ""}">{o}</span>""" for j, o in enumerate(opts))}</div></div>' for q, opts, k in QUESTIONS)


def common_screens(start):
    explore = ('<div class="two"><div><p class="goal">Explore repos</p><p class="muted">Ask about one thing. I answer only from repos I\'ve checked, and say so when I have none.</p>'
               '<div class="you">Is there something for adding a search bar to my app?</div>'
               '<div class="kit"><b>Yes, two good ones.</b><br><span class="repo">Orama</span><span class="time">20 min</span> runs in the browser, no server. Best for small apps.<br>'
               '<span class="repo">Meilisearch</span><span class="time">1 hr+</span> for big lists; needs a server.<br><span class="acts">Copy Orama\'s prompt · Add to my plan</span></div>'
               '<div class="you">Anything to count steps?</div><div class="kit"><b>No repo I trust for that.</b> I can write the logic for your AI builder instead: read the motion sensor, count each peak above a set level, ignore peaks under a quarter second apart.</div>'
               '<div class="compose"><div>Ask about a feature, a kind of app, or a repo name</div><span>Ask</span></div></div>'
               '<div><div class="sheet"><b>Ask me things like</b><ul class="small"><li>"What should I use for sign-in?"</li><li>"Is Supabase overkill for a to-do app?"</li><li>"Show me free icon sets"</li><li>"What does PWABuilder do?"</li></ul>'
               '<b>Or browse</b><div class="chips"><span class="chip sq">Make it ready for people 62</span><span class="chip sq">Give it character 34</span><span class="chip sq">Add AI models 27</span><span class="chip sq">All 16 topics →</span></div></div></div></div>')
    quick = ('<p class="goal">Try in 10 minutes</p><p class="muted">Small upgrades almost any project can take today. Copy, paste into your AI builder, done.</p><div class="grid3">'
             + "".join(f'<div><h5>{t}</h5><p>{r}</p><p class="muted small">With <u>{w}</u></p><span class="copy">Copy the prompt</span></div>' for t, w, r in QUICK) + '</div>')
    return frame(start, "Explore repos (chat about one need)", "/explore", "Explore repos", explore) + frame(start + 1, "Try in 10 min (its own section)", "/quick", "Try in 10 min", quick)


def flow_a():
    s = frame(1, "Home", "/", "Plan my app", hero("a"))
    s += frame(2, "Step 2 of 4: quick questions", "/plan", "Plan my app",
               '<div class="rail"><span class="done">1 Describe ✓</span><span class="now">2 Quick questions</span><span>3 Review parts</span><span>4 Copy prompt</span></div>'
               f'<p class="goal">Your goal: <em>I want to {GOAL}</em></p><p class="muted">Three taps so I pick the right parts. Skip any.</p>{questions()}<span class="go" style="max-width:300px">Next: see the parts</span>')
    s += frame(3, "Step 3 of 4: review parts (untick what you don't want)", "/plan", "Plan my app",
               '<div class="rail"><span class="done">1 Describe ✓</span><span class="done">2 Questions ✓</span><span class="now">3 Review parts</span><span>4 Copy prompt</span></div>'
               '<p class="goal">8 parts. A proven repo for 7, logic written out for 1.</p><ol class="parts">'
               + "".join(part_html(i, p, '<span class="acts" style="display:inline">· Swap</span>', tick=(i != 7)) for i, p in enumerate(PARTS, 1)) + f'</ol>{spec_html()}<span class="go" style="max-width:300px">Next: write my prompt</span>')
    s += frame(4, "Step 4 of 4: copy", "/plan", "Plan my app",
               '<div class="rail"><span class="done">1 Describe ✓</span><span class="done">2 Questions ✓</span><span class="done">3 Parts ✓</span><span class="now">4 Copy prompt</span></div>'
               + one_prompt() + '<p class="small muted">Next: paste it, build part 1, come back to swap anything that didn\'t fit.</p>')
    return s + common_screens(5)


def flow_b():
    left = (f'<div class="you">{ASK}</div><div class="kit">Three taps so I pick the right parts:{questions()}</div>'
            '<div class="you">My family · Both · Yes</div><div class="kit">Done: 8 parts, a repo for 7. The plan is on the right. Want to change anything?</div>'
            '<div class="you">Add a way to share a recipe with a friend</div><div class="kit">Added part 09: a share link. Updated the prompt.</div>'
            '<div class="compose"><div>Change a part, or ask why</div><span>Send</span></div>')
    right = ('<div class="sheet"><p class="goal" style="font-size:24px">Recipe and meal planner</p><p class="small muted">Updates as we talk · 9 parts</p><ol class="parts">'
             + "".join(part_html(i, p) for i, p in enumerate(PARTS[:4], 1)) + '<li class="part"><div class="num">…</div><div class="muted">5 more parts</div></li></ol>'
             '<div class="drawer"><span>Your one prompt · 9 parts</span><span class="c">Copy</span></div></div>')
    s = frame(1, "Home", "/", "Plan my app", hero("b"))
    s += frame(2, "Plan workspace: chat left, live plan right", "/plan", "Plan my app", f'<div class="two" style="grid-template-columns:1fr 1.1fr">{"<div>" + left + "</div>"}<div>{right}</div></div>')
    return s + common_screens(3)


def flow_c():
    box = f'<div style="margin-top:10px">{questions()}</div>'
    s = frame(1, "Home: the questions sit under the box, sensible answers pre-picked", "/", "Plan my app", hero("c", box).replace('class="ta"', 'class="ta filled"').replace("Describe your app in a sentence or two", ASK))
    toc = '<div class="toc"><b>Your plan</b><ol>' + "".join(f"<li>{p[2]}</li>" for p in PARTS) + '<li>Shopping list</li></ol><span class="copy">Copy the one prompt</span><p class="small muted">Edit the box above and re-run to change it.</p></div>'
    doc = (f'<p class="goal">Your goal: <em>I want to {GOAL}</em></p><p class="small">For: my family · on phone and laptop · with a shopping list</p><ol class="parts">'
           + "".join(part_html(i, p, '<span class="acts" style="display:inline">· Swap</span>') for i, p in enumerate(PARTS, 1)) + f'</ol>{spec_html()}{one_prompt()}')
    s += frame(2, "Plan document with a sticky contents list and copy button", "/plan", "Plan my app", f'<div class="two" style="grid-template-columns:1fr 260px"><div>{doc}</div><div>{toc}</div></div>')
    return s + common_screens(3)


def flow_d():
    kinds = [("Tracker", "habits, money, health, workouts"), ("Booking", "classes, appointments, tables"), ("Collection", "recipes, books, notes, links"),
             ("Shop", "sell products or downloads"), ("Community", "posts, comments, members"), ("Something else", "describe it in your words")]
    pick = (f'<h2 class="big">{HEROES["d"][0]}</h2><p class="lede">{HEROES["d"][1]}</p><p class="goal" style="font-size:24px">What are you making?</p><div class="kinds">'
            + "".join(f'<div class="{"on" if k == "Collection" else ""}"><b>{k}</b><span>{d}</span></div>' for k, d in kinds) + '</div>')
    board = ('<p class="goal">A collection app usually has these parts</p><p class="muted">Already matched to repos. Untick what you don\'t need, then tell me one line about yours.</p>'
             '<div class="box" style="margin:10px 0 16px"><div class="ta filled">Recipes from any website, plus a weekly meal plan</div><span class="go">Tailor it to my app</span></div><div class="grid3">'
             + "".join(f'<div><p class="kind"><span class="tick">✓</span>{p[0]}</p><h5>{p[2]}</h5><p><span class="repo">{p[3]}</span><span class="time">{p[4]}</span></p><p>{p[6]}</p></div>' for p in PARTS[:6])
             + '</div><div class="drawer"><span>Your one prompt · 7 parts selected</span><span class="c">Copy</span></div>')
    s = frame(1, "Home: pick a kind of app first", "/", "Plan my app", pick)
    s += frame(2, "Parts board with a sticky prompt drawer", "/plan/collection", "Plan my app", board)
    return s + common_screens(3)


def flow_e():
    notes = "".join(f'<div class="note"><b>{i:02d} {p[3]}</b><span class="time">{p[4]}</span><br>{p[5].split(". ")[0]}.<br><span class="acts">Why · Swap · Remove</span></div>' for i, p in enumerate(PARTS[:5], 1))
    paras = "".join(f'<p class="{"hl" if i == 1 else ""}"><b>{i}. {p[2]}:</b> use {p[3]}. {p[6]}</p>' for i, p in enumerate(PARTS[:5], 1))
    res = (f'<p class="goal">Here\'s the prompt your AI builder should have got.</p><p class="muted">Copy it as it is, or check the notes on the right first.</p>'
           f'<div class="h" style="display:flex;justify-content:space-between;background:var(--glue);border:3px solid var(--ink);border-bottom:0;padding:10px 14px"><b style="font:800 22px var(--fd)">Your one prompt · 8 parts</b><span class="copy">Copy the prompt</span></div>'
           f'<div class="margin"><div class="l"><p>I want to {GOAL}. I\'m not a developer...</p>{paras}<p>8. Shopping list: build it directly. Collect this week\'s ingredients, merge duplicates, group by aisle...</p></div><div class="r"><b class="small">Notes on each part</b>{notes}</div></div>')
    s = frame(1, "Home", "/", "Plan my app", hero("e"))
    s += frame(2, "One quick check (single card, skippable)", "/plan", "Plan my app", f'<p class="goal">Before I write it: three taps</p>{questions()}<span class="go" style="max-width:300px">Write my prompt</span> <span class="small muted">or skip</span>')
    s += frame(3, "Result: the prompt with margin notes", "/plan", "Plan my app", res)
    return s + common_screens(4)


BUILDERS = {"a": flow_a, "b": flow_b, "c": flow_c, "d": flow_d, "e": flow_e}


def main():
    (OUT / "flows.css").write_text(CSS, encoding="utf-8")
    nav = lambda on: '<div class="switch">' + "".join(f'<a href="flow-{k}.html" class="{"on" if k == on else ""}">{k.upper()} · {n}</a>' for k, n, *_ in FLOWS) + '<a href="index.html">All five</a></div>'
    for k, name, what, good, bad in FLOWS:
        intro = f'{nav(k)}<div class="intro"><h1>Flow {k.upper()}: {name}</h1><p>{what}</p><div class="pc"><div><b>Good:</b> {good}</div><div><b>Trade-off:</b> {bad}</div></div></div>'
        (OUT / f"flow-{k}.html").write_text(shell(f"Flow {k.upper()} · {name}", intro + BUILDERS[k]()), encoding="utf-8")
    cards = "".join(f'<div class="intro"><h1 style="font-size:30px"><a href="flow-{k}.html">{k.upper()} · {name}</a></h1><p>{what}</p><p class="small"><b>Headline:</b> "{HEROES[k][0]}"</p><div class="pc"><div><b>Good:</b> {good}</div><div><b>Trade-off:</b> {bad}</div></div></div>' for k, name, what, good, bad in FLOWS)
    shared = ('<div class="intro"><h1 style="font-size:30px">In every flow</h1><p>Three sections in the header: <b>Plan my app</b> (end-to-end prompt), <b>Explore repos</b> (chat about one need, see if a repo makes sense) and <b>Try in 10 min</b>. '
              'The byline sits next to the logo, and the logo always goes home. Parts with no repo get their logic spelled out (see the shopping list). The example is a recipe app: every part has a real repo in the catalog.</p></div>')
    (OUT / "index.html").write_text(shell("Kitbash flows", nav("") + '<div class="intro"><h1>Kitbash: five flows to choose from</h1><p>Same theme, same example, different journeys. Open each one and scroll through its screens.</p></div>' + shared + cards), encoding="utf-8")
    print("wrote", len(FLOWS), "flows")


if __name__ == "__main__":
    main()

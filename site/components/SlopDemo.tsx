// Before / after, row by row: what you paste, what you get, what happens when you use it.
// The "without" app is deliberately AI slop (gradient, emoji, glass) so the difference is obvious at a glance.
export default function SlopDemo() {
  return (
    <div className="cmp">
      <div className="cmp-head"><span />
        <b className="bad">Without Sembl</b>
        <b className="good">With Sembl</b>
      </div>

      <div className="cmp-row">
        <p className="cmp-label"><span>1</span>What you paste into the AI builder</p>
        <div className="cmp-cell">
          <pre className="paste short">Build me a recipe app where I can save recipes and plan my meals for the week.</pre>
          <p className="cmp-note">One line. The builder guesses everything else.</p>
        </div>
        <div className="cmp-cell">
          <pre className="paste">{`## Build order
### 1. Save a recipe from any link
- Use: recipe-scrapers
- Done when: paste a link, a clean card appears
### 2. Plan the week
- Use: FullCalendar
### 3. Recipes on every device
- Use: Supabase (data + sign-in)
## Rules
- Its own look: no gradients, no emoji
- Empty, loading and error states`}</pre>
          <p className="cmp-note">A full brief: the parts, a proven component for each, and how to check them.</p>
        </div>
      </div>

      <div className="cmp-row">
        <p className="cmp-label"><span>2</span>What you get</p>
        <div className="cmp-cell">
          <div className="mock slop-mock" role="img" aria-label="A generic AI-made recipe app with a purple gradient and emoji">
            <div className="sm-hero">
              <p className="sm-title">✨ RecipeAI ✨</p>
              <p className="sm-sub">Your AI-powered culinary companion 🍳</p>
              <div className="sm-glass"><span className="sm-input">🔗 Paste a recipe URL…</span><span className="sm-btn">Get Started 🚀</span></div>
              <div className="sm-feats"><span>🍝<b>Smart Recipes</b></span><span>📅<b>Meal Plans</b></span><span>🛒<b>Shopping</b></span></div>
            </div>
          </div>
        </div>
        <div className="cmp-cell">
          <div className="mock good-mock" role="img" aria-label="The same app, designed: an import box, a recipe card and a week planner">
            <div className="gm-bar"><b>Pantry</b><span className="gm-sync">Synced · 2 devices</span></div>
            <div className="gm-import"><span>https://www.example.com/lemon-dal</span><b>Import</b></div>
            <div className="gm-card">
              <div className="gm-img" aria-hidden="true" />
              <div><p className="gm-name">Lemon dal</p><p className="gm-meta">35 min · serves 4</p><p className="gm-ing">Toor dal · lemon · turmeric · cumin · ghee</p></div>
            </div>
            <div className="gm-week">
              {["Mon", "Tue", "Wed", "Thu", "Fri"].map((d, i) => (
                <div key={d}><span>{d}</span>{i === 0 && <i>Lemon dal</i>}{i === 2 && <i>Palak paneer</i>}{i === 3 && <i className="ghost">Drop here</i>}</div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="cmp-row">
        <p className="cmp-label"><span>3</span>When someone uses it</p>
        <ul className="cmp-cell outcomes bad">
          <li>Paste a recipe link: <b>it spins forever</b></li>
          <li>Refresh the page: <b>your recipes are gone</b></li>
          <li>Open it on your phone: <b>nothing is there</b></li>
          <li>Show a friend: <b>looks like every AI app</b></li>
        </ul>
        <ul className="cmp-cell outcomes good">
          <li>Paste a recipe link: <b>a clean card in seconds</b></li>
          <li>Refresh the page: <b>everything is still there</b></li>
          <li>Open it on your phone: <b>same recipes, same plan</b></li>
          <li>Show a friend: <b>looks made for cooking</b></li>
        </ul>
      </div>
    </div>
  );
}

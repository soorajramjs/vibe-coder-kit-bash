// The same recipe app twice: once from a five-line prompt, once from a Sembl plan.
// The left mock is deliberately "AI slop" (gradient, emoji, glass); the right one is what a plan produces.
export default function SlopDemo() {
  return (
    <div className="ba">
      <div className="ba-col">
        <h3><span className="dot" />From a five-line prompt</h3>
        <div className="mock slop-mock" aria-label="Example of a generic AI-made recipe app">
          <div className="sm-hero">
            <p className="sm-title">✨ RecipeAI ✨</p>
            <p className="sm-sub">Your AI-powered culinary companion 🍳</p>
            <div className="sm-glass">
              <span className="sm-input">🔗 Paste a recipe URL…</span>
              <span className="sm-btn">Get Started 🚀</span>
            </div>
            <div className="sm-feats">
              <span>🍝<b>Smart Recipes</b></span><span>📅<b>Meal Planning</b></span><span>🛒<b>Shopping</b></span>
            </div>
          </div>
        </div>
        <ul>
          <li><span><b>Import spins forever.</b> Nothing actually reads the recipe page.</span></li>
          <li><span><b>Recipes vanish on refresh.</b> They only live in this browser.</span></li>
          <li><span><b>Looks like every AI app.</b> Gradient, emoji, glass cards.</span></li>
          <li><span><b>Meal plan is a static list.</b> No calendar, nothing to drag.</span></li>
        </ul>
      </div>

      <div className="ba-col good">
        <h3><span className="dot" />From a Sembl plan</h3>
        <div className="mock good-mock" aria-label="Example of the same app built from a plan">
          <div className="gm-bar"><b>Pantry</b><span className="gm-sync">Synced · 2 devices</span></div>
          <div className="gm-import"><span>https://www.example.com/lemon-dal</span><b>Import</b></div>
          <div className="gm-card">
            <div className="gm-img" aria-hidden="true" />
            <div>
              <p className="gm-name">Lemon dal</p>
              <p className="gm-meta">35 min · serves 4</p>
              <p className="gm-ing">Toor dal · lemon · turmeric · cumin · ghee</p>
            </div>
          </div>
          <div className="gm-week">
            {["Mon", "Tue", "Wed", "Thu", "Fri"].map((d, i) => (
              <div key={d}><span>{d}</span>{i === 0 && <i>Lemon dal</i>}{i === 2 && <i>Palak paneer</i>}{i === 3 && <i className="ghost">Drop here</i>}</div>
            ))}
          </div>
        </div>
        <ul>
          <li><span><b>Import reads hundreds of recipe sites</b> into clean ingredients and steps.</span></li>
          <li><span><b>Saved and synced</b> to every device, with sign-in from the same database.</span></li>
          <li><span><b>Its own look,</b> from a set of design rules instead of the default.</span></li>
          <li><span><b>A real week view</b> you drag recipes onto.</span></li>
        </ul>
      </div>
    </div>
  );
}

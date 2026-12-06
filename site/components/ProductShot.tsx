// The hero's one rich element: the real workspace, mid-way through a plan (a static picture of the actual UI).
export default function ProductShot() {
  return (
    <div className="shot" role="img" aria-label="The Sembl workspace: a short chat on the left, the plan on the right">
      <div className="shot-bar"><i /><i /><i /><span>sembl · Plan my app</span></div>
      <div className="shot-body">
        <div className="shot-chat">
          <p className="s-you">A booking page for my yoga classes</p>
          <p className="s-me">Do students pay for classes, or is it free?</p>
          <div className="s-chips"><span>Free</span><span className="on">Monthly packs</span><span>Per class</span></div>
          <p className="s-you">Monthly packs of 8 classes</p>
          <div className="s-sum">
            <b>What I understood</b>
            <span>40 regular students book a slot</span>
            <span>They pay for packs of 8 classes</span>
            <span>A reminder the evening before</span>
          </div>
        </div>
        <div className="shot-plan">
          <p className="s-h">The plan</p>
          {[
            ["The main feature", "Students pick a class slot", "Easy!Appointments"],
            ["Taking payments", "Sell packs of 8 classes", "Polar"],
            ["Saving data", "Bookings and sign-in in one place", "Supabase"],
            ["Reminders", "Email the evening before class", "Plunk"],
          ].map(([k, n, t]) => (
            <div className="s-card" key={n}>
              <span className="s-kind">{k}</span>
              <b>{n}</b>
              <span className="s-tool">{t}</span>
            </div>
          ))}
          <div className="s-ready"><span>Your prompt is ready</span><em>Copy prompt</em></div>
        </div>
      </div>
    </div>
  );
}

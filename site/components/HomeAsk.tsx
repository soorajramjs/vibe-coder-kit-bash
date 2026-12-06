"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { EXAMPLES } from "./Planner";

// The home page box. Sending opens the plan workspace, which picks up from here.
export default function HomeAsk() {
  const router = useRouter();
  const [v, setV] = useState("");
  const go = (t: string) => { if (t.trim()) router.push(`/plan?q=${encodeURIComponent(t.trim())}`); };
  return (
    <div className="home-ask">
      <form className="composer big" onSubmit={(e) => { e.preventDefault(); go(v); }}>
        <textarea value={v} rows={3} maxLength={500} aria-label="Describe your app"
          placeholder="Describe the app you want to build…"
          onChange={(e) => setV(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); go(v); } }} />
        <div className="composer-bar">
          <span className="hint">I&apos;ll ask a few questions, then plan it part by part.</span>
          <button className="send" disabled={!v.trim()}>Start planning</button>
        </div>
      </form>
      <div className="examples">
        {EXAMPLES.slice(0, 3).map((e) => <button type="button" key={e} onClick={() => go(e)}>{e}</button>)}
      </div>
    </div>
  );
}

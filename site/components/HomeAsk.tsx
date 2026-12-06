"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { EXAMPLES } from "./Planner";

// The home page box. Sending opens the plan page, which runs the chat.
export default function HomeAsk() {
  const router = useRouter();
  const [v, setV] = useState("");
  const go = (t: string) => { if (t.trim()) router.push(`/plan?q=${encodeURIComponent(t.trim())}`); };
  return (
    <div className="home-ask">
      <form className="composer big" onSubmit={(e) => { e.preventDefault(); go(v); }}>
        <textarea value={v} rows={3} maxLength={500} aria-label="Describe your project"
          placeholder="e.g. An app for women to track their period cycle and get a reminder before the next one"
          onChange={(e) => setV(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); go(v); } }} />
        <button className="go" disabled={!v.trim()}>Plan my app</button>
      </form>
      <div className="examples">
        <span>Try one:</span>
        {EXAMPLES.map((e) => <button type="button" key={e} onClick={() => go(e)}>{e}</button>)}
      </div>
    </div>
  );
}

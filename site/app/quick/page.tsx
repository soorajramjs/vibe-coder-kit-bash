import Link from "next/link";
import QuickWins from "@/components/QuickWins";

export const metadata = { title: "Try in 10 min" };

export default function QuickPage() {
  return (
    <div className="pagehead">
      <h1>Try in 10 minutes</h1>
      <p className="lede">Small upgrades almost any project can take today. Copy the prompt, paste it into your AI builder, done. Want the bigger picture? <Link href="/plan">Plan your whole app</Link>.</p>
      <QuickWins bare />
    </div>
  );
}

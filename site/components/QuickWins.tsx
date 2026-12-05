import Link from "next/link";
import CopyButton from "./CopyButton";
import { QUICK, toolById } from "@/lib/catalog";

// "Do it in 10 minutes": one small upgrade per card, with the prompt ready to copy.
export default function QuickWins() {
  const items = QUICK.map((q) => ({ ...q, tool: toolById(q.id) })).filter((q) => q.tool);
  return (
    <section>
      <div className="sechead">
        <h2>Do it in 10 minutes</h2>
        <p>Small upgrades almost any project can take today. Copy the prompt, paste it into your AI builder, done.</p>
      </div>
      <ol className="quick">
        {items.map((q) => (
          <li key={q.id}>
            <h3>{q.title}</h3>
            <p>{q.result}</p>
            <p className="with">With <Link href={`/tool/${q.tool!.id}`}>{q.tool!.name}</Link></p>
            <CopyButton text={q.tool!.prompt} label="Copy the prompt" className="copy big" />
          </li>
        ))}
      </ol>
    </section>
  );
}

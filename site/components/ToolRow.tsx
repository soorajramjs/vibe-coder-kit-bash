import Link from "next/link";
import CopyButton from "./CopyButton";
import { EFFORT, TIME, type Tool } from "@/lib/catalog";

export default function ToolRow({ tool }: { tool: Tool }) {
  return (
    <div className="part">
      <div className="callout" title={EFFORT[tool.effort]}>{TIME[tool.effort] ?? "?"}</div>
      <div>
        <h3><Link href={`/tool/${tool.id}`}>{tool.name}</Link></h3>
        <p>{tool.why}</p>
        <div className="fit">{EFFORT[tool.effort] ?? tool.effort} Free, {tool.source === "huggingface" ? "on Hugging Face" : "on GitHub"}.</div>
      </div>
      <div className="glue">
        <div className="k">Paste this into your AI builder <CopyButton text={tool.prompt} /></div>
        <q>{tool.prompt}</q>
      </div>
    </div>
  );
}

import Link from "next/link";
import CopyButton from "./CopyButton";
import { EFFORT, type Tool } from "@/lib/catalog";

export default function ToolRow({ tool }: { tool: Tool }) {
  return (
    <div className="part">
      <div className="callout">{tool.part}</div>
      <div>
        <h3>
          <Link href={`/tool/${tool.id}`}>{tool.name}</Link>
        </h3>
        <p>{tool.why}</p>
        <div className="fit">
          <b>{EFFORT[tool.effort]?.split(".")[0] ?? tool.effort}.</b> {tool.source === "huggingface" ? "On Hugging Face." : "On GitHub."}
        </div>
      </div>
      <div className="glue">
        <div className="k">
          Prompt, ready to paste <CopyButton text={tool.prompt} />
        </div>
        <q>{tool.prompt}</q>
      </div>
    </div>
  );
}

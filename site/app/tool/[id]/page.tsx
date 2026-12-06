import Link from "next/link";
import { notFound } from "next/navigation";
import CopyButton from "@/components/CopyButton";
import { EFFORT, JOBS, TIME, jobLabel, toolById, tools } from "@/lib/catalog";

export function generateStaticParams() {
  return tools.map((t) => ({ id: t.id }));
}

export async function generateMetadata({ params }: PageProps<"/tool/[id]">) {
  const { id } = await params;
  const t = toolById(id);
  return t ? { title: t.name, description: t.why } : { title: "Tool" };
}

export default async function ToolPage({ params }: PageProps<"/tool/[id]">) {
  const { id } = await params;
  const t = toolById(id);
  if (!t) notFound();
  const pairs = t.pairsWith.map(toolById).filter((p) => !!p);
  return (
    <section className="first tool">
      <div className="toolhead">
        <div className="callout" title={EFFORT[t.effort]}>{t.source === "huggingface" ? "Open AI model" : "Open-source project"} · {TIME[t.effort] ?? "?"} setup</div>
        <div>
          <h1>{t.name}</h1>
          <p className="lede">{t.why}</p>
        </div>
      </div>
      <dl className="facts">
        <dt>What it is</dt><dd>{t.what}</dd>
        <dt>Use it when</dt><dd>{t.useWhen.join(" · ")}</dd>
        <dt>Time to set up</dt><dd>{EFFORT[t.effort] ?? t.effort}</dd>
        <dt>Helps you</dt>
        <dd>{t.jobs.map((k, i) => {
          const j = JOBS.find((x) => x.key === k);
          return <span key={k}>{i > 0 && ", "}{j ? <Link href={`/job/${j.slug}`}>{j.label}</Link> : jobLabel(k)}</span>;
        })}</dd>
        <dt>Licence</dt><dd>{t.license}</dd>
        <dt>Where</dt>
        <dd>
          <a href={t.url} target="_blank" rel="noreferrer">{t.source === "huggingface" ? "Hugging Face" : "GitHub"}</a>
          {t.tryUrl && <> · <a href={t.tryUrl} target="_blank" rel="noreferrer">Try it</a></>}
        </dd>
      </dl>
      <div className="all">
        <div className="k">This component on its own <CopyButton text={t.prompt} label="Copy the prompt" /></div>
        <pre>{t.prompt}</pre>
      </div>
      {pairs.length > 0 && (
        <p className="works">Works well with: {pairs.map((p, i) => (
          <span key={p!.id}>{i > 0 && ", "}<Link href={`/tool/${p!.id}`}>{p!.name}</Link></span>
        ))}</p>
      )}
    </section>
  );
}

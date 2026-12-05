import { notFound } from "next/navigation";
import ToolRow from "@/components/ToolRow";
import { JOBS, jobBySlug, toolsForJob } from "@/lib/catalog";

export function generateStaticParams() {
  return JOBS.map((j) => ({ slug: j.slug }));
}

export async function generateMetadata({ params }: PageProps<"/job/[slug]">) {
  const { slug } = await params;
  return { title: jobBySlug(slug)?.label ?? "Job" };
}

const ORDER: Record<string, number> = { "click and use": 0, "install once": 1, "needs setup": 2 };

export default async function JobPage({ params }: PageProps<"/job/[slug]">) {
  const { slug } = await params;
  const job = jobBySlug(slug);
  if (!job) notFound();
  const parts = toolsForJob(job.key).sort((a, b) => (ORDER[a.effort] ?? 3) - (ORDER[b.effort] ?? 3));
  return (
    <section className="first">
      <div className="sechead">
        <h2>Tray: {job.label.toLowerCase()}</h2>
        <p>{job.blurb} {parts.length} parts, quickest to fit first.</p>
      </div>
      {parts.map((t) => <ToolRow key={t.id} tool={t} />)}
    </section>
  );
}

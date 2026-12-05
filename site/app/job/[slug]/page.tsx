import Link from "next/link";
import { notFound } from "next/navigation";
import ToolRow from "@/components/ToolRow";
import { JOBS, jobBySlug, toolsForJob } from "@/lib/catalog";

export function generateStaticParams() {
  return JOBS.map((j) => ({ slug: j.slug }));
}

export async function generateMetadata({ params }: PageProps<"/job/[slug]">) {
  const { slug } = await params;
  return { title: jobBySlug(slug)?.label ?? "Topic" };
}

const ORDER: Record<string, number> = { "click and use": 0, "install once": 1, "needs setup": 2 };

export default async function JobPage({ params }: PageProps<"/job/[slug]">) {
  const { slug } = await params;
  const job = jobBySlug(slug);
  if (!job) notFound();
  const list = toolsForJob(job.key).sort((a, b) => (ORDER[a.effort] ?? 3) - (ORDER[b.effort] ?? 3));
  return (
    <section className="first">
      <p className="crumb"><Link href="/jobs">All topics</Link></p>
      <div className="sechead">
        <h2>{job.label}</h2>
        <p>{job.blurb} {list.length} free tools, quickest first. Copy a prompt and paste it into your AI builder.</p>
      </div>
      {list.map((t) => <ToolRow key={t.id} tool={t} />)}
      <p className="more">Not sure which one? <Link href="/#ask">Describe your project</Link> and we&apos;ll pick for you.</p>
    </section>
  );
}

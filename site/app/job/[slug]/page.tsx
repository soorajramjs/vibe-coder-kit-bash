import { Suspense } from "react";
import { notFound } from "next/navigation";
import Browse from "@/components/Browse";
import { JOBS, browseData, jobBySlug } from "@/lib/catalog";

export function generateStaticParams() {
  return JOBS.map((j) => ({ slug: j.slug }));
}

export async function generateMetadata({ params }: PageProps<"/job/[slug]">) {
  const { slug } = await params;
  return { title: jobBySlug(slug)?.label ?? "Topic" };
}

// Same page as /tools, opened on one topic.
export default async function JobPage({ params }: PageProps<"/job/[slug]">) {
  const { slug } = await params;
  if (!jobBySlug(slug)) notFound();
  return (
    <Suspense>
      <Browse {...browseData()} initialTopic={slug} />
    </Suspense>
  );
}

import { Suspense } from "react";
import Explore from "@/components/Explore";
import { JOBS, toolsForJob } from "@/lib/catalog";

export const metadata = { title: "Explore" };

export default function ExplorePage() {
  return (
    <Suspense>
      <Explore topics={JOBS.map((j) => ({ slug: j.slug, label: j.label, count: toolsForJob(j.key).length }))} />
    </Suspense>
  );
}

import Link from "next/link";
import { JOBS, toolsForJob } from "@/lib/catalog";

export default function Trays({ limit, wide = false }: { limit?: number; wide?: boolean }) {
  const jobs = limit ? JOBS.slice(0, limit) : JOBS;
  return (
    <div className={wide ? "trays wide" : "trays"} role="list">
      {jobs.map((j) => (
        <Link key={j.slug} href={`/job/${j.slug}`} role="listitem">
          {j.label}
          <span>{toolsForJob(j.key).length}</span>
        </Link>
      ))}
    </div>
  );
}

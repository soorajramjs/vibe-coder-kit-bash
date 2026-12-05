import AskKitbash from "@/components/AskKitbash";
import ToolRow from "@/components/ToolRow";
import Trays from "@/components/Trays";
import Link from "next/link";
import { JOBS, toolsForJob } from "@/lib/catalog";

export default function Home() {
  const featured = JOBS[0];
  const parts = toolsForJob(featured.key).filter((t) => t.effort !== "needs setup").slice(0, 4);
  return (
    <>
      <AskKitbash
        left={
          <>
            <h1>Your AI writes what you ask for. We show you what to ask for.</h1>
            <p className="lede">
              AI builders follow instructions. They rarely tell you a better, proven open-source tool already exists for what you&apos;re
              making. Every part here is free, checked by hand, and comes with a prompt ready to paste.
            </p>
            <p className="ask">What do you want to improve?</p>
            <Trays limit={10} />
            <p className="more"><Link href="/jobs">See all {JOBS.length} jobs</Link></p>
          </>
        }
      />
      <section>
        <div className="sechead">
          <h2>Tray: {featured.label.toLowerCase()}</h2>
          <p>{featured.blurb} Pick one, copy its prompt, paste it into your AI builder.</p>
        </div>
        {parts.map((t) => <ToolRow key={t.id} tool={t} />)}
        <p className="more"><Link href={`/job/${featured.slug}`}>All {toolsForJob(featured.key).length} parts for this job</Link></p>
      </section>
    </>
  );
}

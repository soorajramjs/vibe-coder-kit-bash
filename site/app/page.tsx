import AskKitbash from "@/components/AskKitbash";
import QuickWins from "@/components/QuickWins";
import ToolRow from "@/components/ToolRow";
import Trays from "@/components/Trays";
import Link from "next/link";
import { JOBS, toolsForJob, tools } from "@/lib/catalog";

export default function Home() {
  const featured = JOBS[0];
  const featuredTools = toolsForJob(featured.key).filter((t) => t.effort !== "needs setup").slice(0, 4);
  return (
    <>
      <AskKitbash
        left={
          <>
            <h1>Your AI writes what you ask for. We show you what to ask for.</h1>
            <p className="lede">
              AI builders do exactly what you tell them. They rarely mention that a free, proven tool already exists for the thing
              you&apos;re making. Kitbash finds those tools and writes the prompt, so your project gets better, not just bigger.
            </p>
            <p className="ask">What do you want to improve?</p>
            <Trays limit={10} />
            <p className="more"><Link href="/jobs">See all {JOBS.length} topics</Link></p>
          </>
        }
      />
      <QuickWins />
      <section>
        <div className="sechead">
          <h2>Ready for other people?</h2>
          <p>{featured.blurb} Each one comes with a prompt for your AI builder.</p>
        </div>
        {featuredTools.map((t) => <ToolRow key={t.id} tool={t} />)}
        <p className="more"><Link href={`/job/${featured.slug}`}>See all {toolsForJob(featured.key).length} tools for this</Link></p>
      </section>
      <section className="how">
        <div className="sechead"><h2>How Kitbash works</h2></div>
        <ol className="howsteps">
          <li><b>Tell us what you&apos;re building.</b> Plain words are fine, like you&apos;d tell a friend.</li>
          <li><b>Get the right tools.</b> We search {tools.length} free tools, each checked by hand, and pick the ones that fit.</li>
          <li><b>Paste the prompt.</b> Every tool comes with a prompt for Claude Code, Cursor, Antigravity or any AI builder.</li>
        </ol>
      </section>
    </>
  );
}

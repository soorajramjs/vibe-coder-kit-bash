import Link from "next/link";
import Socials from "@/components/Socials";

export const metadata = { title: "About", description: "Why I built Sembl, and what comes next." };

// Written in my own voice (see Writing Studio/Voice Profile.md: measured register, tildes, brackets, short punch lines).
export default function About() {
  return (
    <article className="about">
      <header className="about-head">
        <p className="eyebrow">About</p>
        <h1>Hi, I&apos;m Sooraj Ram</h1>
        <p className="lede">I built Sembl because I kept running into the same wall ~ every single time I built something with AI.</p>
        <Socials />
      </header>

      <section className="about-sec">
        <h2>Listening is the job</h2>
        <div>
          <p>My background is consumer insights. Which basically means I&apos;ve spent years speaking to consumers ~ a lot of them ~ and listening for the things they don&apos;t quite say out loud.</p>
          <p>Over time, that&apos;s how I learnt to pick problems. Not the ones people complain about the loudest ~ the ones they&apos;ve quietly built workarounds for. [The workaround is usually the tell.]</p>
          <p>For the longest time though, finding the problem was where my part ended. Building the solution needed someone else.</p>
        </div>
      </section>

      <section className="about-sec">
        <h2>Then AI came along…</h2>
        <div>
          <p>And suddenly, I could build. No code, no team ~ just me and a prompt.</p>
          <p>Except ~ everything I built looked the same. Gradient hero. Emoji for icons. A &ldquo;Get Started&rdquo; button that went nowhere. Data that vanished on refresh.</p>
          <p>It wasn&apos;t just mine. Every app I came across looked the same, because every app was being built by the same few AI builders, from the same few lines of prompt.</p>
          <p className="chain">Same builders → same prompts → same apps.</p>
          <p>AI slop, at scale. And the builder isn&apos;t the problem ~ it does exactly what you ask. The problem is that nobody plans before they ask.</p>
        </div>
      </section>

      <section className="about-sec">
        <h2>So I built the step I was missing</h2>
        <div>
          <p>Sembl sits between your idea and your AI builder. It talks the idea through with you, splits it into parts, picks a proven open-source component for each ~ and then writes all of it into one prompt your builder can actually follow.</p>
          <p>There&apos;s a difference between an app that is generated and one that is assembled. You can usually tell the moment it opens. [Hence the name.]</p>
          <p>And no ~ this isn&apos;t me against vibe coding. I vibe code everything I build. I just stopped taking the vibe straight to the builder. Vibe here, get a plan / then take the serious version there.</p>
          <p>It&apos;s free. No sign-up.</p>
          <Link href="/plan" className="btn primary">Plan my app</Link>
        </div>
      </section>

      <section className="about-next">
        <p className="eyebrow">What&apos;s next</p>
        <h2>Building it right is only half the problem…</h2>
        <div className="next-grid">
          <div>
            <h3>The gap that&apos;s left</h3>
            <p>Lovable, Claude Code, Codex ~ they&apos;ll build whatever you ask for. Even if the idea isn&apos;t a good one. Even if it can never make money. You&apos;re left with a finished product ~ and the harder job of finding someone who wants it.</p>
          </div>
          <div>
            <h3>The consumer tension fabric</h3>
            <p>That&apos;s where consumer insights comes back in. Over time, I&apos;ve built a consumer tension fabric ~ 11 million+ data points on what people struggle with, put up with, and wish existed.</p>
          </div>
          <div>
            <h3>Together with Sembl</h3>
            <p>Plug that into Sembl, and the order flips. First the right problem / then the best possible solution for it ~ planned with proven parts, NOT just AI-coded.</p>
          </div>
        </div>
        <p className="next-close">Are you building what people need ~ or just what the builder can make?</p>
      </section>
    </article>
  );
}

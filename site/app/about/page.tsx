import Link from "next/link";
import Socials from "@/components/Socials";

export const metadata = { title: "About", description: "Why I built Sembl, and what comes next." };

export default function About() {
  return (
    <article className="about">
      <header className="about-head">
        <p className="eyebrow">About</p>
        <h1>Hi, I&apos;m Sooraj Ram</h1>
        <p className="lede">I built Sembl because I kept running into the same problem every time I built something with AI.</p>
        <Socials />
      </header>

      <section className="about-sec">
        <h2>Where I come from</h2>
        <div>
          <p>My background is in consumer insights. Over the years I&apos;ve spoken to a lot of consumers, and listening to them is how I learned to pick problems: the small frustrations people live with every day, and the workarounds they invent to get by.</p>
          <p>For a long time, finding the problem was where my part ended. Building the solution needed a team of developers.</p>
        </div>
      </section>

      <section className="about-sec">
        <h2>Then AI came along</h2>
        <div>
          <p>With AI builders like Claude Code, Cursor and Lovable, I could build solutions myself, without writing code.</p>
          <p>But the more I built, the more I saw the same thing. The builder did exactly what I typed. It picked whatever it liked for each part, stopped at a demo, and gave everything the same look: the gradient, the emoji, the glassy cards. Everyone else&apos;s apps looked the same too, because we were all using the same few builders with the same short prompts.</p>
          <p>That&apos;s AI slop. It isn&apos;t the builder&apos;s fault. It&apos;s what happens when nobody plans first.</p>
        </div>
      </section>

      <section className="about-sec">
        <h2>So I built Sembl</h2>
        <div>
          <p>Sembl is the step I was missing between an idea and the AI builder. It talks your idea through with you, splits it into parts, picks a proven open-source component for each one, and writes the plan into one prompt your builder can follow properly.</p>
          <p>It&apos;s free, and there&apos;s no sign-up.</p>
          <Link href="/plan" className="btn primary">Plan my app</Link>
        </div>
      </section>

      <section className="about-next">
        <p className="eyebrow">What&apos;s next</p>
        <h2>Helping you build the right thing, not just build it right</h2>
        <div className="next-grid">
          <div>
            <h3>The gap that&apos;s left</h3>
            <p>Lovable, Claude Code and Codex build whatever you ask for, even when the idea isn&apos;t a good one or can&apos;t make money. You end up with a finished product, and then the hard part starts: finding people who actually want it.</p>
          </div>
          <div>
            <h3>The consumer tension fabric</h3>
            <p>From my time in consumer insights, I&apos;ve built a consumer tension fabric: over 11 million data points on what people struggle with, what they put up with, and what they wish existed.</p>
          </div>
          <div>
            <h3>Together with Sembl</h3>
            <p>Bringing the two together means helping you pick a problem real people have first, and then arrive at the best possible solution for it: planned with proven parts, not just AI-coded.</p>
          </div>
        </div>
      </section>
    </article>
  );
}

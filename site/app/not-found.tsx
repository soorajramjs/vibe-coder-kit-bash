import Link from "next/link";

export default function NotFound() {
  return (
    <section className="first">
      <div className="sechead">
        <h2>I couldn&apos;t find that page</h2>
        <p>The tool may have been renamed or removed. <Link href="/tools">Browse all tools</Link> or <Link href="/plan">describe your project</Link>.</p>
      </div>
    </section>
  );
}

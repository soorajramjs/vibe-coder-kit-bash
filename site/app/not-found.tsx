import Link from "next/link";

export default function NotFound() {
  return (
    <section className="first">
      <div className="sechead">
        <h2>We couldn&apos;t find that page</h2>
        <p>The tool may have been renamed or removed. <Link href="/jobs">Browse all topics</Link> or <Link href="/#ask">describe your project</Link>.</p>
      </div>
    </section>
  );
}

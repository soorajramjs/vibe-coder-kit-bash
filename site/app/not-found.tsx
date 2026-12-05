import Link from "next/link";

export default function NotFound() {
  return (
    <section className="first">
      <div className="sechead">
        <h2>That part isn&apos;t in the kit</h2>
        <p>It may have been renamed or removed. <Link href="/jobs">Browse every job</Link> or <Link href="/#ask">ask Kitbash</Link>.</p>
      </div>
    </section>
  );
}

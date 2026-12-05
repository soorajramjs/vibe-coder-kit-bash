import Link from "next/link";

export default function Header() {
  return (
    <header className="bar">
      <div className="brand">
        <Link className="mark" href="/">
          <svg viewBox="0 0 30 30" aria-hidden="true">
            <rect x="2" y="2" width="26" height="26" rx="4" fill="none" stroke="#1b1e23" strokeWidth="2.5" />
            <path d="M2 15h26M15 2v26" stroke="#1b1e23" strokeWidth="2.5" />
            <rect x="6" y="6" width="5" height="5" fill="#2350c8" />
          </svg>
          Kitbash
        </Link>
        <span className="by">by Sooraj Ram</span>
      </div>
      <nav>
        <Link href="/jobs">All topics</Link>
        <Link href="/#ask">Describe your project</Link>
      </nav>
    </header>
  );
}

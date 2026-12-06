"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header() {
  const path = usePathname();
  const on = (p: string) => (path === p || path.startsWith(p + "/") || (p === "/tools" && path.startsWith("/job")) ? "on" : undefined);
  return (
    <header className="bar">
      <div className="wrap bar-in">
        <Link className="mark" href="/" aria-label="Kitbash home">
          <svg viewBox="0 0 30 30" aria-hidden="true">
            <rect x="2" y="2" width="26" height="26" rx="4" fill="none" stroke="currentColor" strokeWidth="2.5" />
            <path d="M2 15h26M15 2v26" stroke="currentColor" strokeWidth="2.5" />
            <rect x="6" y="6" width="5" height="5" fill="#2350c8" />
          </svg>
          Kitbash
        </Link>
        <nav aria-label="Main">
          <Link href="/plan" className={on("/plan")}>Plan my app</Link>
          <Link href="/tools" className={on("/tools")}>Browse tools</Link>
        </nav>
      </div>
    </header>
  );
}

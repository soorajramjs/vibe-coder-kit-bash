"use client";
import Link from "next/link";
import Logo from "./Logo";
import { usePathname } from "next/navigation";

export default function Header() {
  const path = usePathname();
  const on = (p: string) => (path === p || path.startsWith(p + "/") || (p === "/tools" && path.startsWith("/job")) ? "on" : undefined);
  return (
    <header className="bar">
      <div className="wrap bar-in">
        <div className="brand">
        <Link className="mark" href="/" aria-label="Sembl home">
          <Logo />
          Sembl
        </Link>
        <span className="by">by Sooraj Ram</span>
        </div>
        <nav aria-label="Main">
          <Link href="/plan" className={on("/plan")}>Plan my app</Link>
          <Link href="/explore" className={on("/explore")}>Explore</Link>
          <Link href="/tools" className={on("/tools")}>Browse</Link>
          <Link href="/quick" className={on("/quick")}>Try in 10 min</Link>
          <Link href="/about" className={on("/about")}>About</Link>
        </nav>
      </div>
    </header>
  );
}

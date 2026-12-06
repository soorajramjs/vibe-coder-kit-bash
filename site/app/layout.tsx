import type { Metadata } from "next";
import { Saira_Condensed, Atkinson_Hyperlegible } from "next/font/google";
import Header from "@/components/Header";
import { tools } from "@/lib/catalog";
import "./globals.css";

const display = Saira_Condensed({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--display" });
const body = Atkinson_Hyperlegible({ subsets: ["latin"], weight: ["400", "700"], variable: "--body" });

export const metadata: Metadata = {
  title: { default: "Sembl by Sooraj Ram", template: "%s · Sembl" },
  description: "Plan your app from proven open-source parts. Tell me what you're building; I split it into parts, match each to a repo that already works, and write one prompt for your AI builder. No AI slop.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <Header />
        <main className="wrap">{children}</main>
        <footer className="wrap">
          Sembl by Sooraj Ram. {tools.length} open-source repos, each checked by hand, with new ones every week. Prompts work in Claude Code, Cursor, Antigravity and other AI builders.
        </footer>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Saira_Condensed, Atkinson_Hyperlegible } from "next/font/google";
import Header from "@/components/Header";
import { tools } from "@/lib/catalog";
import "./globals.css";

const display = Saira_Condensed({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--display" });
const body = Atkinson_Hyperlegible({ subsets: ["latin"], weight: ["400", "700"], variable: "--body" });

export const metadata: Metadata = {
  title: { default: "Kitbash by Sooraj Ram", template: "%s · Kitbash" },
  description: "Tell me what you're building. I split it into parts, find a proven open-source repo for each, and give you one prompt to paste into your AI builder.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <Header />
        <main className="wrap">{children}</main>
        <footer className="wrap">
          {tools.length} free tools, each checked by hand, with new ones added every week. Prompts work in Claude Code, Cursor, Antigravity and other AI builders. Made by Sooraj Ram.
        </footer>
      </body>
    </html>
  );
}

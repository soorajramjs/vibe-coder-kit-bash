import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Header from "@/components/Header";
import "./globals.css";

const sans = Geist({ subsets: ["latin"], variable: "--sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--mono" });

export const metadata: Metadata = {
  title: { default: "Sembl by Sooraj Ram", template: "%s · Sembl" },
  description: "Plan your app before your AI builds it. I pick the right open-source component for each part, make sure they work together, and write one prompt your builder can follow. No AI slop.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <Header />
        <main className="wrap">{children}</main>
        <footer className="wrap">
          <span>Sembl by Sooraj Ram</span>
          <span>Plans and prompts for Claude Code, Cursor, Lovable and Antigravity.</span>
        </footer>
      </body>
    </html>
  );
}

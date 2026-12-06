import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Header from "@/components/Header";
import "./globals.css";

const sans = Geist({ subsets: ["latin"], variable: "--sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--mono" });

export const metadata: Metadata = {
  title: { default: "Sembl by Sooraj Ram", template: "%s · Sembl" },
  description: "Keep the vibe, lose the slop. Vibe your app idea out on Sembl, get a proper plan built on open-source parts that already work, and take one serious prompt to your AI builder.",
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

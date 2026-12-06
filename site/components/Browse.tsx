"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import CopyButton from "./CopyButton";
import type { SlimTool } from "@/lib/catalog";
import { SYN, hit, tokens } from "@/lib/words";

type Topic = { key: string; slug: string; label: string; blurb: string };
const TIMES = [
  { key: "", label: "Any time" },
  { key: "click and use", label: "5 min" },
  { key: "install once", label: "20 min" },
  { key: "needs setup", label: "1 hr+" },
];
const TIME: Record<string, string> = { "click and use": "5 min", "install once": "20 min", "needs setup": "1 hr+" };

// One page for every tool. The filter bar sticks under the header, and changing a filter never reloads or jumps the page.
export default function Browse({ tools, topics, initialTopic = "" }: { tools: SlimTool[]; topics: Topic[]; initialTopic?: string }) {
  const [topic, setTopic] = useState(initialTopic);
  const [time, setTime] = useState("");
  const [q, setQ] = useState("");
  const listTop = useRef<HTMLDivElement>(null);
  const chips = useRef<HTMLDivElement>(null);

  // Opened on a topic further along the row: slide that chip into view (sideways only).
  useEffect(() => {
    const row = chips.current, on = row?.querySelector<HTMLElement>("button.on");
    if (row && on) row.scrollLeft = on.offsetLeft - row.clientWidth / 2 + on.offsetWidth / 2;
  }, []);

  const current = topics.find((t) => t.slug === topic);
  const counts = useMemo(() => Object.fromEntries(topics.map((t) => [t.slug, tools.filter((x) => x.jobs.includes(t.key)).length])), [tools, topics]);
  // Search ranks by how many of your words (or their synonyms) a component matches, so a full sentence still works.
  const groups = tokens(q).map((w) => SYN[w] ?? [w]);
  const pool = tools.filter((t) => (!current || t.jobs.includes(current.key)) && (!time || t.effort === time));
  // Each word scores 2 if the component matches it, plus 1 for every extra synonym it also matches (PWABuilder hits "phone",
  // "install" and "app store" for "mobile"). Weak matches under half the best score are dropped, so a sentence stays focused.
  const scored = groups.length
    ? pool.map((t) => ({ t, s: groups.reduce((n, g) => { const k = g.filter((w) => hit(t.find, [w])).length; return n + (k ? 1 + k : 0); }, 0) })).filter((x) => x.s > 0)
    : [];
  const best = Math.max(0, ...scored.map((x) => x.s));
  const list = groups.length ? scored.filter((x) => x.s >= best / 2).sort((a, b) => b.s - a.s).map((x) => x.t) : pool;
  const sentence = q.trim().split(/\s+/).length >= 4;

  function pickTopic(slug: string) {
    setTopic(slug);
    history.replaceState(null, "", slug ? `/job/${slug}` : "/tools");
    // Keep the bar where it is; only bring the list's start up if you had scrolled past it.
    const el = listTop.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
  }

  return (
    <div className="browse">
      <div className="browse-head">
        <h1>Browse components</h1>
        <p className="lede">Open-source projects and open AI models I&apos;ve checked by hand, sorted by what they help you do. Quickest to set up first. Not sure which you need? <Link href="/plan">Describe your project</Link> and I&apos;ll pick.</p>
      </div>

      <div className="filters" role="search">
        <div className="filters-in">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search, e.g. login, map, survey" aria-label="Search tools" />
          <div className="seg" role="group" aria-label="Time to set up">
            {TIMES.map((t) => (
              <button type="button" key={t.key} aria-pressed={time === t.key} className={time === t.key ? "on" : ""} onClick={() => setTime(t.key)}>{t.label}</button>
            ))}
          </div>
        </div>
        <div className="chips" role="group" aria-label="Topic" ref={chips}>
          <button type="button" aria-pressed={!topic} className={!topic ? "on" : ""} onClick={() => pickTopic("")}>All</button>
          {topics.map((t) => (
            <button type="button" key={t.slug} aria-pressed={topic === t.slug} className={topic === t.slug ? "on" : ""} onClick={() => pickTopic(t.slug)}>
              {t.label} <span>{counts[t.slug]}</span>
            </button>
          ))}
        </div>
      </div>

      <div ref={listTop} className="list-top">
        <p className="count">
          {current ? <><b>{current.label}.</b> {current.blurb} </> : null}
          Showing {list.length}.
          {sentence && <> For a straight answer, <Link href={`/explore?q=${encodeURIComponent(q.trim())}`}>ask this in Explore</Link>.</>}
        </p>
      </div>

      {list.length === 0 ? (
        <p className="none-box">Nothing matches those words. <Link href={`/explore?q=${encodeURIComponent(q.trim())}`}>Ask this in Explore</Link>, where I read the question properly, or clear the search.</p>
      ) : (
        <ul className="tlist">
          {list.map((t) => (
            <li key={t.id}>
              <span className="time">{TIME[t.effort] ?? "?"}</span>
              <div className="tl-main">
                <h3><Link href={`/tool/${t.id}`}>{t.name}</Link> <span className="badge">{t.source === "huggingface" ? "Open AI model" : "Open-source project"}</span></h3>
                <p className="tl-what"><b>What it is:</b> {t.what}</p>
                <p className="tl-for"><b>What it does for you:</b> {t.why}</p>
              </div>
              <CopyButton text={t.prompt} label="Copy prompt" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

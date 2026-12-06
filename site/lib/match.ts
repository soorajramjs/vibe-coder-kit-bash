import { JOBS, tools, type Tool } from "./catalog";

// Keyword shortlist. Code decides which tools are candidates; the model only ranks among them.
import { hit, tokens, SYN } from "./words";

export type Scored = { tool: Tool; score: number };

export function shortlist(text: string, limit = 25, boostJobs: string[] = []): Scored[] {
  const groups = tokens(text).map((w) => SYN[w] ?? [w]);
  if (!groups.length) return [];
  const scored = tools.map((tool) => {
    const useWhen = tool.useWhen.join(" ");
    const jobs = tool.jobs.join(" ") + " " + JOBS.filter((j) => tool.jobs.includes(j.key)).map((j) => j.label).join(" ");
    let score = 0;
    for (const g of groups) {
      if (hit(useWhen, g)) score += 3;
      if (hit(jobs, g)) score += 2;
      if (hit(tool.name, g)) score += 2;
      if (hit(tool.why + " " + tool.what, g)) score += 1;
    }
    if (score > 0 && boostJobs.some((j) => tool.jobs.includes(j))) score += 3;
    return { tool, score };
  });
  return scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score).slice(0, limit);
}

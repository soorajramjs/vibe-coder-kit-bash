// Shared by the API routes: a best-effort rate limit and JSON calls to the Inference Switchboard (free model tiers).
const hits = new Map<string, number[]>(); // best-effort per-visitor limit (per server instance)

export function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 12;
}

// Free model tiers occasionally time out or return broken JSON; one retry fixes most of those.
export async function askJson<T>(system: string, user: string): Promise<T | null> {
  return (await askJsonOnce<T>(system, user)) ?? (await askJsonOnce<T>(system, user));
}

async function askJsonOnce<T>(system: string, user: string): Promise<T | null> {
  const url = process.env.SWITCHBOARD_URL;
  const key = process.env.SWITCHBOARD_KEY;
  if (!url || !key) return null;
  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: "json", messages: [{ role: "system", content: system }, { role: "user", content: user }] }),
      signal: AbortSignal.timeout(25_000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const content: string = data?.choices?.[0]?.message?.content ?? "";
    return JSON.parse(content.slice(content.indexOf("{"), content.lastIndexOf("}") + 1)) as T;
  } catch {
    return null;
  }
}


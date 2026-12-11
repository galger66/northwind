import { createServerFn } from "@tanstack/react-start";

type Story = { title: string; href: string; source: string; date: string };

const feeds: { source: string; group: "ai" | "quantum"; url: string }[] = [
  { source: "MIT Technology Review", group: "ai", url: "https://www.technologyreview.com/topic/artificial-intelligence/feed/" },
  { source: "IEEE Spectrum", group: "ai", url: "https://spectrum.ieee.org/feeds/topic/artificial-intelligence.rss" },
  { source: "Google", group: "ai", url: "https://blog.google/technology/ai/rss/" },
  { source: "The Quantum Insider", group: "quantum", url: "https://thequantuminsider.com/feed/" },
  { source: "Quantum Computing Report", group: "quantum", url: "https://quantumcomputingreport.com/feed/" },
  { source: "Physics World", group: "quantum", url: "https://physicsworld.com/c/quantum/feed/" },
];

let cached: { at: number; ai: Story[]; quantum: Story[] } | null = null;

function decode(value: string) {
  return value
    .replace(/<!\[CDATA\[|\]\]>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&/g, "&")
    .replace(/</g, "<")
    .replace(/>/g, ">")
    .replace(/"/g, '"')
    .replace(/&#0?39;|'/g, "'")
    .replace(/&#8217;/g, "’")
    .replace(/&#8216;/g, "‘")
    .replace(/&#8220;/g, "“")
    .replace(/&#8221;/g, "”")
    .replace(/&#8211;|&#8212;/g, "–")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/\s+/g, " ")
    .trim();
}

function field(chunk: string, tag: string) {
  const match = chunk.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
  return match ? decode(match[1]) : "";
}

function storiesFrom(xml: string, source: string) {
  const found: (Story & { time: number })[] = [];
  for (const chunk of xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? []) {
    const title = field(chunk, "title");
    const href = field(chunk, "link");
    const time = Date.parse(field(chunk, "pubDate"));
    if (!title || !href.startsWith("https://") || Number.isNaN(time)) continue;
    const date = new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(time));
    found.push({ title: title.slice(0, 180), href, source, date, time });
    if (found.length === 2) break;
  }
  return found;
}

async function loadFeed(url: string) {
  const response = await fetch(url, {
    headers: { "User-Agent": "AIQuantumNews/1.0" },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(String(response.status));
  return response.text();
}

export const latestNews = createServerFn({ method: "GET" }).handler(async () => {
  if (cached && Date.now() - cached.at < 15 * 60 * 1000) {
    return { ok: true as const, ai: cached.ai, quantum: cached.quantum };
  }

  const batches = await Promise.all(
    feeds.map(async (feed) => {
      try {
        const xml = await loadFeed(feed.url);
        return { group: feed.group, stories: storiesFrom(xml, feed.source) };
      } catch {
        return { group: feed.group, stories: [] as (Story & { time: number })[] };
      }
    }),
  );

  const pick = (group: "ai" | "quantum") =>
    batches
      .filter((batch) => batch.group === group)
      .flatMap((batch) => batch.stories)
      .sort((a, b) => b.time - a.time)
      .slice(0, 4)
      .map(({ time: _time, ...story }) => story);

  const ai = pick("ai");
  const quantum = pick("quantum");

  if (ai.length + quantum.length === 0) {
    return { ok: false as const, error: "The news feeds did not load." };
  }

  cached = { at: Date.now(), ai, quantum };
  return { ok: true as const, ai, quantum };
});

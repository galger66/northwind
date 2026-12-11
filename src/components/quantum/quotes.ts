import { createServerFn } from "@tanstack/react-start";

const listed: { symbol: string; name: string; group: "AI" | "Quantum" }[] = [
  { symbol: "NVDA", name: "NVIDIA", group: "AI" },
  { symbol: "MSFT", name: "Microsoft", group: "AI" },
  { symbol: "GOOGL", name: "Alphabet", group: "AI" },
  { symbol: "META", name: "Meta", group: "AI" },
  { symbol: "AVGO", name: "Broadcom", group: "AI" },
  { symbol: "AMD", name: "AMD", group: "AI" },
  { symbol: "TSM", name: "TSMC", group: "AI" },
  { symbol: "AMZN", name: "Amazon", group: "AI" },
  { symbol: "IONQ", name: "IonQ", group: "Quantum" },
  { symbol: "RGTI", name: "Rigetti", group: "Quantum" },
  { symbol: "QBTS", name: "D-Wave", group: "Quantum" },
  { symbol: "IBM", name: "IBM", group: "Quantum" },
];

export type Quote = {
  symbol: string;
  name: string;
  group: "AI" | "Quantum";
  price: string;
  change: string;
  up: boolean;
};

let cached: { at: number; quotes: Quote[] } | null = null;

function money(value: number) {
  return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

async function oneQuote(item: (typeof listed)[number]): Promise<Quote | null> {
  const response = await fetch(
    `https://query1.finance.yahoo.com/v8/finance/chart/${item.symbol}?interval=1d&range=1d`,
    { headers: { "User-Agent": "AIQuantumQuotes/1.0" }, signal: AbortSignal.timeout(8000) },
  );
  if (!response.ok) return null;
  const payload = (await response.json()) as {
    chart?: { result?: { meta?: { regularMarketPrice?: number; regularMarketChangePercent?: number } }[] };
  };
  const meta = payload.chart?.result?.[0]?.meta;
  const price = meta?.regularMarketPrice;
  const percent = meta?.regularMarketChangePercent;
  if (typeof price !== "number" || typeof percent !== "number") return null;
  const up = percent >= 0;
  return {
    symbol: item.symbol,
    name: item.name,
    group: item.group,
    price: money(price),
    change: `${up ? "+" : ""}${percent.toFixed(1)}%`,
    up,
  };
}

export const stockQuotes = createServerFn({ method: "GET" }).handler(async () => {
  if (cached && Date.now() - cached.at < 5 * 60 * 1000) return { ok: true as const, quotes: cached.quotes };
  const quotes = (await Promise.all(listed.map(async (item) => {
    try {
      return await oneQuote(item);
    } catch {
      return null;
    }
  }))).filter((quote): quote is Quote => quote !== null);
  if (quotes.length === 0) return { ok: false as const, error: "Prices did not load." };
  cached = { at: Date.now(), quotes };
  return { ok: true as const, quotes };
});

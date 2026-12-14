"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { assets } from "@/data/assets";
import { controlClass, DashboardHeader } from "./Shared";

type Quote = { id: string; price: number; change: number | null; updated: string; freshness: string; source: string };
type ExchangeRate = { rate: number; date: string };
export default function MarketWatch() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [fx, setFx] = useState<ExchangeRate | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [message, setMessage] = useState("");
  const [stocksMessage, setStocksMessage] = useState("");
  const inFlight = useRef(false);
  const lastRefresh = useRef(0);
  const refresh = useCallback(async () => {
    if (inFlight.current) return;
    if (Date.now() - lastRefresh.current < 15000) { setMessage("Please wait 15 seconds before refreshing again."); return; }
    inFlight.current = true; lastRefresh.current = Date.now(); setLoading(true); setMessage(""); setStocksMessage("");
    const request = (url: string) => fetch(url, { cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(15000) });
    try {
      const [marketResult, stockResult] = await Promise.allSettled([request("/api/markets"), request("/api/stocks")]);
      let marketQuotes: Quote[] = [], stockQuotes: Quote[] = [];
      if (marketResult.status === "fulfilled" && marketResult.value.ok) {
        const data = await marketResult.value.json() as { quotes: Quote[]; fx: ExchangeRate | null };
        marketQuotes = data.quotes; setFx(data.fx);
      } else { setFx(null); setMessage(marketResult.status === "fulfilled" && marketResult.value.status === 429 ? "Please wait before refreshing prices." : "Bitcoin, metals or exchange rate service unavailable."); }
      if (stockResult.status === "fulfilled" && stockResult.value.ok && stockResult.value.headers.get("content-type")?.includes("application/json")) {
        const data = await stockResult.value.json() as { quotes: Quote[]; message?: string };
        stockQuotes = data.quotes; setStocksMessage(data.message || "");
      } else { setStocksMessage(stockResult.status === "fulfilled" && stockResult.value.status === 429 ? "Please wait before refreshing stock quotes." : "Stock quotes require personal access. Sign in to Cloudflare Access, then refresh."); }
      setQuotes([...marketQuotes, ...stockQuotes]); setCurrentTime(Date.now());
    } catch { setQuotes([]); setFx(null); setMessage("Price service unavailable. Try again later."); }
    finally { inFlight.current = false; setLoading(false); }
  }, []);
  useEffect(() => { let active = true; queueMicrotask(() => { if (active) void refresh(); }); return () => { active = false; }; }, [refresh]);
  useEffect(() => { const timer = setInterval(() => setCurrentTime(Date.now()), 60000); return () => clearInterval(timer); }, []);
  return <><DashboardHeader eyebrow="01 / MARKET WATCH" title="Markets at a glance." description="A watchlist of the markets you follow. Prices may be delayed."><button type="button" onClick={refresh} disabled={loading} className={controlClass}>{loading ? "Refreshing…" : "↻ Refresh prices"}</button></DashboardHeader>
    {message && <p role="status" className="mt-7 rounded-md border border-[var(--portfolio-border)] p-4 text-sm leading-6 text-[var(--portfolio-muted)]">{message}</p>}
    {stocksMessage && <p role="status" className="mt-4 rounded-md border border-[var(--portfolio-border)] p-4 text-sm leading-6 text-[var(--portfolio-muted)]">{stocksMessage} <a href="/api/stocks" className="underline text-[var(--portfolio-accent)]">Open personal access ↗</a></p>}
    <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{assets.map(asset => { const quote = quotes.find(q => q.id === asset.id); const stale = quote && currentTime > 0 && currentTime - new Date(quote.updated).getTime() > 15 * 60_000; return <article key={asset.id} className="dashboard-card"><div><h2 className="font-semibold text-[var(--portfolio-strong)]">{asset.name}</h2><p className="mt-1 font-mono text-xs text-[var(--portfolio-secondary)]">{asset.ticker} · {asset.market}</p></div>{loading ? <div aria-label="Loading quote" className="mt-6 h-12 animate-pulse rounded bg-[var(--portfolio-border)]" /> : <><p className="mt-6 text-2xl font-semibold">{quote && fx ? new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(quote.price * fx.rate) : "—"}</p><div className="mt-2 flex flex-wrap justify-between gap-2 text-sm text-[var(--portfolio-muted)]"><span>{quote ? `${new Intl.NumberFormat("en-GB", { style: "currency", currency: "USD" }).format(quote.price)} USD` : "USD unavailable"}</span><span className={quote?.change == null ? "" : quote.change >= 0 ? "text-emerald-500" : "text-red-500"}>{quote?.change == null ? "Change: N/A" : `${quote.change >= 0 ? "+" : ""}${quote.change.toFixed(2)}%`}</span></div><p className="mt-5 text-xs leading-5 text-[var(--portfolio-secondary)]">{quote ? `Updated ${new Date(quote.updated).toLocaleString("en-GB")} · ${stale ? "Stale · " : ""}${quote.freshness}` : "Quote unavailable"}</p></>}</article>; })}</div>
    <p className="mt-6 text-xs leading-6 text-[var(--portfolio-secondary)]">{fx ? `USD/GBP reference rate: ${fx.rate} · effective ${fx.date}. ` : "USD/GBP reference rate unavailable; GBP values cannot be calculated. "}FX data by <a className="underline" href="https://www.frankfurter.dev/" target="_blank" rel="noreferrer">Frankfurter</a>, updated on business days. Bitcoin data by <a className="underline" href="https://www.coingecko.com/" target="_blank" rel="noreferrer">CoinGecko</a>; change is rolling 24 hours. Metals spot prices per troy ounce by <a className="underline" href="https://gold-api.com/" target="_blank" rel="noreferrer">Gold-API.com</a>. Stock quotes by Finnhub are restricted to authorised personal access. Quotes can be delayed or stale.</p></>;
}

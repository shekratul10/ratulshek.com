import { cards, type ChaseCard } from "../src/data/cards";

type Env = { ASSETS: { fetch(request: Request): Promise<Response> }; EBAY_CLIENT_ID?: string; EBAY_CLIENT_SECRET?: string; COINGECKO_DEMO_API_KEY?: string; FINNHUB_API_KEY?: string; CF_ACCESS_TEAM_DOMAIN?: string; CF_ACCESS_AUD?: string; CF_ACCESS_EMAIL?: string };
type Listing = { title?: string; buyingOptions?: string[]; price?: { value?: string; currency?: string }; shippingOptions?: { shippingCost?: { value?: string; currency?: string } }[]; itemWebUrl?: string; condition?: string };
const buckets = new Map<string, { count: number; until: number }>();
const cardCooldowns = new Map<string, number>();
function allowed(ip: string) {
  const now = Date.now();
  for (const [key, bucket] of buckets) if (bucket.until < now) buckets.delete(key);
  const bucket = buckets.get(ip);
  if (!bucket) { if (buckets.size >= 1000) return false; buckets.set(ip, { count: 1, until: now + 60_000 }); return true; }
  return ++bucket.count <= 10;
}
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
const timedFetch = (url: string, options: RequestInit = {}) => fetch(url, { ...options, signal: AbortSignal.timeout(8000) });
function matches(card: ChaseCard, item: Listing) {
  const title = (item.title || "").toLowerCase();
  const condition = (item.condition || "").toLowerCase();
  const requiredWords = card.name.toLowerCase().split(/\s+/).filter(w => w.length > 2);
  const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const numberPattern = new RegExp(`(?<![a-z0-9])${escapeRegex(card.number.toLowerCase())}(?![a-z0-9])`);
  if (!requiredWords.length || !requiredWords.every(word => title.includes(word)) || !numberPattern.test(title) || !title.includes(card.set.toLowerCase())) return false;
  if (/\b(proxy|replica|reprint|custom|fake|orica|empty|box|pack|bundle|lot|artwork|digital|damaged|played)\b/i.test(title)) return false;
  if (!new RegExp(`\\b${card.language.toLowerCase()}\\b`).test(title)) return false;
  if (card.language === "English" && /\b(japanese|korean|chinese)\b/i.test(title)) return false;
  if (card.language === "Japanese" && /\b(english|korean|chinese)\b/i.test(title)) return false;
  if (card.grading === "Raw" && (/\b(psa|bgs|cgc|sgc|graded|slab)\b/i.test(title) || !condition.includes(card.condition.toLowerCase()))) return false;
  if (card.grading === "Graded" && !new RegExp(`(?<![a-z0-9])${escapeRegex(card.condition.toLowerCase())}(?![a-z0-9.])`).test(title)) return false;
  return item.buyingOptions?.includes("FIXED_PRICE") && !item.buyingOptions?.includes("AUCTION") && item.price?.currency === "GBP" && item.shippingOptions?.[0]?.shippingCost?.currency === "GBP" && /^https:\/\/(www\.)?ebay\.co\.uk\//i.test(item.itemWebUrl || "");
}
async function getCard(card: ChaseCard, token: string) {
  if (card.example || !card.query || !card.number || !card.condition) return { id: card.id, status: "unavailable" };
  try {
    const params = new URLSearchParams({ q: card.query, filter: "buyingOptions:{FIXED_PRICE},deliveryCountry:GB", limit: "50" });
    const response = await timedFetch(`https://api.ebay.com/buy/browse/v1/item_summary/search?${params}`, { headers: { Authorization: `Bearer ${token}`, "X-EBAY-C-MARKETPLACE-ID": "EBAY_GB" } });
    if (!response.ok) return { id: card.id, status: "unavailable" };
    const body = await response.json() as { itemSummaries?: Listing[] };
    const candidates = (body.itemSummaries || []).filter(item => matches(card, item)).filter(item => { const price = item.price?.value; const shipping = item.shippingOptions?.[0]?.shippingCost?.value; return price != null && price.trim() !== "" && shipping != null && shipping.trim() !== "" && Number.isFinite(Number(price)) && Number(price) > 0 && Number.isFinite(Number(shipping)) && Number(shipping) >= 0; }).map(item => ({ total: Number(item.price?.value) + Number(item.shippingOptions?.[0]?.shippingCost?.value), url: item.itemWebUrl! })).filter(item => Number.isFinite(item.total) && item.total > 0).sort((a, b) => a.total - b.total);
    if (!candidates.length) return { id: card.id, status: "none", updated: new Date().toISOString() };
    const middle = Math.floor(candidates.length / 2);
    const median = candidates.length % 2 ? candidates[middle].total : (candidates[middle - 1].total + candidates[middle].total) / 2;
    const mean = candidates.reduce((sum, candidate) => sum + candidate.total, 0) / candidates.length;
    return { id: card.id, status: "match", total: candidates[0].total, median, mean, count: candidates.length, listings: candidates.slice(0, 3), updated: new Date().toISOString() };
  } catch { return { id: card.id, status: "unavailable" }; }
}
async function getCards(env: Env) {
  const fallback = cards.map(card => ({ id: card.id, status: "unavailable" }));
  if (!env.EBAY_CLIENT_ID || !env.EBAY_CLIENT_SECRET) return { results: fallback, message: "eBay credentials and approved Browse API access are required for live listings." };
  if (cards.every(card => card.example)) return { results: fallback, message: "Add real cards to the catalogue before fetching listings." };
  try {
    const tokenResponse = await timedFetch("https://api.ebay.com/identity/v1/oauth2/token", { method: "POST", headers: { Authorization: `Basic ${btoa(`${env.EBAY_CLIENT_ID}:${env.EBAY_CLIENT_SECRET}`)}`, "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=client_credentials&scope=https%3A%2F%2Fapi.ebay.com%2Foauth%2Fapi_scope" });
    if (!tokenResponse.ok) throw new Error();
    const { access_token: token } = await tokenResponse.json() as { access_token: string };
    if (!token) throw new Error();
    const results = [];
    for (let i = 0; i < cards.length; i += 3) results.push(...await Promise.all(cards.slice(i, i + 3).map(card => getCard(card, token))));
    return { results, message: "Listings are checked conservatively; results cover the first 50 search results and may miss better matches." };
  } catch { return { results: fallback, message: "eBay is unavailable or credentials do not have access." }; }
}
type MarketQuote = { id: string; price: number; change: number | null; updated: string; freshness: string; source: string };
const validPrice = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && n > 0;
const validTime = (value: unknown): string | null => {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const time = new Date(value);
  return Number.isFinite(time.getTime()) && time.getTime() <= Date.now() + 300_000 ? time.toISOString() : null;
};
async function btcQuote(env: Env): Promise<MarketQuote | null> {
  if (!env.COINGECKO_DEMO_API_KEY) return null;
  const response = await timedFetch("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_change=true&include_last_updated_at=true", { headers: { "x-cg-demo-api-key": env.COINGECKO_DEMO_API_KEY } });
  if (!response.ok) return null;
  const data = await response.json() as { bitcoin?: { usd?: number; usd_24h_change?: number; last_updated_at?: number } };
  const btc = data.bitcoin; const updated = btc?.last_updated_at ? validTime(btc.last_updated_at * 1000) : null;
  if (!btc || !validPrice(btc.usd) || !updated) return null;
  return { id: "btc", price: btc.usd, change: typeof btc.usd_24h_change === "number" && Number.isFinite(btc.usd_24h_change) ? btc.usd_24h_change : null, updated, freshness: "Delayed · rolling 24h change", source: "CoinGecko" };
}
async function metalQuote(symbol: "XAU" | "XAG"): Promise<MarketQuote | null> {
  const response = await timedFetch(`https://api.gold-api.com/price/${symbol}`);
  if (!response.ok) return null;
  const data = await response.json() as { symbol?: string; price?: number; currency?: string; updatedAt?: string };
  const updated = validTime(data.updatedAt);
  if (data.symbol !== symbol || (data.currency && data.currency !== "USD") || !validPrice(data.price) || !updated) return null;
  return { id: symbol.toLowerCase(), price: data.price, change: null, updated, freshness: "Spot · may be delayed", source: "Gold-API.com" };
}
async function exchangeRate() {
  const response = await timedFetch("https://api.frankfurter.dev/v1/latest?base=USD&symbols=GBP");
  if (!response.ok) return null;
  const data = await response.json() as { base?: string; date?: string; rates?: { GBP?: number } };
  if (data.base !== "USD" || !data.date || !/^\d{4}-\d{2}-\d{2}$/.test(data.date) || !validPrice(data.rates?.GBP)) return null;
  return { rate: data.rates.GBP, date: data.date };
}
let lastMarketsRequest = 0;
let lastStocksRequest = 0;
async function getMarkets(env: Env) {
  const [btc, gold, silver, fx] = await Promise.allSettled([btcQuote(env), metalQuote("XAU"), metalQuote("XAG"), exchangeRate()]);
  return { quotes: [btc, gold, silver].flatMap(result => result.status === "fulfilled" && result.value ? [result.value] : []), fx: fx.status === "fulfilled" ? fx.value : null };
}
const decodePart = (part: string) => Uint8Array.from(atob(part.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - part.length % 4) % 4)), char => char.charCodeAt(0));
async function accessAllowed(request: Request, env: Env) {
  const domain = env.CF_ACCESS_TEAM_DOMAIN?.toLowerCase();
  const audience = env.CF_ACCESS_AUD; const email = env.CF_ACCESS_EMAIL?.toLowerCase();
  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!domain || !/^[a-z0-9-]+\.cloudflareaccess\.com$/.test(domain) || !audience || !email || !token || token.length > 12000) return false;
  try {
    const parts = token.split("."); if (parts.length !== 3) return false;
    const header = JSON.parse(new TextDecoder().decode(decodePart(parts[0]))) as { alg?: string; kid?: string };
    const claims = JSON.parse(new TextDecoder().decode(decodePart(parts[1]))) as { iss?: string; aud?: string | string[]; email?: string; exp?: number; nbf?: number };
    const now = Math.floor(Date.now() / 1000);
    if (header.alg !== "RS256" || !header.kid || claims.iss !== `https://${domain}` || !(Array.isArray(claims.aud) ? claims.aud.includes(audience) : claims.aud === audience) || claims.email?.toLowerCase() !== email || typeof claims.exp !== "number" || claims.exp <= now || (claims.nbf != null && (typeof claims.nbf !== "number" || claims.nbf > now))) return false;
    const response = await timedFetch(`https://${domain}/cdn-cgi/access/certs`); if (!response.ok) return false;
    const { keys } = await response.json() as { keys?: (JsonWebKey & { kid?: string; alg?: string; use?: string })[] };
    const jwk = keys?.find(key => key.kid === header.kid && key.kty === "RSA" && (!key.alg || key.alg === "RS256") && (!key.use || key.use === "sig"));
    if (!jwk) return false;
    const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    return await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, decodePart(parts[2]), new TextEncoder().encode(`${parts[0]}.${parts[1]}`));
  } catch { return false; }
}
async function stockQuote(symbol: "MSTR" | "ASST" | "SIVEF", apiKey: string): Promise<MarketQuote | null> {
  const response = await timedFetch(`https://finnhub.io/api/v1/quote?symbol=${symbol}`, { headers: { "X-Finnhub-Token": apiKey } });
  if (!response.ok) return null;
  const data = await response.json() as { c?: number; dp?: number; t?: number };
  const updated = data.t ? validTime(data.t * 1000) : null;
  if (!validPrice(data.c) || !updated) return null;
  return { id: symbol.toLowerCase(), price: data.c, change: typeof data.dp === "number" && Number.isFinite(data.dp) ? data.dp : null, updated, freshness: "Finnhub · may be delayed", source: "Finnhub" };
}
async function getStocks(env: Env) {
  if (!env.FINNHUB_API_KEY) return { quotes: [], message: "Finnhub API key is not configured." };
  const results = await Promise.allSettled((["MSTR", "ASST", "SIVEF"] as const).map(symbol => stockQuote(symbol, env.FINNHUB_API_KEY!)));
  return { quotes: results.flatMap(result => result.status === "fulfilled" && result.value ? [result.value] : []) };
}

const worker = {
  async fetch(request: Request, env: Env) {
    const { pathname } = new URL(request.url);
    if (!pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
    if (!allowed(request.headers.get("CF-Connecting-IP") || "unknown")) return json({ error: "Too many requests. Try again shortly." }, 429);
    if (pathname === "/api/markets") {
      const now = Date.now();
      if (now - lastMarketsRequest < 15_000) return json({ error: "Please wait before refreshing prices." }, 429);
      lastMarketsRequest = now;
      return json(await getMarkets(env));
    }
    if (pathname === "/api/stocks") {
      if (!await accessAllowed(request, env)) return json({ error: "Personal access required." }, 401);
      const now = Date.now();
      if (now - lastStocksRequest < 15_000) return json({ error: "Please wait before refreshing prices." }, 429);
      lastStocksRequest = now;
      return json(await getStocks(env));
    }
    if (pathname === "/api/cards") {
      const ip = request.headers.get("CF-Connecting-IP") || "unknown";
      const now = Date.now();
      for (const [key, until] of cardCooldowns) if (until <= now) cardCooldowns.delete(key);
      if ((cardCooldowns.get(ip) || 0) > now || cardCooldowns.size >= 1000) return json({ error: "Please wait before refreshing listings." }, 429);
      cardCooldowns.set(ip, now + 15_000);
      return json(await getCards(env));
    }
    return json({ error: "Not found" }, 404);
  },
};

export default worker;

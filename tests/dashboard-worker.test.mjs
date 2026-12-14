import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
import Module from "node:module";

const source = fs.readFileSync("worker/index.ts", "utf8").replace(/import \{ cards, type ChaseCard \} from .*?;/, 'const cards = [{ id: "example", name: "Pikachu", set: "Base Set", number: "58/102", language: "English", condition: "Near Mint", grading: "Raw", query: "pikachu 58/102" }]; type ChaseCard = any;');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const loaded = new Module("worker-test");
loaded._compile(compiled, "worker-test.js");
const worker = loaded.exports.default;
const env = { ASSETS: { fetch: async () => new Response("asset", { status: 404 }) } };

test("market responses handle partial failures without caching or inventing FX", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async url => {
    if (String(url).includes("/price/XAU")) return Response.json({ symbol: "XAU", currency: "USD", price: 2500, updatedAt: new Date().toISOString() });
    throw new Error("unavailable");
  };
  try {
    const response = await worker.fetch(new Request("https://site.test/api/markets"), env);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "no-store");
    const data = await response.json();
    assert.equal(data.quotes.length, 1);
    assert.equal(data.quotes[0].id, "xau");
    assert.equal(data.quotes[0].change, null);
    assert.equal(data.fx, null);
  } finally { globalThis.fetch = originalFetch; }
});
test("stock quotes fail closed without valid Access configuration and assertion", async () => {
  const originalFetch = globalThis.fetch; let contacted = false;
  globalThis.fetch = async () => { contacted = true; throw new Error("unexpected"); };
  try {
    const missing = await worker.fetch(new Request("https://site.test/api/stocks"), { ...env, FINNHUB_API_KEY: "secret" });
    assert.equal(missing.status, 401);
    const forged = await worker.fetch(new Request("https://site.test/api/stocks", { headers: { "Cf-Access-Jwt-Assertion": "e30.e30.eA" } }), { ...env, FINNHUB_API_KEY: "secret", CF_ACCESS_TEAM_DOMAIN: "team.cloudflareaccess.com", CF_ACCESS_AUD: "aud", CF_ACCESS_EMAIL: "owner@example.com" });
    assert.equal(forged.status, 401);
    assert.equal(contacted, false);
  } finally { globalThis.fetch = originalFetch; }
});
test("missing credentials never invent listings", async () => {
  const response = await worker.fetch(new Request("https://site.test/api/cards"), env);
  const data = await response.json();
  assert.equal(data.results[0].status, "unavailable");
  assert.match(data.message, /credentials/i);
});
test("non-GET API requests are rejected and assets use their binding", async () => {
  const denied = await worker.fetch(new Request("https://site.test/api/cards", { method: "POST" }), env);
  assert.equal(denied.status, 405);
  const asset = await worker.fetch(new Request("https://site.test/missing"), env);
  assert.equal(asset.status, 404);
});

test("eBay matching rejects misleading and incomplete listings", async () => {
  const originalFetch = globalThis.fetch;
  const listing = (title, price, shipping) => ({ title, condition: "Near Mint", buyingOptions: ["FIXED_PRICE"], price: { value: price, currency: "GBP" }, shippingOptions: shipping == null ? [] : [{ shippingCost: { value: shipping, currency: "GBP" } }], itemWebUrl: "https://www.ebay.co.uk/itm/123" });
  globalThis.fetch = async url => String(url).includes("oauth2/token") ? Response.json({ access_token: "test" }) : Response.json({ itemSummaries: [
    listing("Pikachu Base Set 58/102 English proxy Near Mint", "1", "1"),
    listing("Pikachu Base Set 58/102 English Near Mint", "2", null),
    listing("Pikachu Base Set 158/102 English Near Mint", "1", "1"),
    { ...listing("Pikachu Base Set 58/102 English Near Mint", "1", "1"), buyingOptions: ["FIXED_PRICE", "AUCTION"] },
    listing("Pikachu Base Set 58/102 English Near Mint", "10", "2"),
    listing("Pikachu Base Set 58/102 English Near Mint", "14", "0"),
    listing("Pikachu Base Set 58/102 English Near Mint", "16", "2"),
    listing("Pikachu Base Set 58/102 English Near Mint", "20", "0")
  ] });
  try {
    const response = await worker.fetch(new Request("https://site.test/api/cards", { headers: { "CF-Connecting-IP": "test-ebay" } }), { ...env, EBAY_CLIENT_ID: "id", EBAY_CLIENT_SECRET: "secret" });
    const data = await response.json();
    assert.equal(data.results[0].status, "match");
    assert.equal(data.results[0].total, 12);
    assert.equal(data.results[0].count, 4);
    assert.equal(data.results[0].median, 16);
    assert.equal(data.results[0].mean, 16);
    assert.deepEqual(data.results[0].listings.map(item => item.total), [12, 14, 18]);
    const throttled = await worker.fetch(new Request("https://site.test/api/cards", { headers: { "CF-Connecting-IP": "test-ebay" } }), env);
    assert.equal(throttled.status, 429);
  } finally { globalThis.fetch = originalFetch; }
});
import { generateKeyPairSync, createSign } from "node:crypto";

test("only a correctly signed Access token with the configured audience and owner can fetch stocks", async () => {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const jwk = { ...publicKey.export({ format: "jwk" }), kid: "test-key", alg: "RS256", use: "sig" };
  const encoded = value => Buffer.from(JSON.stringify(value)).toString("base64url");
  const token = (email, audience = "correct-audience") => {
    const payload = `${encoded({ alg: "RS256", kid: "test-key" })}.${encoded({ iss: "https://team.cloudflareaccess.com", aud: [audience], email, exp: Math.floor(Date.now() / 1000) + 60 })}`;
    return `${payload}.${createSign("RSA-SHA256").update(payload).end().sign(privateKey).toString("base64url")}`;
  };
  const originalFetch = globalThis.fetch; let stockCalls = 0;
  globalThis.fetch = async url => {
    if (String(url).includes("/cdn-cgi/access/certs")) return Response.json({ keys: [jwk] });
    if (String(url).startsWith("https://finnhub.io/")) { stockCalls++; return Response.json({ c: 5, dp: 1.5, t: Math.floor(Date.now() / 1000) }); }
    throw new Error("unexpected request");
  };
  const accessEnv = { ...env, FINNHUB_API_KEY: "secret", CF_ACCESS_TEAM_DOMAIN: "team.cloudflareaccess.com", CF_ACCESS_AUD: "correct-audience", CF_ACCESS_EMAIL: "owner@example.com" };
  try {
    const get = assertion => worker.fetch(new Request("https://site.test/api/stocks", { headers: { "CF-Connecting-IP": "access-test", "Cf-Access-Jwt-Assertion": assertion } }), accessEnv);
    assert.equal((await get(token("other@example.com"))).status, 401);
    assert.equal((await get(token("owner@example.com", "wrong-audience"))).status, 401);
    assert.equal(stockCalls, 0);
    const response = await get(token("owner@example.com"));
    assert.equal(response.status, 200);
    assert.equal((await response.json()).quotes.length, 3);
    assert.equal(stockCalls, 3);
    const corrupted = token("owner@example.com").split("."); corrupted[2] = Buffer.alloc(256).toString("base64url");
    assert.equal((await get(corrupted.join("."))).status, 401);
    assert.equal(stockCalls, 3);
  } finally { globalThis.fetch = originalFetch; }
});

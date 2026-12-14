This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Personal dashboard

The dashboard is at `/dashboard`. Edit `src/data/dashboard.ts`, `src/data/assets.ts` and `src/data/cards.ts` to change its tools, watchlist and card catalogue. The card catalogue contains placeholders, not the owner's collection or fictional prices. Replace it with the Notion list and image URLs. Prices are never stored.

The site remains a Next.js static export; `worker/index.ts` supplies request-time `/api/markets` and `/api/cards` endpoints alongside the static assets on Cloudflare Workers. Set the Cloudflare build command to `npm run build` and deploy command to `npx wrangler deploy` (or keep the existing Worker Builds upload/deployment workflow). The project name in Cloudflare must match any Wrangler name configuration. The Cloudflare static-assets binding serves the rest of the site. For local API testing, run the production build followed by `npx wrangler dev`; `npm run dev` serves the UI but does not run the Worker API.

### API access and limitations

- `EBAY_CLIENT_ID` and `EBAY_CLIENT_SECRET`: create an eBay developer application and request production Buy API access through the [eBay Partner Network](https://developer.ebay.com/api-docs/buy/buy-requirements.html). Configure these as **Cloudflare Worker secrets**, not client-side variables or committed files. Locally, use an uncommitted `.dev.vars` file. The UK marketplace is used. Example entries never trigger a listing search. The matching is deliberately strict and searches the first 50 results; it can miss valid listings, cannot verify authenticity or every variant, and is not a guarantee of the cheapest listing across eBay. Confirm the item before purchase. Postage must be explicitly provided in GBP; unknown import charges are excluded. eBay's requirements and display restrictions must be reviewed for the intended use before enabling production access.
- `COINGECKO_DEMO_API_KEY`: create a free [CoinGecko Demo API key](https://www.coingecko.com/en/api/pricing) and add it as a Worker secret to enable Bitcoin USD quotes. Attribution is shown; the change is a rolling 24-hour percentage.
- `FINNHUB_API_KEY`: create a free personal-use key at [Finnhub](https://finnhub.io/) and add it as a Worker secret. MSTR, ASST and SIVEF quotes are fetched only after personal access verification. SIVEF is the US OTC ordinary share; SSMIY is an ADR representing three ordinary shares and is never substituted. Finnhub's quote response does not promise a specific freshness; timestamps and stale warnings are shown. Missing or zero quotes are unavailable.
- **Protecting stocks:** In Cloudflare Zero Trust, create a self-hosted Access application for the exact production host and path `/api/stocks`, and create an allow policy restricted to your own identity. Set these Worker runtime variables (not build variables): `CF_ACCESS_TEAM_DOMAIN` (for example `your-team.cloudflareaccess.com`, without `https://`), `CF_ACCESS_AUD` (the application's audience tag), and `CF_ACCESS_EMAIL` (your allowed sign-in email). The Worker validates the Access JWT signature against the team's live signing keys and checks issuer, audience, expiry and email. Missing or invalid settings and tokens return 401 before Finnhub is contacted. Protect each preview hostname separately and use the correct audience, or leave previews locked. The validation also prevents alternate `workers.dev` or preview hostnames from bypassing the identity check. Configure identity policy carefully: public bypass policies must not be used. Visit `/api/stocks` to sign in, then return to the dashboard and refresh. [Cloudflare Access JWT documentation](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/) explains the team domain and key validation.
- Local secrets belong in the ignored `.dev.vars` file alongside `wrangler.jsonc` (`COINGECKO_DEMO_API_KEY=...`, `FINNHUB_API_KEY=...`, `CF_ACCESS_TEAM_DOMAIN=...`, `CF_ACCESS_AUD=...`, `CF_ACCESS_EMAIL=...`). `wrangler dev` alone does not add an Access assertion, so stock quotes stay locked locally; a request must pass through an Access-protected hostname or tunnel that supplies a valid assertion. Never disable validation for local convenience.
- XAU and XAG use the free [Gold-API.com price endpoint](https://gold-api.com/faqs), quoted in USD per troy ounce; no key is required. USD-to-GBP uses [Frankfurter](https://frankfurter.dev/) reference rates, labelled with their effective date; conversions are calculated on the client and unavailable when the rate is unavailable. No fictional percentage change is created for metals.
- `npm run build` followed by `npx wrangler dev` serves the static export and Worker together. Public market data endpoints and provider outages are handled independently. The market UI and each Worker instance enforce a 15-second cooldown; Cloudflare's distributed instances do not share that limit, so this is not a strict global upstream quota. If the site receives substantial public traffic, configure an appropriate Cloudflare rate-limiting rule or keep the market endpoint private to meet Gold-API's usage limits. Gold-API states 6 requests/second and prohibits repeated requests to the same endpoint per second. Finnhub's free plan is for personal use: never expose its endpoint or quotes publicly without appropriate redistribution permission.

- API responses use `no-store`, provider requests have timeouts, card lookups run three at a time, and a small in-memory per-IP rate limit reduces accidental repeat requests. That limit is per Worker instance, not a global or abuse-proof quota. No persistent store or scheduled processing is used. A public deployment still exposes request capacity to visitors.

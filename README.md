# PowerCalc — power & battery runtime calculator

A neutral, static calculator for battery runtime, required battery capacity and solar sizing. Bilingual (English default, `/zh/` for Chinese), no backend, no signup.

The product spec lives in [`power-calculator-mvp-plan.md`](./power-calculator-mvp-plan.md).

## Commands

```bash
npm install
npm run dev        # local dev server
npm run build      # static output to dist/
npm run preview    # preview the build
npm test           # 21 golden-case + state tests
npm run og         # regenerate public/og.png from scripts/og.mjs
```

## Structure

```
src/lib/calculations.ts   pure model (no DOM) — formulas from plan 3.2
src/lib/state.ts          versioned `#s=v1;...` fragment codec
src/lib/view.ts           shared HTML/SVG rendering (server + client)
src/lib/format.ts         deterministic number formatting
src/data/                 appliance library, chemistries, presets, guides
src/i18n/                 calculator strings + site strings
src/components/Calculator.astro   markup + vanilla-TS island
src/pages/                en pages, zh pages under src/pages/zh/
public/                   favicon, og.png, robots.txt, _headers
tests/                    vitest golden cases (plan 3.6) + invariants
```

## Before deploying

1. Set the real domain in `astro.config.mjs` (`site`) and update the `Sitemap:` line in `public/robots.txt`.
2. Run `npm test && npm run build`, then deploy with `npx wrangler deploy` (Cloudflare Workers + `workers.dev`).
3. Add the GA4 measurement ID and wire the events listed in plan section 8.1 (`shared_link_opened` is the one that proves the sharing loop).
4. Verify the embedded view at `/embed/` and `/zh/embed/`, then submit the sitemap in GSC and Bing (IndexNow).

## Conventions worth keeping

- `h_i` is **hours online**, `d_i` is the **load factor while online** — never multiply both as if they were run-time.
- All energy is **AC side**; divide by `η_inv` to get DC side.
- Surge is `max(S_i·Q_i + P_inst − P_i·Q_i)` and is never counted as energy.
- `η_sys` already includes charging losses; do not subtract `η_charge` again.
- State lives in the URL **fragment**, so parameter combinations never become indexable duplicate pages.

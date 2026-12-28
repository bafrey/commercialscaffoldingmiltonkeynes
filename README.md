# Commercial Scaffolding Milton Keynes

Source for https://commercialscaffoldingmiltonkeynes.vercel.app/.
Intended live domain: https://commercialscaffoldingmiltonkeynes.co.uk/.

The site is currently a preview. Quote contact fields and enquiry delivery are disabled.

## Development

Requires Node.js 20 or later. There are no runtime dependencies.

```sh
npm install
npm run build
npm run check
npm run check:worker
npx wrangler pages dev dist --ip 127.0.0.1 --port 4173
```

`home.mjs`, `quote.mjs` and `content.mjs` contain the pages. `build.mjs` generates HTML and the Cloudflare Pages output in `dist/`. Styling and browser behaviour are in `assets/`.

## Vercel

The existing Vercel project is `commercialscaffoldingmiltonkeynes` in the Session Media team. The repository root is the application root. `npm run vercel-build` creates Vercel Build Output API files and runs the static/Worker checks. Only `.vercel/output/static/` is published, with the routing and headers in `.vercel/output/config.json`.

`main` creates Preview deployments through the Git integration. Vercel’s production branch is the reserved `production` branch; automatic deployment from it is disabled. After reviewing a preview, assign it to `commercialscaffoldingmiltonkeynes.vercel.app` with `vercel alias set` to update the shared staging link.

All staging pages are noindex. The quote endpoint returns 503 until a real receiving inbox and delivery integration are configured and tested. The registered .co.uk domain is not connected by this repository setup.

## Browser checks

With a local Pages server running, set `PLAYWRIGHT_MODULE` to an installed Playwright package and run `npm run check:browser`. The script expects axe-core in `../validation/tooling/node_modules/axe-core/`; screenshots and reports are saved outside the source directory in `../validation/`. `scripts/staging-check.mjs` verifies the public staging URL.

## Assets

The CS/MK identity and service icons are original SVG/CSS. Photographs are licensed Pexels stock, with credits on `/about/#photography`. Fonts are self-hosted with their licence files in `assets/`. Source JPEGs, generated builds, local settings and credentials are excluded from Git.

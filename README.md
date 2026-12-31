# Commercial Scaffolding Milton Keynes

Production domain: https://commercialscaffoldingmiltonkeynes.co.uk/.
Staging: https://commercialscaffoldingmiltonkeynes.vercel.app/.

The domain launch was authorised on 31 December 2026. Quote contact fields and enquiry delivery remain disabled. Deployment readiness and DNS verification are recorded in the parent project launch notes.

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

`main` creates Preview deployments through the Git integration. After reviewing a Preview, assign it to the shared staging domain with `vercel alias set`. Keep the staging project domain’s `gitBranch` null: assigning it directly to a preview branch triggers Vercel login protection. Reassign the staging aliases after a production deployment if Vercel moves them. `production` is the production branch and deploys to the .co.uk domain. Release tested source with a fast-forward push to `production`. The build reads `VERCEL_ENV`; local builds default to preview. Use `npm run build:production` for an explicit local production build.

All staging pages are noindex. Production has an indexable homepage and guides, robots.txt and a sitemap. Quote and legal pages remain noindex. Alternate production hostnames are noindex; www redirects to the apex. Vercel hosts both environments, while Cloudflare manages DNS. The quote endpoint returns 503 until a real receiving inbox and delivery integration are configured and tested.

## Browser checks

With a local Pages server running, set `PLAYWRIGHT_MODULE` to an installed Playwright package and run `npm run check:browser`. The script expects axe-core in `../validation/tooling/node_modules/axe-core/`; screenshots and reports are saved outside the source directory in `../validation/`. `scripts/staging-check.mjs` verifies the public staging URL; add `--production` to check the live domain, indexing, HTTPS and www redirects. `npm run check:vercel` checks preview output; add `-- --production` when checking production output.

## Assets

The CS/MK identity and service icons are original SVG/CSS. Photographs are licensed Pexels stock, with credits on `/about/#photography`. Fonts are self-hosted with their licence files in `assets/`. Source JPEGs, generated builds, local settings and credentials are excluded from Git.

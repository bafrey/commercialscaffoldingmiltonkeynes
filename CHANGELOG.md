# Changelog

## 31 December 2026 — Custom-domain production launch

The user authorised publishing on commercialscaffoldingmiltonkeynes.co.uk. Added a production mode to the Vercel adapter: indexable content and sitemap on the canonical domain, noindex preview/alternate hosts, and a permanent www redirect. Enabled the `production` Git branch while keeping `main` for previews. Updated page/status copy to say that quote requests are not open yet; contact collection and sending remain disabled. Vercel hosting disclosure is applied in both environments.

Affected: build.mjs, home.mjs, quote.mjs, content.mjs, site.config.mjs, scripts/build-vercel-preview.mjs, scripts/vercel-check.mjs, scripts/staging-check.mjs, package.json, vercel.json and workflow documentation. Local preview and production builds, static links/SEO, Worker and Vercel output checks passed. Remote deployment and DNS validation are recorded in the parent project's LAUNCH.md and validation reports.

## 28 December 2026 — GitHub source and Vercel integration

Imported the redesigned Commercial Scaffolding Milton Keynes site into the dedicated repository. Added a reproducible Vercel build configuration and source/deployment documentation. Generated output, local hosting settings, credentials, research and source JPEGs are excluded.

The existing design passed 33 responsive accessibility scans, form and checklist checks, static SEO/link checks and Worker response checks. The public Vercel preview passed route, asset and desktop/mobile checks. Enquiry sending remains disabled.

Connected the existing Vercel project to this repository. Configured `main` for Git-backed Preview builds and reserved `production` for a separately authorised launch, with deployment disabled on that branch. The shared staging alias is assigned to a reviewed Preview deployment.

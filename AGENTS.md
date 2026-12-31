# Site instructions

- Identity: Commercial Scaffolding Milton Keynes. Canonical domain: commercialscaffoldingmiltonkeynes.co.uk.
- Keep the navy/yellow design, real licensed photography and right-hand homepage quote form on desktop. The form stacks below the introduction on phones.
- Use direct service descriptions. Avoid paired slogans, generic marketing language and “not X, but Y” copy.
- Do not invent a local office, reviews, accreditations, insurance, response times or contractor relationships.
- Quote delivery and contact collection remain disabled until a receiving inbox and real delivery integration have been configured and tested. The receiving address decision is deferred; do not repeatedly ask for it.
- On 31 December 2026 the user authorised making the .co.uk domain live. `main` creates noindex Vercel Preview deployments; `production` deploys the indexable website to commercialscaffoldingmiltonkeynes.co.uk. Release tested source to `production`. The www hostname permanently redirects to the apex. Cloudflare remains the registrar and DNS provider. Enquiry activation remains separate and is not authorised by the domain launch.
- Session Media appears only where needed for legal ownership/privacy disclosure, with no agency promotional backlinks.
- Run `npm run vercel-build` for deployment checks. Keep generated output, credentials and local research out of Git.
- Record substantive source changes and validation in CHANGELOG.md. This repository is the `site/` folder within the shared Dropbox project; keep its parent changelog and deployment notes current when working there.

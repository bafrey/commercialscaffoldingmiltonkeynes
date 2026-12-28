# Changelog

## 28 December 2026 — GitHub source and Vercel integration

Imported the redesigned Commercial Scaffolding Milton Keynes site into the dedicated repository. Added a reproducible Vercel build configuration and source/deployment documentation. Generated output, local hosting settings, credentials, research and source JPEGs are excluded.

The existing design passed 33 responsive accessibility scans, form and checklist checks, static SEO/link checks and Worker response checks. The public Vercel preview passed route, asset and desktop/mobile checks. Enquiry sending remains disabled.

Connected the existing Vercel project to this repository. Configured `main` for Git-backed Preview builds and reserved `production` for a separately authorised launch, with deployment disabled on that branch. The shared staging alias is assigned to a reviewed Preview deployment.

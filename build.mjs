import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import config from './site.config.mjs';
import { pages } from './content.mjs';

if (config.releaseMode !== 'planning') throw new Error('A live enquiry release needs a named recipient, privacy update and delivery integration. See LAUNCH.md.');
const root = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(root, 'dist');
// dist is generated exclusively by this build; remove retired routes and assets.
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.cpSync(path.join(root, 'assets'), path.join(out, 'assets'), { recursive: true, filter: (p) => !p.endsWith('.jpg') });
const hash = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex').slice(0,10);
const escape = (s) => String(s).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
export const arrow = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
const brand = `<a class="brand" href="/" aria-label="Commercial Scaffolding Milton Keynes home"><span class="brand-mark" aria-hidden="true"><b>CS</b><b>MK</b></span><span class="brand-name">Commercial Scaffolding<small>Milton Keynes</small></span></a>`;
const nav = `<div class="topbar"><div class="wrap"><span>Commercial scaffolding · Milton Keynes</span><span>Quote requests are currently closed</span></div></div><header class="header"><div class="wrap header-inner">${brand}<button class="menu-toggle" type="button" aria-controls="main-nav" aria-expanded="false" hidden>Menu <span aria-hidden="true">☰</span></button><nav id="main-nav" aria-label="Main navigation"><a href="/#projects">Scaffolding projects</a><a href="/#milton-keynes">Milton Keynes</a><a href="/#faqs">FAQs</a><a class="mobile-quote" href="/#quote">Get a quote</a></nav><a class="button header-cta" href="/#quote">Get a quote ${arrow}</a></div></header>`;
const footer = `<footer class="footer"><div class="wrap"><div class="footer-top"><div>${brand}<p>Commercial scaffolding enquiries<br>and project information for Milton Keynes.</p></div><div class="footer-links"><h2>Scaffolding</h2><a href="/#projects">Project types</a><a href="/get-a-quote/">Get a quote</a><a href="/#faqs">Quote questions</a></div><div class="footer-links"><h2>Project information</h2><a href="/scaffolding-licence-milton-keynes/">Milton Keynes licences</a><a href="/choosing-a-scaffolding-contractor/">Comparing contractors</a><a href="/project-brief/">Project checklist</a><a href="/about/">About this website</a></div></div><div class="footer-bottom"><p>© ${config.revised.slice(0,4)} Commercial Scaffolding Milton Keynes</p><div><a href="/privacy/">Privacy</a><a href="/cookies/">Cookies</a><a href="/terms/">Terms</a><a href="/about/#photography">Photography</a></div></div><p class="company">Published by ${config.owner.name}. Registered in ${config.owner.registeredIn}, company no. ${config.owner.number}. Registered office: ${config.owner.address}.</p><p class="footer-status">Quote requests are not open yet.</p></div></footer>`;
const rendered = [];
for (const page of pages) {
  const canonical = config.origin + page.route;
  const schema = { '@context': 'https://schema.org', '@graph': [
    {'@type':'WebSite','@id':config.origin+'/#website',url:config.origin+'/',name:config.name,inLanguage:'en-GB'},
    {'@type':'WebPage','@id':canonical+'#page',url:canonical,name:page.title,description:page.description,inLanguage:'en-GB',isPartOf:{'@id':config.origin+'/#website'},dateModified:config.revised},
    ...(page.route !== '/' ? [{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:config.origin+'/'},{'@type':'ListItem',position:2,name:page.label,item:canonical}]}] : [])
  ]};
  const html = `<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(page.title)}</title><meta name="description" content="${escape(page.description)}"><meta name="theme-color" content="#112a40"><meta name="robots" content="${page.noindex?'noindex,follow':'index,follow,max-image-preview:large'}"><link rel="canonical" href="${canonical}"><meta property="og:type" content="website"><meta property="og:locale" content="en_GB"><meta property="og:site_name" content="Commercial Scaffolding Milton Keynes"><meta property="og:title" content="${escape(page.title)}"><meta property="og:description" content="${escape(page.description)}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${config.origin}/assets/social-card.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Commercial Scaffolding Milton Keynes"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/assets/brand-mark.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png"><link rel="preload" href="/assets/dm-sans-400.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/assets/site.css?v=${hash('assets/site.css')}"><script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script><script defer src="/assets/site.js?v=${hash('assets/site.js')}"></script>${['home','quote'].includes(page.id)?`<script defer src="/assets/quote.js?v=${hash('assets/quote.js')}"></script>`:''}</head><body data-page="${page.id}"><a class="skip-link" href="#main">Skip to content</a>${nav}<main id="main">${page.body}</main>${footer}</body></html>`;
  const target = page.route === '/404.html' ? path.join(out,'404.html') : path.join(out, page.route, 'index.html');
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.writeFileSync(target, html);
  rendered.push({...page, file:target});
}
fs.writeFileSync(path.join(out,'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter(p=>!p.noindex).map(p=>`<url><loc>${config.origin+p.route}</loc><lastmod>${config.revised}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(out,'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${config.origin}/sitemap.xml\n`);
for (const file of ['_headers','_redirects','_worker.js']) fs.copyFileSync(path.join(root,file),path.join(out,file));
fs.writeFileSync(path.join(out,'_routes.json'), JSON.stringify({version:1,include:['/*'],exclude:[]},null,2));
console.log(`Built ${pages.length} pages in ${out}`);

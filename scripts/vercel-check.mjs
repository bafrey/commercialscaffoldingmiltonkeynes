import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {pages} from '../content.mjs';
import config from '../site.config.mjs';

const production = process.argv.includes('--production') || process.env.VERCEL_ENV === 'production';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, '.vercel/output');
const staticDir = path.join(output, 'static');
const {routes} = JSON.parse(fs.readFileSync(path.join(output, 'config.json'), 'utf8'));
for (const page of pages) {
  const file = page.route === '/404.html' ? '404.html' : page.route+'index.html';
  const html = fs.readFileSync(path.join(staticDir, file), 'utf8');
  const robots = html.match(/<meta name="robots" content="([^"]+)">/)[1];
  assert.equal(robots.includes('noindex'), !production || !!page.noindex, `${page.route}: indexing`);
  assert(html.includes(`rel="canonical" href="${config.origin+page.route}"`));
  assert(!/staging preview|website preview/i.test(html), `${page.route}: stale status copy`);
  if (['home','quote'].includes(page.id)) {
    assert(html.includes('Quote requests are not open yet.'));
    assert(/id="quote-contact" disabled/.test(html));
    assert(/id="quote-submit"[^>]+disabled/.test(html));
  }
  if (['privacy','cookies'].includes(page.id)) assert(html.includes('Vercel') && !html.includes('Cloudflare'));
}
assert.equal(fs.existsSync(path.join(staticDir, 'sitemap.xml')), production);
assert.equal(fs.readFileSync(path.join(staticDir, 'robots.txt'), 'utf8').includes('Sitemap:'), production);
const globalRobots = routes[0].headers['X-Robots-Tag'];
assert.equal(!!globalRobots?.includes('noindex'), !production);
if (production) {
  const host = new URL(config.origin).hostname;
  assert(routes.some(r=>r.missing?.some(h=>h.type==='host'&&h.value===host)&&r.headers?.['X-Robots-Tag']?.includes('noindex')), 'Alternate hosts must stay noindex');
  assert(routes.some(r=>r.has?.some(h=>h.type==='host'&&h.value==='www.'+host)&&r.status===308&&r.headers.Location===config.origin+'/$1'), 'www must redirect to apex');
}
assert(routes.some(r=>r.src==='/api/enquiry/?$'&&r.status===503));
assert(routes[0].headers['Content-Security-Policy'].includes("form-action 'none'"));
for (const name of fs.readdirSync(staticDir)) assert(!name.startsWith('_')&&!name.startsWith('.')&&!name.endsWith('.mjs'), `Private build file: ${name}`);
console.log(`Vercel ${production?'production':'preview'} checks passed: indexing, canonical URLs, hosting disclosure, disabled enquiries and public files.`);

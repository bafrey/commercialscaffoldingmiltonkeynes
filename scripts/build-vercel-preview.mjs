import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pages } from '../content.mjs';
import '../build.mjs';

// Production is selected explicitly or by Vercel's production environment.
// Local/default builds remain noindex previews; enquiry delivery stays disabled.
const production = process.argv.includes('--production') || (!process.argv.includes('--preview') && process.env.VERCEL_ENV === 'production');
const canonicalHost = 'commercialscaffoldingmiltonkeynes.co.uk';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, '.vercel/output');
const staticDir = path.join(output, 'static');
fs.rmSync(output, {recursive:true, force:true});
fs.mkdirSync(staticDir, {recursive:true});
fs.cpSync(path.join(root, 'dist'), staticDir, {
  recursive:true,
  filter: file => !path.basename(file).startsWith('_') && (production || path.basename(file) !== 'sitemap.xml')
});
for (const page of pages) {
  const file = path.join(staticDir, page.route === '/404.html' ? '404.html' : page.route + 'index.html');
  let html = fs.readFileSync(file, 'utf8');
  if (!production) html = html.replace(/<meta name="robots" content="[^"]*">/, '<meta name="robots" content="noindex,follow">');
  if (page.id === 'privacy' || page.id === 'cookies') {
    // Both Vercel environments must name their actual host.
    html = html
      .replaceAll('https://www.cloudflare.com/privacypolicy/', 'https://vercel.com/legal/privacy-notice')
      .replaceAll('https://www.cloudflare.com/cloudflare-customer-dpa/', 'https://vercel.com/legal/dpa')
      .replaceAll('https://developers.cloudflare.com/fundamentals/reference/policies-compliances/cloudflare-cookies/', 'https://vercel.com/legal/cookie-policy')
      .replaceAll('Cloudflare', 'Vercel')
      .replace('for its security and service cookies.', 'for information about its use of cookies.');
  }
  fs.writeFileSync(file, html);
}
if (!production) fs.writeFileSync(path.join(staticDir, 'robots.txt'), 'User-agent: *\nAllow: /\n');
fs.writeFileSync(path.join(staticDir, 'enquiry-unavailable.json'), JSON.stringify({error:'Quote requests are not open yet. No enquiry has been accepted or forwarded.'}));

const csp = "default-src 'none'; base-uri 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; frame-src 'none'; frame-ancestors 'none'; form-action 'none'; upgrade-insecure-requests";
const routes = [
  {src:'/(.*)', headers:{
    ...(!production ? {'X-Robots-Tag':'noindex, follow'} : {}),
    'Content-Security-Policy':csp,
    'X-Content-Type-Options':'nosniff',
    'X-Frame-Options':'DENY',
    'Referrer-Policy':'strict-origin-when-cross-origin',
    'Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=(), clipboard-write=(self)'
  }, continue:true},
  ...(production ? [
    {src:'/(.*)', missing:[{type:'host',value:canonicalHost}], headers:{'X-Robots-Tag':'noindex, follow'}, continue:true},
    {src:'/(.*)', has:[{type:'host',value:'www.'+canonicalHost}], status:308, headers:{Location:'https://'+canonicalHost+'/$1'}}
  ] : []),
  {src:'/api/enquiry/?$', dest:'/enquiry-unavailable.json', status:503, headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, follow'}},
  {src:'/(.*)', methods:['POST','PUT','PATCH','DELETE','OPTIONS'], status:405, headers:{Allow:'GET, HEAD'}},
];
for (const page of pages.filter(page => page.route !== '/404.html')) {
  const route = page.route;
  routes.push({src:route+'index\\.html$', status:308, headers:{Location:route}});
  if (route !== '/') routes.push({src:route.slice(0, -1)+'$', status:308, headers:{Location:route}});
  routes.push({src:route+'$', dest:route+'index.html', ...(page.noindex ? {headers:{'X-Robots-Tag':'noindex, follow'}} : {})});
}
routes.push({handle:'filesystem'}, {src:'/(.*)', dest:'/404.html', status:404, headers:{'X-Robots-Tag':'noindex, follow'}});
fs.writeFileSync(path.join(output, 'config.json'), JSON.stringify({version:3,routes}, null, 2));
console.log(`Prepared Vercel ${production ? 'production' : 'preview'} output in ${output}; enquiries return 503.`);

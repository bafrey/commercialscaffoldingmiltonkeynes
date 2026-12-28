import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import config from '../site.config.mjs';
import { pages } from '../content.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const dist = path.join(root,'dist');
const evidence = {checkedAt:new Date().toISOString(),pages:[],failures:[]};
const check = (condition,message) => {if(!condition)evidence.failures.push(message);};
const documentFor = route => path.join(dist, route === '/404.html' ? route : route+'index.html');
const documents = new Map(pages.map(page=>[page.route,fs.readFileSync(documentFor(page.route),'utf8')]));
const titles = new Set();
for(const page of pages){
  const html=documents.get(page.route);
  check(!/grid(?:\s|&amp;|&|and)*bay/i.test(html),`${page.route}: retired brand`);
  const h1s=[...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)];
  check(h1s.length===1,`${page.route}: needs one H1`);
  const title=html.match(/<title>(.*?)<\/title>/)?.[1];
  check(title&&!titles.has(title),`${page.route}: missing/duplicate title`);titles.add(title);
  check(html.includes(`rel="canonical" href="${config.origin+page.route}"`),`${page.route}: incorrect canonical`);
  const scripts=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  for(const s of scripts){try {JSON.parse(s[1]);}catch{check(false,`${page.route}: invalid structured data`);}}
  check(scripts.length===1,`${page.route}: missing structured data`);
  check(!/"@type"\s*:\s*"(?:LocalBusiness|AggregateRating|Review)"/.test(html),`${page.route}: unsupported structured claim`);
  check(!/href=["']https?:\/\/(?:www\.)?session-media\.com/.test(html),`${page.route}: promotional agency backlink`);
  check(html.includes('11451529')&&html.includes('38 Craven St'),`${page.route}: legal company disclosure missing`);
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  check(new Set(ids).size===ids.length,`${page.route}: duplicate IDs`);
  for(const m of html.matchAll(/<(a|img|script|link)\b[^>]*?(?:href|src)="([^"]+)"[^>]*>/g)){
    const url=m[2];if(!url.startsWith('/')&&!url.startsWith('#'))continue;
    const resolved=new URL(url,config.origin+page.route);
    let target=path.join(dist,decodeURIComponent(resolved.pathname));
    if(fs.existsSync(target)&&fs.statSync(target).isDirectory())target=path.join(target,'index.html');
    check(fs.existsSync(target),`${page.route}: missing local target ${url}`);
    if(resolved.hash&&target.endsWith('.html')&&fs.existsSync(target)){
      // Project types are intentional non-anchor fragment inputs consumed by the brief tool.
      const fragment=decodeURIComponent(resolved.hash.slice(1));
      const content=fs.readFileSync(target,'utf8');
      if(resolved.pathname!=='/project-brief/')check(content.includes(`id="${fragment}"`),`${page.route}: missing anchor ${url}`);
    }
  }
  for(const m of html.matchAll(/<img\b[^>]*>/g)){
    check(/\balt=/.test(m[0]),`${page.route}: image missing alt`);
    check(/\bwidth=/.test(m[0])&&/\bheight=/.test(m[0]),`${page.route}: image dimensions missing`);
  }
  evidence.pages.push({route:page.route,title,h1:h1s[0]?.[1].replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim(),bytes:Buffer.byteLength(html)});
}
const home=documents.get('/');
check(/Commercial scaffolding\s+Milton Keynes/i.test(home.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]*>/g,' ').replace(/\s+/g,' ')), 'Homepage H1 must contain exact target phrase');
const sitemap=fs.readFileSync(path.join(dist,'sitemap.xml'),'utf8');
for(const page of pages) check(sitemap.includes(`<loc>${config.origin+page.route}</loc>`)===!page.noindex,`${page.route}: sitemap inclusion mismatch`);
check(fs.readFileSync(path.join(dist,'robots.txt'),'utf8').includes(`Sitemap: ${config.origin}/sitemap.xml`),'Robots sitemap URL incorrect');
const js=fs.readFileSync(path.join(dist,'assets/site.js'),'utf8');
check(!/\b(?:fetch|XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage|indexedDB)\b/.test(js),'Brief script must not transmit or persist responses');
fs.mkdirSync(path.join(root,'../validation'),{recursive:true});
fs.writeFileSync(path.join(root,'../validation/static-check.json'),JSON.stringify(evidence,null,2));
console.log(JSON.stringify(evidence,null,2));
assert.equal(evidence.failures.length,0,'Static release checks failed');

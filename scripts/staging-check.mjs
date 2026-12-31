import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const output=path.join(root,'../validation');
const production=process.argv.includes('--production');
const origin=production?'https://commercialscaffoldingmiltonkeynes.co.uk':'https://commercialscaffoldingmiltonkeynes.vercel.app';
const prefix=production?'production':'vercel';
const noindexRoutes=new Set(['/get-a-quote/','/privacy/','/cookies/','/terms/']);
const pages=['/','/get-a-quote/','/project-brief/','/scaffolding-licence-milton-keynes/','/choosing-a-scaffolding-contractor/','/about/','/privacy/','/cookies/','/terms/'];
const report={checkedAt:new Date().toISOString(),origin,pages:[],other:[]};
for(const route of pages){const r=await fetch(origin+route);const html=await r.text();assert.equal(r.status,200);assert(html.includes('<h1>'));assert(!/grid\s*(?:&amp;|&|and)\s*bay/i.test(html));const noindex=!production||noindexRoutes.has(route);assert.equal(!!r.headers.get('x-robots-tag')?.includes('noindex'),noindex);assert.equal(html.includes('content="noindex,follow"'),noindex);assert(html.includes(`rel="canonical" href="https://commercialscaffoldingmiltonkeynes.co.uk${route}"`));assert(r.headers.get('content-security-policy')?.includes("form-action 'none'"));if(route==='/privacy/'||route==='/cookies/')assert(html.includes('Vercel')&&!html.includes('Cloudflare'));report.pages.push({path:route,status:r.status,noindex,brand:true,canonical:true});}
for(const route of ['/assets/site.css','/assets/site.js','/assets/quote.js','/assets/brand-mark.svg','/assets/social-card.png','/assets/scaffold-1400.avif']){const r=await fetch(origin+route);assert.equal(r.status,200);const remote=Buffer.from(await r.arrayBuffer());assert(remote.equals(fs.readFileSync(path.join(root,'dist',route))));report.other.push({path:route,status:r.status,matchesBuild:true});}
for(const route of ['/missing-page/',...(!production?['/sitemap.xml']:[]),'/_worker.js','/research/claude-seo-research.md'])assert.equal((await fetch(origin+route)).status,404);
if(production){
 const sitemap=await fetch(origin+'/sitemap.xml');assert.equal(sitemap.status,200);const xml=await sitemap.text();assert(xml.includes('<loc>'+origin+'/</loc>'));assert(!xml.includes('/get-a-quote/'));
 const robots=await (await fetch(origin+'/robots.txt')).text();assert(robots.includes('Sitemap: '+origin+'/sitemap.xml'));assert(!robots.includes('Disallow: /'));
 const www=await fetch('https://www.commercialscaffoldingmiltonkeynes.co.uk/about/?test=redirect',{redirect:'manual'});assert([301,308].includes(www.status));assert.equal(www.headers.get('location'),origin+'/about/?test=redirect');
 const http=await fetch(origin.replace('https:','http:')+'/',{redirect:'manual'});assert([301,307,308].includes(http.status));assert.equal(http.headers.get('location'),origin+'/');
 report.other.push({sitemap:true,robots:true,wwwRedirect:true,httpsRedirect:true});
}
const redirect=await fetch(origin+'/get-a-quote',{redirect:'manual'});assert.equal(redirect.status,308);assert.equal(redirect.headers.get('location'),'/get-a-quote/');
const rejected=await fetch(origin+'/api/enquiry',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({synthetic:true})});assert.equal(rejected.status,503);report.other.push({path:'/api/enquiry',method:'POST',status:503});
fs.writeFileSync(path.join(output,`${prefix}-live-check.json`),JSON.stringify(report,null,2));
const browser=await chromium.launch({channel:'chrome',headless:true});const ui={checkedAt:new Date().toISOString(),origin,checks:[],pageErrors:[],failedRequests:[]};
try{for(const width of [1440,390]){const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});p.on('pageerror',e=>ui.pageErrors.push(e.message));p.on('requestfailed',r=>ui.failedRequests.push(r.url()));await p.goto(origin,{waitUntil:'networkidle'});await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(async img=>{img.loading='eager';await img.decode();}));});assert((await p.locator('h1').innerText()).replace(/\s+/g,' ').includes('Commercial scaffolding Milton Keynes'));assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);await p.screenshot({path:path.join(output,`${prefix}-home-${width}.png`)});await p.locator('[data-quote-project="roof"]').click();assert.equal(await p.locator('#quote-project-type').inputValue(),'roof');assert.equal(await p.evaluate(()=>document.activeElement.id),'quote-project-type');await p.locator('#quote-postcode').fill('MK9 1AA');await p.locator('#quote-next').click();assert(await p.locator('#quote-contact-step').isVisible());assert(await p.locator('#quote-name').isDisabled());assert(await p.locator('#quote-submit').isDisabled());assert((await p.locator('#quote').boundingBox()).y>=0);await p.screenshot({path:path.join(output,`${prefix}-quote-${width}.png`)});await p.locator('#quote-back').click();assert.equal(await p.locator('#quote-postcode').inputValue(),'MK9 1AA');ui.checks.push({width,homeLoaded:true,projectPrefilled:true,keyboardFocus:true,cardTitleVisible:true,contactDisabled:true,noOverflow:true});await p.close();}assert.equal(ui.pageErrors.length,0);assert.equal(ui.failedRequests.length,0);}finally{await browser.close();fs.writeFileSync(path.join(output,`${prefix}-browser-check.json`),JSON.stringify(ui,null,2));}
console.log(JSON.stringify({origin,pages:report.pages.length,assets:6,enquiryStatus:503,browser:ui},null,2));

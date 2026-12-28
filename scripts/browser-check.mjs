import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const output=path.join(root,'../validation');
const origin=process.env.TEST_ORIGIN||'http://127.0.0.1:4173';
const axe=fs.readFileSync(path.join(output,'tooling/node_modules/axe-core/axe.min.js'),'utf8');
const report={checkedAt:new Date().toISOString(),layouts:[],consoleErrors:[],externalRequests:[],functional:[],responsive:[]};
const browser=await chromium.launch({channel:'chrome',headless:true});
const routes=['/','/get-a-quote/','/project-brief/','/scaffolding-licence-milton-keynes/','/choosing-a-scaffolding-contractor/','/about/','/privacy/','/cookies/','/terms/'];
async function scan(page,label,route){
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
  assert.equal(overflow,false,`${label} ${route} horizontal overflow`);
  await page.evaluate(axe);
  const accessibility=await page.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}});return r.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,nodes:v.nodes.map(n=>n.target)}));});
  report.layouts.push({viewport:label,route,overflow,accessibility});
}
async function ready(page){await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(async img=>{img.loading='eager';try{await img.decode();}catch{}}));});}
try{
  for(const [label,width,height] of [['desktop',1440,1000],['mobile',390,844],['narrow',320,800]]){
    const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
    const page=await context.newPage();
    page.on('pageerror',e=>report.consoleErrors.push(e.message));
    page.on('request',r=>{if(!r.url().startsWith(origin)&&!r.url().startsWith('data:'))report.externalRequests.push(r.url());});
    for(const route of routes){
      await page.goto(origin+route,{waitUntil:'networkidle'});await ready(page);
      assert.equal(await page.locator('h1').count(),1);
      assert(!/grid\s*(?:&|and)\s*bay/i.test(await page.locator('body').innerText()),`Retired brand on ${route}`);
      if(route==='/choosing-a-scaffolding-contractor/')assert.equal(await page.locator('.table-scroll table').evaluate(el=>getComputedStyle(el).fontSize),'16px');
      await scan(page,label,route);
      if((route==='/'||route==='/get-a-quote/')&&label!=='narrow'){
        await page.screenshot({path:path.join(output,`${route==='/'?'home':'quote'}-${label}.png`),fullPage:true});
        if(route==='/')await page.screenshot({path:path.join(output,`hero-${label}.png`)});
      }
    }
    for(const route of ['/','/get-a-quote/']){
      await page.goto(origin+route,{waitUntil:'networkidle'});
      await page.locator('#quote-next').waitFor({state:'visible'});
      await page.locator('#quote-next').click();
      assert.equal(await page.locator('#quote-project-type').getAttribute('aria-invalid'),'true');
      if(route==='/'){
        await page.locator('[data-quote-project="roof"]').click();
        assert.equal(await page.locator('#quote-project-type').inputValue(),'roof');
        assert.equal(await page.evaluate(()=>document.activeElement.id),'quote-project-type');
      }else await page.locator('#quote-project-type').selectOption('refurbishment');
      await page.locator('#quote-postcode').press('Enter');
      assert.equal(await page.locator('#quote-postcode').getAttribute('aria-invalid'),'true');
      assert.equal(await page.locator('#quote-contact-step').isVisible(),false);
      const errorStyle=await page.locator('#quote-postcode').evaluate(el=>({width:getComputedStyle(el).borderTopWidth,color:getComputedStyle(el).borderTopColor,next:el.nextElementSibling.id}));
      assert.deepEqual(errorStyle,{width:'2px',color:'rgb(161, 46, 35)',next:'quote-postcode-error'});
      assert.equal(await page.locator('.quote-location-option').evaluate(el=>getComputedStyle(el).display),'flex');
      await page.locator('.quote-extra summary').focus();await page.keyboard.press('Enter');
      assert(await page.locator('#quote-details').isVisible(),'Keyboard opens project details rather than skipping to contact');
      await page.locator('#quote-details').fill('Synthetic warehouse roof project');
      await page.locator('#quote-postcode').fill('mk91aa');
      await page.locator('#quote-postcode').press('Enter');
      assert(await page.locator('#quote-contact-step').isVisible());
      assert((await page.locator('.quote-card').boundingBox()).y>=0,'Step 2 keeps the quote card heading on screen');
      assert.equal(await page.locator('#quote-postcode').inputValue(),'MK9 1AA');
      for(const id of ['quote-name','quote-email','quote-phone','quote-submit'])assert(await page.locator('#'+id).isDisabled());
      await scan(page,label,route+'#contact-step');
      if(route==='/get-a-quote/'&&label!=='narrow')await page.screenshot({path:path.join(output,`quote-contact-${label}.png`),fullPage:true});
      const posts=[];const listener=r=>{if(r.method()==='POST')posts.push(r.url());};page.on('request',listener);
      await page.locator('#quote-form').evaluate(form=>form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})));
      assert.equal(posts.length,0);page.off('request',listener);
      assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0);
      assert.equal((await context.cookies()).length,0);
      await page.locator('#quote-back').click();
      assert.equal(await page.locator('#quote-details').inputValue(),'Synthetic warehouse roof project');
      await page.locator('#quote-no-postcode').check();
      await page.locator('#quote-postcode').fill('Land near Watling Street, Bletchley');
      await page.locator('#quote-next').click();assert(await page.locator('#quote-contact-step').isVisible());
      await page.locator('#quote-back').click();
      if(route==='/'){
        await page.locator('[data-quote-project="new-build"]').click();
        assert.equal(await page.locator('#quote-project-type').inputValue(),'new-build');
      }else{
        await page.locator('.header .brand').click();await page.goBack({waitUntil:'networkidle'});await page.locator('#quote-next').waitFor({state:'visible'});
        assert(await page.locator('#quote-no-postcode').isChecked());
        assert.equal(await page.locator('#quote-location-label').innerText(),'Site area or nearby road');
        assert.equal(await page.locator('#quote-postcode').getAttribute('placeholder'),'For example, land near Watling Street, Bletchley');
        assert.equal(await page.locator('#quote-project-type').inputValue(),'refurbishment');
      }
    }
    if(label==='mobile'){
      await page.goto(origin+'/',{waitUntil:'networkidle'});
      assert(await page.locator('.hero-mobile-cta').isVisible());
      await page.locator('.hero-mobile-cta').click();assert.equal(new URL(page.url()).hash,'#quote');
      const menu=page.locator('.menu-toggle');await menu.click();assert.equal(await menu.getAttribute('aria-expanded'),'true');
      assert(await page.locator('.mobile-quote').isVisible());await page.keyboard.press('Escape');assert.equal(await menu.getAttribute('aria-expanded'),'false');
      report.functional.push('Mobile quote shortcut and menu quote link are available; navigation supports Escape.');
    }
    if(label==='desktop'){
      await page.goto(origin+'/project-brief/#roof',{waitUntil:'networkidle'});
      assert(await page.locator('input[name="project"][value="roof"]').isChecked());
      await page.locator('#building').selectOption('industrial');await page.locator('#area').fill('Bletchley');await page.locator('#start').selectOption('quarter');await page.locator('#duration').selectOption('month');await page.locator('input[name="occupied"][value="yes"]').check();await page.locator('input[name="public"][value="yes"]').check();
      const sentinel='SYNTHETIC TEST <img src=x onerror="window.xss=1">';await page.locator('#notes').fill(sentinel);
      const requests=[];page.on('request',r=>requests.push({url:r.url(),method:r.method(),body:r.postData()}));
      await page.locator('#brief-form button[type="submit"]').click();await page.locator('#brief-result').waitFor({state:'visible'});
      assert((await page.locator('#brief-summary').innerText()).includes(sentinel));assert.equal(await page.evaluate(()=>window.xss),undefined);assert.equal(await page.locator('#brief-summary img').count(),0);
      assert.equal(new URL(page.url()).search,'');assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0);
      const pending=page.waitForEvent('download');await page.locator('#download-brief').click();const download=await pending;await download.saveAs(path.join(output,'synthetic-project-brief.txt'));
      assert(fs.readFileSync(path.join(output,'synthetic-project-brief.txt'),'utf8').includes('Bletchley'));
      assert(!/grid\s*(?:&|and)\s*bay/i.test(fs.readFileSync(path.join(output,'synthetic-project-brief.txt'),'utf8')));
      await page.emulateMedia({media:'print'});await page.pdf({path:path.join(output,'synthetic-project-brief.pdf'),format:'A4',printBackground:true});await page.emulateMedia({media:'screen'});
      await page.locator('#edit-brief').click();assert.equal(await page.locator('#notes').inputValue(),sentinel);await page.reload();assert.equal(await page.locator('#area').inputValue(),'');
      assert(requests.every(r=>!r.body&&!r.url.includes('Bletchley')&&!r.url.includes('SYNTHETIC')));
      assert.equal((await page.goto(origin+'/this-page-does-not-exist/')).status(),404);
      assert.equal((await context.request.post(origin+'/api/enquiry',{data:{synthetic:true}})).status(),503);
      report.functional.push('Brief safely renders text, downloads, prints, preserves edits and clears on refresh without submitting or storing data. Missing routes return 404; unconfigured enquiries return 503.');
    }
    await context.close();
  }
  for(const width of [320,390,761,900,1440]){
    const context=await browser.newContext({viewport:{width,height:1000},reducedMotion:'reduce'});const page=await context.newPage();await page.goto(origin+'/',{waitUntil:'networkidle'});await ready(page);
    const copy=await page.locator('.hero-copy').boundingBox();const card=await page.locator('.quote-card').boundingBox();
    if(width>760){assert(card.x>=copy.x+copy.width,'Quote card is right of hero copy');assert(card.y<300);assert(card.y+card.height<1000,'Initial desktop form fits 1000px screen');}else assert(card.y>=copy.y+copy.height,'Quote card stacks below copy on phones');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
    assert((await page.locator('h1').innerText()).replace(/\s+/g,' ').includes('Commercial scaffolding Milton Keynes'));
    assert(await page.locator('.occupied-layout img').evaluate(img=>img.complete&&img.naturalWidth>0));
    if(width===761||width===900)await page.screenshot({path:path.join(output,`hero-${width}.png`)});
    report.responsive.push({width,formPosition:width>760?'right':'below',overflow:false});await context.close();
  }
  report.functional.push('Both quote forms validate postcode on Enter, open optional details with keyboard, retain answers on Back, accept sites without postcodes, and keep contact fields and transmission disabled. Project-card links prefill the home form.');
  const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});const page=await nojs.newPage();await page.goto(origin+'/project-brief/');assert(await page.locator('.plain-checklist').isVisible());assert.equal(await page.locator('#brief-app').isVisible(),false);
  for(const route of ['/','/get-a-quote/']){await page.goto(origin+route);assert(await page.locator('#quote-project').isVisible());assert(await page.locator('#quote-submit').isDisabled());assert(await page.locator('#quote-name').isDisabled());}
  await nojs.close();report.functional.push('No-JavaScript visitors have a printable checklist and a clearly closed quote preview.');
  assert.equal(report.externalRequests.length,0,'Unexpected third-party requests');assert.equal(report.consoleErrors.length,0,'Page JavaScript errors');
  report.violations=report.layouts.flatMap(p=>p.accessibility.map(v=>({viewport:p.viewport,route:p.route,...v})));
  console.log(JSON.stringify({layouts:report.layouts.length,violations:report.violations,consoleErrors:report.consoleErrors,externalRequests:report.externalRequests,functional:report.functional,responsive:report.responsive},null,2));
  assert.equal(report.violations.length,0,'Accessibility issues require review');
}finally{fs.writeFileSync(path.join(output,'browser-check.json'),JSON.stringify(report,null,2));await browser.close();}

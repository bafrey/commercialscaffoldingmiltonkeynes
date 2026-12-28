import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
// Set PLAYWRIGHT_MODULE to an existing playwright or playwright-core installation.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const font = fs.readFileSync(path.join(root,'assets/dm-sans-400.woff2')).toString('base64');
const mark = fs.readFileSync(path.join(root,'assets/brand-mark.svg'),'utf8');
const browser = await chromium.launch({channel:'chrome',headless:true});
try {
  const page = await browser.newPage({viewport:{width:1200,height:630},deviceScaleFactor:1});
  await page.setContent(`<!doctype html><style>@font-face{font-family:DM;src:url(data:font/woff2;base64,${font});font-weight:100 900}*{box-sizing:border-box}body{margin:0;background:#112a40;color:white;padding:60px;font-family:DM,Arial,sans-serif}.brand{display:flex;gap:22px;align-items:center;font-size:23px;font-weight:650}.brand svg{width:76px;height:76px}.brand small{display:block;color:#b8cddd;font-size:17px;margin-top:5px}h1{font-size:84px;line-height:1.03;margin:45px 0 0;letter-spacing:-3px;font-weight:750}h1 span{color:#ffcd38}.url{font-size:19px;color:#c6d6e2;margin-top:28px}.rail{position:absolute;right:0;top:0;width:14px;height:630px;background:#ffcd38}</style><div class="brand">${mark}<div>Commercial Scaffolding<small>Milton Keynes</small></div></div><h1>Commercial scaffolding<br><span>Milton Keynes</span></h1><div class="url">commercialscaffoldingmiltonkeynes.co.uk</div><div class="rail"></div>`);
  await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:path.join(root,'assets/social-card.png')});
  await page.setViewportSize({width:180,height:180});
  await page.setContent(`<!doctype html><style>*{margin:0}body{background:#ffcd38}svg{width:180px;height:180px}</style>${mark}`);
  await page.screenshot({path:path.join(root,'assets/apple-touch-icon.png')});
  console.log('Rendered social-card.png and apple-touch-icon.png from original brand assets.');
} finally { await browser.close(); }

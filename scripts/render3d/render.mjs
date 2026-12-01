import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
const jobs=JSON.parse(process.argv[2]);
const browser=await puppeteer.launch({args:[...chromium.args,'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files'],executablePath:await chromium.executablePath(),headless:'shell',protocolTimeout:600000});
for(const j of jobs){const t=Date.now();const page=await browser.newPage();await page.setViewport({width:j.w,height:j.h});
 page.on('pageerror',e=>console.log('ERR',j.name,e.message));
 await page.goto(`http://localhost:8123/render/index.html?s=${j.s}&w=${j.w}&h=${j.h}&seed=${j.seed||1}`);
 await page.waitForFunction('window.__done===true',{timeout:540000});
 await page.screenshot({path:`out/${j.name}.png`});await page.close();console.log(j.name,((Date.now()-t)/1000).toFixed(1)+'s');}
await browser.close();

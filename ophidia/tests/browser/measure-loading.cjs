// Paired cold-cache measurements against separately prepared deployment artifacts.
// This reports a controlled local-network simulation, not real-user latency.
const {chromium}=require('playwright');
const fs=require('node:fs');const path=require('node:path');
const output=process.env.QA_OUTPUT;if(!output)throw new Error('QA_OUTPUT is required');
const variants=[['before',process.env.BEFORE_URL],['after',process.env.AFTER_URL]];
if(variants.some(([,url])=>!url))throw new Error('BEFORE_URL and AFTER_URL are required');
const runs=Number(process.env.MEASURE_RUNS||3);const records=[];
const conditions={latency:150,downloadThroughput:200000,uploadThroughput:75000,offline:false,connectionType:'cellular4g'};
(async()=>{const browser=await chromium.launch({headless:true});try{
 for(let run=0;run<runs;run++)for(const language of ['zh','ja'])for(const [variant,base]of variants){
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1});
  await context.addInitScript(lang=>{localStorage.setItem('umwelt-ophidia-language',lang);window.__loadMeasure={};document.addEventListener('click',event=>{if(event.target.closest('.ticket'))window.__loadMeasure.chosen=performance.now()},true);},language);
  const page=await context.newPage(),cdp=await context.newCDPSession(page);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});await cdp.send('Network.emulateNetworkConditions',conditions);
  const requests=[];page.on('request',req=>requests.push({url:req.url(),at:Date.now(),type:req.resourceType()}));
  await page.goto(base.replace(/\/$/,'')+'/ophidia/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelectorAll('.ticket img').length===3&&[...document.querySelectorAll('.ticket img')].every(im=>im.complete&&im.naturalWidth));
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>{window.__loadMeasure.tickets=performance.now();resolve()}))));
  await page.waitForTimeout(250);const ticketFonts=requests.filter(r=>r.type==='font').map(r=>r.url);
  await page.locator('[data-story="ferry"]').click();
  await page.waitForFunction(()=>document.querySelector('#game').dataset.state==='dialogue'&&document.querySelector('#sceneImage').complete&&document.querySelector('#sceneImage').naturalWidth===360);
  const first=await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve({...window.__loadMeasure,dialogue:performance.now()})))));
  await page.evaluate(()=>document.fonts.ready);
  const result=await page.evaluate(()=>({fontsReady:performance.now(),resources:performance.getEntriesByType('resource').map(r=>({url:r.name,start:r.startTime,end:r.responseEnd,bytes:r.encodedBodySize,transfer:r.transferSize})),family:getComputedStyle(document.body).fontFamily}));
  records.push({run,variant,language,ticketReadyMs:first.tickets,clickToDialogueMs:first.dialogue-first.chosen,clickToFontsReadyMs:result.fontsReady-first.chosen,fontsRequestedAtTickets:ticketFonts,...result});
  console.log(variant,language,run,'tickets',Math.round(first.tickets),'dialogue',Math.round(first.dialogue-first.chosen),'fonts',Math.round(result.fontsReady-first.chosen));await context.close();
 }
 const median=xs=>[...xs].sort((a,b)=>a-b)[Math.floor(xs.length/2)],summary=[];
 for(const language of ['zh','ja'])for(const [variant]of variants){const rows=records.filter(r=>r.language===language&&r.variant===variant);summary.push({variant,language,runs:rows.length,medianTicketReadyMs:median(rows.map(r=>r.ticketReadyMs)),medianClickToDialogueMs:median(rows.map(r=>r.clickToDialogueMs)),medianClickToFontsReadyMs:median(rows.map(r=>r.clickToFontsReadyMs)),fontRequestsAtTickets:[...new Set(rows.flatMap(r=>r.fontsRequestedAtTickets).map(u=>new URL(u).pathname.split('/').pop()))]})}
 fs.mkdirSync(output,{recursive:true});fs.writeFileSync(path.join(output,'loading-measurements.json'),JSON.stringify({conditions:{...conditions,browser:'Chromium headless',viewport:[390,844],cache:'disabled, fresh context for every run',server:'local Python HTTP/1 server without compression',ticketSelectionDelayMs:250,cpuThrottling:false},variants:Object.fromEntries(variants),summary,records},null,2)+'\n');console.log(JSON.stringify(summary,null,2));
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});

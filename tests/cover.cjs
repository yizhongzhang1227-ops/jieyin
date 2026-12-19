// Read-only check. Use a running test shop with node tests/cover.cjs http://127.0.0.1:18722/
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=process.argv[2]||'http://127.0.0.1:18722/';
const sizes=[[320,568],[375,667],[390,844],[430,932],[568,320],[610,800],[611,820],[768,1024],[844,390],[1024,768],[1280,720],[1440,900],[1920,1080]];
(async()=>{
 const browser=await chromium.launch();try{
 const contexts=[await browser.newContext({isMobile:true,hasTouch:true,viewport:{width:390,height:844}}),await browser.newContext({viewport:{width:1440,height:900}})];
 for(const [i,ctx] of contexts.entries()){
 const p=await ctx.newPage(),errors=[];p.setDefaultTimeout(35000);
 p.on('pageerror',e=>errors.push(e.message));await p.goto(url,{waitUntil:'domcontentloaded'});await p.waitForSelector('#seePatterns');
 const nav=async name=>p.locator('nav').getByRole('button',{name,exact:true}).click();
 await p.evaluate(async()=>{await Promise.all([...document.querySelectorAll('.collection img')].map(im=>im.decode()))});
 for(const [width,height] of sizes.filter(([w])=>i?w>610:w<=610)){
 await p.setViewportSize({width,height});await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const result=await p.evaluate(()=>{
  window.scrollTo(0,0);
  const all=Array.from(document.querySelectorAll('.collection button,.coverActions button,nav button,.brand,#aiHelp'));
  const outside=all.filter(o=>{const r=o.getBoundingClientRect();return !r.width||!r.height||r.left<-.5||r.right>innerWidth+.5||r.top<-.5||r.bottom>innerHeight+.5||!o.contains(document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5))}).map(o=>o.className+' '+o.innerText);
  const hero=document.querySelector('.hero').getBoundingClientRect();
  const start=document.querySelector('#pick').getBoundingClientRect().top;
  window.scrollTo(0,9000);
  return [Math.round(hero.width),Math.round(hero.height),document.documentElement.scrollWidth,document.documentElement.scrollHeight>innerHeight,scrollY>0,Math.round(start),outside]
 });
 assert.deepEqual(result,[width,height,width,true,true,height,[]],width+' × '+height+' '+JSON.stringify(result));
 }
 await p.setViewportSize(i?{width:1440,height:900}:{width:390,height:844});
 const count=sel=>p.locator(sel).count();
 await p.evaluate(()=>scrollTo(0,0));
 assert.equal(await count('.fav,#resume,.club,#olist'),0);
 assert.equal(await count('.collection button'),3);
 assert.equal(await count('.card'),9);
 assert.equal(await p.getByText('我的收藏',{exact:true}).count(),0);
 await p.click('#seePatterns');await p.waitForFunction(()=>scrollY>innerHeight*.6);await p.waitForTimeout(550);
 await p.locator('#formats button').last().click();assert.equal(await count('#homegrid .p2'),9);
 await p.locator('#formats button').nth(2).click();assert.equal(await count('#homegrid .p1'),9);
 await p.locator('#formats button').nth(1).click();assert.equal(await count('#homegrid .p0'),9);
 await p.locator('#themes button').nth(2).click();assert.equal(await count('.card'),3);
 await p.locator('.card .cardBtn').first().click();await p.waitForSelector('#addBtn');
 assert.equal(await count('.hero,#homegrid,.club'),0);
 await p.click('#saveBtn');await p.waitForFunction(()=>stash.length>0);
 await nav('我的设计');await p.waitForSelector('.localOne');
 assert.equal(await count('.hero,#homegrid,.stamps,.fav'),0);
 await p.reload({waitUntil:'domcontentloaded'});await p.waitForSelector('.localOne');
 assert(await p.evaluate(()=>document.querySelector('.localOne .grow').getBoundingClientRect().width>=130));
 await p.locator('.localOne .links button').first().click();await p.waitForSelector('#addBtn');
 await p.click('.brand');await p.waitForSelector('.hero');assert.equal(await p.evaluate(()=>scrollY),0);
 await nav('购物袋');await p.getByText('看看武汉灵感',{exact:true}).click();await p.waitForSelector('#pick');
 await nav('我的订单');await p.waitForSelector('#pickupGuide');assert.equal(await count('#olist .stamps'),1);assert.equal(await count('.hero,#pick,#resume'),0);
 await nav('逛一逛');await p.waitForSelector('#seePatterns');await p.click('#aiHelp');await p.waitForSelector('#compose');await p.locator('.dhead .round').click();
 assert.deepEqual(errors,[]);console.log('PASS',i?'desktop':'mobile','cover / scroll / 27 previews / design restore / orders / bag / chat');
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

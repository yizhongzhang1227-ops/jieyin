// Isolated local browser checks for customer support and staff interaction history.
const {chromium} = require('playwright'), assert=require('node:assert/strict');
const path=require('node:path'),os=require('node:os'),fs=require('node:fs'),{spawn}=require('node:child_process');
const root=path.resolve(process.env.JIEYIN_TEST_ROOT||path.resolve(__dirname,'..'));
const base=Number(process.argv[2]||19498),url='http://127.0.0.1:'+base;
const data=fs.mkdtempSync(path.join(os.tmpdir(),'jy-service-'));
const pause=n=>new Promise(r=>setTimeout(r,n));
(async()=>{
 const server=spawn('python3',['-B','门店服务.py','--port',String(base)],{cwd:root,env:{...process.env,JIEYIN_DATA:data},stdio:['ignore','ignore','inherit']});
 let b;
 try{
 for(let j=0;j<70;j++){try{if((await (await fetch(url+'/ping')).json()).role==='shop')break}catch{}await pause(110)}
 b=await chromium.launch();
 for(const width of [320,390,768,1366]){
 const p=await b.newPage({viewport:{width,height:836}});await p.goto(url);await p.waitForSelector('#homeUpload');
 assert(await p.locator('nav #bagButton').count()===1);assert(await p.locator('.hActions button').count()===1);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.evaluate(()=>scrollTo(0,850));await p.waitForTimeout(300);
 let rect=await p.locator('.brand').boundingBox();assert(rect.y>=0&&rect.y<35&&rect.x<130);
 await p.getByText('我的订单',{exact:true}).first().click();await p.waitForSelector('#pickupGuide');
 if(width===390&&process.env.JY_QA)await p.screenshot({path:'pickup.png'});
 await p.close()
 }
 const guest=await b.newPage({viewport:{width:390,height:844}}),other=await b.newPage(),shop=await b.newPage({viewport:{width:1260,height:810}});
 await guest.goto(url);await other.goto(url);await shop.goto('http://127.0.0.1:'+(base+1)+'/');
 await guest.click('#aiHelp');await guest.getByText('转人工',{exact:true}).click();await guest.waitForSelector('.m-manual');
 await guest.fill('#ask','明信片能写祝福吗？');await guest.click('#sendMsg');await guest.waitForFunction(()=>document.querySelectorAll('.m-manual').length===2);
 await shop.click('#syncNow');await shop.click('#toInbox');await shop.locator('.contact').first().click();
 await shop.waitForSelector('.m-manual');
 await shop.fill('#ask','可以，背面留了手写区。');await shop.click('#sendMsg');await guest.waitForSelector('.m-staff',{timeout:12000});
 if(process.env.JY_QA)await shop.screenshot({path:'reply.png'});
 await guest.reload();await guest.click('#aiHelp');await guest.waitForSelector('.m-staff');
 assert.equal((await other.evaluate(()=>api('thread'))).messages.length,0);
 assert(await other.evaluate(async()=>{try{await api('dashboard');return false}catch{return true}}));
 assert(await other.evaluate(async()=>{try{await api('reply',{peer:'1'.repeat(32),request:token(),body:'hello'});return false}catch{return true}}));
 console.log('PASS 320/390/768/1366 header, cart, pickup, handoff, merchant reply, reload, access isolation')
 } finally{
 if(b)await b.close();server.kill('SIGTERM');await pause(200);fs.rmSync(data,{recursive:true,force:true})
 }
})().catch(e=>{console.error(e.message);process.exitCode=1})

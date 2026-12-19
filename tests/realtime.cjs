// Runs only against isolated temporary data on two loopback ports.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawn}=require('node:child_process');
const port=Number(process.argv[2]||26750),root=process.env.JIEYIN_TEST_ROOT||path.join(__dirname,'..'),wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch(),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'jy-live-'));
 const srv=spawn('python3',['-B','门店服务.py','--port',String(port)],{cwd:root,env:{...process.env,JIEYIN_DATA:tmp},stdio:['ignore','ignore','inherit']});
 try{
 const url='http://127.0.0.1:'+port,desk='http://127.0.0.1:'+(port+1);
 for(let t=0;t<60;t++){try{if((await (await fetch(url+'/ping')).json()).role==='shop')break}catch{}await wait(120)}
 const g=await b.newPage(),m=await b.newPage();const errors=[];
 for(const p of [g,m]){p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(10500)}
 await m.goto(desk);await m.waitForFunction(()=>streamLabel==='实时同步');
 await g.goto(url);await g.waitForSelector('#seePatterns');
 const ask=t=>g.evaluate(body=>api('ask',{body,request:token()}),t);
 await ask('转人工');await m.waitForSelector('#liveStrip .stripLine');await m.click('#toInbox');await m.locator('.contact').first().click();
 await m.fill('#ask','还没写完的草稿');
 await m.context().setOffline(true);await m.waitForFunction(()=>streamLabel==='等待重连');
 await ask('第一条离线留言');await ask('第二条离线留言');
 await m.context().setOffline(false);await m.waitForFunction(()=>document.getElementById('chatLog').innerText.includes('第二条离线留言'));
 assert.equal(await m.inputValue('#ask'),'还没写完的草稿');
 assert.equal(await m.locator('#chatLog .m-manual').count(),3);
 await m.route('**/api/events',route=>route.abort('failed'));await m.evaluate(()=>connectStream());
 await m.waitForFunction(()=>streamLabel==='备用同步');
 await ask('网络切换测试');await m.waitForFunction(()=>document.getElementById('chatLog').innerText.includes('网络切换测试'));
 assert.equal(await m.locator('#chatLog .m-manual').count(),4);
 await m.unroute('**/api/events');await m.evaluate(()=>connectStream());await m.waitForFunction(()=>streamLabel==='实时同步');
 await m.waitForTimeout(700);assert.equal(await m.locator('#chatLog .m-manual').count(),4);
 assert.equal(await m.inputValue('#ask'),'还没写完的草稿');
 for(const r of ['events','changes','manager','dashboard','reply']){
  const denied=await g.evaluate(async r=>{try{await api(r,{kind:'brief',prompt:'今日情况',since:0});return false}catch{return true}},r);
  assert(denied,'guest route should be denied: '+r)
 }
 assert.deepEqual(errors,[]);console.log('PASS stream / disconnect / catch-up / fallback / no duplicates / preserved draft / guest isolation')
 }finally{await b.close();srv.kill('SIGTERM');await wait(160);fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})

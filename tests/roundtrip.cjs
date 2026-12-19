// Run with node tests/roundtrip.cjs [base-port]. Three isolated browser runs.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawn, execFileSync } = require('node:child_process');
const { once } = require('node:events');
const root = path.resolve(process.env.JIEYIN_TEST_ROOT || path.resolve(__dirname, '..'));
const python = process.env.PYTHON || 'python3';
const port = Number(process.argv[2] || 19350);
const pause = n => new Promise(resolve => setTimeout(resolve, n));
const cases = [
  { pid:0, width:1200, height:780, format:'jpeg', size:[148,100], label:'横图明信片' },
  { pid:1, width:900, height:1220, format:'png', size:[240,280], label:'竖图帆布袋' },
  { pid:2, width:960, height:960, format:'png', size:[60,60], label:'透明开瓶器' }
];
async function run(browser,c) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jieyin-round-'));
  const base = port+2*c.pid;
  const url = 'http://127.0.0.1:'+base;
  const deskURL = 'http://127.0.0.1:'+(base+1);
  let server;
  async function boot() {
    server = spawn(python,['-B','门店服务.py','--port',String(base)],{
      cwd:root, env:{...process.env,JIEYIN_DATA:dir}, stdio:['ignore','ignore','inherit']
    });
    for(let tries=0;tries<120;tries++) {
      if (server.exitCode!==null) throw Error('test server exited');
      try {
        const check=await (await fetch(deskURL+'/ping')).json();
        if(check.pid===server.pid) return;
      } catch {}
      await pause(100);
    }
    throw Error('unable to start isolated test service');
  }
  async function stop() {
    if(server && server.exitCode===null && server.signalCode===null){
      const exit=once(server,'exit');
      server.kill('SIGTERM');await exit;
    }
  }
  const pages=[],errors=[];
  async function page(at) {
    const p=await browser.newPage({viewport:c.pid===2?{width:390,height:844}:{width:1320,height:910}});
    pages.push(p);p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(11000);await p.goto(at);return p;
  }
  try {
    await boot();
    const guest=await page(url), staff=await page(deskURL);
    await guest.waitForSelector('#homeUpload');await staff.waitForSelector('#filters');
    const units=await staff.evaluate(pid=>db.products[pid].stock,c.pid);
    const input64=await guest.evaluate(c=>{
      const cv=document.createElement('canvas');cv.width=c.width;cv.height=c.height;
      const pen=cv.getContext('2d');
      if(c.pid!==2){pen.fillStyle='#fff1cc';pen.fillRect(0,0,cv.width,cv.height)}
      for(let i=0;i<4;i++){
        pen.fillStyle=i%2?'#df4f22':'#1a4d42';
        pen.beginPath();pen.arc(cv.width*(i+1)/5,cv.height*(.3+i*.13),cv.width/9,0,2*Math.PI);pen.fill();
      }
      return cv.toDataURL('image/'+c.format).split(',')[1];
    },c);
    const chooser=guest.waitForEvent('filechooser');await guest.click('#homeUpload');
    await (await chooser).setFiles({name:'fixture.'+c.format,mimeType:'image/'+c.format,buffer:Buffer.from(input64,'base64')});
    await guest.waitForSelector('#zoom');await guest.click('[data-pid="'+c.pid+'"]');
    await guest.click('#contain');await guest.fill('#caption',c.label);
    await guest.click('#saveBtn');await guest.waitForFunction(()=>stash.length===1);
    await guest.click('#addBtn');await guest.click('#goCheckout');
    await guest.fill('#buyer','示例顾客');await guest.check('#agree');await guest.click('#place');
    await guest.waitForSelector('#pickCode',{timeout:20000});
    const code=await guest.locator('#pickCode').innerText(),id=await guest.evaluate(()=>selectedId);
    assert.match(code,/^\d{6}$/);
    await staff.click('#syncNow');await staff.locator('.orderRow').first().click();
    await staff.waitForSelector('#next');assert.equal(await staff.evaluate(()=>current.id),id);
    assert.equal(await staff.evaluate(pid=>db.products[pid].stock,c.pid),units-1);
    const art=await staff.evaluate(()=>artURL(current.items[0].id));
    const saved=await guest.evaluate(async()=>renderJPEG((await cache('saved'))[0]));
    assert(art===saved,'merchant print differs from confirmed design');
    await staff.fill('#memo','内部校样');await staff.click('#next');
    await staff.waitForSelector('#modal',{state:'hidden'});
    await stop();await boot();
    await staff.reload();await staff.waitForSelector('.orderRow');
    assert.equal(await staff.evaluate(()=>db.orders[0].state),1);
    assert.equal(await staff.evaluate(pid=>db.products[pid].stock,c.pid),units-1);
    await guest.reload();await guest.waitForSelector('.orderrow');await guest.locator('.orderrow').first().click();
    await guest.waitForSelector('#pickCode');
    assert.equal(await guest.locator('#pickCode').innerText(),code);
    assert(!(await guest.locator('#modal').innerText()).includes('内部校样'));
    const outsider=await page(url+'/#orders');await outsider.waitForSelector('#olist');
    assert.equal(await outsider.locator('.orderrow').count(),0);
    for(let n=1;n<=3;n++){
      await staff.locator('.orderRow').first().click();await staff.waitForSelector('#next');
      assert.equal(await staff.evaluate(()=>current.state),n);
      if(n===1){
        assert((await staff.evaluate(()=>artURL(current.items[0].id)))===saved,'image not restored');
        const ticket=staff.waitForEvent('download');
        await staff.locator('.orderline').first().getByText('定稿 PDF',{exact:true}).click();
        const pdf=path.join(dir,'sample.pdf');await (await ticket).saveAs(pdf);
        const bytes=fs.readFileSync(pdf).toString('latin1');
        const pages=bytes.match(/\/Type \/Page\b/g)||[];
        assert.equal(pages.length,c.pid===0?2:1);
        const m=bytes.match(/\/MediaBox \[0 0 ([0-9.]+) ([0-9.]+)\]/);
        assert(m && c.size.every((v,i)=>Math.abs(Number(m[i+1])*25.4/72-v)<.01));
      }
      if(n===3){
        await staff.fill('#code',code==='000000'?'111111':'000000');await staff.check('#paid');await staff.click('#next');
        await staff.waitForFunction(()=>document.getElementById('actErr').innerText.includes('不匹配'));
        await staff.fill('#code',code);
      }
      await staff.click('#next');await staff.waitForSelector('#modal',{state:'hidden'});
    }
    await staff.click('#syncNow');await staff.waitForFunction(()=>db.orders[0].state===4);
    await stop();
    execFileSync(python,['-c',`import sqlite3,sys
d=sqlite3.connect(sys.argv[1])
assert d.execute("PRAGMA integrity_check").fetchone()[0]=="ok"
assert not d.execute("PRAGMA foreign_key_check").fetchall()
assert [v[0] for v in d.execute("select state from history order by id")]==list(range(5))
d.close()`,path.join(dir,'store.sqlite')]);
    assert.deepEqual(errors,[]);
    console.log('PASS',c.label, 'order / restart / stock / isolation / print / pickup / SQLite');
  } finally {
    await stop();for(const p of pages)await p.close();
    fs.rmSync(dir,{recursive:true,force:true});
  }
}
(async()=>{const b=await chromium.launch();try{for(const c of cases)await run(b,c)}finally{await b.close()}})()
.catch(e=>{console.error(e);process.exitCode=1});

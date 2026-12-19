// Read-only check against an isolated test store. Build dist/studio.html with python3 build.py first.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const port = Number(process.argv[2] || 29722);
const cases = [
  ['shop', 'http://127.0.0.1:' + port + '/'],
  ['desk', 'http://127.0.0.1:' + (port+1) + '/'],
  ['login', 'http://127.0.0.1:' + port + '/desk']
];
const studio = path.join(root, 'dist', 'studio.html');
if (fs.existsSync(studio)) cases.push(['studio', pathToFileURL(studio).href]);
async function check(browser, kind, url) {
  const p = await browser.newPage({colorScheme:'light'});
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  p.setDefaultTimeout(6500);
  if (kind === 'login') {
    const code = fs.readFileSync(path.join(root, 'cloud', 'retail.js'), 'utf8');
    const body = code.match(/return html\('(<!doctype html>[^\n]+?)',403\)/)[1];
    await p.route(url, route => route.fulfill({status:403,contentType:'text/html',body}));
  }
  await p.goto(url);
  const control = p.getByRole('combobox', {name:'外观',exact:true});
  const skin = () => p.evaluate(() => document.documentElement.dataset.jyTheme || 'native');
  const background = () => p.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const picture = () => p.evaluate(() => document.querySelector('#stage .mock, .collection .mock')?.innerHTML);
  await control.waitFor();
  assert.deepEqual(await control.locator('option').allTextContents(), ['跟随系统','浅色（白）','深色（黑）','原生风格']);
  assert.equal(await control.inputValue(), 'native');
  const base = await background(), art = await picture();
  await control.selectOption('system');
  assert.equal(await skin(), 'light');
  assert.equal(await background(), 'rgb(255, 255, 255)');
  await p.emulateMedia({colorScheme:'dark'});
  await p.waitForFunction(() => document.documentElement.dataset.jyTheme === 'dark');
  assert.equal(await background(), 'rgb(11, 12, 14)');
  await control.selectOption('light');
  assert.equal(await skin(), 'light');
  await control.selectOption('dark');
  await p.emulateMedia({colorScheme:'light'});
  assert.equal(await skin(), 'dark');
  if (art) assert.equal(await picture(), art);
  await p.reload();
  assert.equal(await control.inputValue(), 'dark');
  assert.equal(await skin(), 'dark');
  for (const width of [320,360,390,610,611,716,768,891,1024,1280]) {
    await p.setViewportSize({width,height:825});
    if (width === 320) await p.waitForTimeout(300);
    await p.evaluate(() => new Promise(r => requestAnimationFrame(()=>requestAnimationFrame(r))));
    const result = await p.evaluate(() => {
      const select = document.querySelector('jy-appearance select');
      const r = select.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width/2, r.top + r.height/2) === select;
      return [document.documentElement.scrollWidth,hit,r.right<=innerWidth && r.left>=0 && r.height>=32];
    });
    assert.deepEqual(result,[width,true,true],kind+' '+width+' '+JSON.stringify(result));
    if(process.env.JY_QA && [320,390,1280].includes(width)) await p.screenshot({path:path.join(process.env.JY_QA,kind+'-'+width+'.png')});
  }
  if (kind==='shop' || kind==='desk') {
    await p.click(kind==='shop'?'#aiHelp':'#openManager');
    await p.waitForSelector('#modal[open]');
    assert.match(await p.locator('#modal').innerText(), /DeepSeek V4\.1 Flash 1214 \[5\]/);
    assert.equal(await p.locator('#modal').evaluate(e=>getComputedStyle(e).backgroundColor), 'rgb(24, 26, 31)');
    await p.locator('#modal jy-appearance select').selectOption('light');
    assert.equal(await skin(),'light');
    await p.locator('#modal jy-appearance select').selectOption('dark');
    await p.keyboard.press('Escape');
    if (kind==='shop') {
      await p.getByRole('button',{name:'自己设计',exact:true}).click();
      await p.waitForSelector('.studio .box');
      await p.waitForSelector('canvas#proof');
      const pixels = () => p.locator('#proof').evaluate(e=>e.toDataURL());
      const first = await pixels();
      await control.selectOption('light');
      await control.selectOption('dark');
      assert.equal((await pixels()) === first, true, 'product canvas changed');
    } else {
      await p.locator('[data-tab=settings]').click();
      await p.waitForSelector('#board input');
    }
    assert.equal(await control.inputValue(),'dark');
    if (process.env.JY_QA) await p.screenshot({path:path.join(process.env.JY_QA,kind+'-edit.png')});
  }
  if (kind==='studio') {
    // Clip-path IDs increment for every export. Compare the rendered pixels instead.
    const svg = () => p.evaluate(async () => {
      const canvas = document.createElement('canvas'), image = new Image();
      canvas.width=960; canvas.height=1120;
      image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(artwork(state,series,product,true));
      await image.decode();
      canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
      return canvas.toDataURL();
    });
    const proof = await svg();
    await p.click('#menuBtn');
    await p.locator('#dlg jy-appearance select').selectOption('light');
    await p.keyboard.press('Escape');
    assert.equal(await control.inputValue(),'light');
    assert.equal((await svg()) === proof,true,'SVG output changed');
  }
  await control.selectOption('native');
  assert.equal(await skin(), 'native');
  assert.equal(await background(), base);
  assert.deepEqual(errors,[]);
  console.log('PASS',kind,'4 modes, system event, reload, native restoration, 10 widths');
  await p.close();
}
(async()=>{
  const b=await chromium.launch();
  try { for (const [kind,url] of cases) await check(b,kind,url); }
  finally { await b.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});

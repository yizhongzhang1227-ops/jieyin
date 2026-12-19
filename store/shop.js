'use strict';
let cfg,stock=[],reward,shopRoute='',edit=null,editIndex=-1,isBack=false,drag=null,renderN=0,heroFilter='all',cart=[],stash=[],sending=false,uploadHome=false,originalImg=null,editRev=0,selectedId='',note='',guestName=localStorage.getItem('jy-name')||'';
let lastKey=localStorage.getItem('jy-checkout')||token(),dirty=false;
const projectDB=new Promise((yes,no)=>{let db=indexedDB.open('JY-shop-v1',1);db.onupgradeneeded=()=>db.result.createObjectStore('records');db.onsuccess=()=>yes(db.result);db.onerror=()=>no(db.error)});
async function cache(k,v){
 const db=await projectDB;
 return await new Promise((yes,no)=>{const tx=db.transaction('records',v===undefined?'readonly':'readwrite'),s=tx.objectStore('records'),r=v===undefined?s.get(k):s.put(v,k);tx.oncomplete=()=>yes(r.result);tx.onabort=()=>no(Error('浏览器储存空间不足，请先清理不用的草稿'))})
}
async function putCart(next,change=true){await cache('cart',next);cart=next;if(change){lastKey=token();localStorage.setItem('jy-checkout',lastKey)}header()}
async function putStash(next){await cache('saved',next);stash=next;header()}
const seriesText=['初见武汉，寄一张金色的天际线。','把江面的起伏，印在桥下。','带走黎黄陂路的一角。','把同学的名字留在这个春天。','一枚红梅，留住武汉的冬天。','写一句祝福，送给爱看荷花的人。','贴在冰箱上，随手开一瓶汽水。','给想念汉口老味道的朋友。','圆圆的早餐，和你一起出门。'];
const washes=['#f4dfbf','#d5e4e3','#ddcbbe','#f3dadb','#e4e4d7','#d9e4d7','#f2d9b6','#e5d3b2','#d3e4de'];
const filters=[['all','全部灵感',[0,3,6,5,2,8,1,4,7]],['local','武汉旅行',[0,1,2]],['gifts','给家人',[5,7,8]],['campus','同学互赠',[3,6,0]],['love','国风花礼',[4,5,3]]];
const freshData=(p,i)=>({id:makeUID(),pid:p,kind:'template',subject:i,k:0,title:catalog[i][0],face:i,color:-1,sound:null,strength:people[i].power,qty:1,ratio:'cover',turn:0,zoom:1,dx:0,dy:0,bg:'#fff8e7',note:'',dpi:0});
const available=p=>!!stock[p]?.active&&stock[p].stock>0;
function firstPid(p){return available(p)?p:Math.max(0,stock.findIndex(it=>available(it.id)))}
const designTitle=d=>d.kind==='template'?d.title||catalog[d.subject][0]:d.kind==='photo'?(d.note||'我的照片'):d.title;
function productPic(p,html){if(p===2)return '<span class="mock p2">'+bottle(html)+'</span>';return '<span class="mock p'+p+'">'+(p===1?'<img class="duck" alt="米白棉帆布袋" src="/assets/tote.svg"><span class="tape">'+html+'</span>':html)+'</span>'}
function preset(i,p){return productPic(p,'<img alt="'+catalog[i][0]+'" src="'+previewArt(i,p)+'">')}
function timeEta(seconds){return dateFmt(seconds)}
let shelfMode=false;
async function getShop(){
 let a;
 try{
  a=await api('catalog');shelfMode=false;
  try{localStorage.setItem('jy-catalog',JSON.stringify({shop:a.shop,products:a.products}))}catch{}
 }catch(e){
  a=JSON.parse(localStorage.getItem('jy-catalog')||'null');if(!a)throw e;
  a.perks={offer:'',amount:0,available:0,completed:0};shelfMode=true
 }
 cfg=a.shop;stock=a.products;reward=a.perks
}
function header(){
 el('offer').innerHTML=cfg.active?(reward.amount?'<b>'+(reward.offer==='first'?'首单礼遇':'集章回礼')+' · 自动减 '+money(reward.amount)+'</b>　｜　':'')+'到店自提，现场结算':'门店暂停接单 · 可以先把喜欢的设计存下来';
 document.body.dataset.screen=shopRoute;
 el('offer').hidden=!(shelfMode||!cfg.active||shopRoute==='cart');
 el('bottom').hidden=true;
 if(shelfMode)el('offer').textContent='离线浏览 · 可保存设计，联网后核对价格和下单';
 const nav=[['home','store','逛一逛'],['diy','wand','自己设计'],['saved','image','我的设计'],['cart','bag','购物袋'],['orders','orders','我的订单']];
 const count=cart.reduce((a,v)=>a+v.qty,0);
 el('head').innerHTML=`<div class="page row"><button class="brand" onclick="goShop('home')">${logo()}<span class="brandSub">武汉定制小店</span></button>
 <nav class="flex" aria-label="小店菜单">${nav.map(([r,i,t])=>`<button ${r==='cart'?'id="bagButton"':''} ${(shopRoute===r||(shopRoute==='gallery'&&r==='home'))?'class="on" aria-current="page"':''} onclick="${r==='diy'?'startDIY()':"goShop('"+r+"')"}">${icon(i)}${t}${r==='cart'&&count?'<small class="bagN">'+count+'</small>':''}</button>`).join('')}</nav>
 <div class="hActions"><jy-appearance></jy-appearance><button id="aiHelp" class="btn" onclick="chatOpen()">${icon('talk')}AI 客服<span class="ping" hidden></span></button></div></div>`;
 badgeChat();

}
function showStore(){
 showDialog('到店自提','<div class="pickup"><h3>'+safe(cfg.place)+'</h3><p>'+safe(cfg.hours)+'</p></div><h3 class="subhead">下单后怎么取？</h3><p>门店接单后预计 '+cfg.eta+' 分钟备好，具体以“我的订单”中的可取状态为准。'+safe(cfg.message)+'</p><h3 class="subhead">定制与取消</h3><p>接单前可在本浏览器自助取消。接单后需要改动，请直接同门店沟通。请保留取货码，清除本地数据或更换浏览器可能无法再查到本单。</p><div class="rule"></div><p class="muted">试用期间不在线扣款。门店可见加袋品类、咨询和订单记录。仅下单时提交定稿、取货称呼和备注。照片原文件、录音和未提交的草稿不发送。</p>')
}
function goShop(view){if(sending&&view!=='orders'&&view!=='cart')return;
 if(view!=='diy'&&shopRoute==='diy'&&edit)remember();
 if(location.hash==='#'+view)route();else location.hash=view
}
async function route(){
 shut();selectedId='';shopRoute=location.hash.slice(1)||'home';if(!['diy','saved','orders','cart','home','gallery'].includes(shopRoute))shopRoute='home';
 const nextRoute=shopRoute;
 el('main').replaceChildren();
 window.scrollTo(0,0);header();el('main').className='page';
 if(shopRoute==='diy'&&!edit)edit=(await cache('last'))||freshData(firstPid(1),0);
 if(nextRoute!==shopRoute)return;
 if(shopRoute==='diy')showEditor();
 if(shopRoute==='gallery')gallery();
 if(shopRoute==='home')home();
 if(shopRoute==='orders')await myOrders();
 if(shopRoute==='cart')await cartUI();
 if(shopRoute==='saved')showSaved()
}
function startDIY(p,i=0){
 if(p===undefined&&edit){goShop('diy');return}
 editIndex=-1;isBack=false;originalImg=null;edit=freshData(firstPid(p??1),i);goShop('diy')
}
function club(){return '<section class="club"><div><h3>街印收集册</h3><p>每完成一单，收集一枚街印。'+(cfg.bonus?'每 3 枚可在下一单抵 '+money(cfg.bonus)+'。':'')+'已完成 '+reward.completed+' 单。'+(reward.available&&cfg.bonus?'还有 '+reward.available+' 次回礼可用。':'')+'</p></div><div class="stamps">'+['江','城','印'].map((n,i)=>'<div class="sealDot '+(reward.completed%3>i?'lit':'')+'">'+n+'</div>').join('')+'</div></section>'}
function home(){
 const launch=reward.offer==='first'&&reward.amount>0&&cfg.active;
 const seal=launch?`<small>首单立减</small><b>${reward.amount/100}元</b>`:`<small>武汉</small><b>街印</b>`;
 el('main').innerHTML=`<section class="hero" aria-labelledby="coverTitle">
   <div class="panorama" aria-hidden="true">${riverScene()}</div>
   <div class="story">
    <div class="kicker" lang="en">WUHAN　/　JIEYIN</div>
    <h1 id="coverTitle">把喜欢的瞬间，<br>印成<em>随身好物。</em></h1>
    <p class="intro">明信片　·　帆布袋　·　开瓶器冰箱贴</p>
   </div>
   <div class="displayCase">
    <div class="collection">
     ${[[1,5],[0,0],[2,6]].map(([p,i])=>`<button class="item${p}" onclick="startDIY(${p},${i})" aria-label="定制${safe(catalog[i][0])}${safe(stock[p].name)}">${preset(i,p)}</button>`).join('')}
     <div class="seal">${seal}</div>
    </div>
   </div>
   <div class="coverActions">
    <button id="homeUpload" class="btn hot" onclick="chooseImage(true)">${icon('up')}上传照片试做</button>
    <button id="seePatterns" class="btn" onclick="browseProducts()">选武汉图案</button>
   </div>
  <button class="browseHint" onclick="browseProducts()">下滑逛更多好物</button>
 </section>${catalogHTML()}`;
 homeGrid()
}
let showcaseProduct=-1;
function browseProducts(){
 const target=el('pick');
 if(!target)return goShop('gallery');
 target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
function catalogHTML(){
 return `<section id="pick" class="page" aria-labelledby="patternsTitle">
 <div class="row headings"><div><h2 id="patternsTitle">武汉好物</h2><p>九款武汉图案，选你喜欢的款式开始定制。</p></div><div id="formats" aria-label="按商品筛选"></div></div>
 <div class="browseLine"><div class="filters" id="themes" aria-label="按主题筛选"></div><small id="patternCount"></small></div>
 <div class="grid" id="homegrid"></div></section>`
}
function gallery(){
 el('main').innerHTML=catalogHTML();homeGrid()
}
function refreshShowcase(){
 if(shopRoute==='home'&&el('pick')){
   const scrolled=window.scrollY;home();window.scrollTo(0,scrolled)
 }else if(shopRoute==='gallery'&&el('homegrid'))homeGrid()
}
function riverScene(){
 // Keep the bridge and the fine river lines anchored to the lower edge on both aspect ratios.
 return `<svg class="birds" viewBox="0 0 230 82" fill="#275d50">
 <path d="M3 25Q24 18 41 27Q57 11 82 12Q56 16 42 33Q25 23 3 25M105 48Q120 43 135 50Q146 41 165 43Q147 45 136 55Q120 47 105 48M62 72Q74 67 84 70Q94 61 108 63Q94 66 85 74Q74 69 62 72"/>
 </svg>
 <svg class="river" viewBox="0 0 1600 330" preserveAspectRatio="none">
 <defs>
  <pattern id="truss" width="39" height="26" patternUnits="userSpaceOnUse" y="98"><path d="M0 25L19 1L39 25" fill="none" stroke="#416f65" stroke-width="4"/></pattern>
  <g id="pier" fill="#456f65"><path d="M-20 125H20L15 133H9V221H-9V133H-15Z"/></g>
  <g id="tower" fill="#52776b"><rect x="-17" y="43" width="34" height="50"/><path fill="#336256" d="M-24 44L0 34L24 44V47H-24Z"/><path d="M-21 84H21V95H-21Z"/><path stroke="#ffdfa2" stroke-width="3" d="M-10 50V78 M-3 50V78 M4 50V78 M11 50V78"/></g>
 </defs>
 <path fill="#e9bb71" opacity=".5" d="M0 63C147 39 188 128 350 110S599 9 736 87S991 116 1193 48S1484 65 1600 26V330H0Z"/>
 <path fill="#9eb29a" d="M0 84C147 107 234 153 377 124S588 63 721 92S891 135 1102 83S1410 141 1600 67V330H0Z"/>
 <path fill="#789989" d="M0 139C161 91 282 159 413 132S553 122 708 156S991 175 1192 116S1393 155 1600 103V330H0Z"/>
 <g>${Array.from({length:8},(_,i)=>`<use href="#pier" x="${84+i*214}"/>`).join('')}<use href="#tower" x="84"/><use href="#tower" x="512"/><use href="#tower" x="1154"/><use href="#tower" x="1582"/>
 <path stroke="#416f65" stroke-width="6" d="M0 96H1600M0 125H1600"/><path stroke="#ffdb90" stroke-width="2.4" d="M0 92H1600"/><path fill="url(#truss)" d="M0 98H1600V125H0Z"/></g>
 <path fill="#487d71" d="M0 159Q121 180 214 168T446 178T729 173T1000 157T1325 166T1600 161V330H0Z"/>
 <path fill="#31675d" d="M0 186C114 218 224 139 394 189S615 201 801 200S1066 157 1250 178S1460 198 1600 156V330H0Z"/>
 <path fill="#174f47" d="M0 190C197 165 294 272 513 213S783 226 940 227S1142 162 1325 212S1487 243 1600 188V330H0Z"/>
 <path fill="#123e39" d="M0 253Q98 217 248 261T521 261T900 261T1286 264T1600 226V330H0Z"/>
 <g stroke="#f3c577" fill="none" stroke-linecap="round">
 ${[0,6,14].map((n,i)=>`<path opacity="${[.95,.65,.5][i]}" stroke-width="${i===0?2.3:1.3}" transform="translate(0,${n})" d="M-12 225C140 214 168 265 340 250S500 211 561 216S610 228 668 220S747 212 849 240S1020 261 1100 250S1210 221 1290 240S1460 309 1620 221"/>`).join('')}
 <path opacity=".68" stroke-width="2" d="M40 289H134M97 298H241M1299 201H1365M421 193H475M301 199H357M1156 304H1292M1389 314H1505"/>
 </g></svg>`
}
function draftTile(){
 cache('last').then(d=>{if(!el('resume')||!d)return;
 const saved=stash.find(item=>item.id===d.id);
 if(saved){
  const comparable=({thumb,...rest})=>JSON.stringify(rest);
  if(comparable(saved)===comparable(d))return
 }
 el('resume').innerHTML='<div class="club"><div><b>上次做到这里</b><p>'+safe(designTitle(d))+' · '+safe(stock[d.pid].name)+'</p></div><div class="flex"><button class="links" onclick="forgetDraft()">清除草稿</button><button class="btn line" onclick="resumeLast()">继续设计 '+icon('arrow')+'</button></div></div>'})
}
async function forgetDraft(){
 clearTimeout(writeTimer);await cache('last',null);edit=null;originalImg=null;editIndex=-1;showSaved();toast('已清除上次草稿，保存的作品不受影响')
}
async function resumeLast(){openEdit(await cache('last'))}
function homeGrid(){
 el('formats').innerHTML=[{id:-1,name:'精选'},...stock].map(g=>`<button aria-pressed="${showcaseProduct===g.id}" onclick="showcaseProduct=${g.id};homeGrid()">${safe(g.name)}</button>`).join('');
 el('themes').innerHTML=filters.map(([key,label])=>`<button class="chip ${heroFilter===key?'on':''}" aria-pressed="${heroFilter===key}" onclick="heroFilter='${key}';homeGrid()">${label}</button>`).join('');
 const picks=filters.find(f=>f[0]===heroFilter)[2];
 el('patternCount').textContent=picks.length+' 款图案';
 el('homegrid').innerHTML=picks.map(cardTile).join('')
}
function cardTile(i){
 const p=showcaseProduct===-1?firstPid(people[i].product):showcaseProduct,good=stock[p];
 return `<article class="card"><button class="cardBtn" onclick="startDIY(${p},${i})" ${available(p)?'':'disabled'}><div class="cardImg" style="--wash:${washes[i]}">${preset(i,p)}<span class="ribbon">${safe(good.name)}</span></div><div class="cardText"><div class="row"><b>${safe(catalog[i][0])}</b><strong>${available(p)?money(good.price):'暂不可买'}</strong></div><p>${seriesText[i]}</p></div></button></article>`
}
function showSaved(){
 el('main').innerHTML=`<section class="section"><div class="row"><h2>我的设计</h2><button class="btn line" onclick="startDIY(1)">${icon('add')}新建设计</button></div>
 <p class="muted">草稿和已保存的作品保存在当前浏览器中。</p><div id="resume"></div>
 <h3 class="subhead">已保存 · ${stash.length}</h3>
 ${stash.length?`<div class="grid">${stash.map((d,i)=>`<article class="box localOne"><div class="flex"><button class="thumb" onclick="openEdit(stash[${i}])">${itemThumb(d,'设计预览')}</button><div class="grow"><b>${safe(designTitle(d))}</b><p class="small muted">${safe(stock[d.pid].name)}</p><div class="links"><button onclick="openEdit(stash[${i}])">继续设计</button><button onclick="unsave(${i})">移除</button></div></div></div></article>`).join('')}</div>`:`<div class="designEmpty"><h3>还没保存作品</h3><p>在设计页点「保存设计」，下次就可以从这里继续。</p><button class="btn" onclick="goShop('gallery')">浏览武汉好物</button></div>`}</section>`;
 draftTile()
}
async function unsave(i){await putStash(stash.filter((_,j)=>j!==i));showSaved()}
function openEdit(d,idx=-1){if(!d)return;edit=structuredClone(d);editIndex=idx;isBack=false;originalImg=null;goShop('diy')}
let writeTimer;
function remember(){if(edit&&edit.kind!=='fixed')cache('last',edit).catch(()=>toast('草稿暂存失败，请检查设备空间'))}
function schedule(){clearTimeout(writeTimer);writeTimer=setTimeout(remember,450)}
function chooseImage(home=false){uploadHome=home;el('photo').value='';el('photo').click()}
function readImage(src){return new Promise((y,n)=>{const img=new Image;img.onload=()=>y(img);img.onerror=()=>n(Error('这张图片打不开，请换成 JPG、PNG 或 WebP'));img.src=src})}
function canvasWH(w,h){const cv=document.createElement('canvas');cv.width=Math.round(w);cv.height=Math.round(h);return cv}
async function fileToStudio(file,fromHome){
 if(!file)return;
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>16*1048576)return toast('请选择不超过 16 MB 的 JPG、PNG 或 WebP');
 let tmp=URL.createObjectURL(file);
 try{
  const img=await readImage(tmp);let w=img.naturalWidth,h=img.naturalHeight;
  if(w*h>45000000||w>18000||h>18000)throw Error('图片像素过大，请选较小的文件');
  const factor=Math.min(1,3800/Math.max(w,h),Math.sqrt(10000000/w/h)),c=canvasWH(w*factor,h*factor),ctx=c.getContext('2d');
  ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,c.width,c.height);
  let src=c.toDataURL(file.type==='image/jpeg'?'image/jpeg':'image/webp',.96);
  if(src.length<70)throw Error('图片过大，无法生成预览');
  let current=fromHome?freshData(firstPid(1),0):edit;
  edit={...current,id:makeUID(),src,kind:'photo',note:'',sw:c.width,sh:c.height,turn:0,dx:0,dy:0,zoom:1,ratio:'cover',bg:'#fff8e7'};
  originalImg=await readImage(src);c.width=c.height=1;if(fromHome)editIndex=-1;isBack=false;
  if(shopRoute==='diy')showEditor();else goShop('diy');schedule();toast('图片已放入商品，可以直接拖动调整')
 }catch(e){toast(e.message)}finally{URL.revokeObjectURL(tmp)}
}
el('photo').onchange=e=>fileToStudio(e.target.files[0],uploadHome);
function quoteTotal(list){
 let total=list.reduce((n,d)=>n+stock[d.pid].price*d.qty,0),discount=Math.min(reward.amount,Math.max(total-1,0));
 return {total,discount,offer:reward.offer}
}
function step(n,minus,plus){return '<div class="stepper"><button type="button" aria-label="减少" onclick="'+minus+'">'+icon('minus')+'</button><span>'+n+'</span><button type="button" aria-label="增加" onclick="'+plus+'">'+icon('add')+'</button></div>'}
function showEditor(){
 const d=edit,p=d.pid,g=stock[p],mine=d.kind==='photo',fixed=d.kind==='fixed';
 el('main').innerHTML='<div class="bread flex"><button onclick="goShop(\'home\')">'+icon('back')+' 返回小店</button><span>/</span><span>定制工作台</span></div><div class="studio"><div class="stageBox"><div class="photoStage" id="preStage" style="--wash:'+(mine||fixed?'#e9e4d8':washes[d.subject])+'"></div><div class="stageFoot"><span id="stageInfo">商品效果示意</span><div id="flips" class="flex"></div></div></div>'+
 '<div class="box"><p class="panelLabel">'+(mine?'用自己的照片':fixed?'上次的定稿':'武汉图鉴 / '+catalog[d.subject][0])+'</p><div class="row"><h1>'+safe(g.name)+'</h1><strong class="deal">'+money(g.price)+'</strong></div><p class="muted small">'+safe(g.sub)+'　·　'+(available(p)?'可订 '+g.stock+' 件':'暂时售罄')+'</p>'+
 (!fixed?'<h3 class="subhead">挑一件商品</h3><div class="choiceLine">'+stock.map(a=>'<button data-pid="'+a.id+'" onclick="setProduct('+a.id+')" class="opt '+(a.id===p?'on':'')+'">'+safe(a.name)+'<small>'+(available(a.id)?money(a.price):'暂停售卖')+'</small></button>').join('')+'</div><h3 class="subhead row">设计图案<button class="links" id="uploadAgain" onclick="chooseImage()">'+icon('up')+(mine?'换张图片':'上传图片')+'</button></h3><div class="segment"><button id="artMode" class="'+(!mine?'on':'')+'" onclick="useTemplates()">武汉图案</button><button id="photoMode" class="'+(mine?'on':'')+'" onclick="usePhoto()">我的照片</button></div><div class="designTools" id="editor">'+(mine?photoSettings():presets())+'</div>':'<div class="storeTip">这是已收到的定稿。可以调整数量，需换图请重新设计。</div>')+
 (p===2?'<div class="openerText"><b>取下开啤酒，放回当冰箱贴。</b><br>底部金属撬口不印刷，背面是磁吸垫。<button class="links" onclick="seeFull()">看正反结构 ↗</button></div>':'')+'<div class="qc" id="qc"></div><div class="rule"></div><div class="row"><b>数量</b>'+step(d.qty,'editQty(-1)','editQty(1)')+'</div>'+
 '<div class="buy">'+(!fixed?'<button class="btn line" id="saveBtn" onclick="bookmark()">'+icon('check')+'保存设计</button>':'')+'<button class="btn hot" id="addBtn" onclick="addItem()"></button></div><p class="small muted" style="margin-top:12px">门店可见加袋的商品种类。照片和录音留在本机，下单时才发送定稿。</p></div></div>';
 drawStage();bindDrop();editQty(0);schedule()
}
function presets(){
 let d=edit;return '<div class="picChoice">'+catalog.map(([title],i)=>'<button onclick="changeSubject('+i+')" class="designTile '+(i===d.subject?'on':'')+'"><img alt="" src="'+previewArt(i,0)+'"><b>'+title+'</b></button>').join('')+'</div>'+
 '<label>换成你的题字<input maxlength="12" id="customTitle" type="text" value="'+safe(d.title)+'" oninput="edit.title=this.value;redraw()" placeholder="最多 12 个字"></label>'+
 '<div class="slim"><label>构图<select id="arrange" onchange="edit.k=+this.value;redraw()">'+people[d.subject].names.map((name,i)=>'<option value="'+i+'" '+(i===d.k?'selected':'')+'>'+name+'</option>').join('')+'</select></label>'+
 '<label>题字风格<select id="fontPick" onchange="edit.face=+this.value;redraw()">'+faces.map(([name],i)=>'<option value="'+i+'" '+(i===d.face?'selected':'')+'>'+name+'</option>').join('')+'</select></label></div>'+
 '<div class="flex wrap"><span class="muted small">配色</span>'+['原色','日光','夜色','春信'].map((name,i)=>'<button data-tone="'+(i-1)+'" onclick="edit.color='+(i-1)+';isBack=false;showEditor()" class="chip '+(i-1===(d.color??-1)?'on':'')+'">'+name+'</button>').join('')+'</div>'+
 '<details><summary style="cursor:pointer;font-weight:600">让声音改变图案</summary><p class="small muted">'+catalog[d.subject][3]+' 只提取节奏，不发送原音。</p><div class="flex wrap"><button id="uploadAudio" class="btn sm line" onclick="el(\'sound\').click()">选自己的音频</button><button class="chip" onclick="edit.sound=null;showEditor()">恢复示例</button><small>'+(d.sound?'已使用自选节奏':'示例节奏')+'</small></div><input aria-label="声纹强度" type="range" min="0" max="100" value="'+d.strength+'" oninput="edit.strength=+this.value;redraw()"></details>'
}
el('sound').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let out=await extract(f);edit.sound=out.sound;showEditor();toast('已应用音频节奏')}catch(err){toast(err.message)}e.target.value=''}
function photoSettings(){let d=edit;return '<div class="row"><div class="segment"><button id="cover" class="'+(d.ratio==='cover'?'on':'')+'" onclick="photoFit(\'cover\')">铺满</button><button id="contain" class="'+(d.ratio==='contain'?'on':'')+'" onclick="photoFit(\'contain\')">完整显示</button></div><div class="links"><button id="rotate" onclick="rotatePhoto()">'+icon('rotate')+' 旋转</button><button id="resetPhoto" onclick="resetCrop()">复位</button></div></div>'+
 '<div class="flex"><span class="slidelabel">缩放</span><input aria-label="图片缩放" id="zoom" type="range" min="100" max="320" value="'+Math.round(d.zoom*100)+'" oninput="edit.zoom=+this.value/100;el(\'scale\').textContent=this.value+\'%\';redraw()"><small id="scale">'+Math.round(d.zoom*100)+'%</small></div>'+
 '<div class="flex wrap"><span class="muted small">底色</span>'+['#fff8e7','#ffffff','#153f36','#213456','#eabdcc','#d54c2b'].map(c=>'<button class="dot '+(c===d.bg?'on':'')+'" aria-label="选择底色 '+c+'" style="background:'+c+'" onclick="edit.bg=\''+c+'\';isBack=false;showEditor()"></button>').join('')+'</div>'+
 '<label>加一句话 <span class="muted small">可选，最多 20 个字</span><input maxlength="20" type="text" id="caption" value="'+safe(d.note)+'" oninput="edit.note=this.value;redraw()" placeholder="例如　和你一起看江的那天"></label>'+
 '<label class="flex"><span style="white-space:nowrap">字样</span><select id="photoStyle" onchange="edit.face=+this.value;redraw()">'+faces.map(([name],i)=>'<option value="'+i+'" '+(i===d.face?'selected':'')+'>'+name+'</option>').join('')+'</select></label><p class="small muted">支持 JPG、PNG、WebP，最大 16 MB。点图片拖动，双击复位。调整仅在本浏览器中保存。</p>'
}
function setProduct(pid){edit.pid=pid;isBack=false;edit.qty=1;showEditor()}
function changeSubject(i){Object.assign(edit,{kind:'template',subject:i,title:catalog[i][0],face:i,k:0,color:-1,strength:people[i].power});isBack=false;showEditor()}
function useTemplates(){if(edit.kind==='template')return;edit.kind='template';isBack=false;showEditor()}
function usePhoto(){if(edit.src){edit.kind='photo';isBack=false;showEditor()}else chooseImage()}
function photoFit(f){Object.assign(edit,{ratio:f,zoom:1,dx:0,dy:0});isBack=false;showEditor()}
function rotatePhoto(){edit.turn=(edit.turn+1)%4;photoFit(edit.ratio)}
function resetCrop(){edit.turn=0;photoFit('cover')}
function editQty(delta){const g=stock[edit.pid];edit.qty=Math.max(1,Math.min(g.stock,30,edit.qty+delta));document.querySelector('.box .stepper span').textContent=edit.qty;
 const btn=el('addBtn');btn.disabled=!cfg.active||!available(g.id);
 btn.textContent=btn.disabled?(cfg.active?'暂不可订':'暂停接单'):(editIndex<0?'加入购物袋':'保存修改')+' · '+money(edit.qty*g.price);schedule()
}
function bindDrop(){
 const st=el('preStage');
 st.ondragover=e=>{e.preventDefault();st.classList.add('over')};
 st.ondragleave=()=>st.classList.remove('over');
 st.ondrop=e=>{e.preventDefault();st.classList.remove('over');fileToStudio(e.dataTransfer.files[0],false)}
}
function redraw(){if(edit.kind==='photo'&&isBack){isBack=false;drawStage()}else renderPreview();schedule()}
function drawStage(){
 const p=edit.pid;isBack=!!(p!==1&&isBack);
 let photo=edit.kind==='photo'&&!isBack;
 el('preStage').innerHTML='<span class="stageBar">'+icon(photo?'move':'image')+(photo?'拖动图片调整位置':isBack?'明信片背面':'效果预览')+'</span>'+productPic(p,'<span class="slot '+(photo?'touch':'')+'"><canvas aria-label="商品印花预览" id="proof"></canvas></span>');
 el('stageInfo').textContent=(p===1?'印花 ':p===2?'印面 ':'')+sizes[p].join(' × ')+' mm · 示意图';
 el('flips').innerHTML=(p!==1?'<button aria-label="正面" class="chip '+(!isBack?'on':'')+'" onclick="isBack=false;drawStage()">正面</button><button id="flipBack" aria-label="背面" class="chip '+(isBack?'on':'')+'" onclick="isBack=true;drawStage()">'+(p===2?'背面磁吸':'背面')+'</button>':'')+'<button class="chip" onclick="seeFull()">'+(p===2?'开瓶结构':'放大')+'</button>';
 if(p===2&&isBack){
  el('preStage').innerHTML='<span class="stageBar">背面 · 磁吸垫与金属撬口</span><span class="mock p2">'+bottle('',true)+'</span>';
  el('qc').className='qc';el('qc').textContent='背面是磁吸垫，不印图案。下方开孔用于撬起啤酒或汽水瓶盖。';return
 }
 let cv=el('proof');
 if(photo){
 cv.onpointerdown=e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,edit.dx,edit.dy,e.pointerId]};
 cv.onpointermove=e=>{if(!drag||e.pointerId!==drag[4])return;
 let box=cv.getBoundingClientRect(),x=(e.clientX-drag[0])/box.width,y=(e.clientY-drag[1])/box.height;
 let m=geometry(edit,1,sizes[p][1]/sizes[p][0]);edit.dx=clamp(-m.mx,drag[2]+x,m.mx);edit.dy=clamp(-m.my,drag[3]+y*m.h,m.my);renderPreview();schedule()};
 cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=()=>drag=null;
 cv.ondblclick=resetCrop;
 }
 renderPreview()
}
function geometry(d,w,h){
 const b=d.note.trim()?h*.154:0,ih=h-b;
 const tw=d.turn%2?d.sh:d.sw,th=d.turn%2?d.sw:d.sh;
 let scale=(d.ratio==='cover'?Math.max(w/tw,ih/th):Math.min(w/tw,ih/th))*d.zoom;
 const mx=Math.abs(tw*scale-w)/2/w,my=Math.abs(th*scale-ih)/2/w;
 return {w,h,b,ih,scale,mx,my,x:w/2+clamp(-mx,d.dx,mx)*w,y:ih/2+clamp(-my,d.dy,my)*w}
}
function drawPhoto(c,d,img){
 const ctx=c.getContext('2d'),{w,h,b,ih,scale,x,y}=geometry(d,c.width,c.height);
 ctx.fillStyle=d.bg;ctx.fillRect(0,0,w,h);ctx.save();ctx.beginPath();ctx.rect(0,0,w,ih);ctx.clip();ctx.translate(x,y);ctx.rotate(d.turn*Math.PI/2);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(img,-d.sw*scale/2,-d.sh*scale/2,d.sw*scale,d.sh*scale);ctx.restore();

}
function flipPhoto(c,d){
 let w=c.width,h=c.height,ctx=c.getContext('2d');
 ctx.fillStyle='#fffaf0';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#778878';ctx.fillStyle='#395449';ctx.lineWidth=w/600;ctx.font=font(w*.03,'serif',800);ctx.textAlign='center';ctx.fillText('明 信 片',w*.5,h*.136);
 ctx.font=font(w*.016,'line',600);ctx.fillText('J I E Y I N     /     W U H A N',w*.5,h*.185);
 ctx.beginPath();ctx.moveTo(w*.5,h*.245);ctx.lineTo(w*.5,h*.896);ctx.stroke();
 for(let j=0;j<6;j++)ctx.strokeRect((.075+j*.046)*w,h*.092,.035*w,.035*w);
 ctx.setLineDash([w*.005,w*.005]);ctx.strokeRect(w*.788,h*.075,w*.14,h*.235);
 for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(w*.065,h*(.33+i*.157));ctx.lineTo(w*.44,h*(.33+i*.157));ctx.stroke()}
 ctx.setLineDash([]);ctx.fillText('贴邮票处',w*.858,h*.19);ctx.font=font(w*.024,'sans',600);ctx.fillText('寄给',w*.59,h*.43);
 for(let j=0;j<3;j++){ctx.beginPath();ctx.moveTo(w*(j?.56:.64),h*(.44+j*.161));ctx.lineTo(w*.933,h*(.44+j*.161));ctx.stroke()}
 ctx.font=font(w*.025,'serif',800);ctx.fillText('街印   /   武汉',w*.20,h*.91)
}
async function renderSurface(c,d,back=false){
 if(d.kind==='photo'){
  if(back){flipPhoto(c,d);return}
  let img=originalImg?.src===d.src?originalImg:await readImage(d.src);originalImg=img;drawPhoto(c,d,img);
  if(d.note.trim()){
    const w=c.width,h=c.height,b=h*.154,ctx=c.getContext('2d'),s={...recState(d.subject),typeId:d.face,title:d.note.trim()};
    let clr=contrast(d.bg)?'#193c34':'#ffffff',v=1000*b/w;
    let xml='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+Math.round(b)+'" viewBox="0 0 1000 '+v+'">'+letterArt(s,500,v*.73,v*.68,clr,879)+'</svg>';
    let cap=await readImage('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml));ctx.drawImage(cap,0,h-b,w,b)
  }return
 }
 let src;
 if(d.kind==='fixed')src=back?d.back:d.front;
 else{
  let s={...recState(d.subject),typeId:d.face,color:d.color??-1,title:d.title.trim()||catalog[d.subject][0],strength:d.strength};if(d.sound)s.sound=d.sound;
  src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(back?backArt(s,d.k):artwork(s,d.k,d.pid))
 }
 const img=await readImage(src);let ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height)
}
async function renderPreview(){
 let cv=el('proof');if(!cv)return;let seqID=++renderN,d=edit,[mm,hh]=sizes[d.pid],w=840,h=Math.round(w*hh/mm),prev=canvasWH(w,h);
 await renderSurface(prev,d,isBack);
 if(seqID!==renderN||cv!==el('proof'))return;
 cv.width=w;cv.height=h;cv.getContext('2d').drawImage(prev,0,0);
 let check=el('qc');check.className='qc';
 if(d.kind==='photo'){
 let dpi=Math.floor(25.4/mm/geometry(d,1,hh/mm).scale);
 check.textContent='当前约 '+dpi+' ppi · '+(dpi<150?'放大后可能模糊，建议换清晰大图或缩小。':dpi<250?'建议放大检查印刷细节。':'图像细节充足，可继续设计。');
 if(dpi<150)check.classList.add('warn')
 }else check.textContent=d.kind==='fixed'?'复用上次确认的定稿，价格和库存以本次结算为准。':'可拖入图片直接替换图案。请让重要内容远离裁切边缘。'
}
async function seeFull(){if(edit.pid===2){const img=await renderJPEG(edit,740);showDialog('磁吸开瓶器',steelPics(img));return}let d=el('light');d.innerHTML='<jy-appearance></jy-appearance><button class="round" onclick="el(\'light\').close()">'+icon('close')+'</button><img src="'+el('proof').toDataURL()+'" alt="放大预览">';d.showModal()}
async function renderJPEG(d,width,back=false){
 if(d.kind==='fixed'&&!width)return back?d.back:d.front;
 let [mm,hh]=sizes[d.pid],cv=canvasWH(width||mm*300/25.4,width?width*hh/mm:hh*300/25.4);
 await renderSurface(cv,d,back);const out=cv.toDataURL('image/jpeg',width?.87:.94);cv.width=cv.height=1;
 if(!out.startsWith('data:image/jpeg'))throw Error('定稿生成失败，请换一张较小图片');return out
}
function describe(d){return (d.pid===2&&d.kind!=='fixed'?'开瓶器 · ':'')+describeDesign(d)}
function describeDesign(d){
 if(d.kind==='fixed')return d.details;
 if(d.kind==='photo')return '照片定制 · '+(d.note.trim()?faces[d.face][0]+' · ':'')+(d.ratio==='cover'?'铺满':'完整显示')+' · '+(d.turn*90)+'° · '+Math.round(d.zoom*100)+'% · 约 '+Math.floor(25.4/sizes[d.pid][0]/geometry(d,1,sizes[d.pid][1]/sizes[d.pid][0]).scale)+' ppi';
 return catalog[d.subject][0]+' · '+people[d.subject].names[d.k]+' · '+faces[d.face][0]+' · '+['原色','日光','夜色','春信'][(d.color??-1)+1]+' · '+(d.sound?'自选声音':'示例声音')+' '+d.strength+'%'
}
async function bookmark(){
 let d=structuredClone(edit);if(d.kind==='template')delete d.src;
 d.thumb=await renderJPEG(d,228);await putStash([d,...stash.filter(x=>x.id!==d.id)]);toast('已保存，可在“我的设计”继续设计')
}
async function addItem(){
 let btn=el('addBtn');if(!btn||btn.disabled)return;
 btn.disabled=true;
 try{await addOneLine()}finally{btn.disabled=false}
}
async function addOneLine(){
 if(cart.length>=8&&editIndex<0)return toast('一次最多放 8 种设计，请分单结算');
 let d=structuredClone(edit);if(d.kind==='template')delete d.src;
 d.thumb=await renderJPEG(d,228);
 let next=[...cart];if(editIndex>=0&&next[editIndex])next[editIndex]=d;else next.push(d);
 await putCart(next);editIndex=-1;
 api('activity',{pid:d.pid,request:token()}).catch(()=>{});
 showDialog(icon('check')+' 已加入购物袋','<div class="flex"><div class="thumb">'+itemThumb(d,'设计缩略图')+'</div><div class="grow"><b>'+safe(designTitle(d))+'</b><p>'+safe(stock[d.pid].name)+' × '+d.qty+'</p></div><strong>'+money(stock[d.pid].price*d.qty)+'</strong></div><div class="rule"></div><p class="muted">想配一套？同一幅图也可以试试其他商品。</p><div class="flex wrap" style="margin:12px 0 24px">'+stock.filter(x=>x.id!==d.pid&&available(x.id)&&d.kind!=='fixed').map(x=>'<button class="chip" onclick="shut();setProduct('+x.id+')">'+safe(x.name)+' '+money(x.price)+'</button>').join('')+'</div><div class="actions"><button class="btn line" onclick="shut()">继续设计</button><button class="btn hot" id="goCheckout" onclick="goShop(\'cart\')">去结算 '+icon('arrow')+'</button></div>')
}
function captureFields(){
 if(el('buyer'))guestName=el('buyer').value;
 if(el('comment'))note=el('comment').value
}
async function revise(i,n){
 if(sending)return;
 captureFields();editIndex=-1;const next=structuredClone(cart);
 if(n==='remove')next.splice(i,1);else next[i].qty=Math.max(1,Math.min(30,next[i].qty+n));
 await putCart(next);await cartUI()
}
function checkStock(){
 return stock.filter(g=>cart.filter(x=>x.pid===g.id).reduce((a,x)=>a+x.qty,0)>(g.active?g.stock:0)).map(g=>g.name+' 库存不足或暂停销售').join('。')
}
async function cartUI(){
 await getShop();if(shopRoute!=='cart')return;header();
 if(!cart.length){el('main').innerHTML=empty('购物袋还是空的','选一张喜欢的照片，就能开始你的定制。','<button class="btn" onclick="goShop(\'gallery\')">看看武汉灵感</button>');return}
 let bill=quoteTotal(cart),warn=shelfMode?'离线浏览，联网后再确认价格并下单。':checkStock();
 el('main').innerHTML='<section class="section"><div class="row"><h2>确认你的作品</h2><button class="links" onclick="goShop(\'gallery\')">继续逛逛 '+icon('arrow')+'</button></div>'+
 '<div class="cartlayout"><div class="box"><h3>购物袋 · '+cart.length+' 款</h3>'+cart.map((it,i)=>'<article class="cartitem"><button class="thumb" aria-label="预览第'+(i+1)+'款" onclick="proofItem('+i+')">'+itemThumb(it,'定稿')+'</button><div class="grow"><div class="row"><h3>'+safe(designTitle(it))+'</h3><b>'+money(stock[it.pid].price*it.qty)+'</b></div><p class="muted">'+safe(stock[it.pid].name)+' · '+sizes[it.pid].join(' × ')+' mm</p><p class="muted small">'+safe(describe(it))+'</p><div class="row controls">'+step(it.qty,'revise('+i+',-1)','revise('+i+',1)')+'<div class="links"><button onclick="proofItem('+i+')">放大</button><button onclick="captureFields();openEdit(cart['+i+'],'+i+')">编辑</button><button onclick="revise('+i+',\'remove\')">移除</button></div></div></div></article>').join('')+'</div>'+
 '<form class="box checkout" id="checkout"><h3>到店自提</h3><div class="pickup" style="margin-top:13px"><b>'+safe(cfg.place)+'</b><p>'+safe(cfg.hours)+'<br>门店接单后预计 '+cfg.eta+' 分钟，请以订单进度为准。</p></div>'+
 '<label>取货称呼<input id="buyer" maxlength="20" required value="'+safe(guestName)+'" placeholder="昵称就可以"></label><label>给店家的备注（选填）<textarea id="comment" rows="2" maxlength="150" placeholder="例如　请把两份单独包装">'+safe(note)+'</textarea></label>'+costs({...bill,state:0})+
 '<label class="confirm"><input type="checkbox" id="agree" required><span>已确认设计、清晰度及金额，有权使用所选素材，同意门店接收并保存本单定稿和订单资料。</span></label><p class="error" id="cartError">'+safe(warn)+'</p><button id="place" class="btn hot block" '+(warn||!cfg.active?'disabled':'')+'>'+(cfg.active?'提交订单 · '+money(bill.total-bill.discount):'门店暂停接单')+'</button><p style="margin-top:10px" class="small muted">现场结算，不会在线扣款。请在原浏览器查看订单或记录取货码。</p></form></div></section>';
 el('checkout').onsubmit=e=>{e.preventDefault();placeOrder()}
}
async function proofItem(i){
 const it=cart[i];let a=await renderJPEG(it,720);if(it.pid===2){showDialog('核对开瓶器款式',steelPics(a));return}let b=it.pid===0?await renderJPEG(it,720,true):null;
 showDialog('核对定稿','<div class="proofBody"><img alt="正面" src="'+a+'">'+(b?'<p class="subhead">背面</p><img alt="背面" src="'+b+'">':'')+'</div>')
}
async function placeOrder(){
 if(sending)return;captureFields();if(!guestName.trim())return feedback('cartError','请填写取货称呼');
 sending=true;let btn=el('place'),label=btn.textContent;btn.disabled=true;
 try{
  const payload={request:lastKey,buyer:guestName.trim(),note,ok:el('agree').checked,cfg:cfg.rev,...quoteTotal(cart),items:[]};
  const frozen=structuredClone(cart);for(const [i,it] of frozen.entries()){
   btn.textContent='正在生成定稿 '+(i+1)+' / '+frozen.length;
   let front=await renderJPEG(it),back=it.pid===0?await renderJPEG(it,0,true):null,g=stock[it.pid];
   payload.items.push({qty:it.qty,pid:it.pid,price:g.price,rev:g.rev,title:designTitle(it),details:describe(it),thumb:it.thumb,front,back})
  }
  btn.textContent='门店正在收单…';let ans=await api('create',payload);
  localStorage.setItem('jy-name',guestName);await putCart([]);note='';editIndex=-1;
  await getShop();goShop('orders');setTimeout(()=>openOrder(ans.id),220)
 }catch(err){
  let reason=err.message;
  if(/变|更新|库存|暂停|售罄/.test(reason)){await cartUI();reason+='。已按最新信息刷新，请重新确认。'}
  feedback('cartError',reason)
 }finally{sending=false;btn.disabled=false;btn.textContent=label}
}
function orderListRow(o){
 return '<button class="orderrow" onclick="openOrder(\''+o.id+'\')"><div class="row">'+pill(o.state)+'<small class="muted">'+dateFmt(o.created)+'</small></div><h3 class="subhead">'+o.items.map(it=>safe(it.title)+' · '+safe(it.name)+' × '+it.qty).join('，')+'</h3><div class="row"><span class="small muted">'+o.id+'</span><b>'+money(o.total-o.discount)+'　'+icon('arrow')+'</b></div></button>'
}
let known='';
async function myOrders(silent=false){
 let r;try{r=await api('orders')}catch(e){
 if(!silent&&shopRoute==='orders')el('main').innerHTML=empty('订单需要联网查看','恢复连接后会自动刷新，请保留当前浏览器。','<button class="btn" onclick="myOrders()">重新连接</button>');
 return}if(shopRoute!=='orders')return;
 let stamp=JSON.stringify(r);
 if(silent&&known===stamp&&el('olist'))return;known=stamp;reward=r.perks;header();
 el('main').innerHTML='<div id="olist" class="section narrow"><div class="row"><h2>我的订单</h2><button class="btn sm line" onclick="myOrders()">'+icon('refresh')+'刷新</button></div>'+pickupBox(r.orders)+'<p class="muted">仅显示本浏览器的订单。点开任一订单查看制作进度。</p>'+(r.orders.map(orderListRow).join('')||empty('还没有订单','把喜欢的照片做成一份礼物。','<button class="btn" onclick="startDIY()">去设计</button>'))+club()+'</div>';
 if(silent&&selectedId&&el('modal').open)await openOrder(selectedId,true)
}
async function openOrder(id,keep=false){
 if(shopRoute!=='orders')return;let o=await api('one',{id});if(shopRoute!=='orders'||(keep&&(!el('modal').open||selectedId!==id)))return;
 let old=el('modal').scrollTop;selectedId=o.id;
 let stepText=['等待店家接单，预计时间将在接单后更新','已接单，预计 '+timeEta(o.eta)+' 可取','正在制作，预计 '+timeEta(o.eta)+' 可取','已备好，请到店出示此码','取货完成，本单已集章','本单已取消，未收款'][o.state];
 showDialog('订单详情','<div class="row">'+pill(o.state)+'<small>'+o.id+'</small></div>'+
 (o.state<4?'<div class="pickupCode"><span>取货码 · 请妥善保存</span><h2 id="pickCode">'+o.code+'</h2><b>'+stepText+'</b></div><div class="pickup"><b>'+safe(o.pickup.place)+'</b><p>'+safe(o.pickup.hours)+'<br>'+safe(o.pickup.message)+'</p></div>':'<h3 class="subhead">'+stepText+'</h3>')+
 '<p class="subhead">取货人　'+safe(o.buyer)+'</p>'+(o.note?'<p class="grow">备注　'+safe(o.note)+'</p>':'')+lines(o)+costs(o)+trail(o)+
 '<div class="actions" style="margin-top:18px">'+(o.state===0?'<button class="btn danger" onclick="cancelMine(\''+o.id+'\')">取消订单</button>':'')+'<button class="btn" id="again" onclick="again(\''+o.id+'\')">按原稿再来一单</button></div>');
 if(keep)el('modal').scrollTop=old
}
async function cancelMine(id){
 if(!confirm('确定取消这笔订单？取消后将释放库存。'))return;
 try{await api('status',{id,from:0,next:5});shut();await getShop();await myOrders();toast('订单已取消')}catch(e){toast(e.message)}
}
async function again(id){
 if(sending)return;sending=true;
 try{let o=await api('one',{id});if(o.items.length+cart.length>8)return toast('请先结算购物袋中的其他设计');
 let list=[];for(let i of o.items){list.push({kind:'fixed',id:makeUID(),pid:i.pid,qty:i.qty,title:i.title,details:i.details,thumb:i.thumb,front:await artURL(i.id),back:i.pid===0?await artURL(i.id,'back'):null})}
 await putCart(cart.concat(list));shut();goShop('cart')}finally{sending=false}
}
el('modal').addEventListener('close',()=>{if(!el('modal').open)selectedId=''});
window.addEventListener('hashchange',route);
setInterval(()=>{if(document.hidden||sending||!cfg)return;if(shopRoute==='orders')myOrders(true).catch(()=>{});else if(['home','gallery'].includes(shopRoute))api('catalog').then(r=>{if(['home','gallery'].includes(shopRoute)&&(shelfMode||JSON.stringify([cfg,stock,reward])!==JSON.stringify([r.shop,r.products,r.perks]))){shelfMode=false;cfg=r.shop;stock=r.products;reward=r.perks;header();refreshShowcase()}}).catch(()=>{})},12000);
async function start(){
 try{await getShop();if(location.hash==='#opener'){edit=freshData(2,6);history.replaceState(null,'','#diy')}cart=await cache('cart')||[];stash=await cache('saved')||[];await route()}catch(e){el('main').innerHTML=empty('小店暂时没有连上',safe(e.message),'<button class="btn" onclick="location.reload()">重新连接</button>');console.error(e)}
}
start();

function pickupBox(orders){
 const ready=orders.filter(o=>o.state===3);
 return `<section class="pickupPanel"><div class="row"><div>${icon('pin')} <b>到店取货${ready.length?' · '+ready.length+' 笔可取':''}</b></div><button id="pickupGuide" class="links" onclick="showStore()">取货说明</button></div>${ready.length?ready.map(o=>`<button class="btn" onclick="openOrder('${o.id}')">出示取货码 · ${o.id.slice(-6)}</button>`).join(''):`<p>${safe(cfg.place)} · ${safe(cfg.hours)}</p><p>订单变为「待取货」后，点开订单出示取货码。</p>`}</section>`
}
let chatPending=false,unreadChat=false,chatSession=0;
function badgeChat(){const p=el('aiHelp')?.querySelector('.ping');if(p)p.hidden=!unreadChat}
const leadChat='<div class="hello"><b>想给谁挑一份武汉礼物？</b><p>告诉我预算和送礼对象，也可以问定制、订单和取货。</p></div>';
let chatReadId=0,checkingChat=false;
async function pollChat(){if(checkingChat)return;checkingChat=true;try{await readChat()}catch{}finally{checkingChat=false}}
async function readChat(){
 if(document.hidden||(!el('chatLog')&&!localStorage.getItem('jy-contact')))return;
 const active=el('modal').open&&!!el('chatLog');
 const rid=++chatReadId;
 const r=await api('thread',{since:active?0:Number(localStorage.getItem('jy-read'))||0});
 if(rid!==chatReadId||chatPending)return;
 const last=r.messages.at(-1)?.id||0;
 if(el('modal').open&&el('chatLog')&&active){
   fillThread(r.messages,leadChat);
   if(last)localStorage.setItem('jy-read',last);unreadChat=false;
   if(!chatPending)el('msgInfo').textContent=r.waiting?'已转人工，店员回复会显示在这里。':'';
 }else if(r.messages.some(m=>m.role==='staff'&&m.id>Number(localStorage.getItem('jy-read')||0)))unreadChat=true;
 badgeChat()
}
async function chatOpen(){
 selectedId='';chatSession++;const sid=chatSession;
 showDialog(icon('talk')+' 街印 AI 客服',`<div class="privacy">智能咨询 · ${modelLabel}。门店保留咨询记录。请勿发送电话、地址或取货码。</div><div id="chatLog" aria-live="polite">${leadChat}</div><div class="quick">${['送长辈选什么？','怎么印照片？','订单到哪了？','转人工'].map(t=>'<button type="button" class="chip">'+t+'</button>').join('')}</div>${composer('问问街印…')}`,'chatDialog');
 const form=el('compose'),field=el('ask');
 field.value=sessionStorage.getItem('jy-draft')||'';
 field.oninput=()=>sessionStorage.setItem('jy-draft',field.value);
 form.onsubmit=e=>{e.preventDefault();sendQuestion(field.value,sid)};
 document.querySelectorAll('.quick button').forEach(b=>b.onclick=()=>sendQuestion(b.textContent,sid));
 await readChat().catch(()=>feedback('msgInfo','连接中断，正在重试。'));
}
async function sendQuestion(body,sid){
 body=body.trim();if(chatPending||!body)return;
 const old=JSON.parse(sessionStorage.getItem('jy-retry')||'null');
 const obj=old?.body===body?old:{body,request:token()};
 sessionStorage.setItem('jy-retry',JSON.stringify(obj));localStorage.setItem('jy-contact','yes');
 chatReadId++;chatPending=true;const field=el('ask');field.value='';field.disabled=true;el('sendMsg').disabled=true;
 el('msgInfo').textContent=body==='转人工'?'正在联系门店…':'正在发送，请稍候…';
 const box=el('chatLog');box.insertAdjacentHTML('beforeend',chatRows([{role:'user',body,ts:Date.now()/1000}]));box._html='';box.scrollTop=box.scrollHeight;
 try{
  const r=await api('ask',obj);
  sessionStorage.removeItem('jy-retry');sessionStorage.removeItem('jy-draft');
  if(sid===chatSession&&el('chatLog')){fillThread(r.messages,leadChat);el('msgInfo').textContent=r.waiting?'已转人工，店员回复会显示在这里。':'';box.scrollTop=box.scrollHeight}
 }catch(e){field.value=body;sessionStorage.setItem('jy-draft',body);feedback('msgInfo',e.message+' · 可重发同一句，记录会自动去重。')}
 finally{chatPending=false;field.disabled=false;if(el('sendMsg'))el('sendMsg').disabled=false}
}
setInterval(()=>{if(!chatPending&&el('modal').open&&el('chatLog'))pollChat()},1350);
setInterval(()=>{if(!chatPending&&!el('modal').open)readChat().catch(()=>{})},20000);
addEventListener('online',()=>{if(!cfg)location.reload();else{captureFields();getShop().then(()=>{header();if(shopRoute==='cart'&&!sending)cartUI();refreshShowcase()}).catch(()=>{});readChat().catch(()=>{});if(shopRoute==='orders')myOrders().catch(()=>{})}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&cfg)readChat().catch(()=>{})});

if('serviceWorker' in navigator&&isSecureContext)navigator.serviceWorker.register('/sw.js').catch(()=>{});
addEventListener('offline',()=>{shelfMode=true;if(cfg)header()});

setInterval(async()=>{if(shelfMode&&!document.hidden&&navigator.onLine&&!sending){try{await getShop();if(!shelfMode){header();if(shopRoute==='cart'){captureFields();await cartUI()}else if(shopRoute==='orders')await myOrders();else refreshShowcase()}}catch{}}},4000);

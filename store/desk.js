'use strict';
let db=null,tab='orders',q='',statusFilter=-1,when='all',pageNo=1,updated='',current=null,stampNum=0,writing=false,busyRead=false;
const titles={orders:'订单工作台',inbox:'顾客互动',stock:'商品与库存',report:'经营概览',settings:'门店设置'},navNames=['接单管理','顾客互动','商品库存','经营概览','门店设置'];
const isToday=ts=>new Date(ts*1000).toDateString()===new Date().toDateString(),todayRows=()=>db.orders.filter(o=>isToday(o.created)),received=()=>db.orders.filter(o=>o.state===4&&isToday(o.updated));
const net=rows=>rows.reduce((a,x)=>a+x.total-x.discount,0);
function goTab(t){if(tab==='orders'&&t==='orders'){q='';statusFilter=-1;when='all';pageNo=1}tab=t;shut();window.scrollTo(0,0);paint()}
function filterBy(x,day='all'){q='';when=day;statusFilter=x;pageNo=1;tab='orders';paint()}
function navPaint(){
 el('nav').innerHTML='<div class="flex homeBrand" onclick="goTab(\'orders\')">'+logo()+'<span class="tag">商家端</span></div><jy-appearance></jy-appearance><div class="label">门店管理</div><nav>'+Object.keys(titles).map((t,i)=>'<button class="'+(tab===t?'on':'')+'" data-tab="'+t+'" onclick="goTab(\''+t+'\')">'+icon(['orders','talk','box','chart','store'][i])+navNames[i]+(i===0?'<b>'+db.orders.filter(o=>!o.state).length+'</b>':t==='inbox'&&waiting()?'<b>'+waiting()+'</b>':'')+'</button>').join('')+'</nav><div class="dock"><a target="_blank" class="linkOut" href="'+frontURL()+'">'+icon('store')+'预览顾客端 ↗</a><div class="shopPlate"><b><span class="dot '+(db.shop.active?'':'off')+'"></span>'+(db.shop.active?'正在接单':'暂停接单')+'</b><p>'+safe(db.shop.place)+'<br>'+safe(db.shop.hours)+'</p></div></div>';
 el('bar').innerHTML='<h1>'+titles[tab]+'</h1><div class="actions"><span id="sync" class="sync">已同步 '+updated+'</span><button id="syncNow" class="btn line" onclick="refresh(true)">'+icon('refresh')+'刷新</button>'+(tab==='orders'?'<button class="btn" id="export" onclick="exportOrders()">'+icon('down')+'导出订单</button>':'')+urgent()+'</div>'
}
function paint(){
 if(!db)return;
 navPaint();
 if(tab==='inbox')inboxUI();else if(tab==='orders')ordersUI();else if(tab==='stock')stockUI();else if(tab==='settings')settingsUI();else reportUI();badgeStatus()
}
async function refresh(force=false){
 if(busyRead||(!force&&writing)){refreshAgain=true;return}
 busyRead=true;
 try{
  const next=await api('dashboard'),before=db?.orders.filter(o=>!o.state).length;
  const first=streamCursor===null;
  let sig=JSON.stringify([next.orders,next.shop,next.products,next.threads]);let changed=sig!==stampNum;
  db=next;stampNum=sig;updated=new Date().toLocaleTimeString('zh-CN',{hour12:false});
  recent=uniqueMessages([...recent,...(next.recent||[])],100);
  if(first){streamCursor=recent.at(-1)?.id||0;connectStream()}
  else for(const m of recent)updateThread(m);
  if(before!==undefined&&db.orders.filter(o=>!o.state).length>before)toast('收到新订单，请及时查看');
  if(force||changed){
   if(tab==='orders'&&el('filters')&&!force){navPaint();el('kpis').innerHTML=kpis();renderRows()}
   else if(tab!=='settings'||force)paint();else navPaint()
  }
  if(tab==='orders')paintStrip();
  if(el('managerStats'))managerStats();
  badgeStatus();
  if(!first&&force&&el('modal').open&&el('chatLog'))getHistory(activePeer).catch(()=>{})
 }catch(e){
  if(el('sync')){el('sync').textContent='连接异常 · 自动重试';el('sync').className='sync off'}
  else el('board').innerHTML=empty('暂未连接门店',safe(e.message),'<button class="btn" onclick="refresh(true)">重试</button>')
 }finally{
  busyRead=false;
  if(refreshAgain){refreshAgain=false;setTimeout(()=>refresh(true),250)}
 }
}
function kpi(label,val,desc,ic,onclick,focus=false){
 return '<button class="kpi '+(focus?'focus':'')+'" onclick="'+onclick+'"><div class="row label">'+label+icon(ic)+'</div><strong>'+val+'</strong><p>'+desc+'</p></button>'
}
function kpis(){
 let cnt=n=>db.orders.filter(o=>o.state===n).length;
 return kpi('待接单',cnt(0),'今天新下单 '+todayRows().length+' 笔','bell','filterBy(0)',true)+kpi('制作中',cnt(2),'另有 '+cnt(1)+' 笔已接待制作','box','filterBy(2)')+kpi('待取货',cnt(3),'顾客到店后核销','bag','filterBy(3)')+kpi('今日实收',money(net(received())),'已核销 '+received().length+' 笔','chart',"filterBy(4,'paid')")
}
function ordersUI(){
 el('board').innerHTML='<div class="kpis" id="kpis">'+kpis()+'</div><div id="liveStrip" class="boardBox"></div><section class="boardBox"><div class="boxTop row wrap" id="filters"><h2>订单列表 <small id="count" class="counts"></small></h2><div class="actions"><div class="search">'+icon('search')+'<input id="filterText" type="search" aria-label="搜索订单" placeholder="订单号、称呼、商品" value="'+safe(q)+'" oninput="q=this.value;pageNo=1;renderRows()"></div><select aria-label="订单时间" id="period" onchange="when=this.value;pageNo=1;renderRows()">'+[['all','全部时间'],['day','今日下单'],['week','近 7 天下单'],['paid','今日已核销']].map(([x,y])=>'<option value="'+x+'" '+(when===x?'selected':'')+'>'+y+'</option>').join('')+'</select></div></div><div id="tabs" class="tabs"></div><div id="list"></div></section>'
 renderRows();paintStrip()
}
function filtered(allTabs=false){
 let term=q.trim().toLowerCase();
 return db.orders.filter(o=>(when==='all'||(when==='day'?isToday(o.created):when==='paid'?isToday(o.updated)&&o.state===4:o.created>=db.now-7*86400))&&
 (allTabs||statusFilter===-1||o.state===statusFilter)&&
 [o.id,o.buyer,o.note,...o.items.flatMap(it=>[it.name,it.title])].join(' ').toLowerCase().includes(term))
}
function setTab(n){statusFilter=n;pageNo=1;if(when==='paid'&&n!==4){when='all';el('period').value='all'}renderRows()}
function renderRows(){
 let all=filtered(true),rows=filtered(),max=Math.max(1,Math.ceil(rows.length/12));pageNo=Math.min(Math.max(1,pageNo),max);
 el('count').textContent=' / '+rows.length+' 笔';
 el('tabs').innerHTML=['全部',...codes].map((name,i)=>'<button class="'+(statusFilter===i-1?'on':'')+'" data-status="'+(i-1)+'" onclick="setTab('+(i-1)+')">'+name+'<span>'+(i===0?all.length:all.filter(o=>o.state===i-1).length)+'</span></button>').join('');
 let lines=rows.slice((pageNo-1)*12,pageNo*12).map(o=>{
 const qty=o.items.reduce((n,t)=>n+t.qty,0),late=o.eta<db.now&&o.state<3,id=o.id;
 return '<tr class="orderRow" onclick="openTicket(\''+id+'\')"><td><b>'+id+'</b><span class="muted">'+dateFmt(o.created)+'</span></td><td>'+pill(o.state)+'</td><td class="buyer">'+safe(o.buyer)+'</td><td><div class="name">'+safe(o.items[0].title)+'</div><span class="muted">'+safe(o.items[0].name)+(o.items.length>1?' 等':'')+' · '+qty+' 件</span></td><td class="amount">'+money(o.total-o.discount)+'<span class="muted">'+(o.state===4?'已收款':o.state===5?'已作废':'到店付')+'</span></td><td><span class="muted '+(late?'late':'')+'">'+(o.state<3?(late?'已超时 ':'')+dateFmt(o.eta):o.state===3?'可核销':dateFmt(o.updated))+'</span></td><td><div class="detailButtons"><button class="btn sm '+(o.state===0?'':'line')+'">'+['查看并接单','安排制作','确认备好','取货核销','查看','查看'][o.state]+'</button></div></td></tr>'
 }).join('');
 el('list').innerHTML=rows.length?'<div class="scroller"><table class="orderList"><thead><tr><th>订单 / 下单时间</th><th>状态</th><th>取货人</th><th>定制内容</th><th>金额</th><th>预计可取 / 进度</th><th>操作</th></tr></thead><tbody>'+lines+'</tbody></table></div><div class="footrow row"><span>每页 12 笔 · 新订单优先</span><div class="flex"><button '+(pageNo<=1?'disabled':'')+' class="round" onclick="pageNo--;renderRows()">'+icon('back')+'</button>'+pageNo+' / '+max+'<button '+(pageNo>=max?'disabled':'')+' class="round" onclick="pageNo++;renderRows()">'+icon('arrow')+'</button></div></div>':empty(db.orders.length?'当前筛选下暂无订单':'准备接第一单',''+(db.orders.length?'试试切换状态，或清空搜索条件。':'顾客提交的图案与订单会自动显示在这里。'),db.orders.length?'<button class="btn line sm" onclick="filterBy(-1)">清空筛选</button>':'<a class="btn" target="_blank" href="'+frontURL()+'">预览顾客端 '+icon('arrow')+'</a>')
}
async function openTicket(id){current=await api('one',{id});ticket()}
function ticket(){
 let o=current,s=o.state;
 let cmd=['确认接单','开始制作','标记待取货','确认收款并核销'][s];
 let content=s===0?'<label>预计制作分钟数<input type="number" min="1" max="10080" value="'+db.shop.eta+'" id="minutes"></label>':s===1?'<p>请先检查每件商品的定稿、清晰度与备注，核对后安排制作。</p>':s===2?'<p>确认已做完 '+o.items.reduce((n,t)=>n+t.qty,0)+' 件商品。标记后顾客的订单页会显示可取货。</p>':s===3?'<label>顾客出示的六位取货码<input id="code" placeholder="输入 6 位数字" maxlength="6" autocomplete="off" inputmode="numeric"></label><label class="checkline"><input id="paid" type="checkbox">已在线下收取 '+money(o.total-o.discount)+'，确认交付全部商品</label>':'';
 showDialog('订单 '+o.id,'<div class="row">'+pill(s)+'<span class="muted">'+dateFmt(o.created,true)+'</span></div><div class="identity"><h3>'+safe(o.buyer)+'</h3><p class="muted">自提 · '+safe(o.pickup.place)+'</p>'+(o.note?'<div class="info"><b>顾客留言</b><br>'+safe(o.note)+'</div>':'')+'</div><button class="btn line sm threadBtn" onclick="staffChat(current.peer)">'+icon('talk')+' 查看顾客互动</button>'+lines(o)+'<p class="small muted" style="margin-top:8px">PDF 按净尺寸输出，不含额外出血。印前请核对清晰度与双面方向。</p>'+costs(o)+
 (s<4?'<div class="operation"><h3>'+cmd+'</h3>'+content+'<div id="actErr" class="error"></div><div class="actions"><button class="btn line" id="cancelBtn" onclick="showVoid()">'+(s===0?'拒绝订单':'取消并回补库存')+'</button><button class="btn" id="next" onclick="advance('+(s+1)+')">'+cmd+'</button></div><div id="void" hidden><label>取消原因，顾客可见<input id="why" maxlength="100" placeholder="例如　请换清晰原图后重新下单"></label><div class="actions"><button class="btn line" onclick="el(\'void\').hidden=true">返回</button><button class="btn danger" onclick="advance(5)">确认取消</button></div></div></div>':'')+
 '<div class="notes"><div class="row"><h3 class="subhead">店内备注 · 顾客不可见</h3><button class="links" onclick="saveMemo()">保存备注</button></div><textarea id="memo" maxlength="240" rows="2">'+safe(o.internal)+'</textarea></div>'+trail(o),'sheet')
}
function showVoid(){el('void').hidden=false;el('why').focus()}
async function saveMemo(){
 let v=el('memo').value.trim();
 try{await api('memo',{id:current.id,memo:v,old:current.internal});current.internal=v;toast('店内备注已保存');return true}catch(e){toast(e.message);return false}
}
async function advance(next){
 if(writing)return;writing=true;
 try{
 if(el('memo').value.trim()!==current.internal&&!await saveMemo())return;
 let r=await api('status',{id:current.id,from:current.state,next,reason:el('why')?.value||'',minutes:Number(el('minutes')?.value||0),code:el('code')?.value||'',paid:!!el('paid')?.checked});
 current=r;shut();await refresh(true);toast('订单已更新 · '+codes[next])
 }catch(e){feedback('actErr',e.message)}finally{writing=false}
}
function stockUI(){
 let stock=db.products;el('board').innerHTML='<section class="boardBox"><div class="boxTop row wrap"><h2>在售商品与可订数量</h2><span class="muted">下单占用库存，取消后自动回补</span></div><div class="scroller"><table><thead><tr><th>商品</th><th>客户可见说明</th><th>售价</th><th>可订数</th><th>在途件数</th><th>状态</th><th>操作</th></tr></thead><tbody>'+stock.map(g=>{
 const active=db.orders.filter(o=>o.state<4).flatMap(o=>o.items).filter(x=>x.pid===g.id).reduce((n,x)=>x.qty+n,0);
 return '<tr class="entry"><td><div class="flex">'+(g.id===2?bottle('<img alt="开瓶器" src="'+previewArt(6,2)+'">'):'<img alt="" src="'+previewArt([0,5,6][g.id],g.id)+'">')+'<b>'+safe(g.name)+'</b></div></td><td class="muted">'+safe(g.sub)+'</td><td>'+money(g.price)+'</td><td class="'+(g.stock<=5?'late':'')+'">'+g.stock+'</td><td>'+active+'</td><td><span class="pill '+(!g.active?'status4':!g.stock?'status5':'')+'">'+(!g.active?'已下架':!g.stock?'已售罄':'在售')+'</span></td><td><button class="btn line sm" onclick="editGoods('+g.id+')">编辑</button></td></tr>'
 }).join('')+'</tbody></table></div></section><p class="small muted" style="margin-top:14px">价格只影响新订单。可订数指已扣除未完成订单后的数量。定制尺寸固定。开瓶器冰箱贴的 60 × 60 mm 是正面插片尺寸，需另配磁吸背板和金属撬口，印花不遮挡五金。</p>'
}
const field=(key,name,v,attr='',type='text')=>'<label>'+name+'<input name="'+key+'" value="'+safe(v)+'" type="'+type+'" required '+attr+'></label>';
let editing=null;
function editGoods(n){
 let g=db.products[n];editing={...g};showDialog('编辑商品','<form id="goods"><div class="formgrid">'+field('name','商品名',g.name,'maxlength="16"')+field('price','单价（元）',g.price/100,'step="0.01" min="0.01" max="99999.99"','number')+'<div class="fullspan">'+field('sub','商品说明',g.sub,'maxlength="80"')+'</div>'+field('qty','可订数量',g.stock,'min="0" max="999999"','number')+'<label class="toggle"><input type="checkbox" name="active" '+(g.active?'checked':'')+'>在顾客端上架</label></div><div class="error" id="prodErr"></div><div class="actions"><button class="btn">保存商品</button></div></form>');
 el('goods').onsubmit=async e=>{e.preventDefault();let data=new FormData(e.target);
 try{await api('product',{id:n,name:data.get('name'),sub:data.get('sub'),price:Math.round(+data.get('price')*100),active:data.has('active'),stock:+data.get('qty'),was:editing.stock,rev:editing.rev});shut();await refresh(true);toast('商品设置已更新')}catch(e){feedback('prodErr',e.message)}}
}
function settingsUI(){
 const s=db.shop;el('board').innerHTML='<form id="shopForm" class="settings boardBox pane"><div class="row"><h2>自提和营业状态</h2><label class="toggle"><input type="checkbox" name="active" '+(s.active?'checked':'')+'>允许新订单</label></div><div class="formgrid"><div class="fullspan">'+field('place','自提位置',s.place,'maxlength="75"')+'</div>'+field('hours','营业时间（展示）',s.hours,'maxlength="48"')+field('eta','接单后预计制作分钟数',s.eta,'min="1" max="10080"','number')+'<div class="fullspan">'+field('message','取货说明',s.message,'maxlength="140"')+'</div></div>'+
 '<div class="rule"></div><h2>新客和复购优惠</h2><p class="muted">首次有效订单自动抵扣。每完成 3 笔获得一次回礼，下一笔自动使用，取消后返还。优惠以元计，填 0 停用，每单至少应付 0.01 元。本地试用按当前浏览器记账。</p><div class="formgrid" style="margin-top:16px">'+field('first','首单优惠（元）',s.first/100,'min="0" max="1000" step=".01"','number')+field('bonus','每 3 枚章回礼（元）',s.bonus/100,'min="0" max="1000" step=".01"','number')+'</div><div class="rule"></div><div class="row wrap"><span class="muted">已提交订单保留原取货信息和金额。</span><button class="btn">保存设置</button></div><div class="error" id="settingsErr"></div></form>';
 el('shopForm').onsubmit=async e=>{e.preventDefault();let f=new FormData(e.target);try{await api('settings',{place:f.get('place'),message:f.get('message'),hours:f.get('hours'),eta:+f.get('eta'),first:Math.round(+f.get('first')*100),bonus:Math.round(+f.get('bonus')*100),rev:s.rev,active:f.has('active')});await refresh(true);toast('店铺与优惠已更新')}catch(e){feedback('settingsErr',e.message)}}
}
function reportUI(){
 let completed=db.orders.filter(o=>o.state===4),cancel=db.orders.filter(o=>o.state===5).length,d=completed.reduce((a,x)=>a+x.discount,0);
 let sales=db.products.map(g=>({n:g.name,id:g.id,v:0})),designs=new Map;
 for(let o of completed)for(let it of o.items){sales[it.pid].v+=it.qty;designs.set(it.title,(designs.get(it.title)||0)+it.qty)}
 let bars=(title,list)=>'<div class="boardBox pane"><h2>'+title+'</h2>'+list.sort((a,b)=>b.v-a.v).slice(0,8).map((x,i)=>'<div class="row"><b class="grow">'+safe(x.n)+'</b><span>'+x.v+' 件</span></div><div class="progress"><div style="width:'+100*x.v/Math.max(1,list[0].v)+'%"></div></div>').join('')+(list.length?'':'<p class="muted">取货完成后这里会出现定制排行。</p>')+'</div>';
 el('board').innerHTML='<div class="kpis">'+kpi('累计实收',money(net(completed)),'按核销完成订单统计','chart','filterBy(4)',true)+kpi('完成订单',completed.length,'累计已交付','bag','filterBy(4)')+kpi('优惠抵扣',money(d),'已完成订单','store','filterBy(4)')+kpi('取消订单',cancel,'不计入实收','orders','filterBy(5)')+'</div><div class="pair">'+bars('商品销量',sales)+bars('定制标题排行',Array.from(designs,([n,v])=>({n,v})))+'</div><p class="muted small" style="margin-top:16px">统计范围为本机当前门店，数量按商品件数合计。销售额取商家在核销时确认的实收记录。</p>'
}
function exportOrders(){
 let rows=filtered();if(!rows.length)return toast('当前筛选没有订单可导出');
 const col=['订单号','时间','状态','取货称呼','商品与件数','小计（元）','优惠（元）','到店应付（元）','确认实收（元）','备注','店内记录'];
 let data=[col,...rows.map(o=>[o.id,dateFmt(o.created,true),codes[o.state],o.buyer,o.items.map(it=>it.name+' · '+it.title+' × '+it.qty).join(' / '),o.total/100,o.discount/100,o.state===5?0:(o.total-o.discount)/100,o.state===4?(o.total-o.discount)/100:0,o.note,o.internal])];
 let s='\ufeff'+data.map(row=>row.map(x=>'"'+String(x).replace(/^(\s*[=+@\-])/,"'$1").replace(/"/g,'""')+'"').join(',')).join('\r\n');
 save('街印订单-'+Date.now()+'.csv',new Blob([s],{type:'text/csv;charset=utf-8'}))
}
async function printPDF(item,pid){
 const [w,h]=sizes[pid],W=(w*72/25.4).toFixed(4),H=(h*72/25.4).toFixed(4),pages=pid===0?2:1;
 let arr=['%PDF-1.4\n'],offsets=[0],size=arr[0].length;
 function start(id){offsets[id]=size;add(id+' 0 obj\n')}
 function add(x){arr.push(x);size+=x.length}
 start(1);add('<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >> >>\nendobj\n');
 start(2);add('<< /Type /Pages /Kids [3 0 R '+(pages===2?'6 0 R':'')+'] /Count '+pages+' >>\nendobj\n');
 for(let j=0;j<pages;j++){
  let pic=new Uint8Array(await (await api('art',{item,side:j?'back':'front'})).arrayBuffer()),id=3+j*3,cmd='q '+W+' 0 0 '+H+' 0 0 cm /Art Do Q\n';
  start(id);add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /XObject << /Art '+(id+2)+' 0 R >> >> /Contents '+(id+1)+' 0 R >>\nendobj\n');
  start(id+1);add('<< /Length '+cmd.length+' >>\nstream\n'+cmd+'endstream\nendobj\n');
  start(id+2);add('<< /Type /XObject /Subtype /Image /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Width '+Math.round(w*300/25.4)+' /Height '+Math.round(h*300/25.4)+' /Length '+pic.length+' >>\nstream\n');add(pic);add('\nendstream\nendobj\n')
 }
 let ix=size;add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+ix+'\n%%EOF\n');
 save('街印-'+current.id+'-'+item+'-'+w+'x'+h+'mm.pdf',new Blob(arr,{type:'application/pdf'}))
}
function frontURL(){return location.pathname.startsWith('/desk')?'/':'http://127.0.0.1:'+(+location.port-1)+'/'}
function waiting(){return db.threads.filter(t=>t.waiting).length}
function urgent(){return `<button class="btn" id="openManager" onclick="openManager()">${icon('wand')}AI 店助</button><button class="btn hot" id="toInbox"  onclick="goTab('inbox')">${inboxButton()}</button>`}
function buyerOf(peer){return db.orders.find(o=>o.peer===peer)?.buyer||'访客 '+peer.slice(-5).toUpperCase()}
/* Staff-only message stream. The cursor is the last durable message ID, never a timestamp. */
let streamCursor=null, recent=[], streamGeneration=0, controller=null, retryTimer, streamLabel='连接中', refreshAgain=false;
let activePeer='',replying=false,transcript=[],historySeq=0,onlyWaiting=false;
const hostedDesk=location.pathname.startsWith('/desk');
const apiBase=hostedDesk?'/api/staff/':'/api/';
const chatRoles=['user','manual','ai','staff','guide','faq','pending'];
function uniqueMessages(rows,max=150){
 return Array.from(new Map(rows.map(m=>[m.id,m])).values()).sort((a,b)=>a.id-b.id).slice(-max)
}
function badgeStatus(label=streamLabel){
 streamLabel=label;
 for(const e of document.querySelectorAll('.streamLabel')){e.textContent=label;e.dataset.connected=label==='实时同步'?'yes':'no'}
 if(el('sync')){el('sync').className='sync';el('sync').textContent=label+' · '+updated}
}
function updateThread(m){
 let prev=db.threads.find(t=>t.peer===m.peer);
 if(prev&&prev.id>=m.id)return;
 const waiting=chatRoles.includes(m.role)?['manual','guide','pending'].includes(m.role):!!prev?.waiting;
 db.threads=[{...m,waiting},...db.threads.filter(t=>t.peer!==m.peer)].slice(0,500)
}
function mergeEvents(messages){
 const batch=messages.filter(m=>m.id>streamCursor);
 if(!batch.length)return;
 streamCursor=batch.at(-1).id;recent=uniqueMessages([...recent,...batch],100);
 batch.forEach(updateThread);
 updated=new Date().toLocaleTimeString('zh-CN',{hour12:false});
 if(el('chatLog')&&el('modal').open){
  const arrivals=batch.filter(m=>m.peer===activePeer);
  if(arrivals.length)showConversation(arrivals)
 }
 if(tab==='inbox')inboxUI();
 if(tab==='orders')paintStrip();
 const btn=el('toInbox');if(btn)btn.innerHTML=inboxButton();
 const nav=document.querySelector('[data-tab="inbox"]');
 if(nav){nav.querySelector('b')?.remove();if(waiting())nav.insertAdjacentHTML('beforeend','<b>'+waiting()+'</b>')}
 if(batch.some(m=>m.role==='order'))refresh();
 if(el('managerStats'))managerStats()
}
function closeStream(){
 streamGeneration++;controller?.abort();clearTimeout(retryTimer);
}
function connectStream(){
 closeStream();if(!db||document.hidden||!navigator.onLine){badgeStatus('等待重连');return}
 const gen=streamGeneration;
 async function run(){
  if(gen!==streamGeneration)return;
  const ctrl=new AbortController;controller=ctrl;
  let alarm;
  const arm=ms=>{clearTimeout(alarm);alarm=setTimeout(()=>ctrl.abort(),ms)};
  try{
   arm(3500);
   const res=await fetch(apiBase+'events',{method:'POST',headers:{'Content-Type':'application/json','X-Visitor':visitor},body:JSON.stringify({since:streamCursor}),cache:'no-store',signal:ctrl.signal});
   if(!res.ok||!res.body||!res.headers.get('Content-Type')?.startsWith('text/event-stream'))throw Error();
   const reader=res.body.getReader(),decode=new TextDecoder;
   let pending='',count=0;
   while(gen===streamGeneration){
    const {value,done}=await reader.read();if(done)break;
    if(gen!==streamGeneration)return;
    pending+=decode.decode(value,{stream:true}).replaceAll('\r','');
    const frames=pending.split('\n\n');pending=frames.pop();
    for(const f of frames)if(f.startsWith('data: ')){
     count++;const event=JSON.parse(f.slice(6));
     mergeEvents(event.messages);badgeStatus('实时同步');arm(9000)
    }
   }
   if(!count)throw Error();
   if(gen===streamGeneration)retryTimer=setTimeout(run,80)
  }catch{
   if(gen!==streamGeneration)return;
   clearTimeout(alarm);ctrl.abort();badgeStatus('正在重连');
   for(let i=0;i<7&&gen===streamGeneration;i++){
    try{
     const r=await api('changes',{since:streamCursor});
     if(gen!==streamGeneration)return;
     mergeEvents(r.messages);badgeStatus('备用同步')
    }catch{if(gen===streamGeneration)badgeStatus('等待重连')}
    await new Promise(r=>setTimeout(r,1100))
   }
   if(gen===streamGeneration)retryTimer=setTimeout(run,80)
  }finally{clearTimeout(alarm)}
 }
 run()
}
function wake(){
 if(document.hidden||!navigator.onLine){closeStream();badgeStatus('等待重连');return}
 connectStream();refresh();if(el('chatLog')&&el('modal').open)getHistory(activePeer).catch(()=>{})
}
document.addEventListener('visibilitychange',wake);
window.addEventListener('online',wake);window.addEventListener('offline',wake);
window.addEventListener('pagehide',closeStream);window.addEventListener('pageshow',e=>{if(e.persisted)wake()});
setInterval(()=>{if(!document.hidden&&navigator.onLine)refresh()},25000);
function inboxButton(){return icon('talk')+(waiting()?'待回复 '+waiting():'客服消息')}
const clockOf=ts=>new Date(ts*1000).toLocaleTimeString('zh-CN',{hour12:false});
function liveChats(){return recent.filter(m=>chatRoles.includes(m.role))}
function sourceName(m){return ['user','manual'].includes(m.role)?buyerOf(m.peer):speaker[m.role]}
function paintStrip(){
 const node=el('liveStrip');if(!node)return;
 const rows=liveChats(),last=rows.at(-1),current=last?rows.filter(m=>m.peer===last.peer):[];
 const question=[...current].reverse().find(m=>['user','manual'].includes(m.role));
 const pair=question&&question!==last?[question,last]:current.slice(-2);
 node.innerHTML=`<div class="stripTitle">${icon('talk')}<b>实时咨询</b><small class="streamLabel"></small></div>
 <div class="stripRows">${pair.map(m=>`<button onclick="staffChat('${m.peer}')" class="stripLine"><b class="role-${m.role}">${safe(sourceName(m))}</b><span>${safe(m.body)}</span><time>${clockOf(m.ts)}</time></button>`).join('')||'<span class="muted">有新咨询时，顾客提问和客服回复会自动出现在这里。</span>'}</div>
 <button class="stripLink" onclick="goTab('inbox')">全部对话</button>`;
 badgeStatus()
}
function inboxUI(){
 const list=db.threads.filter(t=>!onlyWaiting||t.waiting).sort((a,b)=>b.id-a.id);
 const oldLog=document.querySelector('.activityList'),past=oldLog?.scrollTop||0,oldHeight=oldLog?.scrollHeight||0;
 const log=liveChats().slice(-30).reverse();
 el('board').innerHTML=`<div class="inboxGrid">
 <section class="boardBox streamBoard"><div class="boxTop row"><h2>实时对话</h2><small class="streamLabel"></small></div>
 <div class="activityList">${log.map(m=>`<button class="liveEvent" data-event="${m.id}" onclick="staffChat('${m.peer}')">
 <div class="row"><b class="role-${m.role}">${safe(sourceName(m))}</b>${['user','manual'].includes(m.role)?'':`<span>回复 ${safe(buyerOf(m.peer))}</span>`}<time>${dateFmt(m.ts)}:${String(new Date(m.ts*1000).getSeconds()).padStart(2,'0')}</time></div>
 <p>${safe(m.body)}</p></button>`).join('')||'<div class="inboxEmpty">暂时没有对话。收到消息后会自动更新。</div>'}</div></section>
 <section class="boardBox contacts"><div class="boxTop row wrap"><h2>顾客会话</h2><button class="btn line sm" id="onlyWait" aria-pressed="${onlyWaiting}" onclick="onlyWaiting=!onlyWaiting;inboxUI()">${onlyWaiting?'查看全部':'待人工回复 · '+waiting()}</button></div>
 ${list.map(t=>`<button class="contact" onclick="staffChat('${t.peer}')"><span class="avatar">${icon('talk')}</span><span class="preview"><strong>${safe(buyerOf(t.peer))}</strong><small>${speaker[t.role]} · ${safe(t.body)}</small></span><span class="when">${t.waiting?'<b>待回复</b>':''}${dateFmt(t.ts)}</span></button>`).join('')||'<div class="inboxEmpty">暂无待处理会话</div>'}</section></div>`;
 const nextLog=document.querySelector('.activityList');if(past>10)nextLog.scrollTop=past+nextLog.scrollHeight-oldHeight;
 badgeStatus()
}
function showConversation(rows){
 transcript=uniqueMessages([...transcript,...rows]);
 fillThread(transcript,transcript.length?'':'<p class="muted">该顾客尚未发起咨询。</p>');
 const last=transcript.filter(m=>chatRoles.includes(m.role)).at(-1);
 if(el('draftReply'))el('draftReply').disabled=!transcript.some(m=>['user','manual'].includes(m.role))||drafting;
 if(!replying&&!drafting&&el('msgInfo'))el('msgInfo').textContent=['manual','guide'].includes(last?.role)?'顾客在等人工回复。':last?.role==='user'?'已收到提问，等待 AI 回复。':'';
}
async function getHistory(peer){
 const seq=++historySeq;
 const r=await api('thread',{peer});
 if(seq!==historySeq||activePeer!==peer||!el('modal').open||!el('chatLog'))return;
 showConversation(r.messages)
}
async function staffChat(peer){
 activePeer=peer;transcript=[];drafting=false;
 const orders=db.orders.filter(o=>o.peer===peer);
 showDialog(icon('talk')+' '+safe(buyerOf(peer)),`<div class="linked">${orders.map(o=>`<button class="chip" onclick="openTicket('${o.id}')">${o.id} · ${codes[o.state]}</button>`).join('')||'尚未下单'}</div><div id="chatLog" aria-live="polite"></div>
 <div class="draftLine"><small class="streamLabel"></small><button class="aiLink" id="draftReply" disabled onclick="suggestReply()">${icon('wand')} AI 拟回复</button></div>
 <small class="modelNote">拟回复 · ${modelLabel}，由店员审核后发送。</small><div id="suggestion" hidden></div><form id="compose"><textarea aria-label="回复顾客" rows="2" maxlength="400" autocomplete="off" placeholder="回复顾客…" id="ask" required></textarea><button class="btn" id="sendMsg">发送</button></form><div id="msgInfo" role="status"></div>`,'chatDialog');
 badgeStatus();showConversation(recent.filter(m=>m.peer===peer));
 const input=el('ask'),k='jy-reply-'+peer;
 input.value=sessionStorage.getItem(k)||'';input.oninput=()=>sessionStorage.setItem(k,input.value);
 const form=el('compose');
 input.addEventListener('input',()=>{input.style.height='auto';input.style.height=Math.min(156,Math.max(68,input.scrollHeight+3))+'px'});
 input.dispatchEvent(new Event('input'));
 let pendingReply;
 form.onsubmit=async e=>{
  e.preventDefault();const body=input.value.trim();if(!body||replying)return;
  replying=true;const submit=el('sendMsg');submit.disabled=input.disabled=true;
  if(pendingReply?.body!==body)pendingReply={peer,body,request:token()};
  try{
   const r=await api('reply',pendingReply);pendingReply=null;
   sessionStorage.removeItem(k);input.value='';input.style.height='68px';
   if(el('compose')===form){showConversation(r.messages);el('suggestion').hidden=true;feedback('msgInfo','已回复')}
   refresh()
  }catch(e){if(el('compose')===form)feedback('msgInfo',e.message)}
  finally{replying=false;submit.disabled=input.disabled=false}
 };
 await getHistory(peer)
}

let drafting=false;
async function suggestReply(){
 const peer=activePeer,field=el('ask'),panel=el('suggestion'),btn=el('draftReply'),last=transcript.at(-1)?.id;
 if(drafting||!field)return;
 drafting=btn.disabled=true;panel.hidden=true;feedback('msgInfo','正在根据本次对话拟回复…');
 try{
  const r=await api('manager',{kind:'draft',peer});
  if(el('ask')!==field||!el('modal').open)return;
  const draft=r.answer.slice(0,400);
  if(!field.value&&last===transcript.at(-1)?.id){
   field.value=draft;field.dispatchEvent(new Event('input'));field.focus();field.setSelectionRange(0,0);field.scrollTop=0;
   feedback('msgInfo','AI 草稿 · 核对后点发送')
  }else{
   panel.hidden=false;
   panel.innerHTML=`<p>${safe(draft)}</p><button class="aiLink" type="button">用此草稿替换输入</button>`;
   panel.querySelector('button').onclick=()=>{field.value=draft;field.dispatchEvent(new Event('input'));panel.hidden=true;field.focus()};
   feedback('msgInfo','对话或输入有变化，请核对草稿。')
  }
 }catch(e){if(el('ask')===field)feedback('msgInfo',e.message)}
 finally{if(el('ask')===field)drafting=btn.disabled=false}
}
function managerStats(){
 const c=db.orders.filter(o=>o.state===0).length, busy=db.orders.filter(o=>o.state===2).length, ready=db.orders.filter(o=>o.state===3).length;
 const n=el('managerStats');if(!n)return;
 n.innerHTML=[[c,'待接单','managerGo(0)'],[busy,'制作中','managerGo(2)'],[ready,'待取货','managerGo(3)'],[waiting(),'待回复',"managerGo('inbox')"]].map(([v,label,act])=>`<button onclick="${act}"><b>${v}</b><span>${label}</span></button>`).join('')
}
function managerGo(dest){
 shut();
 if(typeof dest==='number')return filterBy(dest);
 if(dest==='inbox')onlyWaiting=!!waiting();
 if(dest==='prior'){
  const list=db.orders.filter(o=>o.state<3).sort((a,b)=>a.eta-b.eta);
  return list.length?openTicket(list[0].id):goTab('orders')
 }
 goTab(dest)
}
function openManager(){
 showDialog(icon('wand')+' AI 店助',`<div class="briefLead"><b>门店待办</b><span>点数字直接处理</span></div>
 <div id="managerStats"></div>
 <div class="quickTasks"><button onclick="managerGo('prior')">优先订单</button><button onclick="managerGo(1)">待制作</button><button onclick="managerGo('stock')">查库存</button><button onclick="managerGo('report')">看经营概览</button><button onclick="managerGo('settings')">门店设置</button></div>
 <div class="askBox"><h3>问问店助</h3><div class="quickPrompts">${['今天先做什么？','哪些商品要补货？','总结今天的经营情况'].map(t=>`<button>${t}</button>`).join('')}</div>
 <div id="managerAnswer" aria-live="polite">结合订单进度、库存和待回复数量给出建议。对话中可以单独请 AI 拟回复。</div>
 <form id="managerForm"><input id="managerPrompt" maxlength="240" autocomplete="off" aria-label="询问门店经营" placeholder="例如，有没有制作超时的订单？" required><button class="btn">询问</button></form>
 <p class="modelNote">经营建议 · ${modelLabel}。订单与库存由店员确认修改。</p></div>`,'managerDialog');
 managerStats();
 const input=el('managerPrompt'),form=el('managerForm'),result=el('managerAnswer');
 document.querySelectorAll('.quickPrompts button').forEach(b=>b.onclick=()=>{input.value=b.textContent;form.requestSubmit()});
 form.onsubmit=async e=>{
  e.preventDefault();const prompt=input.value.trim();if(!prompt||input.disabled)return;
  const group=[input,...document.querySelectorAll('.quickPrompts button,#managerForm button')];
  group.forEach(n=>n.disabled=true);result.textContent='正在核对最新门店数据…';
  try{
   const response=await api('manager',{kind:'brief',prompt});
   result.textContent=response.answer;
   const route=/库存|补货|缺货|上架|售罄/.test(prompt)?'stock':/咨询|客服|消息|回复/.test(prompt)?'inbox':/取货|自提/.test(prompt)?3:/营业|设置/.test(prompt)?'settings':/经营|销售|收入|收款/.test(prompt)?'report':/接单/.test(prompt)?0:'prior';
   const action=document.createElement('button');action.type='button';action.className='aiLink nextTask';
   action.textContent=({stock:'查看商品库存',inbox:'查看顾客互动',3:'查看待取货订单',settings:'查看门店设置',report:'打开经营概览',0:'查看待接单',prior:'查看优先订单'})[route];
   action.onclick=()=>managerGo(route);result.appendChild(action);refresh()
  }catch(e){result.textContent=e.message}
  finally{group.forEach(n=>n.disabled=false)}
 }
}
refresh(true);

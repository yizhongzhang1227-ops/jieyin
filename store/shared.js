// Shared by the store, staff sign-in and the standalone design studio.
(() => {
  const key = 'jieyin.appearance.v1';
  const names = {system:'跟随系统', light:'浅色（白）', dark:'深色（黑）', native:'原生风格'};
  const system = matchMedia('(prefers-color-scheme: dark)');
  const root = document.documentElement;
  let mode = 'native';
  function sync(el) {
    el.querySelector('select').value = mode;
    el.title = '外观 · ' + names[mode];
  }
  function apply(value) {
    mode = Object.hasOwn(names, value) ? value : 'native';
    if (mode === 'native') delete root.dataset.jyTheme;
    else root.dataset.jyTheme = mode === 'system' ? (system.matches ? 'dark' : 'light') : mode;
    document.querySelectorAll('jy-appearance:defined').forEach(sync);
  }
  try { apply(localStorage.getItem(key)); } catch { apply('native'); }
  const update = () => { if (mode === 'system') apply(mode); };
  if (system.addEventListener) system.addEventListener('change', update);
  else system.addListener(update);
  addEventListener('storage', event => {
    if (event.key === key || event.key === null) apply(event.newValue);
  });
  customElements.define('jy-appearance', class extends HTMLElement {
    connectedCallback() {
      if (!this.firstChild) {
        this.innerHTML = '<span aria-hidden="true">外观</span><select aria-label="外观">' +
          Object.entries(names).map(([value,name]) => '<option value="'+value+'">'+name+'</option>').join('') +
          '</select>';
        this.querySelector('select').onchange = event => {
          apply(event.target.value);
          try { localStorage.setItem(key, mode); } catch { /* Current page only. */ }
        };
      }
      sync(this);
    }
  });
})();
// End of shared appearance
const el=id=>document.getElementById(id),safe=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const codes=['待接单','已接单','制作中','待取货','已完成','已取消'];
const sizes=[[148,100],[240,280],[60,60]],isDesk=document.body.dataset.mode==='desk',money=n=>'¥'+(n%100===0?n/100:(n/100).toFixed(2)),dateFmt=(ts,full=false)=>new Date(ts*1000).toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',...full?{year:'numeric'}:{},hour:'2-digit',minute:'2-digit',hour12:false}).replaceAll('/','.');
function token(){return Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join('')}
let visitor;
if (document.body.dataset.mode !== 'login') {
  visitor=localStorage.getItem('jy-guest');
  if(!visitor){visitor=token();localStorage.setItem('jy-guest',visitor)}
}
const paths={
heart:'M20 4C17 1 13 3 12 6C11 3 7 1 4 4C0 8 3 13 12 21C21 13 24 8 20 4Z',
bag:'M5 7H19L21 21H3ZM8 9V6A4 4 0 0 1 16 6V9',add:'M5 12H19M12 5V19',minus:'M5 12H19',arrow:'M4 12H20M13 5L20 12L13 19',close:'M5 5L19 19M5 19L19 5',back:'M20 12H4M11 5L4 12L11 19',up:'M4 15V20H20V15M12 16V3M6 9L12 3L18 9',down:'M4 16V21H20V16M12 3V16M6 10L12 16L18 10',search:'M17 17L22 22M19 11A8 8 0 1 1 3 11A8 8 0 0 1 19 11',refresh:'M20 9A8 8 0 1 0 20 15M20 3V9H14',check:'M4 12L10 18L20 6',user:'M17 8A5 5 0 1 1 7 8A5 5 0 0 1 17 8M3 21C4 13 20 13 21 21',pin:'M12 22C3 13 2 6 8 3A8 8 0 0 1 20 10Q19 15 12 22M15 10A3 3 0 1 0 9 10A3 3 0 0 0 15 10',orders:'M5 3H19V22L16 20L12 22L8 20L5 22ZM9 8H15M9 12H15M9 16H12',box:'M3 7L12 2L21 7V17L12 22L3 17ZM3 7L12 12L21 7M12 12V22M7 5L16 10',store:'M4 11V21H20V11M3 9L5 3H19L21 9C21 13 16 13 15 10C14 13 10 13 9 10C8 13 3 13 3 9ZM9 21V15H15V21',chart:'M3 3V21H22M8 17V11M13 17V6M18 17V9',image:'M3 4H21V20H3ZM3 16L8 11L12 15L16 10L21 15M9 8H9.1',wand:'M3 19L14 8L17 11L6 22ZM11 11L14 14M5 4V10M2 7H8M19 2V8M16 5H22M19 15V21M16 18H22',bell:'M4 17H20C17 14 20 4 12 4C4 4 7 14 4 17M11 21H13M12 4V2',cart:'M2 3H5L8 16H19L22 7H6M9 21H10M17 21H18',rotate:'M20 11A8 8 0 1 1 13 4L19 6M19 1V6H14',trash:'M3 6H21M6 6L7 21H17L18 6M10 10V17M14 10V17M9 6V3H15V6',clock:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 6V12L16 14',move:'M12 2V22M2 12H22M9 5L12 2L15 5M9 19L12 22L15 19M5 9L2 12L5 15M19 9L22 12L19 15'}
function icon(key,solid=false){return '<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="'+(solid?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>'}
function logo(){return '<span class="logo"><svg viewBox="0 0 48 48" aria-hidden="true"><rect x="0" y="0" width="48" height="48" rx="15" fill="var(--hot)"/><path d="M10 25V20A14 14 0 0 1 38 20V25M15 23V20A9 9 0 0 1 33 20V23M20 22V20A4 4 0 0 1 28 20V22M8 30Q16 24 24 30T40 30M12 36Q18 32 24 36T36 36" fill="none" stroke="#fff9ec" stroke-width="2.6" stroke-linecap="round"/></svg><strong>街印<small>JIEYIN</small></strong></span>'}
async function api(url,body={}){
 let res;try{res=await fetch((isDesk&&location.pathname.startsWith('/desk')?'/api/staff/':'/api/')+url,{method:'POST',headers:{'Content-Type':'application/json','X-Visitor':visitor},body:JSON.stringify(body),cache:'no-store'})}catch{throw Error('无法连接门店，请确认服务正在运行后重试')}
 if(!res.ok){let d=await res.json().catch(()=>({}));throw Error(d.error||'操作未完成，请稍后重试')}
 if(url==='art')return res.blob();
 return await res.json()
}
let noticeTimer;
function toast(msg){clearTimeout(noticeTimer);let t=el('toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','status')}
 const top=document.querySelector('dialog[open]')||document.body;
 if(t.parentElement!==top)top.append(t);t.hidden=false;t.textContent=msg;noticeTimer=setTimeout(()=>t.hidden=true,3500)}
window.addEventListener('unhandledrejection',e=>{console.error(e.reason);toast(e.reason.message||'操作失败')});
function showDialog(title,body,cls=''){let d=el('modal');d.className=cls;d.innerHTML='<div class="dhead row"><h2>'+title+'</h2><jy-appearance></jy-appearance><button class="round" aria-label="关闭" onclick="shut()">'+icon('close')+'</button></div><div class="dpad">'+body+'</div>';if(!d.open)d.showModal();d.scrollTop=0}
function shut(){el('modal').close()}
function pill(status){return '<span class="pill status'+status+'">'+codes[status]+'</span>'}
function empty(head,desc,action=''){return '<div class="empty"><div class="bigI">'+icon('bag')+'</div><h3>'+head+'</h3><p>'+desc+'</p>'+action+'</div>'}
function save(name,b){const url=URL.createObjectURL(b);let a=document.createElement('a');a.download=name;a.href=url;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)}
async function asURL(blob){return new Promise((resolve,reject)=>{let f=new FileReader;f.onload=()=>resolve(f.result);f.onerror=reject;f.readAsDataURL(blob)})}
async function artURL(item,side='front'){return asURL(await api('art',{item,side}))}
async function enlarge(item,side='front'){
 const src=await artURL(item,side);let light=el('light');
 light.innerHTML='<jy-appearance></jy-appearance><button aria-label="关闭大图" class="round" onclick="el(\'light\').close()">'+icon('close')+'</button><img alt="下单定稿" src="'+src+'">';
 light.showModal()
}
async function jpgDownload(item,side='front'){const b=await api('art',{item,side}); save('街印-'+item+'-'+(side==='front'?'正面':'背面')+'.jpg',b)}
function lines(o){return o.items.map(t=>'<div class="orderline"><button class="thumb" onclick="enlarge('+(typeof t.id==="string"?"'"+t.id+"'":t.id)+')">'+itemThumb(t,'查看定稿')+'</button><div class="grow"><b>'+safe(t.title)+' · '+safe(t.name)+'</b><p class="muted">'+safe(t.details)+'</p>'+(t.pid===2?'<div class="links"><button onclick="seeHardware('+(typeof t.id==="string"?"'"+t.id+"'":t.id)+')">开瓶器正反面</button></div><p class="muted">磁吸背板与开瓶口为五金件，只印上方 60 × 60 mm 图案。</p>':'')+'<div class="links"><button onclick="enlarge('+(typeof t.id==="string"?"'"+t.id+"'":t.id)+')">查看正面</button>'+(t.pid===0?'<button onclick="enlarge('+(typeof t.id==="string"?"'"+t.id+"'":t.id)+',\'back\')">查看背面</button>':'')+(isDesk?'<button onclick="printPDF('+(typeof t.id==="string"?"'"+t.id+"'":t.id)+','+t.pid+')">定稿 PDF</button><button onclick="jpgDownload('+(typeof t.id==="string"?"'"+t.id+"'":t.id)+')">正面 JPG</button>'+(t.pid===0?'<button onclick="jpgDownload('+(typeof t.id==="string"?"'"+t.id+"'":t.id)+',\'back\')">背面 JPG</button>':''):'')+'</div></div><span>'+money(t.price)+' × '+t.qty+'</span></div>').join('')}
function trail(o){return '<h3 class="subhead">订单记录</h3>'+[...o.history].reverse().map(t=>'<div class="trace"><span>'+dateFmt(t.ts)+'</span><b>'+safe(t.what)+'</b></div>').join('')}
function costs(o){return '<div class="cost"><div class="row"><span>商品小计</span>'+money(o.total)+'</div>'+(o.discount?'<div class="row deal"><span>'+(o.offer==='first'?'首单优惠':'集章回礼')+'</span>−'+money(o.discount)+'</div>':'')+'<div class="row"><b>'+(o.state===4?'已收款':o.state===5?'取消前合计':'到店应付')+'</b><strong>'+money(o.total-o.discount)+'</strong></div></div>'}
function makeUID(){return token().slice(0,18)}
function feedback(id,msg){if(el(id))el(id).textContent=msg;else toast(msg)}

function bottle(print='',rear=false){
 return '<span class="opener '+(rear?'reverse':'')+'"><span class="steel"></span>'+(rear?'':'<span class="faceInsert">'+print+'</span>')+'</span>'
}
function steelPics(front){
 return '<div class="toolPair"><figure>'+bottle('<img alt="正面定制图案" src="'+front+'">')+'<figcaption>正面 · 定制插片</figcaption></figure><figure>'+bottle('',true)+'<figcaption>背面 · 磁吸垫</figcaption></figure></div><div class="productHelp"><b>取下是开瓶器，放回是冰箱贴。</b><p>方形印图区为 60 × 60 mm。下方金属撬口用于开启啤酒或汽水的压扣式瓶盖，背面为磁吸垫。图案只印在正面方形区域。</p><p class="small muted">结构示意，非实物测试。开瓶口、材质与磁吸力需按实际五金打样确认。</p></div>'
}
async function seeHardware(id){
 let h=el('light'),photo=await artURL(id);
 h.innerHTML='<jy-appearance></jy-appearance><button class="round" aria-label="关闭" onclick="el(\'light\').close()">'+icon('close')+'</button><div class="metalDetail">'+steelPics(photo)+'</div>';h.showModal()
}
function itemThumb(it,alt){let tag='<img alt="'+alt+'" src="'+it.thumb+'">';return it.pid===2?bottle(tag):tag}

paths.talk='M20 15C22 6 17 3 12 3S2 6 3 13Q3 16 6 18L5 22L11 20Q18 20 20 15ZM8 11H8.1M12 11H12.1M16 11H16.1';
const modelLabel = 'DeepSeek V4.1 Flash 1214 <a title="查看模型版本说明" target="_blank" rel="noopener noreferrer" href="https://api-docs.deepseek.com/news/news261214/">[5]</a>';
const speaker={user:'顾客',ai:'街印 AI · DeepSeek',staff:'门店回复',manual:'转人工',guide:'门店提示',faq:'门店常见问答',pending:'连接提示',activity:'购物袋',order:'订单动态'};
function chatRows(rows){
 return rows.map(m=>{
 const mine=isDesk?m.role==='staff':m.role==='user';
 return `<div class="bubble ${mine?'mine':''} m-${m.role}" data-mid="${m.id}"><small>${mine?'我':speaker[m.role]}　${dateFmt(m.ts)}</small><div>${safe(m.body)}</div></div>`
 }).join('')
}
function fillThread(rows,lead=''){
 const box=el('chatLog');if(!box)return;
 const html=lead+chatRows(rows);
 if(box._html===html)return;
 const stay=box.scrollHeight-box.scrollTop-box.clientHeight<72;
 box.innerHTML=html;box._html=html;if(stay)box.scrollTop=box.scrollHeight;
}
function composer(placeholder){
 return `<form id="compose"><input type="text" maxlength="400" autocomplete="off" aria-label="${placeholder}" placeholder="${placeholder}" id="ask" required><button class="btn" id="sendMsg">发送</button></form><div id="msgInfo" role="status"></div>`
}
function glass(){document.body.classList.toggle('moving',scrollY>20)}
addEventListener('scroll',glass,{passive:true});glass();

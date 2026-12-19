import shopHTML from '../store/shop.html?raw'
import deskHTML from '../store/desk.html?raw'
import {answer} from '../assistant.mjs'
const defaults={shop:{name:"街印",place:"武汉 · 江岸区｜演示自提点",hours:"10:00 – 18:00",eta:45,active:true,first:300,bonus:500,message:"取货时出示取货码，现场结算。",rev:1},
 products:[['双面明信片','148 × 100 mm · 背面留给手写',1200,120],['棉帆布袋','350 × 400 mm · 正面印花',4900,48],['开瓶器冰箱贴','磁吸背板 · 金属撬口 · 60 × 60 mm 定制面',1900,90]].map(([name,sub,price,stock],id)=>({id,name,sub,price,stock,active:1,rev:1}))};
const states=['待接单','已接单','制作中','待取货','已完成','已取消'];
const sizes=[[148,100],[240,280],[60,60]].map(wh=>wh.map(n=>Math.round(n*300/25.4)));
const now=()=>Math.floor(Date.now()/1000), uuid=()=>crypto.randomUUID().replaceAll('-','');
const fail=(message,code=400)=>{throw Object.assign(new Error(message),{http:code})};
function check(value,hint,code){if(!value)fail(hint||'请核对输入内容',code)}
function txt(v,len,required=false){check(typeof v==='string'&&v.length<=len&&(!required||v.trim()));return v.trim()}
function int(v,a,b){check(Number.isInteger(v)&&v>=a&&v<=b);return v}
function bool(v){check(typeof v==='boolean');return v}
const compact=JSON.stringify;
const headers={'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; connect-src 'self'; img-src 'self' data: blob:; media-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"};
const json=(v,status=200)=>Response.json(v,{status,headers});
const html=(s,status=200)=>new Response(s,{status,headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
async function digest(token){
 const a=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(token));
 return Array.from(new Uint8Array(a),n=>n.toString(16).padStart(2,'0')).join('').slice(0,32)
}
function jpeg(data,w,h,max){
 const msg='图片格式或尺寸不符，请重新加入购物袋';
 check(typeof data==='string'&&data.length<max*1.4&&data.startsWith('data:image/jpeg;base64,'),msg);
 let s;try{s=atob(data.slice(23))}catch{fail(msg)}
 check(s.length>300&&s.length<=max&&s.startsWith('\xff\xd8')&&s.endsWith('\xff\xd9'),msg);
 let i=2,ok=false;
 const read=j=>s.charCodeAt(j)*256+s.charCodeAt(j+1);
 while(i+9<s.length&&s.charCodeAt(i)===255){
 if([192,193,194].includes(s.charCodeAt(i+1))){ok=read(i+5)===h&&read(i+7)===w;break}
 const n=read(i+2);if(n<2)break;i+=2+n
 }
 check(ok,msg);const bytes=new Uint8Array(s.length);for(let j=0;j<s.length;j++)bytes[j]=s.charCodeAt(j);return bytes
}
function clean(o,staff,full=false){
 const v={...o};delete v.path;delete v.request;
 if(staff)delete v.code;else{delete v.peer;delete v.internal}
 if(!full){delete v.history;v.items=o.items.map(({thumb,...line})=>line)}
 return v
}
function benefit(list,s){
 const valid=list.filter(o=>o.state!==5);
 const completed=valid.filter(o=>o.state===4).length;
 const available=Math.max(0,Math.floor(completed/3)-valid.filter(o=>o.offer==='bonus').length);
 const offer=!valid.length&&s.first>0?'first':available&&s.bonus>0?'bonus':'';
 return {completed,available,offer,amount:s[offer]||0}
}
export async function retail(req,env){
 const url=new URL(req.url),path=url.pathname,h=req.headers;
 const staff=path.startsWith('/api/staff/')||path==='/desk'||path==='/desk/';
 const allowed=!!env.SHOP_OWNER&&!!h.get('oai-authenticated-user-id')&&h.get('oai-authenticated-user-email')?.trim().toLowerCase()===env.SHOP_OWNER;
 if(staff&&!allowed){
  if(path.startsWith('/api/'))return json({error:'请用店主账号登录'},403);
  return html('<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>街印 · 商家登录</title><main style="margin:12vh auto;padding:32px;max-width:26em;color:#174b3e;font:17px/1.8 system-ui"><h1>街印 · 商家端</h1><p>仅店主账号可查看订单、定稿和咨询记录。</p><a style="display:inline-block;background:#174b3e;color:white;border-radius:32px;padding:10px 22px;text-decoration:none" target="_top" href="/signin-with-chatgpt?return_to=%2Fdesk">用店主 ChatGPT 账号登录</a><p><a href="/">前往顾客端</a></p></main></html>',403)
 }
 if(req.method==='GET'&&(path==='/'||path==='/shop.html'||path==='/desk'||path==='/desk/'))return html(staff?deskHTML:shopHTML);
 if(!path.startsWith('/api/'))return null;
 try{
 check(req.method==='POST'&&h.get('Content-Type')?.split(';')[0]==='application/json','请使用门店页面',405);
 check(!h.get('Origin')||h.get('Origin')===url.origin,'来源不匹配',403);
 const route=path.slice(staff?11:5);
 const tok=h.get('X-Visitor')||'';
 check(/^[a-f0-9]{48}$/.test(tok),'请刷新门店页面',403);
 const me=await digest(tok);
 const max=route==='create'?43000000:10000;
 check(Number(h.get('Content-Length')||0)<=max,'内容过大，请分单');
 let data;try{const b=await req.text();check(b.length<=max);data=JSON.parse(b)}catch{fail('请重新提交')}
 check(data&&typeof data==='object'&&!Array.isArray(data));
 const db=env.DB,bucket=env.BUCKET;
 const sql=(q,...args)=>db.prepare(q).bind(...args);
 const rows=async(q,...args)=>(await sql(q,...args).all()).results;
 const one=(q,...args)=>sql(q,...args).first();
 async function limit(key,count,secs){
 const time=now();
 const r=await one('INSERT INTO allowances (k,until,count) VALUES(?,?,1) ON CONFLICT(k) DO UPDATE SET count=CASE WHEN until<=? THEN 1 ELSE count+1 END,until=CASE WHEN until<=? THEN excluded.until ELSE until END RETURNING count',key,time+secs,time,time);
 check(r.count<=count,'操作较频繁，请稍后再试',429)
 }
 const nonce=()=>{check(/^[0-9a-f]{16,72}$/.test(data.request));return data.request};
 const add=(peer,role,body,id=uuid())=>sql('INSERT OR IGNORE INTO messages(peer,request,role,ts,body) VALUES(?,?,?,?,?)',peer,id,role,now(),body);
 // The stream and its cursor-based fallback are only available after the owner check.
 if(route==='events'||route==='changes'){
  check(staff,'仅限店主',403);
  let cursor=int(data.since,0,Number.MAX_SAFE_INTEGER);
  const changes=()=>rows("SELECT id,peer,role,body,ts FROM messages WHERE id>? ORDER BY id LIMIT 80",cursor);
  if(route==='changes')return json({messages:await changes()});
  let cancelled=false;
  const stream=new ReadableStream({
   async start(controller){
    const encoder=new TextEncoder();
    try{
     for(let n=0;n<28&&!cancelled&&!req.signal.aborted;n++){
      const messages=await changes();
      if(cancelled||req.signal.aborted)break;
      if(messages.length||n%5===0){
       if(messages.length)cursor=messages.at(-1).id;
       controller.enqueue(encoder.encode('data: '+compact({messages,at:now()})+'\n\n'));
      }
      if(n!==27)await new Promise(done=>setTimeout(done,messages.length===80?0:720))
     }
     if(!cancelled)controller.close()
    }catch{if(!cancelled)controller.error(Error('interrupted'))}
   },cancel(){cancelled=true}
  });
  return new Response(stream,{headers:{...headers,'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'private, no-store, no-transform','X-Accel-Buffering':'no'}})
 }
 const getStore=async()=>await one('SELECT rev,doc FROM shop WHERE id=1');
 let snapshot=await getStore();
 if(!snapshot){await sql('INSERT OR IGNORE INTO shop VALUES(1,1,?)',compact(defaults)).run();snapshot=await getStore()}
 const {shop,products}=JSON.parse(snapshot.doc);
 function substitute(question){
 const basics='如需店员进一步确认，请点「转人工」。';
 if(/开瓶|瓶盖|磁吸|冰箱贴/.test(question))return '冰箱贴下方是金属开瓶口，能撬啤酒或汽水的压扣式瓶盖，背面磁吸。上方 60 × 60 mm 的方形区域可定制图案。'+basics;
 if(/背面|写字|明信片/.test(question))return '明信片是双面的，背面留有手写区。加入购物袋后点「放大」，可检查正反面。'+basics;
 if(/长辈|父母|奶奶|老人|爷爷/.test(question))return '可以看看「给家人」里的沙湖荷花，配一行大字祝福，做成明信片或日常用的帆布袋。'+basics;
 if(/照片|上传|定制|DIY/.test(question))return '在首页点「上传照片试做」，选好商品后可以缩放、拖动照片，再加入购物袋。满意后再下单。'+basics;
 if(/价格|多少|多少钱/.test(question))return products.filter(p=>p.active).map(p=>p.name+' ¥'+p.price/100).join('，')+'。实际优惠以购物袋结算为准。'+basics;
 if(/订单|取货|多久|到哪|自提/.test(question))return '点「我的订单」查看当前进度。待取货后，向店员出示订单详情中的取货码。请不要在对话里发送取货码。'+basics;
 return '';
 }
 const lastQuery="SELECT id,role,body,ts FROM messages WHERE peer=? AND id>? ORDER BY id DESC LIMIT 150";
 async function thread(peer,since=0){
 const logs=await rows(lastQuery,peer,since);
 for(const [i,m] of logs.entries())if(m.role==='pending'&&m.ts<now()-35){
 const a=substitute(logs.slice(i+1).find(t=>t.role==='user')?.body||'');
 m.role=a?'faq':'guide';m.body=a||'暂时无法接通 AI，问题已转给店员，请保留这个页面。';
 await sql("UPDATE messages SET role=?,body=? WHERE id=? AND role='pending'",m.role,m.body,m.id).run()
 }
 const waiting=['manual','guide'].includes(logs.find(m=>!['activity','order'].includes(m.role))?.role);
 return {messages:logs.reverse().filter(m=>staff||!['activity','order'].includes(m.role)),waiting}
 }
 if(route==='thread'||route==='reply'){
 const peer=staff?data.peer:me;check(/^[0-9a-f]{32}$/.test(peer));
 if(route==='reply'){
 check(staff,'仅限商家',403);
 check(await one('SELECT id FROM messages WHERE peer=? LIMIT 1',peer),'没有该顾客');
 await add(peer,'staff',txt(data.body,400,true),'staff-'+nonce()).run()
 }
 return json(await thread(peer,staff?0:int(data.since||0,0,Number.MAX_SAFE_INTEGER)))
 }
 const mine=async()=> (await rows('SELECT doc FROM orders WHERE peer=? ORDER BY created DESC, rowid DESC',me)).map(o=>JSON.parse(o.doc));
 const readOrder=async id=>{
 const r=await one('SELECT doc,peer FROM orders WHERE id=?',txt(id,32,true));
 check(r&&(staff||r.peer===me),'未找到这个订单',404);return JSON.parse(r.doc)
 };
 // Concurrent writes must advance the same shop revision. A failed guard rolls the whole D1 batch back.
 async function commit(...actions){
 const guard=sql('UPDATE shop SET doc=CASE WHEN rev=? THEN ? ELSE NULL END,rev=rev+1 WHERE id=1',snapshot.rev,compact({shop,products}));
 try{await db.batch([guard,...actions])}catch{fail('库存或订单有更新，请刷新后重试',409)}
 }
 if(!staff&&['catalog','orders'].includes(route)){
 const list=await mine(),perks=benefit(list,shop);
 return json(route==='orders'?{orders:list.map(o=>clean(o,false)),perks}:{shop,products,perks})
 }
 if(route==='activity'&&!staff){
 await limit(me+'a',70,600);await limit('cart',1500,3600);
 await add(me,'activity','加入购物袋 · '+products[int(data.pid,0,2)].name,'cart-'+nonce()).run();
 return json({saved:true})
 }
 if(route==='ask'&&!staff){
 const key=nonce(),body=txt(data.body,400,true);
 if(await one('SELECT id FROM messages WHERE peer=? AND request=?',me,key))return json(await thread(me));
 await Promise.all([limit(me+'u',14,60),limit('all-chat',500,3600)]);
 const prior=await thread(me);
 const manual=body==='转人工'||prior.waiting;

 const saved=await add(me,manual?'manual':'user',body,key).run();

 if(!saved.meta.changes||manual)return json(await thread(me));
 let role='ai',out,service='ready';
 try{
 await Promise.all([limit('ai',120,3600),limit(me+'ai',35,3600)]);
 out=await answer({shop,products,status:(await mine()).slice(0,3).map(o=>states[o.state]),messages:[...prior.messages,{role:'user',body}]},env.SAIG_API_KEY)
 }catch(err){
 service=/^(config|empty|upstream_\d+)$/.test(err.message)?err.message:err.http===429?'limited':err.name==='TimeoutError'?'timeout':err.name==='SyntaxError'?'format':/dns|resolve/i.test(err.message)?'dns':/ssl|tls|certificate/i.test(err.message)?'tls':/not allowed|restricted|denied|blocked/i.test(err.message)?'restricted':'connection';
 const faq=substitute(body);
 if(faq){role='faq';out=faq}
 else{role='guide';out='AI 暂时无法回复，已转人工。可在「我的订单」查看进度和自提信息。'}
 }
 await sql("INSERT OR IGNORE INTO messages(peer,request,role,ts,body) SELECT ?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM messages WHERE peer=? AND id>? AND role IN ('manual','staff'))",me,'ai-'+key,role,now(),out,me,saved.meta.last_row_id).run();
 return json({...await thread(me),service})
 }
 if(route==='one')return json(clean(await readOrder(data.id),staff,true));
 if(route==='art'){
 const item=txt(data.item,52,true);const [oid]=item.split('_');const order=await readOrder(oid);
 check(order.items.some(it=>it.id===item),'未找到图稿');
 const side=data.side||'front';check(['front','back'].includes(side));
 const img=await bucket.get(order.path+'/'+item+'/'+side);
 check(img,'没有这一面',404);return new Response(img.body,{headers:{...headers,'Content-Type':'image/jpeg'}})
 }
 if(route==='create'&&!staff){
 const key=nonce();
 const duplicate=async()=>await one('SELECT id FROM orders WHERE peer=? AND request=?',me,key);
 const prev=await duplicate();if(prev)return json({...prev,again:true});
 await limit(me+'o',8,3600);await limit('orders',120,3600);
 check(shop.active,'门店暂停接单，作品保存在购物袋');
 check(shop.rev===data.cfg,'门店信息已更新，请重新核对');
 const buyer=txt(data.buyer,20,true),note=txt(data.note||'',150);
 check(data.ok===true&&Array.isArray(data.items)&&data.items.length>=1&&data.items.length<=8,'请确认图稿和素材授权');
 const items=[],files=[],orderId='JY'+new Date(Date.now()+28800000).toISOString().slice(2,10).replaceAll('-','')+uuid().slice(0,10).toUpperCase();
 const directory='designs/'+uuid();let total=0;
 for(const line of data.items){
 const pid=int(line.pid,0,2),qty=int(line.qty,1,30),p=products[pid];
 check(p.active&&qty<=p.stock&&p.price===line.price&&p.rev===line.rev,'库存或商品有变化，请重新核对');
 p.stock-=qty;total+=p.price*qty;
 const [w,height]=sizes[pid],id=orderId+'_'+items.length;
 jpeg(line.thumb,228,Math.round(228*height/w),140000);
 files.push([directory+'/'+id+'/front',jpeg(line.front,w,height,6300000)]);if(!pid)files.push([directory+'/'+id+'/back',jpeg(line.back,w,height,3500000)]);
 items.push({id,pid,qty,name:p.name,title:txt(line.title,42,true),price:p.price,details:txt(line.details||'',180),thumb:line.thumb})
 }
 const perk=benefit(await mine(),shop),discount=Math.min(perk.amount,total-1);
 check(total===data.total&&discount===data.discount&&perk.offer===data.offer,'优惠有变化，请重新核对金额');
 const ts=now(),code=String(crypto.getRandomValues(new Uint32Array(1))[0]%1000000).padStart(6,'0');
 const o={id:orderId,peer:me,created:ts,updated:ts,buyer,note,total,discount,offer:perk.offer,state:0,code,eta:ts+shop.eta*60,internal:'',pickup:{place:shop.place,hours:shop.hours,message:shop.message},items,history:[{ts,state:0,what:'已提交，等待门店确认'}],path:directory};
 const uploaded=await Promise.allSettled(files.map(([k,v])=>bucket.put(k,v,{httpMetadata:{contentType:'image/jpeg'}})));
 try{
 check(uploaded.every(a=>a.status==='fulfilled'),'定稿上传失败，请重新提交',503);
 await commit(sql('INSERT INTO orders VALUES(?,?,?,?,?)',orderId,me,key,ts,compact(o)),add(me,'order','已下单 · '+orderId))
 }catch(e){
 const existing=await duplicate();
 if(existing?.id!==orderId)await bucket.delete(files.map(f=>f[0])).catch(()=>{});
 if(existing)return json({...existing,again:true});throw e
 }
 return json({id:orderId})
 }
 if(route==='status'){
 const o=await readOrder(data.id),from=o.state,n=int(data.next,1,5);
 check(from===data.from&&from<4&&((staff&&(n===from+1||n===5))||(!staff&&from===0&&n===5)),'订单状态已更新，或无权修改');
 let what=states[n];
 if(n===5){what=staff?'门店取消 · '+txt(data.reason,100,true):'顾客在接单前取消';for(const item of o.items)products[item.pid].stock+=item.qty}
 if(n===1){o.eta=now()+int(data.minutes,1,10080)*60;what='门店已接单，预计 '+data.minutes+' 分钟可取'}
 if(n===3)what='已备好，请凭取货码到店自提';
 if(n===4){await limit('redeem'+o.id,15,600);check(data.code===o.code,'取货码不匹配，请核对顾客订单页');check(data.paid===true,'请确认收款');what='已核销，门店确认收款'}
 o.updated=now();o.state=n;o.history.push({ts:o.updated,state:n,what});
 await commit(sql('UPDATE orders SET doc=? WHERE id=?',compact(o),o.id),add(o.peer,'order',o.id+' · '+what));
 return json(clean(o,staff,true))
 }
 check(staff,'仅限商家',403);
 if(route==='manager'){
  await limit('manager-ai',100,3600);
  check(data.kind==='brief'||data.kind==='draft','请重新选择店助功能');
  const kind=data.kind,ctx={kind,shop,products};
  if(kind==='draft'){
   const peer=txt(data.peer,32,true);check(/^[a-f0-9]{32}$/.test(peer));
   ctx.messages=(await thread(peer)).messages;
   check(ctx.messages.some(m=>['user','manual'].includes(m.role)),'这位顾客还没有提问');
   ctx.status=(await rows("SELECT json_extract(doc,'$.state') AS state FROM orders WHERE peer=? ORDER BY created DESC LIMIT 3",peer)).map(t=>states[t.state])
  }else{
   ctx.prompt=txt(data.prompt,240,true);
   const start=Math.floor((now()+28800)/86400)*86400-28800;
   const stats=await rows("SELECT created,json_extract(doc,'$.state') AS state,json_extract(doc,'$.eta') AS eta,json_extract(doc,'$.updated') AS updated,json_extract(doc,'$.total')-json_extract(doc,'$.discount') AS amount FROM orders");
   const waiting=await one("SELECT COUNT(*) AS n FROM messages WHERE id IN (SELECT MAX(id) FROM messages WHERE role NOT IN ('activity','order') GROUP BY peer) AND role IN ('manual','guide','pending')");
   ctx.metrics={states:states.map((_,i)=>stats.filter(s=>s.state===i).length),today:stats.filter(s=>s.created>=start).length,revenue:stats.filter(s=>s.state===4&&s.updated>=start).reduce((a,t)=>a+t.amount,0),late:stats.filter(s=>[1,2].includes(s.state)&&s.eta<now()).length,waiting:waiting.n}
  }
  try{return json({answer:await answer(ctx,env.SAIG_API_KEY),model:'deepseek-v4.1-flash-1214'})}
  catch{fail('AI 店助暂时无法连接，可直接使用快捷操作。',503)}
 }
 if(route==='dashboard'){
 const recent=(await rows("SELECT id,peer,role,ts,body FROM messages ORDER BY id DESC LIMIT 60")).reverse();
 const list=await rows("SELECT peer, id,ts,role,substr(body,1,100) AS body,(SELECT m.role FROM messages m WHERE m.peer=t.peer AND m.role NOT IN ('activity','order') ORDER BY id DESC LIMIT 1) AS live FROM messages t WHERE id IN (SELECT MAX(id) FROM messages GROUP BY peer) ORDER BY id DESC LIMIT 500");
 const threads=list.map(t=>({...t,...(t.role==='pending'&&t.ts<now()-35?{role:'guide',body:'AI 暂不可用，顾客在等店员回复'}:{}),waiting:['manual','guide','pending'].includes(t.live)})).sort((a,b)=>Number(b.waiting)-Number(a.waiting));
 const orders=(await rows("SELECT json_remove(doc,'$.items[0].thumb','$.items[1].thumb','$.items[2].thumb','$.items[3].thumb','$.items[4].thumb','$.items[5].thumb','$.items[6].thumb','$.items[7].thumb') AS doc FROM orders ORDER BY created DESC, rowid DESC")).map(r=>clean(JSON.parse(r.doc),true));
 return json({shop,products,now:now(),orders,threads,recent})
 }
 if(route==='memo'){
 const o=await readOrder(data.id);check(o.internal===data.old,'备注已更新，请重新打开');
 o.internal=txt(data.memo,240);await commit(sql('UPDATE orders SET doc=? WHERE id=?',compact(o),o.id));return json({saved:true})
 }
 if(route==='settings'){
 check(shop.rev===data.rev,'设置已更新，请刷新');
 Object.assign(shop,{active:bool(data.active),place:txt(data.place,75,true),hours:txt(data.hours,48,true),message:txt(data.message,140,true),eta:int(data.eta,1,10080),first:int(data.first,0,100000),bonus:int(data.bonus,0,100000),rev:shop.rev+1});
 await commit();return json(shop)
 }
 if(route==='product'){
 const p=products[int(data.id,0,2)];check(p.rev===data.rev&&p.stock===data.was,'库存已更新，请刷新');
 Object.assign(p,{name:txt(data.name,16,true),sub:txt(data.sub,80,true),price:int(data.price,1,9999999),stock:int(data.stock,0,999999),active:Number(bool(data.active)),rev:p.rev+1});await commit();return json({saved:true})
 }
 fail('未知请求',404)
 }catch(e){
 if(!e.http)console.error('retail_request_failed',e.name);
 return json({error:e.http?e.message:'门店暂时没有连上，请稍候重试'},e.http||503)
 }
}

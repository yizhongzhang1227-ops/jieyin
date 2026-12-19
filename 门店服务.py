#!/usr/bin/env python3
"""街印门店。两个独立端口，单机 SQLite，默认仅回环地址。"""
import hashlib,subprocess,shutil
import os, sys, json, sqlite3, threading, secrets, time, socket, re, base64, math, argparse, ipaddress, mimetypes, traceback, io
from pathlib import Path
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlsplit
from contextlib import contextmanager
ROOT=Path(__file__).resolve().parent
WEB=ROOT/'store'
from build import painter
PAINTER=painter()
os.umask(0o077)
DB=Path(os.environ.get('JIEYIN_DATA', str(Path.home()/'Library/Application Support/JieyinLocal/v1'))).expanduser().resolve()
DB.mkdir(exist_ok=True,parents=True)
DBFILE=DB/'store.sqlite'
STATES=['待接单','已接单','制作中','待取货','已完成','已取消']
DEFAULTS=dict(name='街印',place='武汉 · 江岸区｜演示自提点',hours='10:00 – 18:00',eta=45,active=True,first=300,bonus=500,message='取货时出示取货码，现场结算。',rev=1)
SIZES=[(148,100),(240,280),(60,60)]
class Error(Exception): pass
def need(ok,reason):
 if not ok: raise Error(reason)
def text(x,n=50,req=False):
 need(isinstance(x,str) and len(x.strip())<=n and (not req or x.strip()),'请检查文字是否为空或超长')
 return x.strip()
def integer(x,a,b):
 need(type(x)==int and a<=x<=b,'请检查数量、价格或时间范围')
 return x
def boolean(x):
 need(type(x)==bool,'选项有误')
 return x
@contextmanager
def open_db(write=False):
 d=sqlite3.connect(str(DBFILE),timeout=15);d.row_factory=sqlite3.Row
 try:
  d.execute('PRAGMA foreign_keys=ON');d.execute('BEGIN IMMEDIATE' if write else 'BEGIN')
  yield d
  d.commit()
 except: d.rollback();raise
 finally:d.close()
def init():
 with open_db(True) as d:
  d.executescript("""
  CREATE TABLE IF NOT EXISTS shop (k INTEGER PRIMARY KEY,v TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY,name TEXT NOT NULL,sub TEXT NOT NULL,price INTEGER,stock INTEGER,active INTEGER,rev INTEGER DEFAULT 1);
  CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY,visitor TEXT,request TEXT,created INTEGER,updated INTEGER,buyer TEXT,note TEXT,total INTEGER,discount INTEGER,offer TEXT,state INTEGER,code TEXT,eta INTEGER,internal TEXT,pickup TEXT,UNIQUE(visitor,request));
  CREATE INDEX IF NOT EXISTS mine ON orders(visitor,created);
  CREATE TABLE IF NOT EXISTS items(id INTEGER PRIMARY KEY,ord TEXT REFERENCES orders(id),pid INTEGER,name TEXT,title TEXT,price INTEGER,qty INTEGER,details TEXT,thumb TEXT,front BLOB,back BLOB);
  CREATE INDEX IF NOT EXISTS items_ord ON items(ord);
  CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY,peer TEXT,request TEXT,role TEXT,ts INTEGER,body TEXT,UNIQUE(peer,request));
  CREATE INDEX IF NOT EXISTS chatlog ON messages(peer,id);
  CREATE TABLE IF NOT EXISTS history(id INTEGER PRIMARY KEY,ord TEXT,ts INTEGER,state INTEGER,what TEXT);
  """)
  d.execute('INSERT OR IGNORE INTO shop VALUES (1,?)',(json.dumps(DEFAULTS),))
  d.executemany('INSERT OR IGNORE INTO products(id,name,sub,price,stock,active) VALUES(?,?,?,?,?,1)',[
   (0,'双面明信片','148 × 100 mm · 背面留给手写',1200,120),(1,'棉帆布袋','350 × 400 mm · 正面印花',4900,48),(2,'开瓶器冰箱贴','磁吸背板 · 金属撬口 · 60 × 60 mm 定制面',1900,90)])
def settings(d):
 return json.loads(d.execute('SELECT v FROM shop WHERE k=1').fetchone()[0])
def products(d):
 return [dict(r) for r in d.execute('SELECT * FROM products ORDER BY id')]
def perks(d,visitor,s):
 rows=d.execute('SELECT count(*),sum(state=4),sum(offer="bonus") FROM orders WHERE visitor=? AND state!=5',(visitor,)).fetchone()
 done=rows[1] or 0;left=max(0,done//3-(rows[2] or 0))
 key='first' if rows[0]==0 and s['first']>0 else ('bonus' if left and s['bonus']>0 else '')
 return dict(completed=done,available=left,offer=key,amount=s.get(key,0))
def orderinfo(d,row,merchant,full=True):
 obj=dict(row);obj.pop('visitor');obj.pop('request')
 if not merchant:obj.pop('internal')
 else:obj.pop('code');obj['peer']=identity(row['visitor'])
 cols='id,pid,name,title,price,qty,details'+(',thumb' if full else '')
 obj['items']=[dict(x) for x in d.execute('SELECT '+cols+' FROM items WHERE ord=? ORDER BY id',(obj['id'],))]
 obj['pickup']=json.loads(obj['pickup'])
 if full:obj['history']=[dict(x) for x in d.execute('SELECT ts,state,what FROM history WHERE ord=? ORDER BY id',(obj['id'],))]
 return obj
def find(d,oid,visitor,merchant):
 r=d.execute('SELECT * FROM orders WHERE id=?',(text(oid,26,True),)).fetchone()
 need(r and (merchant or r['visitor']==visitor),'未找到这个订单')
 return r
def jpg(src,w,h,limit):
 # 浏览器重绘后再发图，仅接受与商品匹配的基线或渐进式 JPEG。
 need(isinstance(src,str) and src.startswith('data:image/jpeg;base64,') and len(src)<limit*1.4,'请重新生成定稿')
 try:data=base64.b64decode(src.split(',',1)[1],validate=True)
 except Exception:raise Error('图片内容无效')
 need(300<len(data)<=limit and data[:2]==b'\xff\xd8' and data[-2:]==b'\xff\xd9','图像格式或大小有误')
 i=2
 while i+9<len(data) and data[i]==255:
  code=data[i+1];j=int.from_bytes(data[i+2:i+4],'big')
  if code in (192,193,194):
   need(int.from_bytes(data[i+5:i+7],'big')==h and int.from_bytes(data[i+7:i+9],'big')==w,'稿件尺寸已改变，请重新加入购物袋')
   return data
  if j<2:break
  i+=2+j
 raise Error('无法读取图片尺寸')
def event(d,oid,state,name):
 d.execute('INSERT INTO history(ord,ts,state,what) VALUES(?,?,?,?)',(oid,int(time.time()),state,name))
def create(d,p,person):
 key=text(p['request'],72,True)
 prev=d.execute('SELECT id FROM orders WHERE visitor=? AND request=?',(person,key)).fetchone()
 if prev:return dict(id=prev[0],again=True)
 cfg=settings(d);need(cfg['active'],'门店暂停接单，作品已保存在购物袋')
 buyer=text(p['buyer'],20,True);note=text(p.get('note',''),150)
 need(p['ok'] is True,'请确认图稿和素材使用权')
 need(type(p['items'])==list and 1<=len(p['items'])<=8,'每单可放 1 至 8 种设计')
 lines=[];total=0
 need(p.get('cfg')==cfg['rev'],'门店信息已更新，请核对后重新下单')
 for line in p['items']:
  n=integer(line['pid'],0,2);q=integer(line['qty'],1,30)
  item=d.execute('SELECT * FROM products WHERE id=?',(n,)).fetchone()
  need(item['active'] and q<=item['stock'],item['name']+' 已售罄或库存不足')
  need(item['price']==line['price'] and item['rev']==line['rev'],'商品已更新，请核对后再下单')
  w,h=[round(x*300/25.4) for x in SIZES[n]]
  front=jpg(line['front'],w,h,6300000);back=jpg(line.get('back'),w,h,3500000) if n==0 else None
  thumb=line['thumb'];jpg(thumb,228,round(228*h/w),140000)
  d.execute('UPDATE products SET stock=stock-? WHERE id=?',(q,n))
  lines.append((n,item['name'],text(line['title'],42,True),item['price'],q,text(line.get('details',''),180),thumb,front,back))
  total+=item['price']*q
 benefit=perks(d,person,cfg);discount=min(benefit['amount'],max(0,total-1))
 need(total==p['total'] and p['discount']==discount and p.get('offer')==benefit['offer'],'优惠已变化，请重新确认金额')
 now=int(time.time());oid='JY'+time.strftime('%y%m%d')+secrets.token_hex(3).upper()
 pickup=json.dumps(dict(place=cfg['place'],hours=cfg['hours'],message=cfg['message']))
 d.execute('INSERT INTO orders VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',(oid,person,key,now,now,buyer,note,total,discount,benefit['offer'],0,f'{secrets.randbelow(1000000):06d}',now+cfg['eta']*60,'',pickup))
 d.executemany('INSERT INTO items(ord,pid,name,title,price,qty,details,thumb,front,back) VALUES (?,?,?,?,?,?,?,?,?,?)',[(oid,*l) for l in lines])
 post(d,identity(person),'order','已下单 · '+oid)
 event(d,oid,0,'已提交，等待门店确认');return dict(id=oid)
def identity(user):
 return hashlib.sha256(user.encode()).hexdigest()[:32]
def post(d,peer,role,body,key=None):
 return d.execute('INSERT OR IGNORE INTO messages(peer,request,role,ts,body) VALUES(?,?,?,?,?)',(peer,key or secrets.token_hex(24),role,int(time.time()),body))
def thread(d,peer,admin,since=0):
 rows=[dict(x) for x in d.execute('SELECT id,role,ts,body FROM messages WHERE peer=? AND id>? ORDER BY id DESC LIMIT 150',(peer,since))]
 chat=[x for x in rows if x['role'] not in ('activity','order')]
 return dict(messages=list(reversed(rows if admin else chat)),waiting=bool(chat and chat[0]['role'] in ('manual','guide')))
def inbox(d):
 return [dict(row,waiting=row['live'] in ('manual','guide')) for row in d.execute("""SELECT peer,id,role,substr(body,1,100) AS body,ts,
  (SELECT m.role FROM messages m WHERE m.peer=t.peer AND m.role NOT IN ('activity','order') ORDER BY id DESC LIMIT 1) AS live
  FROM messages t WHERE id IN (SELECT MAX(id) FROM messages GROUP BY peer) ORDER BY live IN ('manual','guide') DESC,id DESC""")]
def support(route,data,user,admin):
 peer=text(data.get('peer'),32,True) if admin else identity(user)
 need(re.fullmatch('[a-f0-9]{32}',peer),'请重新打开会话')
 if route=='thread':
  with open_db() as d:return thread(d,peer,admin,integer(data.get('since',0),0,2**53-1))
 key=text(data['request'],72,True);need(re.fullmatch('[a-f0-9]{16,72}',key),'请重新发送')
 with open_db(True) as d:
  if route=='reply':
   need(admin,'仅限店员')
   need(d.execute('SELECT 1 FROM messages WHERE peer=? LIMIT 1',(peer,)).fetchone() or any(identity(r[0])==peer for r in d.execute('SELECT DISTINCT visitor FROM orders')),'请重新打开顾客记录')
   post(d,peer,'staff',text(data['body'],400,True),'staff-'+key)
   return thread(d,peer,True)
  need(not admin,'仅限顾客')
  recent=d.execute('SELECT count(*) FROM messages WHERE peer=? AND ts>?',(peer,int(time.time())-60)).fetchone()[0]
  need(recent<45,'操作频繁，请稍后再试')
  if route=='activity':
   item=products(d)[integer(data['pid'],0,2)]
   post(d,peer,'activity','加入购物袋 · '+item['name'],'cart-'+key);return dict(saved=True)
  body=text(data['body'],400,True);manual=body=='转人工' or thread(d,peer,False)['waiting']
  saved=post(d,peer,'manual' if manual else 'user',body,key)
  if not saved.rowcount or manual:return thread(d,peer,False)
  mid=saved.lastrowid
  context=dict(shop=settings(d),products=products(d),status=[STATES[x[0]] for x in d.execute('SELECT state FROM orders WHERE visitor=? ORDER BY rowid DESC LIMIT 3',(user,))],messages=thread(d,peer,False)['messages'])
  available=d.execute("SELECT count(*) FROM messages WHERE role='user' AND ts>?",(int(time.time())-3600,)).fetchone()[0]<=120
 # Commit the question before contacting the model. A slow connection never holds the store write lock.
 try:
  if not available:raise RuntimeError()
  out=model_answer(context)
  role='ai'
 except Exception:
  out='AI 暂时无法回复，问题已转给店员。可先在「我的订单」查看进度和自提信息。';role='guide'
 with open_db(True) as d:
  if not d.execute("SELECT id FROM messages WHERE peer=? AND id>? AND role IN ('staff','manual') LIMIT 1",(peer,mid)).fetchone():post(d,peer,role,out,'ai-'+key)
  return thread(d,peer,False)


def model_answer(context):
  exe=shutil.which('node') if os.getenv('SAIG_API_KEY') else None
  if not exe:raise RuntimeError()
  r=subprocess.run([exe,str(ROOT/'chat-local.mjs')],input=json.dumps(context).encode(),capture_output=True,timeout=26,check=True)
  out=r.stdout.decode().strip()[:650]
  if not out:raise RuntimeError()
  return out

def changes(d,since):
 return [dict(r) for r in d.execute('SELECT id,peer,role,body,ts FROM messages WHERE id>? ORDER BY id LIMIT 80',(integer(since,0,2**53-1),))]
def manage(data):
 kind=data.get('kind')
 need(kind in ('brief','draft'),'请重新选择店助功能')
 with open_db() as d:
  ctx=dict(kind=kind,shop=settings(d),products=products(d))
  if kind=='draft':
   peer=text(data['peer'],32,True)
   need(re.fullmatch('[a-f0-9]{32}',peer),'会话标识有误')
   ctx['messages']=thread(d,peer,True)['messages']
   need(any(m['role'] in ('user','manual') for m in ctx['messages']),'这位顾客还没有提问')
   ctx['status']=[STATES[x[1]] for x in d.execute('SELECT visitor,state FROM orders ORDER BY created DESC') if identity(x[0])==peer][:3]
  else:
   ctx['prompt']=text(data['prompt'],240,True)
   stamp=int(time.time());today=(stamp+28800)//86400*86400-28800
   stats=d.execute('SELECT state,eta,created,updated,total-discount AS amount FROM orders').fetchall()
   ctx['metrics']=dict(states=[sum(x['state']==i for x in stats) for i in range(6)],today=sum(x['created']>=today for x in stats),revenue=sum(x['amount'] for x in stats if x['updated']>=today and x['state']==4),late=sum(x['state'] in (1,2) and x['eta']<stamp for x in stats),waiting=sum(t['waiting'] for t in inbox(d)))
 try:return dict(answer=model_answer(ctx),model='deepseek-v4.1-flash-1214')
 except Exception:raise Error('AI 店助暂时无法连接，可直接使用快捷操作。')

def handler(url,data,user,admin):
 if url in ('manager','changes'):
  need(admin,'请在商家端操作')
  if url=='manager':return manage(data)
  with open_db() as d:return dict(messages=changes(d,data['since']))
 if url in ['thread','reply','ask','activity']:return support(url,data,user,admin)
 with open_db(url not in ['catalog','orders','one','art','dashboard']) as d:
  cfg=settings(d)
  if url=='catalog':return dict(shop=cfg,products=products(d),perks=perks(d,user,cfg))
  if url=='orders':
   return dict(orders=[orderinfo(d,r,False,False) for r in d.execute('SELECT * FROM orders WHERE visitor=? ORDER BY rowid DESC',(user,))],perks=perks(d,user,cfg))
  if url=='one':return orderinfo(d,find(d,data['id'],user,admin),admin)
  if url=='art':
   row=d.execute('SELECT * FROM items WHERE id=?',(integer(data['item'],1,1000000000),)).fetchone()
   need(row,'未找到图稿');find(d,row['ord'],user,admin)
   side=data.get('side','front');need(side in ('front','back') and row[side],'没有这一面');return row[side]
  if url=='create' and not admin:return create(d,data,user)
  if url=='status':
   row=find(d,data['id'],user,admin);cur=row['state'];n=integer(data['next'],1,5)
   need(cur==data['from'] and cur not in (4,5),'订单状态已更新，请刷新')
   need((admin and n in (cur+1,5)) or (not admin and cur==0 and n==5),'当前不能进行此操作')
   why=STATES[n];eta=row['eta']
   if n==5:
    why='门店取消 · '+text(data.get('reason',''),100,True) if admin else '顾客在接单前取消'
    for item in d.execute('SELECT pid,qty FROM items WHERE ord=?',(row['id'],)):
     d.execute('UPDATE products SET stock=stock+? WHERE id=?',(item['qty'],item['pid']))
   elif n==1:
    eta=int(time.time())+integer(data['minutes'],1,10080)*60
    why='门店已接单，预计 '+time.strftime('%m月%d日 %H:%M',time.localtime(eta))+' 可取'
   elif n==3:why='已备好，请凭取货码到店自提'
   elif n==4:
    need(text(data.get('code',''),6)==row['code'],'取货码不匹配，请核对顾客订单页')
    need(data.get('paid') is True,'请先确认已到店收款')
    why='已核销，门店确认收款'
   d.execute('UPDATE orders SET state=?,eta=?,updated=? WHERE id=?',(n,eta,int(time.time()),row['id']))
   post(d,identity(row['visitor']),'order',row['id']+' · '+why)
   event(d,row['id'],n,why);return orderinfo(d,find(d,row['id'],user,admin),admin)
  need(admin,'请在门店电脑操作')
  if url=='dashboard':
   return dict(shop=cfg,products=products(d),threads=inbox(d),recent=list(reversed([dict(r) for r in d.execute('SELECT id,peer,role,ts,body FROM messages ORDER BY id DESC LIMIT 60')])),now=int(time.time()),orders=[orderinfo(d,r,True,False) for r in d.execute('SELECT * FROM orders ORDER BY rowid DESC')])
  if url=='memo':
   row=find(d,data['id'],user,True);v=text(data['memo'],240)
   need(row['internal']==data['old'],'备注已更新，请重新打开订单')
   d.execute('UPDATE orders SET internal=? WHERE id=?',(v,row['id']));return dict(saved=True)
  if url=='settings':
   need(cfg['rev']==data['rev'],'设置已有更新，请刷新后重试')
   cfg.update({k:text(data[k],n,True) for k,n in [('place',75),('hours',48),('message',140)]})
   cfg.update(active=boolean(data['active']),eta=integer(data['eta'],1,10080),first=integer(data['first'],0,100000),bonus=integer(data['bonus'],0,100000),rev=cfg['rev']+1)
   d.execute('UPDATE shop SET v=? WHERE k=1',(json.dumps(cfg),));return cfg
  if url=='product':
   n=integer(data['id'],0,2);r=d.execute('SELECT * FROM products WHERE id=?',(n,)).fetchone()
   need(r['rev']==data['rev'] and r['stock']==data['was'],'库存或商品已有变动，请刷新后再调整')
   d.execute('UPDATE products SET name=?,sub=?,price=?,stock=?,active=?,rev=rev+1 WHERE id=?',(text(data['name'],16,True),text(data['sub'],80,True),integer(data['price'],1,9999999),integer(data['stock'],0,999999),boolean(data['active']),n))
   return dict(saved=True)
  raise Error('未知操作')
class HTTP(ThreadingHTTPServer):
 request_queue_size=64
 allow_reuse_address=True
 daemon_threads=True
class Site(BaseHTTPRequestHandler):
 def log_message(self,*a):pass
 def send(self,x,typ='application/json; charset=utf-8',status=200,cache=False):
  if not isinstance(x,bytes):x=json.dumps(x,ensure_ascii=False).encode()
  self.send_response(status);self.send_header('Content-Type',typ);self.send_header('Content-Length',str(len(x)))
  self.send_header('Cache-Control','public, max-age=3600' if cache else 'no-store')
  self.send_header('X-Content-Type-Options','nosniff');self.send_header('Referrer-Policy','no-referrer')
  self.send_header('Content-Security-Policy',"default-src 'self'; connect-src 'self'; img-src 'self' data: blob:; media-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'")
  self.end_headers()
  try:self.wfile.write(x)
  except (BrokenPipeError,ConnectionResetError):pass
 def valid(self):
  host=self.headers.get('Host','')
  return host in self.server.hosts and self.headers.get('Origin','http://'+host)=='http://'+host
 def do_GET(self):
  if not self.valid():return self.send({},status=403)
  path=urlsplit(self.path).path
  role='desk' if self.server.admin else 'shop'
  if path=='/ping':return self.send({'id':'jieyin-retail-20261219','role':role,'pid':os.getpid() if self.server.admin else None})
  target=role+'.html' if path in ('/','/'+role+'.html') else path[1:]
  if target=='painter.js':return self.send(PAINTER,'text/javascript; charset=utf-8')
  if target not in {role+'.html',role+'.js',role+'.css','ui.css','shared.js','painter.js','sw.js'} and not re.fullmatch(r'assets/[a-zA-Z0-9_.-]+\.(?:png|jpg|webp|svg|wav)',target):
   return self.send({},status=404)
  file=WEB/target
  if not file.is_file():return self.send({},status=404)
  typ=mimetypes.guess_type(str(file))[0] or 'application/octet-stream'
  return self.send(file.read_bytes(),typ,cache=target.startswith('assets/'))
 def stream(self,since):
  cursor=integer(since,0,2**53-1)
  self.send_response(200);self.send_header('Content-Type','text/event-stream; charset=utf-8')
  self.send_header('Cache-Control','private, no-store, no-transform');self.send_header('Connection','close');self.end_headers()
  try:
   for n in range(48):
    with open_db() as d:msgs=changes(d,cursor)
    if msgs or n%8==0:
     if msgs:cursor=msgs[-1]['id']
     frame='data: '+json.dumps(dict(messages=msgs,at=int(time.time())),ensure_ascii=False)+'\n\n'
     self.wfile.write(frame.encode());self.wfile.flush()
    if len(msgs)<80:time.sleep(.4)
  except (BrokenPipeError,ConnectionResetError,OSError):pass
  self.close_connection=True
 def do_POST(self):
  if not self.valid():return self.send({'error':'请使用本机门店入口'},status=403)
  try:
   need(self.headers.get_content_type()=='application/json','请求格式有误')
   n=int(self.headers.get('Content-Length',0));need(0<n<=43000000,'提交内容较大，请分成两单')
   payload=json.loads(self.rfile.read(n));need(isinstance(payload,dict),'参数有误')
   key=self.headers.get('X-Visitor','')
   need(self.server.admin or re.fullmatch('[0-9a-f]{48}',key),'请刷新顾客页面')
   route=urlsplit(self.path).path
   need(route.startswith('/api/'),'地址有误')
   if route=='/api/events' and self.server.admin:return self.stream(payload['since'])
   result=handler(route[5:],payload,key,self.server.admin)
   self.send(result,'image/jpeg' if isinstance(result,bytes) else 'application/json; charset=utf-8')
  except Error as e:self.send({'error':str(e)},status=400)
  except (KeyError,ValueError,TypeError,IndexError):self.send({'error':'请核对填写内容，重新尝试'},status=400)
  except Exception:
   traceback.print_exc();self.send({'error':'门店服务异常，请刷新后重试'},status=500)
if __name__=='__main__':
 parser=argparse.ArgumentParser()
 parser.add_argument('--phone',help='单独指定局域网门店地址，仅启动顾客端')
 parser.add_argument('--port',type=int,default=18722);args=parser.parse_args()
 init()
 servers=[]
 if args.phone:
  a=ipaddress.ip_address(args.phone)
  if not any(a in ipaddress.ip_network(n) for n in ['192.168.0.0/16','10.0.0.0/8','172.16.0.0/12']):
   raise SystemExit('手机试用只支持私有局域网')
 for adm in ((False,) if args.phone else (False,True)):
  port=args.port+int(adm);addr=args.phone or '127.0.0.1'
  srv=HTTP((addr,port),Site);srv.admin=adm;srv.hosts={addr+':'+str(port)}
  if not args.phone:srv.hosts.add('localhost:'+str(port))
  servers.append(srv)
 for s in servers:threading.Thread(target=s.serve_forever,daemon=True).start()
 if args.phone: print('同网顾客试用 http://'+args.phone+':'+str(args.port)+'  关闭此窗口或按 Control+C 停止共享',flush=True)
 else: print('街印门店已启动，顾客端 http://127.0.0.1:%s/  商家端 http://127.0.0.1:%s/'%(args.port,args.port+1),flush=True)
 try:threading.Event().wait()
 except KeyboardInterrupt:pass
 finally:
  for s in servers:s.shutdown();s.server_close()

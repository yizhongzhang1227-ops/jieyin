#!/usr/bin/env python3
import socket,subprocess,sys,os,time,urllib.request,json,pathlib,signal,html,ipaddress
from pathlib import Path
ROOT=Path(__file__).resolve().parent
os.umask(0o077)
DATA=Path(os.environ.get('JIEYIN_DATA',str(Path.home()/'Library/Application Support/JieyinLocal/v1'))).expanduser().resolve()
DATA.mkdir(parents=True,exist_ok=True)
PORT=int(os.environ.get('JIEYIN_PORT','18722'))
SHOP='http://127.0.0.1:%d/'%PORT
DESK='http://127.0.0.1:%d/'%(PORT+1)
opener=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def read(url):
 try:
  with opener.open(url+'ping',timeout=.8) as r:
   j=json.load(r)
  if j.get('id')=='jieyin-retail-20261219':return j
 except Exception:pass
 return {}
def ready():return read(SHOP).get('role')=='shop' and read(DESK).get('role')=='desk'
def start():
 if not ready():
  with (DATA/'门店服务.log').open('ab') as log:
   proc=subprocess.Popen([sys.executable,'-B','-u',str(ROOT/'门店服务.py'),'--port',str(PORT)],stdout=log,stderr=log,stdin=subprocess.DEVNULL,start_new_session=True,cwd=str(ROOT),close_fds=True)
  for _ in range(80):
   if ready():break
   if proc.poll()!=None:break
   time.sleep(.1)
  if not ready():raise SystemExit('未能启动。请检查两个端口或日志 '+str(DATA/'门店服务.log'))
 print('顾客端  '+SHOP+'\n商家端  '+DESK)
def stop():
 state=read(DESK)
 if state.get('role')!='desk' or not isinstance(state.get('pid'),int):print('本机门店未在运行。');return
 os.kill(state['pid'],signal.SIGINT)
 for _ in range(50):
  if not read(DESK):break
  time.sleep(.1)
 print('本机双端已停止。保存的订单和设计没有删除。若开启同网试用，请另关闭其终端窗口。')
def interfaces():
 ips=[]
 for device in ['en0','en1','en2','en3','en4','en5','en6','en7','en8']:
  ip=subprocess.run(['/usr/sbin/ipconfig','getifaddr',device],capture_output=True,text=True).stdout.strip()
  try:addr=ipaddress.ip_address(ip)
  except ValueError:continue
  if any(addr in ipaddress.ip_network(n) for n in ['10.0.0.0/8','192.168.0.0/16','172.16.0.0/12']) and ip not in ips:ips.append(ip)
 return ips
def qr(url):
 out=DATA/'顾客扫码.html'
 js=(ROOT/'二维码.js').read_text()
 out.write_text('''<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>扫码定制 · 街印</title><style>body{background:#f8f2e5;color:#154439;font:18px/1.7 -apple-system,sans-serif;text-align:center;padding:4vh}h1{font:900 48px "Songti SC",serif}#q{display:inline-block;padding:16px;background:white;box-shadow:0 10px 42px #10382611}#q svg{width:min(55vw,370px);height:auto}strong{color:#bd3b26;font-size:21px}</style><h1>街印 · 扫码定制</h1><p>手机和门店电脑请连接同一个可信 Wi-Fi</p><div id="q"></div><p><strong>'''+html.escape(url)+'''</strong><br>请在手机系统浏览器中打开，保留原浏览器查看取货码。</p><script>'''+js+'''\nconst q=qrcode(0,'M');q.addData('''+json.dumps(url)+''');q.make();document.getElementById("q").innerHTML=q.createSvgTag(10,40)</script></html>''')
 return out
def phone():
 ips=interfaces()
 if not ips:raise SystemExit('没有找到可用的私有局域网地址。本机双端仍可使用。')
 if len(ips)>1:
  for i,v in enumerate(ips):print(i+1,v)
  pick=int(input('选与手机同网的地址序号，回车使用第一个。') or '1')
  if pick<1 or pick>len(ips):raise SystemExit('序号错误。')
  ip=ips[pick-1]
 else:ip=ips[0]
 url='http://'+ip+':18732/'
 print('只在可信 Wi-Fi 试用。开启后同网设备可以打开顾客页面、提交订单和图片。商家端仍限本机。HTTP 未加密，请只用演示素材和昵称。')
 if input('输入 Y 再回车，临时开放顾客端 '+url+' 。其他输入退出。').strip().lower()!='y':return
 start()
 proc=subprocess.Popen([sys.executable,'-B','-u',str(ROOT/'门店服务.py'),'--port','18732','--phone',ip])
 try:
  for j in range(50):
   if proc.poll()!=None:raise SystemExit('同网入口未能启动，检查地址和端口。')
   if read(url).get('role')=='shop':break
   time.sleep(.1)
  else:raise SystemExit('同网入口未能启动，请检查本机网络。')
  subprocess.run(['open',str(qr(url))]);proc.wait()
 except KeyboardInterrupt:pass
 finally:
  if proc.poll()==None:proc.terminate()
if __name__=='__main__':
 command=sys.argv[1] if len(sys.argv)>1 else 'both'
 if command=='stop':stop()
 elif command=='phone':phone()
 else:
  start()
  if command in ('both','shop'):subprocess.run(['open',SHOP])
  if command in ('both','desk'):subprocess.run(['open',DESK])

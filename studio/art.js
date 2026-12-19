'use strict';
const $=id=>document.getElementById(id);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const fm=s=>Number(Number(s).toFixed(3)),clamp=(a,b,c)=>Math.min(c,Math.max(a,b)),seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const PI=Math.PI,{sin,cos}=Math;
const cssFont={sans:"'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif",serif:"'Songti SC','STSong','Songti TC','SimSun',serif",line:"'Helvetica Neue','Arial',sans-serif",mono:"'Menlo','Consolas',monospace"};
const mctx=document.createElement('canvas').getContext('2d');
function font(z,f,w){return w+' '+z+'px '+cssFont[f]}
function widthOf(s,z,f,w,ls=0){mctx.font=font(z,f,w);return mctx.measureText(s).width+ls*[...s].length}
function T(s,x,y,z,c,f='sans',w=800,sp=0,a='middle',max=1e5){
 let size=fm(Math.min(z,z*max/Math.max(1,widthOf(s,z,f,w,sp))));
 if(widthOf(s,size,f,w,sp)>max)size=fm((max-sp*[...s].length)/widthOf(s,z,f,w)*z);
 return '<text x="'+fm(x)+'" y="'+fm(y)+'" font-family="'+cssFont[f]+'" font-weight="'+w+'" font-size="'+size+'" letter-spacing="'+sp+'" text-anchor="'+a+'" fill="'+c+'" data-face="'+f+'">'+esc(s)+'</text>'
}
const R=(x,y,w,h,c)=>'<rect x="'+fm(x)+'" y="'+fm(y)+'" width="'+fm(w)+'" height="'+fm(h)+'" fill="'+c+'"/>',
 C=(x,y,r,c,b='none',z=0)=>'<circle cx="'+fm(x)+'" cy="'+fm(y)+'" r="'+fm(r)+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+fm(z)+'"/>',
 D=(d,c,b='none',z=0)=>'<path d="'+d+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+fm(z)+'"/>',
 L=(x,y,x2,y2,c,t=2)=>D('M'+[x,y].map(fm).join(' ')+' L'+[x2,y2].map(fm).join(' '),'none',c,t),
 G=(x,y,s,inner,theta=0,yScale=s)=>{let a=theta*PI/180;return '<g transform="matrix('+[s*cos(a),sin(a)*s,-yScale*sin(a),cos(a)*yScale,x,y].map(fm).join(' ')+')">'+inner+'</g>'};
const layer=(title,inner)=>'<g data-layer="'+esc(title)+'">'+inner+'</g>';
function hash(s){return [...s].reduce((n,k)=>(Math.imul(n,31)+k.codePointAt(0))>>>0,311)}
function rng(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function polar(n,r,f){return seq(n,i=>{let a=i*PI*2/n;return G(r*cos(a),r*sin(a),1,f(i),i*360/n)})}
const products=[['明信片','POSTCARD',148,100],['帆布袋','TOTE PRINT',240,280],['冰箱贴','MAGNET',60,60]];
function burst(x,y,r,c,n=4){let p='';for(let i=0;i<2*n;i++){let a=i*PI/n,r1=i%2?r*.29:r;p+=(i?'L':'M')+fm(x+cos(a)*r1)+' '+fm(y+sin(a)*r1)}return D(p+'Z',c)}
function arch(x,y,w,h,c){let r=w/2;return G(x,y,1,D('M0 '+h+'L0 '+r+'C0 '+.448*r+' '+.448*r+' 0 '+r+' 0C'+1.552*r+' 0 '+w+' '+.448*r+' '+w+' '+r+'L'+w+' '+h+'Z',c))}
function flower(x,y,r,petal,core,ink,count=5,turn=0){
 return G(x,y,r/100,polar(count,0,i=>D('M0 0C14 -29 68 -66 92 -31C103 -16 97 -9 90 0C102 14 102 31 85 40C54 59 11 23 0 0Z',petal)+L(17,0,49,0,ink,2.6))+C(0,0,18,core)+polar(9,22,()=>C(0,0,3.6,core)),turn)
}
function leaf(x,y,s,a,c,k){return G(x,y,s,D('M0 0C10 -25 46 -39 89 -8C57 21 23 23 0 0Z',c)+D('M0 0C23 -7 40 -8 68 -7','none',k,2.8),a)}
function bird(x,y,s,c,angle=0){return G(x,y,s,D('M-39 -15C-21 -17 -7 -9 0 0C11 -11 29 -11 46 -6C28 -6 9 0 -1 11C-8 1 -23 -11 -39 -15Z',c),angle)}
function ferry(x,y,s,bg,ink,hot,sky){
 let z=D('M-221 -34 L-161 -20 L182 -20 L228 -42 L203 0 L-192 0Z',ink)
 +D('M-198 -24L-158 -14L181 -14L212 -28L203 -17L177 -8L-159 -8Z',hot)
 +R(-159,-65,336,44,bg)+R(-162,-68,344,7,ink)+R(-160,-28,340,9,ink)
 +seq(17,i=>R(-151+i*19,-56,14,23,ink))+R(-129,-100,265,32,bg)+R(-133,-105,275,7,ink)+seq(14,i=>R(-123+i*18.5,-94,14,20,ink))
 +R(-32,-144,30,40,hot)+R(-32,-150,30,9,ink)+R(49,-136,54,32,ink)+R(41,-141,69,6,ink)
 +R(57,-130,15,15,bg)+R(80,-130,15,15,bg)+L(110,-105,110,-194,ink,4)+D('M111 -193L162 -181L111 -166Z',hot)
 +L(111,-170,155,-67,ink,2)+L(110,-180,55,-140,ink,2)+seq(6,i=>C(-127+52*i,-43,5,sky));
 return G(x,y,s,z)
}
function fingerprint(s,x,y,w,h,ink){
 return seq(80,i=>{let k=s.sound?.[Math.floor(128*i/80)]??(.2+.66*(.5+.5*sin(i*.45+cos(i*.37)))*(.6+.4*cos(i*.28)));return R(x+i*w/80,y-h*k/2,w/130,Math.max(h*k,2.5),ink)})
}
const catalog=[
 ['黄鹤楼','YELLOW CRANE TOWER','云气','云头随重音变厚，云尾随节奏舒展。',/黄鹤|蛇山|鹤楼/],
 ['武汉长江大桥','YANGTZE RIVER BRIDGE','江流','重音卷起青色浪峰，轻音勾出金色浪沿。',/长江|大桥|渡|轮船|码头|轮渡|江滩/],
 ['巴公房子','BAGONG HOUSE','风吹梧桐','重音点亮窗灯，飘落的叶片沿节奏划过红砖墙。',/巴公|黎黄陂|鄱阳|老街|街角|汉口|红砖|江岸/],
 ['东湖樱花','EAST LAKE SAKURA','落樱','声音牵出一弧落樱，强音处成簇，弱音处散开。',/樱|春日|春天|三月/],
 ['东湖梅花','EAST LAKE PLUM','枝间疏影','轻声处结小花苞，重音处红梅随枝盛开。',/梅|寒冬|雪|冬日/],
 ['沙湖荷花','SHAHU LOTUS','涟漪','水环随重音扩散，近处的荷花随之绽开。',/荷|莲|沙湖|夏日|夏天|盛夏/],
 ['热干面','HOT DRY NOODLES','面香','热气随音量舒卷，碗沿也留下一圈声音的余韵。',/热干|早餐|过早|面条|面馆|芝麻/],
 ['三鲜豆皮','SANXIAN DOUPI','锅气','每个重音托起一缕锅气，留出蛋皮和糯米的层次。',/三鲜|豆皮|糯米/],
 ['面窝','MIANWO','油香','让扬起的蒸汽和散落的芝麻随节奏旋转。',/面窝|油炸|炸圈/]
];
const themes=[['江城画报','CITY PRINT','满版旅行插画'],['圆景小章','ROUND SEAL','圆形取景与刻线'],['汉口邮笺','POSTAGE','复古齿孔与票面']];
const palettes=[
 ['#fff1ce','#10354d','#e64524','#81b5b4','#edac39','#287066','#a42d23'],
 ['#fdebd2','#133e41','#d64a34','#6c95a4','#f1ae52','#246d60','#993e2c'],
 ['#fff0d7','#283c49','#c84a2a','#9fc8ba','#f9aa4c','#2b6249','#842d24'],
 ['#ffeed7','#24394d','#d42e50','#f2999f','#fcbe56','#407763','#9b2f44'],
 ['#fff1dc','#293c41','#d32833','#f88b81','#eaad45','#4a755a','#9a2039'],
 ['#f8f0d2','#063f49','#df4a64','#9abfa3','#e3b446','#257e69','#af3455'],
 ['#fff2d4','#203848','#d84422','#f99e45','#ffc45e','#247252','#87391e'],
 ['#fff1d3','#153d40','#d44a24','#ed9442','#ffca55','#398055','#97371e'],
 ['#fbe8c1','#243f46','#d74524','#eb8b37','#fbbb4b','#2d7255','#914325']
]
function pickSubject(t){return catalog.findIndex(x=>x[4].test(t))}
function subject(s){return s.subject??Math.max(0,pickSubject(s.title))}
function getPal(s,k){let i=subject(s),a=[...(s.classic?palettes[i]:buyer(s).colors)];
 if(s.color===0){a[0]='#fff3d9';a[1]='#263347';a[2]='#eb4c30';a[5]='#486d4a'}
 if(s.color===1||s.color<0&&/晚|暮|星|夜|月/.test(s.title)){a[0]='#f2e3c9';a[1]='#18254b';a[2]=i===3||i===5?'#ee6a7f':'#e75533';a[5]='#2a6869'}
 if(s.color===2){a[0]='#f1efd4';a[1]='#103d3a';a[2]='#cd4451';a[5]='#398963'}
 return a}
function signSamples(s){
 const src=s.sound||[],strength=src.length?(s.strength??68)/100:0;
 let smooth=[];
 for(let i=0;i<33;i++){
 let val=0,sum=0;for(let j=-9;j<=9;j++){let q=Math.exp(-j*j/17);sum+=q;val+=(src[clamp(0,i*4+j,127)]||0)*q}
 smooth.push(val/sum)}
 const low=Math.min(...smooth),hi=Math.max(...smooth),mean=smooth.reduce((a,b)=>a+b,0)/33;
 function raw(t){let a=32*clamp(0,t,1),n=Math.floor(a),u=.5-.5*cos(PI*(a-n));return ((1-u)*smooth[n]+u*smooth[Math.min(32,n+1)]-low)/Math.max(.15,hi-low)}
 function accent(t){let n=0;for(let j=-3;j<=3;j++)n+=raw(t+.015*j);return n/7}
 function segment(i,n){
  const band=src.slice(Math.floor(128*i/n),Math.floor(128*(i+1)/n));
  const m=band.length||1;let rms=0,peak=0,weight=0,sum=0;
  for(let j=0;j<band.length;j++){let v=band[j];rms+=v*v;peak=Math.max(v,peak);sum+=v;weight+=v*j/m}
  return {weight:strength*(.28*peak+.72*Math.sqrt(rms/m)),lean:strength*(weight/(sum||1)-.5)}
 }
 return {raw,segment,accent,pulse:t=>strength*((raw(t-.057)+raw(t+.057)+2*raw(t-.029)+2*raw(t+.029)+3*raw(t))/9-.20+.23*mean),gain:strength,mean}
}
function cut(d,body){let id='ink'+(++svgId);return '<defs><clipPath id="'+id+'">'+D(d,'#000')+'</clipPath></defs><g clip-path="url(#'+id+')" data-mask="'+d+'">'+body+'</g>'}
function ovalPath(x,y,w,h){
 let a=.55228475*w,b=.55228475*h;return 'M'+[x+w,y].map(fm).join(' ')+'C'+[x+w,y+b,x+a,y+h,x,y+h].map(fm).join(' ')+'C'+[x-a,y+h,x-w,y+b,x-w,y].map(fm).join(' ')+'C'+[x-w,y-b,x-a,y-h,x,y-h].map(fm).join(' ')+'C'+[x+a,y-h,x+w,y-b,x+w,y].map(fm).join(' ')+'Z'
}
const E=(x,y,a,b,c,s='none',n=1)=>D(ovalPath(x,y,a,b),c,s,n)
function smoothPath(points,first=true){
 let a=points;let p=(first?'M':'L')+a[0].map(fm).join(' ');
 for(let i=1;i<a.length;i++){
   let l=a[i-1],r=a[i],u=a[i-2]||l,v=a[i+1]||r;
   p+='C'+[l[0]+(r[0]-u[0])/6,l[1]+(r[1]-u[1])/6,r[0]-(v[0]-l[0])/6,r[1]-(v[1]-l[1])/6,...r].map(fm).join(' ')
 }return p
}
const pts=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
function band(n,fn,thick,color,dir=1){
 let p=pts(n,fn);return D(smoothPath(p)+smoothPath(p.map(([x,y],i)=>[x+(dir===0?thick(i/n):0),y+(dir===1?thick(i/n):0)]).reverse(),false)+'Z',color)
}
function frame(x,y,w,h){return 'M'+x+' '+y+'L'+(x+w)+' '+y+'L'+(x+w)+' '+(y+h)+'L'+x+' '+(y+h)+'Z'}
function crane(x,y,size,a,paper,ink,hot){
 return G(x,y,size,D('M-71 10C-12 8 14 -5 51 -23C68 -31 76 -27 87 -24L112 -20L89 -16C73 -18 66 -20 55 -10C36 1 5 23 -38 22Z',paper,ink,2)
 +D('M-14 9 C-58 0 -76 -34 -118 -63 C-90 -68 -46 -49 -21 -31 C-31 -45 -39 -53 -54 -78 C-8 -69 14 -37 25 -6 L4 16Z',paper,ink,2)
 +D('M-55 -78C-34 -77 -11 -64 3 -45L-19 -57L-11 -44L-32 -61L-27 -48Z',ink)
 +D('M-120 -64C-96 -66 -74 -61 -57 -48L-84 -55L-67 -43L-92 -51L-77 -38Z',ink)
 +L(-47,15,-126,35,ink,3)+L(-46,15,-116,43,ink,2)+C(78,-24,5,hot)+C(82,-21,1.9,ink),a)
}
function wuhanTower(cx,cy,scale,P){
 const [paper,ink,hot,blue,gold,green,rust]=P;
 let v=R(-204,-10,408,16,ink)+R(-177,-22,354,14,rust)+R(-151,-29,302,10,gold);
 for(let i=0;i<5;i++){
 let w=208-i*18,b=-29-i*80;
 let z=R(-w*.684,-74,w*1.368,73,rust)+R(-w*.61,-62,w*1.22,50,ink)
 +seq(11,j=>R(-w*.61+j*w*.114,-58,w*.072,25,gold)+R(-w*.59+j*w*.114,-58,w*.018,26,ink))
 +seq(7,j=>R(-w*.665+j*w*.216,-62,7,60,hot))
 +R(-w*.77,-18,1.54*w,18,hot)+R(-w*.79,-21,w*1.58,4,gold)+R(-w*.77,-8,w*1.54,8,ink)
 +seq(17,j=>R(-w*.75+j*w*.092,-25,3.4,19,gold));
 if(!i)z+=R(-61,-32,122,30,ink)+seq(5,j=>R(-63+j*30,-30,5,31,hot));
 let top=i===4?-176:-106;
 let roof='M'+(-w-11)+' -96 C'+(-w+22)+' -69 '+(-w*.52)+' -81 0 '+top+' C'+w*.52+' -81 '+(w-22)+' -69 '+(w+11)+' -96 L'+(w-6)+' -64 C'+w*.45+' -49 '+(-w*.45)+' -49 '+(-w+6)+' -64Z';
 z+=D(roof,gold,ink,4)+seq(13,j=>{
 let t=(j-6)/6;return L(w*.72*t,-75+(top+77)*(1-Math.abs(t))*.89,w*.88*t,-60-5*t*t,rust,1.7)})
 +D('M'+(-w-10)+' -94 C'+(-w+30)+' -54 '+(w-30)+' -54 '+(w+10)+' -94 L'+(w-6)+' -62 C'+w*.4+' -47 '+(-w*.4)+' -47 '+(-w+6)+' -62Z',ink)
 +R(-w*.74,-52,w*1.48,5,gold)+seq(15,j=>R(-w*.7+j*w*.1,-48,6,5,hot));
 for(let q of [-1,1])z+=D('M'+(q*w)+' -79 L'+(q*(w+19))+' -111 L'+(q*(w-17))+' -82Z',ink)+L(q*(w-1),-77,q*w,-49,ink,2.5)+C(q*w,-48,4,gold);
 if(i===4)z+=L(0,-215,0,-163,ink,6)+C(0,-200,8,gold,ink,3)+C(0,-187,10,ink)+R(-19,-182,38,8,ink)
 v+=G(0,b,1,z)
 }return G(cx,cy,scale,v)
}
function water(a,y,h,P){
 const [paper,ink,hot,blue,gold,green,rust]=P;let v=R(-40,y,1080,h,ink);
 for(let j=0;j<10;j++){
 let b=j/9;
 let fn=t=>{let u=t*1.12-.06;
 let z=(.07*sin(6.3*u+b*.93)+.025*cos(14*u-b*1.8)-.286*a.pulse(u))*(.49+sin(b*PI)*.62);
 return [-60+t*1120,y+h*(.21+.70*b+z)]};
 v+=band(36,fn,t=>h*(j%2?.018:.042)*(.53+.39*sin(t*17+j*1.73)+.26*a.gain*a.raw(t)),j%3===0?gold:j%3===1?paper:blue);
 }return v
}
function wind(a,x,y,width,scale,col,gold){
 return G(x,y,scale,seq(4,i=>{
  let len=width/scale-i*41;
  return band(34,t=>[i*12+len*t,13*i+24*sin(t*PI*2+.18*i)-sin(PI*t)*64*a.pulse(t)],t=>Math.pow(sin(t*PI),.91)*(i==0?12+10*a.gain*a.accent(t):i==2?6:3.8),i==0||i===3?gold:col)
 }))
}
/* 颜色与曲线共用同一份音量包络。文字和建筑层不参与振幅映射。 */
function tint(c,d,a){
 return '#'+[1,3,5].map(i=>{const l=parseInt(c.slice(i,i+2),16),r=parseInt(d.slice(i,i+2),16);return Math.round(l+(r-l)*clamp(0,a,1)).toString(16).padStart(2,'0')}).join('')
}
function profile(a){
 const g=a.gain;
 let peak=0,mass=0,at=0,flux=0;
 const energy=Array.from({length:25},(_,i)=>a.accent(i/24));
 for(let i=0;i<25;i++){
  if(energy[i]>energy[peak])peak=i;
  at+=energy[i]*i/24;mass+=energy[i];
  if(i)flux+=Math.max(0,energy[i]-energy[i-1])
 }
 const drift=clamp(-1,((mass?at/mass:.5)-.5)*4,1),lift=clamp(0,(mass/25)*1.35+a.mean*.5,.98);
 const beat=clamp(.04,flux*.34,1),top=peak/24;
 function piece(i,n){
  let {weight,lean}=a.segment(i,n);
  let energy=weight/(g||1),shift=lean/(g||1);
  return {rise:g*clamp(.23,.28+.72*energy+.22*a.accent((i+.5)/n),1),tilt:clamp(-1,5*shift,1)}
 }
 return {g,beat,drift,top,lift,piece}
}
function strip(fn,fn2,color,n=36){
 return D(smoothPath(pts(n,fn))+smoothPath(pts(n,fn2).reverse(),false)+'Z',color)
}
function cloudBanks(a,P,idx){
 if(!a.gain)return '';
 const [paper,ink,hot,blue,gold,green,rust]=P,{g,drift,top,lift,piece}=profile(a);
 let out='';
 // 截取前中后三段，让云头宽度、抬升和长尾弧度各有节奏。
 const clouds=(x,y,span,amp,col,under,i,dir=1)=>{
   let {rise,tilt}=piece(i,3),s=g*(.57+.23*lift)+rise*.22;
   const ridge=t=>sin(t*PI)**.85;
   const xf=t=>span*t, yf=t=>amp*(.35*sin((1.44*t+.16*dir)*PI)+.41*cos(2*PI*t+tilt)-a.pulse(t)*.68)*(.45+.55*g)-amp*.38*rise;
   const depth=t=>Math.max(0,(amp*s*(.32+.55*a.accent(t)+.41*sin(t*4.5)**2))*ridge(t));
   let core=band(40,t=>[xf(t),yf(t)],depth,col);
   core+=band(40,t=>[xf(t),yf(t)+depth(t)*.76],t=>depth(t)*.29,under);
   core+=band(40,t=>[xf(t),yf(t)+depth(t)*.62],t=>depth(t)*.066,paper);
   core+=band(40,t=>[xf(t),yf(t)+depth(t)+ridge(t)*7],t=>ridge(t)*4.3*g,under);
   const mid=.25+top*.30,xx=xf(mid),yy=yf(mid)+depth(mid)*.23;
   for(let j=0;j<3;j++){
    let r=[.29,.49,.245][j]*s*amp;
    let dx=xx+(j-1)*amp*.34*s;
    core+=C(dx,yy-amp*.14*s,r,col)
   }
   return G(x,y,dir,core,0,1)
 };
 if(idx===0){
   out+=clouds(-40,160,578,100,blue,ink,0)
      +clouds(1040,216,495,114,gold,rust,1,-1)
      +clouds(-40,337,590,96,gold,rust,2);
 }else if(idx===1){
   out+=clouds(-65,154,637,77,blue,ink,0)+clouds(1050,210,530,87,gold,rust,2,-1)
 }
 return out;
}
function tide(a,P){
 const [paper,ink,hot,blue,gold,green,rust]=P,{g,top,drift,beat,piece}=profile(a);
 if(!g)return '';
 let out='',winter=tint(blue,'#258990',.63),deep=tint(ink,'#087384',.71),foam=paper;
 // 三段平滑峰值分别映射到近江与远江的三道浪脊。凹谷给渡船留出空间。
 const q0=piece(0,3),q1=piece(1,3),q2=piece(2,3);
 const crest=(x,c,w)=>Math.exp(-Math.pow((x-c)/w,2));
 const peak1=235+q0.tilt*41,peak2=632+top*156+drift*36;
 function height(x){
   let u=x/1000;
   return 562-((90+38*beat)*q0.rise*crest(x,peak1,111+36*beat)
    +(121+39*beat)*q1.rise*crest(x,peak2,139)
    +78*q2.rise*crest(x,965+q2.tilt*31,90)
    +19*g*sin(PI*u*4)+a.pulse(u)*34)
 }
 const paint=(base,n,color,c2)=>{
   const curve=t=>{let x=t*1120-60;return [x,height(x)+base+g*n*sin(4.5*PI*t+base*.02)]};
   const thick=t=>g*(n+(n*.5+1)*cos(4.5*PI*t-base*.013)+8*a.accent(t));
   return band(60,curve,thick,color)+band(60,t=>{let [x,y]=curve(t);return [x,y+thick(t)-2]},t=>g*(2.7+1.8*sin(8*t)),c2)
 };
 out+=strip(t=>[1120*t-60,height(1120*t-60)-9*g],t=>[1120*t-60,568+75*g],ink,62);
 out+=paint(-9,33,winter,foam)+paint(18,40,deep,blue)+paint(54,31,green,paper);
 out+=band(65,t=>{let x=t*1120-60;return [x,height(x)-15*g]},t=>g*(7+8*a.accent(t)),paper);
 out+=band(65,t=>{let x=t*1120-60;return [x,height(x)-24*g]},t=>g*(4+2.8*cos(t*PI*6)),gold);
 function breaker(x,y,scale,dir){
   let curls=D('M-148 84C-83 56 -42 -21 36 -28C96 -34 136 -7 134 34C131 76 81 82 66 54C46 22 88 4 99 26C106 40 90 53 83 41C94 40 93 28 85 29C66 31 79 60 103 50C146 28 83 -15 40 8C-8 26 -52 89 -148 84Z',deep)
     +D('M-133 73C-69 39 -24 -48 56 -42C118 -37 158 12 132 58C154 9 92 -42 36 -21C6 -12 -34 57 -133 73Z',foam)
     +D('M-151 92C-25 47 -38 0 38 -6C-16 6 -46 81 -151 92Z',gold)
     +D('M-121 107C-39 96 -12 32 49 24C3 38 -42 111 -121 107Z',blue)
     +seq(6,j=>{let r=[6,12,5,8,4,3][j];return C(-55+j*24,-25-25*sin(PI*j/5)-j*5,r,j%2?foam:gold)});
   return G(x,y,scale*dir,curls,0,scale*.85)
 }
 out+=breaker(peak2-4,height(peak2)+17*g,1.06*q1.rise,1)+breaker(peak1+21,height(peak1)+22*g,.81*q0.rise,-1);
 // 前景的长线用原始的时间顺序，相邻过渡不会形成锯齿。
 const surface=t=>591-21*g+g*16*sin(t*PI*3+.17)-a.pulse(t)*39;
 out+=strip(t=>[t*1100-50,surface(t)],t=>[t*1100-50,593+58*g],ink,38);
 for(let i=0;i<3;i++)out+=band(38,t=>[t*1100-50,surface(t)+i*21*g],t=>g*(10+7*sin(13*t+i)),[gold,deep,blue][i]);
 return out
}
function autumn(a,P){
 if(!a.gain)return '';
 const [paper,ink,hot,blue,gold,green,rust]=P,{g,drift,top,piece}=profile(a);
 let v='',colors=[gold,hot,'#f4a633',gold,'#fbcf66'],r=rng(731);
 function plane(x,y,s,angle,c){
 const maple=D('M0 0L-39 6L-36 -13L-76 -37L-58 -44L-69 -74L-25 -55L-29 -105L-11 -92L0 -140L13 -93L29 -102L23 -54L71 -76L58 -42L79 -38L37 -13L39 6L8 -1L4 35L-2 35Z',c,ink,1.8)+D('M0 21L0 -116 M0 -18L-54 -57 M0 -18L52 -57','none',rust,3.9);
 return G(x,y,s,maple,angle)
 }
 for(let j=0;j<2;j++){
  let scene='';
  for(let i=0;i<17;i++){
   let x=r()*182,y=7+r()*225,d=a.accent((i+j*29)/58);
   scene+=plane(x,y,g*(.29+.42*d+.16*r()),-70+155*r(),[gold,hot,'#d0712b',green][i%4])
  }
  v+=G(j?1000:0,0,j?-1:1,scene,0,1)
 }
 let fall=t=>[85+846*t,340+177*t+88*sin(t*PI*2.54+drift*.56)-102*a.pulse(t)];
 for(let j=0;j<2;j++)v+=band(43,t=>{let [x,y]=fall(t);return [x,y+17*j+9*cos(t*13)]},t=>g*6*(.28+.7*sin(t*PI)),j===0?gold:paper)
 for(let i=0;i<9;i++){
  let t=(i+.4)/9,[x,y]=fall(t),w=piece(i,9);if(x>425&&x<545)continue;
  v+=plane(x,y+6+(r()-.36)*48,.11*g+.61*w.rise,64+130*sin(i*4.5)+43*w.tilt,colors[i%5])
 }
 return v
}
function bloomArc(a,P,isCherry){
 if(!a.gain)return '';
 const [paper,ink,hot,blue,gold,green,rust]=P,{g,beat,drift,top,piece}=profile(a);
 const pink=isCherry?'#db4372':'#9e233b',light=isCherry?'#ffb7c8':'#ff9278';
 let output='',r=rng(419);
 const archAt=t=>[254+t*780,401+63*cos(t*PI*1.51+.28)-123*sin(t*PI*.54)+37*drift*t-110*a.pulse(t)];
 const scale=t=>sin(PI*t)**.8;
 const offset=(t,n)=>{let [x,y]=archAt(t);return [x,y+n*scale(t)]};
 // 两条连贯色带只用于衬托向上的花流，瓣的位置由各段音量决定。
 output+=strip(t=>offset(t,g*5),t=>offset(t,g*73),tint(blue,paper,.56),35);
 output+=strip(t=>offset(t,0),t=>offset(t,31*g),pink,35);
 output+=strip(t=>offset(t,40*g),t=>offset(t,47*g),paper,35);
 output+=strip(t=>offset(t,86*g),t=>offset(t,92*g),gold,35);
 for(let i=0;i<54;i++){
  let t=(i+.4)/55,[x,y]=archAt(t),lift=a.accent(t),s=sin(PI*t),c=[hot,paper,light,gold,light][i%5];
  let size=g*(.34+r()*.68+lift*.85);
  let fall=(r()-.39)*(173+90*lift);
  output+=G(x,y+fall,size,D('M-26 1C-18 -19 12 -24 31 -5L23 1L32 7C14 22 -15 19 -26 1Z',c,i%4?pink:paper,1.5),22+46*cos(t*6)+140*r()+a.pulse(t)*82)
 }
 for(let i=0;i<5;i++){
  let t=[.144,.29,.46,.655,.815][i],{rise,tilt}=piece(i,5),[x,y]=archAt(t);
  let size=(i%2?49:68)*(.34*g+rise*.78);
  output+=blossom(x,y+30+tilt*27,size,43*i+tilt*73,P,isCherry,i%2===0)
 }
 return output
}
function pool(a,P){
 const [paper,ink,hot,blue,gold,green,rust]=P,{g,beat,drift,top,piece}=profile(a);
 if(!g)return '';
 let v='';
 for(let i=0;i<6;i++){
   let d=piece(i,6),cx=493+35*d.tilt,cy=468+11*i;
   let w=(78+57*i)*(.83*g+.64*d.rise),h=(19+i*12)*(.63*g+.44*d.rise);
   v+=E(cx,cy,w,h,'none',[gold,green,paper,blue,gold,blue][i],g*(6+6*a.accent(i/6)))
 }
 let x=clamp(466,485+top*176,617),y=528;
 v+=D('M'+(x-48)+' 616C'+(x-58)+' 553 '+(x+9)+' 556 '+x+' '+y,'none',green,8*g);
 v+=lotus(x,y,g*(.32+.58*piece(1,3).rise),P,beat);
 return v
}
// 过早系列：由上升段汇成有负形的蒸汽带，碗沿接住余音。
function halo(P,a,idx){
 const {g,piece,top,beat,drift}=profile(a);
 if(g<.01)return '';
 const [paper,ink,hot,blue,gold,green,rust]=P;
 let v='';
 // 三圈不等宽的釉彩沿圆盘转动。横向取样控制曲线与釉色分区。
 const polarAt=(t,p)=>{let ang=-.16+3.47*t,e=.6*a.accent(t)+.4*a.raw(t),factor=sin(PI*t)**.8;
 let rad=269+g*(37+35*e+15*sin(4*PI*t+drift*1.9)+21*a.pulse(t))+p*g*factor;
 return [517-rad*cos(ang),307-rad*sin(ang)*.83]};
 const slab=(a1,b,c)=>strip(t=>polarAt(t,a1),t=>polarAt(t,b),c,52);
 v+=slab(-57,-30,gold)+slab(-30,-20,paper)+slab(-20,4,ink)+slab(4,20,gold)+slab(28,36,rust);
 for(let j=0;j<2;j++){
  for(let i=0;i<7;i++){let t=(j?1:0)+(j?-1:1)*(.06+.033*i),[x,y]=polarAt(t,65+30*a.accent(t));
   v+=G(x,y,g*(.69+.4*a.accent(t)),E(0,0,12,5,i%3?green:rust),100-164*t+42*a.pulse(t))}
 }
 return v
}
function porcelain(a,P){
 if(a.gain<.01)return '';
 let [paper,ink,hot,blue,gold]=P;
 const g=a.gain;
 const points=t=>[240+520*t,450-38*(2*t-1)**2+9*g*sin(t*PI*6)+15*a.pulse(t)];
 let out='';
 const line=(off,w,c)=>band(50,t=>{let [x,y]=points(t);return [x,y+off]},t=>g*w*(.1+Math.pow(Math.max(0,sin(PI*t)),.44)),c);
 out+=line(1,34,ink)+line(3,12,gold)+line(20,6,paper)+line(36,6,hot);
 return cut('M223 401C347 465 654 466 779 402L714 493L569 533L375 526L294 494Z',out)
}

function scented(s,a,P,idx){
 const [paper,ink,hot,blue,gold,green,rust]=P,{g,drift,top,beat,piece}=profile(a);
 if(g<.18)return '';
 let y0=idx===6?301:idx===7?294:260,v='';
 // 热气沿三条粗细不同的曲线展开，峰时刻决定回旋位置。
 for(let j=0;j<3;j++){
  const {rise,tilt}=piece(j,3),dir=j==2?1:-1;
  let x=[370,525,638][j]+(idx===6?[13,-35,-5][j]:0);
  let height=(y0-22)*Math.min(.96,.22+.22*g+.56*rise);
  let spread=(j===1?73:87)*(.27*g+rise*.88);
  let curve=t=>{
   let neck=sin(PI*t*2.46+tilt*.67),dx=spread*(t*1.02+.51*neck)+23*a.pulse(t);
   return [x+dir*dx,y0-height*t+9*g*sin(t*PI*2+tilt)]
  };
  let size=t=>Math.max(0,sin(PI*t))**.8*(34*g+25*rise+16*a.pulse(t));
  let steam=(m,n,c)=>strip(t=>{let [x,y]=curve(t);return [x+size(t)*m,y]},t=>{let [x,y]=curve(t);return [x+size(t)*n,y]},c,28);
  v+=steam(-.68,.65,rust)+steam(-.57,.55,j===1?gold:paper)+steam(-.32,-.18,j===1?hot:gold);
  v+=steam(.84,1.02,gold);
  const [xx,yy]=curve(.58);
  for(let i=0;i<3;i++)v+=G(xx+dir*(41+24*i)*g,yy+21*sin(i*3.9)*g,g*(.42+.28*beat),D('M-12 3C-2 -10 16 -11 22 -1C14 9 -4 15 -12 3Z',i===1?green:gold),140*i+tilt*80)
 }
 return v
}

function city(s,idx,P,a,f,rng,q){
 const [paper,ink,hot,blue,gold,green,rust]=P;
 let dx=(rng()-.5)*75,night=s.color===1||/夜|暮|晚|月|星/.test(s.title)&&s.color<0;
 let v='',sx=idx===0?358+dx:580+dx,sy=idx===0?226:223,sr=idx===0?146:176;
 if(idx!==2)v+=G(sx,sy,q,C(0,0,sr,hot)+(night?C(sr*.38,-sr*.31,sr*.77,paper):''),0,1);
 if(night)v+=seq(9,j=>burst(151+rng()*710,50+rng()*250,7+rng()*9,ink));
 if(idx===0){
  v+=cloudBanks(a,P,0);
  if(a.gain<.10)v+=wind(a,20,114+dx*.4,475,.98,ink,gold)+wind(a,403,259+dx*.2,665,1,blue,paper)+wind(a,-65,300,524,1.04,blue,gold);
  v+=D('M-5 496C78 450 106 451 218 408C309 382 305 439 413 384C565 313 615 441 817 367C902 334 950 339 1010 367L1010 632L-5 632Z',blue);
  v+=D('M-10 516C134 531 258 475 390 503C512 522 618 415 765 435C890 416 910 384 1010 414L1010 646L-10 646Z',green);
  v+=G(615,492,clamp(.72,q,1.11),wuhanTower(0,0,.841,P),0,1);
  v+=crane((f===1?297:236)+dx*.35,243,f===1?.58:.73,-13,paper,ink,hot)+crane(363,386,.395,-12,paper,ink,hot)+bird(148,375,.55,ink,0);
  v+=seq(32,i=>{let x=310+i*24,y=516+16*sin(i*.67)-10*cos(i*.2);return C(x,y,26+22*rng(),i%3?green:ink)});
  v+=D('M-20 504C199 488 285 588 515 535C705 504 855 441 1020 489L1010 642L-20 642Z',ink)+wind(a,85,556,870,.86,paper,gold)
 }else if(idx===1){
  v+=cloudBanks(a,P,1);
  if(a.gain<.10)v+=wind(a,46,158,378,.75,blue,ink)+wind(a,617,231,344,.72,ink,paper);
  v+=D('M0 388C95 310 165 329 266 338C442 366 552 394 703 345C831 315 940 293 1000 331L1000 457L0 457Z',blue);
  let truss=R(-8,303,1020,12,ink)+R(-8,364,1020,14,ink)+R(-8,294,1020,5,rust)+R(-8,311,1020,3,gold);
  truss+=seq(22,i=>{let x=i*48-23;return L(x,366,x+24,312,ink,7)+L(x+24,312,x+48,366,ink,7)+L(x+24,313,x+24,363,ink,2.8)});
  truss+=seq(5,i=>{let x=i*240+6;return R(x,374,29,84,ink)+R(x+3,382,5,71,blue)+R(x-6,374,40,15,ink)+R(x-7,442,42,16,ink)});
  let pier=R(-40,77,80,225,ink)+R(-34,99,68,200,rust)+seq(4,i=>R(-27+i*16,115,9,134,paper))+R(-47,80,94,15,ink)+R(-50,70,100,10,gold)+R(-31,51,62,20,ink)+D('M-53 54L0 24L53 54Z',green)+R(-42,258,84,14,gold);
  v+=truss+G(f===1?308:227,115,.611,pier)+G(f===1?712:830,128,.565,pier);
  v+=bird(345,123,.75,ink,-8)+bird(412,95,.56,ink,-14)+bird(891,163,.54,ink,-10);
  v+=water(a,450,190,P)+tide(a,P)+ferry(462+dx,481,.48,paper,ink,hot,blue)
 }else{
  v+=C(651,202,149,gold)+wind(a,0,120,415,.8,hot,blue);
  const face=(left)=>{
   let g=R(0,0,414,340,left?hot:rust);
   for(let j=0;j<3;j++){
    let y=9+j*109;g+=R(0,y,414,8,paper)+R(0,y+8,414,6,rust);
    for(let i=0;i<6;i++){
     let x=12+i*68;
     let t=(left?(6+i):5-i)/12,glow=a.segment(left?6+i:5-i,12).weight,accent=a.accent(t+j*.07);
     let glass=tint(ink,j%2===0?gold:paper,clamp(0,2.66*glow+.33*a.gain*accent-.44-.24*sin(i*8+j*4),1));
     g+=R(x-6,y+16,5,85,left?rust:hot)+arch(x,y+26,40,63,left?rust:hot)+arch(x+3,y+30,34,60,glass)+R(x+18,y+31,3,57,paper)+L(x+3,y+53,x+37,y+53,paper,2)+R(x-4,y+90,48,5,paper);
     if(i%3===1&&j===1)g+=R(x-7,y+72,53,4,ink)+R(x-7,y+91,53,6,ink)+seq(8,h=>R(x-7+7*h,y+74,2,18,ink));
    }
   }
   g+=R(-3,-9,420,18,ink)+R(-1,-4,416,5,paper)+seq(23,j=>R(2+18*j,8,7,8,gold));
   let slope=left?1:-1;
   return '<g transform="matrix('+slope+' .235 0 1 '+(left?550:450)+' 153)">'+g+'</g>'
  };
  v+=face(false)+face(true);
  v+=R(438,127,125,370,hot)+R(438,112,125,21,ink)+R(443,133,115,8,paper);
  v+=D('M439 112 C441 78 485 78 500 16C518 78 560 78 562 112Z',ink)+D('M471 109C475 60 489 75 500 23C497 70 492 84 492 109Z',green)+C(500,19,6,gold);
  for(let i=0;i<3;i++){let y=154+i*113;v+=arch(462,y,77,90,rust)+arch(469,y+7,63,80,ink)+L(500,y+10,500,y+87,paper,4)+L(470,y+39,530,y+39,paper,3)+R(434,y+93,133,10,paper)+R(434,y+102,133,6,ink)+seq(11,j=>L(446+j*11,y+94,446+j*11,y+67,ink,3))+L(440,y+67,560,y+67,ink,5)}
  v+=D('M0 610L439 496L562 496L1000 610L1000 630L0 630Z',ink)+D('M114 635L468 503L540 503L860 635Z',blue);
  for(let i=0;i<3;i++)v+=L(470+i*34,515,269+i*222,630,paper,3.2);
  for(let i=0;i<2;i++)v+=G(i?1000:0,0,i?-1:1,D('M68 601C118 370 37 218 -21 165 M76 356C99 245 147 208 196 177','none',ink,20)+seq(18,j=>C(rng()*177,rng()*191+47,40+rng()*56,j%3?green:ink)),0,1);
  v+=seq(19,j=>{let t=j/18,x=35+920*t,d=a.pulse(t),y=96+74*cos(t*2*PI)+42*sin(4*PI*t)-65*d+64*(rng()-.5);
   return leaf(x,y,.32+.34*rng()+.29*d,50*sin(t*11)+67*d,j%3===0?green:gold,paper)});
  v+=seq(13,j=>{let t=j/12;return leaf(64+834*t,580+sin(6*t)*30-46*a.pulse(t),.2+.3*rng(),-12+rng()*32,gold,rust)});
  v+=seq(14,j=>{let t=j/13,d=a.pulse(t),b=a.gain,yy=257+155*sin(t*5+.35)+81*d;
   return leaf(65+t*846,yy,Math.max(.01,b*(.26+.52*a.accent(t))),270*t+50*d+24*sin(8*t),j%4===0?green:gold,paper)})+autumn(a,P)
 }return v
}
function blossom(x,y,r,a,P,sakura,light){
 const [paper,ink,hot,blue,gold,green,rust]=P;
 let g=polar(5,0,j=>{
 let fill=sakura?(j%2===0?(light?paper:'#ffd5d1'):'#ffb7b7'):(j%2===0?(light?paper:hot):blue);
 let k=sakura?'M0 0C15 -40 62 -84 100 -24L80 -5L104 7C95 61 19 57 0 0Z':'M0 0C25 -75 106 -53 103 -5C113 49 27 60 0 0Z';
 return D(k,fill,sakura&&light?blue:rust,2.1)
  +seq(4,n=>{let ang=(n-1.5)*13;return G(0,0,1,D('M13 0C34 -2 46 1 63 0','none',sakura?hot:paper,1.4),ang)})
 })
 g+=C(0,0,16,rust)+polar(14,0,i=>L(7,0,(i%3===0?49:37),0,gold,2.5)+C((i%3===0?49:37),0,4.6,gold));
 return G(x,y,r/100,g,a)
}
function lotus(x,y,r,P,d){
 const [paper,ink,hot,blue,gold,green,rust]=P;
 function petal(a,len,width,c,vein){
   return G(0,0,width,D('M0 0C-82 -50 -70 -162 0 -239C52 -172 76 -81 0 0Z',c,vein,2.4)+D('M0 -7C-20 -98 -9 -157 0 -222 M0 -19C33 -89 33 -143 6 -184','none',vein,2.1),a,len)
 }
 let g=petal(-2,1.08,.85,hot,rust);
 for(let sign of [-1,1]){
  g+=petal(sign*(23+d*9),.97,.94,'#fa9d9d',hot)+petal(sign*(66+d*6),.89,.74,hot,rust)+petal(sign*(46+d*12),.84,.86,paper,hot);
 }
 g+=petal(2,.8,1,paper,hot)+E(0,-46,51,13,gold)+seq(13,i=>L(-47+i*8,-37,-62+i*10,-65-12*sin(i*2),gold,4));
 for(let sign of [-1,1])g+=petal(sign*84,.58,.51,'#faa197',hot)+petal(sign*(50+d*12),.53,.72,hot,rust);
 return G(x,y,r,g)
}
function botanical(s,idx,P,a,f,rng,q){
 let [paper,ink,hot,blue,gold,green,rust]=P,sky=idx===4?'#eac9a2':'#f6c8bd',v='';
 if(idx===5){
  v+=E(661,162,127*q,127,gold)+seq(6,i=>L(250+i*23,210+i*16,855-i*13,210+i*16,paper,5));
  v+=bird(330,110,.52,ink,-7)+bird(391,87,.39,ink,13);
  let bank=D('M0 343C125 197 241 259 382 313C554 403 690 146 1000 279L1000 645L0 645Z',blue)
    +D('M0 396C350 235 490 449 1000 326L1000 637L0 637Z',green);
  v+=bank+R(0,410,1000,230,ink);
  for(let i=0;i<9;i++){
   let t=i/8,f=a.pulse(t),x=465+39*sin(i*.7)+95*f,y=451+i*18,w=62+20*i+192*f;
   v+=E(x,y,w,6+i*1.03,'none',i%3===0?gold:blue,2.8+(i%4)*.64);
   if(i%2===0)v+=E(749-i*69,y-44,Math.max(1,(38+102*a.accent(t))*a.gain),Math.max(1,(4+8*a.accent(t))*a.gain),'none',paper,3*a.gain)
  }
  let disc=(x,y,r,ang)=>G(x,y,r,E(0,0,192,50,green,ink,4)+polar(0,0,()=>'' )+seq(14,j=>L(0,0,185*cos(j*PI/7),45*sin(j*PI/7),blue,2.5))+D('M0 0L168 39L212 15Z',ink),ang);
  v+=disc(95,540,1.05,9)+disc(806,511,1.25,-7)+disc(875,626,1.04,-5);
  v+=D('M335 513C395 468 396 438 395 379 M680 511C664 440 699 409 676 353','none',green,9);
  v+=lotus(396,402,1.25,P,a.pulse(.32))+lotus(687,370,.7,P,a.pulse(.67));
  v+=pool(a,P);
  v+=seq(7,j=>G(70+144*j,398+68*sin(j+2),.30+.12*a.pulse(j/6),D('M0 0C30 -50 72 -41 95 -25C75 15 22 11 0 0Z',paper),j*37));return v
 }
 const sakura=idx===3;
 v+=E(635,269,224*q,224,sakura?blue:hot);
 v+=seq(6,i=>L(427-i*8,324+21*i,936-i*7,324+21*i,paper,4.5+i));
 v+=D('M0 495C230 448 347 548 507 461C670 373 870 516 1000 407L1000 640L0 640Z',sakura?'#9cb9ae':sky);
 v+=D('M0 575C184 515 316 520 543 553C731 581 831 477 1000 444L1000 650L0 650Z',green);
 v+=D('M0 612C368 586 598 688 1010 510L1010 651L0 651Z',ink);
 v+=D('M-13 509C91 473 98 332 233 281C345 238 352 205 470 199C349 237 377 258 211 337C124 381 133 481 -10 604Z',ink)
 +D('M152 371C156 257 165 219 96 122 M260 299C344 316 338 410 473 387 M297 264C332 184 312 105 457 49 M356 235C507 168 558 296 663 248','none',ink,13)
 +D('M460 202C550 135 582 161 646 83 M365 226C444 117 549 111 531 42 M129 386C207 380 187 460 276 437','none',ink,6);
 let anchors=[[60,398,59],[109,161,77],[144,259,52],[163,375,91],[245,301,73],[277,433,47],[375,368,72],[391,80,59],[365,186,97],[515,105,72],[568,218,59],[648,95,29],[636,239,35],[470,387,35]];
 for(let [i,[x,y,r]] of anchors.entries()){
   let t=i/13,d=a.pulse(t),b=.81+.2*rng()+.52*d;
   v+=leaf(x,y,r*.016,167+i*71+d*26,green,paper);
   if(i%4===0)v+=leaf(x,y,r*.018,-30-i*8,green,paper);
   if(!sakura&&i%2===0){b*=1-.69*a.gain*(1-a.accent(t));v+=C(x,y,r*.35*a.gain,rust)}
   v+=G(x,y,Math.sqrt(q),blossom(0,0,r*b,i*58+d*40,P,sakura,sakura?i%4!==0:i===12||i===10),0,1/Math.sqrt(q))
 }
 for(let j=0;j<27;j++){
   let t=j/26,d=a.pulse(t),x=378+543*t+65*(rng()-.5),y=371+88*sin(PI*t*1.75)-189*d+63*(rng()-.5)-74*a.gain*t;
   v+=G(x,y,(.52+.64*rng()+d*.77)*(j%3===0?1:Math.max(.001,a.gain)),D('M-17 0C-5 -11 14 -13 21 -2L15 0L20 5C7 12 -10 8 -17 0Z',j%5===0?gold:sakura?(j%3?'#fff0d8':hot):(j%2===0?blue:hot)),97*cos(t*7)+49*rng()+d*166)
 }
 v+=bloomArc(a,P,sakura);
 v+=bird(847,104,.52,ink,-8)+bird(889,157,.38,ink,13);
 return v
}
function steam(a,x,y,w,h,rng,ink,light,n=3){
 let v='';
 if(a.gain>=.18){for(let j=0;j<n;j++)rng();return ''}
 for(let i=0;i<n;i++){
  const {weight,lean}=a.segment(i,n),j=i/(n-1),base=x+(j-.5)*w;
 const strength=a.gain,ht=h*Math.min(.99,.37+.10*sin(j*3)+.57*weight+.18*strength);
 const fl=.46+.6*weight+.28*strength,phase=i*.56+rng()*.25;
 const tpos=t=>base+fl*(32*sin(t*7.2+phase)+15*sin(8*t+phase+1))+sin(PI*t)*lean*127+t*(39*weight-26*strength+22*(i-1));
 const c=i===1?light:ink;
 v+=band(28,t=>[tpos(t),y-ht*t],t=>(12+10*strength+7*a.pulse(t))*(.035+sin(PI*t)**.85),c,0);
 v+=band(28,t=>[tpos(t)+10+21*sin(PI*t)+3*sin(t*7),y-ht*t],t=>(3.5+4*strength)*(.05+sin(PI*t)),c,0);
 if(strength>.01)v+=band(21,t=>[tpos(t*.81)-9-10*sin(t*PI),y-ht*t*.81],t=>6*strength*sin(PI*t),c,0);
 }return v
}
function dish(s,idx,P,a,f,rng){
 const [paper,ink,hot,blue,gold,green,rust]=P;
 let v=C(517,307,284,hot)+seq(6,j=>R(195,427+j*24,650,5+j,paper));
 let sesame=(x,y,s,c)=>G(x,y,s,E(0,0,8,3.6,c),rng()*155);
 let scallion=(x,y,s)=>G(x,y,s,R(-11,-7,22,14,green)+L(-5,-4,7,-4,'#adbf5a',3),155*rng());
 let starset=seq(12,j=>burst(j%2?850+rng()*100:64+rng()*110,105+rng()*360,6+rng()*16,j%3?rust:gold));
 v+=starset+halo(P,a,idx)+E(504,557,371,51,ink)+E(486,550,329,40,rust);
 v+=scented(s,a,P,idx);
 if(idx===6){
  v+=steam(a,383,263,195,224,rng,paper,gold,3);
  v+=D('M179 324C202 489 335 542 397 544L405 577L597 577L603 544C741 523 806 448 823 324Z',ink)
   +D('M190 337C224 486 337 518 398 534L598 534C714 504 788 447 810 337Z',paper)
   +R(402,542,192,17,hot)+R(395,557,212,10,gold)
   +D('M215 401C309 477 681 483 786 401L769 438C624 511 367 500 235 439Z',ink);
  if(a.gain<.18)v+=seq(17,i=>{let t=(i-8)/8;return G(500+259*t,470-52*t*t,1,D('M-10 -9L9 0L-10 9L-1 0Z',paper),-20*t)});
  if(a.gain>=.18)v+=D('M215 401C309 477 681 483 786 401L769 438C624 511 367 500 235 439Z',paper)+porcelain(a,P);
  v+=E(501,329,325,108,ink)+E(501,327,314,99,paper)+E(501,330,295,84,rust);
  let noodles='';
  for(let i=0;i<21;i++){
   let x=215+560*rng(),y=271+106*rng();
   let d='M'+(x-102)+' '+(y+16)+'C'+(x-63)+' '+(y-65)+' '+(x+51)+' '+(y-64)+' '+(x+118)+' '+(y+17);
   noodles+=D(d,'none',rust,20)+D(d,'none',gold,13)+D(d,'none',paper,2.5)
  }
  v+=cut(ovalPath(500,323,293,90),noodles);
  for(let i=0;i<62;i++){
    let t=2*PI*rng(),r=Math.sqrt(rng()),x=500+254*cos(t)*r,y=318+74*sin(t)*r;
    v+=i%3===0?scallion(x,y,.6+rng()*.69):i%3===1?G(x,y,1,R(-8,-8,17,14,hot)+R(-7,-7,10,5,blue),100*rng()):sesame(x,y,1.05,paper)
  }
  v+=D('M506 169L872 12L883 31L515 181Z',ink)+D('M530 182L899 68L905 90L537 194Z',ink)
  for(let i=0;i<9;i++){
   let x=527+i*14,y=157-i*4,dx=a.pulse(i/8)*57+a.gain*28;
   let d='M'+(x-39)+' '+(299+rng()*30)+'C'+(x+36+dx*1.28)+' 278 '+(x-50-dx*.73)+' 187 '+x+' '+y+'C'+(x+25)+' '+(y-22)+' '+(x+6)+' 192 '+(x+33)+' 189';
   v+=D(d,'none',rust,18)+D(d,'none',gold,13)+D(d,'none',paper,3)
  }
 }else if(idx===7){
  v+=steam(a,501,222,262,199,rng,paper,gold);
  v+=E(500,449,392,136,ink)+E(500,436,383,129,paper)+E(500,436,348,113,'none',green,9)+E(500,433,325,106,blue);
  for(let i=0;i<3;i++){
   let q=D('M-206 -28L-27 -87L209 -40L206 24L25 96L-207 39Z',rust,ink,6)
    +D('M-200 -20L17 35L202 -29L201 16L24 86L-199 34Z',paper)
    +D('M-213 -38L-16 -102L215 -43L208 -24L15 49L-209 -15Z',rust,ink,5)
    +D('M-210 -38L-16 -99L212 -43L15 29Z',gold);
   for(let j=0;j<83;j++){
    let t=rng(),x=-183+359*t,y=18+44*(1-Math.abs(t*2-1))+rng()*24-19;
    q+=j%5?sesame(x,y,.45+rng()*.46,j%3?blue:rust):R(x-6,y-5,13,12,j%2?green:rust);
   }
   for(let j=0;j<57;j++){
    let u=rng()*.96,v=rng()*.92,x=203*u+201*v-199,y=-34+56*v-60*u;
    q+=j%7===0?scallion(x,y,.95):E(x,y,5+rng()*15,1+rng()*6,j%4===0?rust:blue);
   }
   v+=G(386+i*108,428-i*78,.99,q,-6+i*5);
  }
  v+=seq(12,j=>scallion(729+rng()*74,415+38*rng(),.8))
 }else{
  v+=steam(a,503,190,205,167,rng,paper,gold);
  v+=D('M88 455L500 278L908 437L546 614Z',paper,ink,5);
  let playful=audience(s)===8&&!s.classic;let ring=(x,y,s,r)=>{
   let g=E(0,21,206,136,rust,ink,6)+E(0,0,207,138,gold,ink,5)+E(-1,1,170,110,blue)
    +E(0,10,90,53,rust)+E(0,4,79,43,gold)+E(0,7,37,21,rust)+E(1,6,22,11,ink)+E(1,9,13,6,paper);
   for(let i=0;i<96;i++){
    let u=rng()*PI*2,r=.48+rng()*.46;u+=a.pulse(i/96)*.59;
    g+=sesame(cos(u)*198*r,sin(u)*132*r,.59+.67*rng()+a.pulse(u/(2*PI))*.24,i%5===0?ink:i%3?paper:rust);
   }if(playful)g+=happy(ink,hot,Math.round(x/90));return G(x,y,s,g,r)
  }
  v+=ring(360,385,1.08,-11)+ring(638,411,.92,17)+ring(535,301,1.03,6);
  v+=seq(11,i=>sesame(196+i*60,524+62*sin(i*.32)-35*a.pulse(i/10),1,ink))
 }return v
}
function vignette(s,k,idx,ratio=1) {
 const rnd=rng(hash(s.title)+23*(s.variation+3)+k*2713),P=getPal(s,k),a=signSamples(s),[bg,ink,hot,blue,gold,green,rust]=P;
 if(idx===5&&!s.classic&&audience(s)===5)return quietPond(s,P,a,ratio,k);
 const g=idx<=2?city:idx<=5?botanical:dish;
 return g(s,idx,P,a,k,rnd,ratio)
}
function standard(s,k,p){
 const [mm,hh]=s.sizes[p],W=1000,H=1000*hh/mm,bl=s.bleed*1000/mm,idx=subject(s),[name,en,voice]=catalog[idx];
 const P=getPal(s,k),[paper,ink,hot,blue,gold,green,rust]=P;
 let scene=(ratio=1)=>vignette(s,k,idx,ratio),type='',deco='',art='';
 const wide=p===0,small=p===2,TN=s.title,unit=1000/mm,margin=Math.max(48,unit*4.6),stamp=Math.max(small?32:wide?19:17,unit*1.7),fy=H-margin-stamp*.43;
 const board=k===1?ink:k===2?hot:paper,fg=k===1?paper:ink,tagline=['LANDMARKS','BLOSSOMS','BREAKFAST'][Math.floor(idx/3)];
 const rect=R(-bl-1,-bl-1,1002+2*bl,H+bl*2+2,board);
 
 const bottom=(c,color2=c)=>L(margin,fy-stamp*1.42,1000-margin,fy-stamp*1.42,c,2.2)
   +T('武 汉   /   0'+(idx+1),margin,fy,stamp,c,'sans',700,1,'start',240)
   +G(500,fy-stamp*.34,1,burst(0,0,stamp*.51,color2)+L(-88,0,-27,0,c,2.2)+L(27,0,88,0,c,2.2));
 if(k===0){
   let th=wide?H*.238:H*.231,low=fy-stamp*1.48,titleY=th-20;
   type+=T(TN,margin,titleY,Math.min(186,Math.min(th-margin*.82-25,(titleY-4.12*unit)/1.08)),ink,'sans',900,4,'start',1000-2*margin-(small?155:175));
   type+=T('WUHAN',1000-margin,titleY-(small?46:wide?42:58),small?29:wide?26:31,ink,'line',800,3,'end',160)
     +T('江 城 画 报',1000-margin,titleY,small?27:wide?23:28,hot,'sans',800,2.5,'end',155);
   const high=th+13;
   deco+=L(margin,high-3,1000-margin,high-3,ink,3);
   let sw=idx<3||idx===5?1000:Math.min(1000,1.64*(low-high));
   let hh=low-high;
   if(idx<6)art=cut(frame(-bl,high,1000+bl*2,hh),G(-bl,high,(1000+2*bl)/1000,scene(hh/630*1000/(1000+2*bl)),0,hh/630));
   else art=cut(frame(0,high,1000,hh),G(500-sw/2,high+Math.max(0,(hh-sw*.63)/2),sw/1000,scene(),0,Math.min(sw/1000,hh/630)));
   if(idx>=6&&wide){
     deco+=seq(2,i=>{let x=i?900:100;return G(x,high+hh*.5,.98,T(tagline,0,0,18,ink,'line',800,4)+L(-136,-22,136,-22,hot,2),i?90:-90)})
   }
   type+=bottom(ink,hot)
 }else if(k===1){
   let r=wide?Math.min(285,H*.38):Math.min(389,H*.318),x=wide?344:500,y=wide?H*.5:margin+r-26;
   let mask=ovalPath(x,y,r,r),ft=wide?Math.max(90,Math.min(117,H*.158)):128;
   deco+=C(x,y,r+17,'none',gold,3.6)+C(x,y,r+8,'none',paper,2.5)+C(x,y,r,paper)
    +seq(48,i=>{let a=2*PI*i/48;return L(x+(r+23)*cos(a),y+(r+23)*sin(a),x+(r+(i%4===0?38:27))*cos(a),y+(r+(i%4===0?38:27))*sin(a),gold,i%4===0?4:2)});
   let u=(idx===0?1.05:idx===1?1.08:idx===2?1.07:idx===6||idx===7||idx===8?.97:1.02)*r/333;
   art+=cut(mask,G(x-500*u,y-315*u,u,scene()));
   art+=C(x,y,r,'none',paper,3);
   if(wide){
    let xx=x+r+42,w=1000-margin-xx,mid=xx+w/2;
    let n=Array.from(TN),c=n.length>6?2:1,count=Math.ceil(n.length/c),spacing=Math.min(107,(H-236)/Math.max(count,3)),size=Math.min(spacing*.91,w/c*.83);
    for(let j=0;j<n.length;j++){let cx=mid+(c===2?(j<count?.57:-.57)*size:0);
    type+=T(n[j],cx,y+(j%count-(Math.min(n.length-count*Math.floor(j/count),count)-1)/2)*spacing+size*.34,size,paper,'serif',900)}
    type+=T('W U H A N',mid,margin+30,20,gold,'line',700,2.8)+L(xx+22,margin+49,1000-margin-22,margin+49,gold,2.5)
    +L(xx+22,fy-36,1000-margin-22,fy-36,gold,2.5)
   }else{
    let lo=y+r+34,hi=fy-stamp*1.97;
    type+=T(TN,500,(lo+hi)/2+Math.min(135,(hi-lo)*.77)*.325,Math.min(135,(hi-lo)*.77),paper,'serif',900,7,'middle',1000-2*margin);
    for(let i of [0,1])deco+=seq(5,j=>burst(i?1000-margin:margin,y+(j-2)*67,j===2?19:8,gold));
    type+=bottom(paper,gold)
   }
 }else{
   let rim=wide?23:small?35:31,iv=Math.max(62,margin+6),floor=fy-stamp*1.8-(wide?19:9);
   const drawStamp=(r,color)=>{
     let n=24,m=Math.round(H/1000*n);
     return seq(n,i=>C(1000*(i+.5)/n,r,9,color)+C(1000*(i+.5)/n,H-r,9,color))
     +seq(m,i=>C(r,H*(i+.5)/m,9,color)+C(1000-r,H*(i+.5)/m,9,color))
   }
   deco+=drawStamp(rim*.65,paper)+D(frame(rim+16,rim+16,1000-2*(rim+16),H-2*(rim+16)),'none',paper,3);
   let cap=wide?110:small?160:141,x=iv+11,y=cap,right=1000-x,w=right-x;
   let tsize=wide?75:small?84:100,bodyH=floor-y-tsize-24,cutY=Math.min(94,bodyH*.20);
   let mask='M'+x+' '+(y+bodyH)+'L'+x+' '+(y+cutY)+'C'+x+' '+(y-cutY*.29)+' '+right+' '+(y-cutY*.29)+' '+right+' '+(y+cutY)+'L'+right+' '+(y+bodyH)+'Z';
   deco+=D(mask,paper,paper,9);
   let hh=bodyH-8,iw=(idx<6)?w:Math.min(w,hh*1.54);
   let imageH=idx<6?hh:Math.min(hh,iw*.63);
   let inside=G(500-iw/2,y+4+(hh-imageH)/2,iw/1000,scene(imageH/630*1000/iw),0,imageH/630);
   if(hh-imageH>98)inside+=seq(2,i=>G(500,y+4+(i?hh-42:58),1,burst(0,0,16,hot)+L(-142,0,-34,0,hot,3)+L(34,0,142,0,hot,3)));
   if(iw<w-80)inside+=seq(2,i=>seq(3,j=>burst(i?right-48:x+48,y+bodyH*(.3+j*.2),15,ink)));
   art+=cut(mask,inside)+D(mask,'none',paper,5.5);
   type+=T(en,500,y-16,small?28:22,paper,'line',800,4,'middle',740);
   type+=T(TN,500,floor-7,tsize,paper,'serif',900,5,'middle',w*.83);
   type+=T('WH   /   0'+(idx+1),iv+11,Math.min(fy,H-rim-40),stamp,paper,'line',800,3,'start',260)
   +burst(500,fy-13,10,paper);
   for(let i of [x+27,right-27])deco+=burst(i,floor-tsize*.5,19,paper)
 }
 return {W,H,bl,mm,hh,all:layer('底色',rect)+layer('构图',deco)+layer(name+' · '+voice,art)+layer('题签',type)}
}
let svgId=0;
function artwork(s,k,p,bleed=false){
 let cid="frame"+(++svgId);
 let {W,H,bl,mm,hh,all}=design(s,k,p);if(!bleed)bl=0;
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+fm(mm+(bleed?s.bleed*2:0))+'mm" height="'+fm(hh+(bleed?s.bleed*2:0))+'mm" viewBox="'+[-bl,-bl,W+bl*2,H+bl*2].map(fm).join(' ')+'" overflow="hidden"><title>'+esc(s.title)+' / '+family(s)[k][0]+' / '+products[p][0]+'</title><metadata>'+esc('JIEYIN · AI-assisted design | 成品 '+mm+' x '+hh+' mm | 单边出血 '+(bleed?s.bleed:0)+' mm')+'</metadata><defs><clipPath id="'+cid+'">'+R(-bl,-bl,W+2*bl,H+2*bl,'#000')+'</clipPath></defs><g clip-path="url(#'+cid+')">'+all+'</g></svg>'
}

/* 每一行是可调整的产品建议，索引与武汉图鉴对应。 */
const people=[
 {short:'初游客',who:'初次来汉的游客',scene:'登楼后寄给朋友',why:'让收件人一眼认出武汉。用金色飞檐、靛蓝远山和中英文地名，构成一张旅行名片。',tag:'初见武汉',lens:'旅行纪念',hue:'琉璃金',names:['登楼远眺','旅行纪章','江城邮戳'],product:0,power:76,colors:['#fff0cf','#142f50','#da4021','#80abae','#f7b433','#236357','#882f1b']},
 {short:'建筑迷',who:'桥梁与建筑爱好者',scene:'收藏城市地标',why:'用蓝图网格和刻度突出钢梁结构，把录音起伏留在桥下，适合近看桥身细节。',tag:'江城构造',lens:'建筑收藏',hue:'工程蓝',names:['钢梁蓝图','取景镜头','桥影档案'],product:0,power:88,colors:['#e1f0ea','#0b3050','#d04a2d','#69aab9','#ffae40','#387b80','#873e30']},
 {short:'漫游者',who:'老街漫游与摄影爱好者',scene:'把散步记忆装进随身袋',why:'以红砖、苔绿和胶片边框还原老街的暖调，保留窗灯和树影，让画面像一张旅行底片。',tag:'沿街慢走',lens:'街巷漫游',hue:'砖红棕',names:['胶片漫步','街角镜窗','老街票根'],product:1,power:66,colors:['#fae6c5','#26382e','#c05935','#c7bc95','#eda542','#536444','#8a3927']},
 {short:'毕业生',who:'大学生与毕业生',scene:'和同学交换毕业纪念',why:'雾粉与青绿轻柔搭配，用贴纸、相纸留边和手写感题签，给班名或毕业年份留位置。',tag:'春日留念',lens:'校园纪念',hue:'樱花粉',names:['春日拍立得','樱花徽章','青春信笺'],product:1,power:72,colors:['#fff6eb','#613047','#bd305c','#ff9ab5','#fda45c','#39816e','#853447']},
 {short:'国风藏家',who:'国风文创收藏者',scene:'收藏一枚冬日花笺',why:'用朱砂、墨枝和绢白表现疏密关系，让梅花与印章成为小幅国风画。',tag:'疏影暗香',lens:'花鸟收藏',hue:'朱砂红',names:['疏影花笺','梅园团扇','朱砂小印'],product:2,power:60,colors:['#f9f3de','#223632','#b52b2a','#e18d7c','#bd8a37','#496049','#832b21']},
 {short:'银龄长者',who:'银龄长者',scene:'日常散步、买菜或赠友',why:'放大深色中文和荷花主体，减少小字与细碎装饰。用米白、荷叶青和藕粉留出清静水面。',tag:'荷风送福',lens:'日常与礼赠',hue:'荷叶青',names:['荷风清韵','月满荷塘','平安花笺'],product:1,power:55,colors:['#faf5df','#113c35','#bb3c51','#83a89a','#cb9639','#347660','#8d2b47']},
 {short:'美食青年',who:'爱打卡的年轻食客',scene:'过早后带走一枚小纪念',why:'放大挑面和蒸汽，用辣椒红、芝麻黄和粗体招牌，缩成冰箱贴也能看清。',tag:'过早去',lens:'美食打卡',hue:'辣椒红',names:['街头招牌','热辣徽章','过早贴纸'],product:2,power:90,colors:['#fff0c8','#202d38','#db341e','#ff993d','#ffc239','#16745e','#923718']},
 {short:'思乡游子',who:'在外生活的武汉人',scene:'给家人寄一张家乡味道',why:'用老字号招牌的墨绿、麦黄和双线框，保留家常早餐的熟悉感，适合写上自己的家乡话。',tag:'想念这一口',lens:'乡情礼赠',hue:'搪瓷绿',names:['老店招牌','家乡碗碟','怀旧餐票'],product:0,power:63,colors:['#fff0ce','#124437','#b84325','#d5883b','#f5c74d','#347b50','#833619']},
 {short:'亲子家庭',who:'亲子家庭',scene:'一起挑一只早餐伙伴',why:'把面窝画成有表情的小伙伴，配圆角、彩点和清楚的大字，适合亲子一起选图和录音。',tag:'早安武汉',lens:'亲子互动',hue:'晴空蓝',names:['早安伙伴','快乐泡泡','早餐贴纸'],product:1,power:70,colors:['#fff3d2','#184568','#ee633e','#e39436','#ffbf42','#008573','#9f4119']}
];
const styles=['SIGNATURE','MEDALLION','KEEPSAKE'];
function audience(s){return s.aud==null?subject(s):s.aud}
function buyer(s){return people[audience(s)]}
function family(s){return s.classic?themes:buyer(s).names.map((n,i)=>[n,styles[i],buyer(s).hue+' · '+buyer(s).lens])}
function cornerRect(x,y,w,h,r){
 const k=.55228475*r;
 return 'M'+(x+r)+' '+y+'L'+(x+w-r)+' '+y+'C'+[x+w-r+k,y,x+w,y+r-k,x+w,y+r].join(' ')+'L'+(x+w)+' '+(y+h-r)+'C'+[x+w,y+h-r+k,x+w-r+k,y+h,x+w-r,y+h].join(' ')+'L'+(x+r)+' '+(y+h)+'C'+[x+r-k,y+h,x,y+h-r+k,x,y+h-r].join(' ')+'L'+x+' '+(y+r)+'C'+[x,y+r-k,x+r-k,y,x+r,y].join(' ')+'Z'
}
function chop(x,y,r,c,paper){
 return G(x,y,r/100,D(cornerRect(-47,-48,94,96,8),c)+D(frame(-38,-39,76,78),'none',paper,3)+T('武',0,-5,31,paper,'serif',900)+T('汉',0,31,31,paper,'serif',900),-4)
}
function happy(ink,red,mode){
 let v='';
 for(let i of [-1,1]){
  v+=E(106*i,9,22,12,red);
  if(mode%2===0&&i===1||mode===1)v+=D('M'+(106*i-15)+' -13 C'+[106*i-7,-36,106*i+8,-36,106*i+16,-13].join(' '),'none',ink,8);
  else v+=E(102*i,-23,10,16,ink)+C(102*i-2,-28,3,'#ffffff')
 }
 v+=D('M-22 73 C-14 99 17 99 23 73','none',ink,7);
 return v
}
function chinaLeaf(x,y,scale,angle,c,line){
 let g=D('M-175 17C-223 -40 -106 -91 -55 -60C-12 -114 52 -78 79 -63C157 -68 196 -4 168 23C161 52 123 71 58 65C-3 90 -114 74 -175 17Z',c);
 g+=seq(13,j=>{
  let a=.33+2*PI*j/13;
  return D('M0 9C'+[40*cos(a),14+29*sin(a),120*cos(a),3+48*sin(a),158*cos(a),4+58*sin(a)].map(fm).join(' '),'none',line,j%3?1.6:3.3)
 });
 return G(x,y,scale,g+E(-67,-21,12,6,'#f4f4da')+E(44,28,5,3,'#fafae8'),angle)
}
function quietPond(s,P,a,ratio,mode){
 const [paper,ink,hot,blue,gold,green,rust]=P;
 const g=a.gain,Q=profile(a),pink=tint(paper,hot,.31),cream='#fff8df';
 let v=R(0,0,1000,630,paper);
 let sx=mode===1?639:725;
 v+=E(sx,141,99*ratio,99,tint(paper,gold,.51));
 v+=D('M-8 307 C144 273 189 154 314 202 C413 222 473 242 542 197 C687 123 763 276 815 234 C915 167 921 160 1020 188 L1020 510 L-8 510Z',tint(paper,blue,.38))
 +D('M0 268 C133 239 195 324 303 309 C429 263 543 182 687 285 C811 354 942 214 1010 233 L1010 566 L0 570Z',tint(paper,blue,.69))
 +D('M0 330 C268 395 570 305 1001 336L1001 630L0 630Z',tint(paper,blue,.19));
 v+=bird(770,108,.53,ink,-12)+bird(830,81,.32,ink,-9);
 for(let j=0;j<6;j++){
  let t=j/5,d=Q.piece(j,6).rise,x=533+56*Q.drift+sin(j*.8)*42,y=449+j*26;
  v+=E(x,y,60+j*28+201*d,7+j*2+24*d,'none',j%2?tint(ink,blue,.32):gold,2.5+d*9);
 }
 const tendril=(x,y,z,c)=>D('M'+x+' 600 C'+(x+90)+' 453 '+(x-21)+' 451 '+z+' '+y,'none',c,6);
 v+=tendril(305,340,352,green)+tendril(666,387,681,green)+tendril(803,285,850,green);
 v+=chinaLeaf(123,416,1.24,-6,green,blue)+chinaLeaf(880,416,1.22,8,tint(ink,blue,.28),blue);
 function lily(x,y,scale,spark){
  let p='';
  function petal(ang,height,width,c,edge){
   return G(0,0,width,D('M0 0 C-49 -24 -77 -105 -35 -169 C-20 -193 -4 -209 0 -230 C21 -188 107 -89 0 0Z',c,edge,3)
    +D('M0 -6 C-28 -63 -26 -122 -10 -169 M0 -9 C25 -63 21 -125 6 -195','none',tint(c,edge,.48),2.3),ang,height);
  }
  p+=petal(3,1.08,.82,pink,hot);
  for(let q of [-1,1])p+=petal(q*(26+spark*11),1,.84,pink,hot)+petal(q*(56+spark*14),.91,.85,cream,hot)+petal(q*(81+spark*8),.8,.84,hot,rust);
  p+=petal(-9,.84,.94,cream,hot)+petal(18,.72,.85,pink,hot)+E(0,-30,50,17,gold)+seq(11,j=>L(6*j-30,-21,j*9-42,-52-15*cos(j*7),gold,5));
  p+=petal(-63-spark*14,.63,.59,pink,hot)+petal(63+spark*14,.65,.64,pink,hot)+petal(-11,.47,.92,hot,rust);
  return G(x,y,scale*clamp(.8,ratio,1.15),p,0,scale)
 }
 v+=lily(355,343,1.00+.27*Q.piece(1,3).rise,Q.piece(1,3).rise)+lily(671,397,.58+.13*Q.piece(2,3).rise,g);
 v+=G(850,284,.75,D('M0 0 C-62 -44 -22 -107 0 -136 C25 -88 53 -23 0 0Z',pink,hot,4)+D('M0 0C-10 -37 -17 -71 0 -136C4 -96 5 -45 0 0Z',hot),12);
 v+=chinaLeaf(795,554,1.47,-5,green,blue)+chinaLeaf(146,571,1.49,4,ink,blue)+chinaLeaf(314,513,.86,-10,tint(green,blue,.28),cream);
 for(let j=0;j<8;j++){
  let t=j/7,y=426+90*t+24*sin(t*8)-107*a.pulse(t);
  v+=G(365+42*j,y,.08+Q.piece(j,8).rise*.88,D('M-44 0 C-9 -36 14 -30 46 0 C6 31 -20 24 -44 0Z',j%2?hot:pink,hot,2),-16+30*sin(j))
 }
 return v
}
function design(s,k,p){
 if(s.classic)return standard(s,k,p);
 const [mm,hh]=s.sizes[p],W=1000,H=1000*hh/mm,bl=s.bleed*1000/mm,t=s.title,idx=subject(s),i=audience(s),pr=people[i],senior=i===5,wide=p===0,small=p===2;
 const [paper,ink,hot,blue,gold,green,rust]=getPal(s,k),u=W/mm,m=Math.max(45,(senior?5:4.6)*u),st=Math.max(senior?27:19,1.86*u),by=H-m-st*.45,cap=by-st*1.5;
 const antique=i===4||senior,soft=i===8||i===3,face=[0,2,4,5,7].includes(i)?'serif':'sans';
 let art='',label='',trim='',back=paper;
 const white='#fffaf0',red='#a72b22',ocean='#0e4d67',rose='#efafbd',zh=i===idx?pr.tag:['初见武汉','江城构造','沿街慢走','青春留念','江城画意','平安常伴','武汉好礼','想念武汉','早安武汉'][i];
 const artOf=ratio=>vignette(s,k,idx,ratio);
 const center=(x,y,w,h,zoom=1)=>{
   let sy=h/630,sx=w/1000,fy=sy,fx=sx;
   if(idx>=6){fx=Math.min(sx,sy);fy=fx}
   if(Math.abs(zoom-1)>.01){fx*=zoom;fy*=zoom}
   return G(x+w/2-fx*500,y+h/2-fy*315,fx,artOf(fy/fx),0,fy)
 };
 const panel=(x,y,w,h,crop=frame(x,y,w,h),bg=paper)=>cut(crop,R(x,y,w,h,bg)+center(x,y,w,h));
 const tag=(str,x,y,width,height,c,fg,sz,angle=0)=>G(x,y,1,D(cornerRect(-width/2,-height/2,width,height,Math.min(height*.28,16)),c)+T(str,0,sz*.35,sz,fg,'sans',800,2,'middle',width-20),angle);
 const footer=(c,b,word=zh,rule=true)=>{
   let g=rule?L(m,cap,W-m,cap,c,senior?3:2):'';
   g+=T(word,500,by,st,c,face,800,2,'middle',540);
   if(!senior)g+=burst(m+9,by-st*.34,st*.39,b)+burst(W-m-9,by-st*.34,st*.39,b);
   return g
 };
 const edges=(x,y,w,h,c,qty=3)=>seq(qty,j=>D(frame(x+j*6,y+j*6,w-j*12,h-j*12),'none',c,j?1.6:4));
 const title=(x,y,size,c,limit,ff=face,sp=4)=>letterArt(s,x,y,size,c,limit);
 const dotTrail=(x,y,count,step,c)=>seq(count,j=>C(x+j*step,y,4,c));
 const grid=(x,y,w,h,c)=>seq(1+Math.floor(w/32),j=>L(x+32*j,y,x+32*j,y+h,c,j%5?1:2.5))+seq(1+Math.floor(h/32),j=>L(x,y+32*j,x+w,y+32*j,c,j%5?1:2.5));
 const align=(x,y,c)=>L(x-14,y,x+14,y,c,3)+L(x,y-14,x,y+14,c,3);
 const nameEn=catalog[idx][1];
 const gentle=senior?175:146;
 function imprint(cx,y,width,height,col){
  return D(cornerRect(cx-width/2,y,width,height,Math.min(width/2,height/2)),col)
 }
 if(k===0){
  if(antique){
   const top=wide?H*.256:small?H*.266:H*.235;
   let z=Math.min(senior?175:145,(top-5*u)*.81);
   back=paper;
   label+=title(470,top-13,z,ink,740)+chop(888,top-z*.53,Math.min(87,z*.71),red,paper);
   const sy=top+10,bottom=cap-16;
   art=panel(0,sy,1000,bottom-sy,cornerRect(0,sy,1000,bottom-sy,4));
   if(i===4)trim+=L(90,top+2,910,top+2,gold,3)+L(106,top+11,894,top+11,gold,1.8);
   label+=footer(ink,hot,zh,false)
  }else if(i===1){
   back=ink;
   trim+=grid(-30,-20,1080,H+60,tint(ink,blue,.19));
   let t0=m+(wide?82:113),y=t0+39;
   label+=letterArt(s,m+10,t0,wide?79:96,paper,1000-2*m-163,'start')+T('WH  /  02',1000-m-5,t0-7,small?28:24,gold,'mono',700,1,'end',145);
   art=panel(m,y,1000-2*m,cap-y-38);
   art+=edges(m,y,1000-2*m,cap-y-38,paper,1);
   for(let x of [m,1000-m])for(let z of [y,cap-38])art+=align(x,z,gold);
   label+=footer(paper,gold,nameEn);
   trim+=seq(37,j=>L(m+j*(1000-2*m)/36,cap-22,m+j*(1000-2*m)/36,cap-(j%6?13:5),blue,2))
  }else if(i===2){
   back='#302e29';let ww=1000-2*m,hole=wide?19:26,sy=m+55,eh=cap-(wide?145:213);
   trim+=seq(16,j=>D(cornerRect(m+j*(ww-26)/15,m,26,hole,4),paper)+D(cornerRect(m+j*(ww-26)/15,eh+15,26,hole,4),paper));
   art=panel(m,sy,ww,eh-sy);
   label+=letterArt(s,m,cap-25,wide?70:111,paper,ww-202,'start')+tag('武汉漫步',1000-m-95,cap-55,182,56,gold,ink,28,-4)+footer(paper,gold,idx===2?'HANKOU   /   03':'WUHAN')
  }else if(i===3){
   back=rose;
   let sy=m+42,low=cap-(wide?119:174),w=1000-2*m;
   trim+=D(cornerRect(m-15,m-4,w+30,cap-m+12,8),white);
   art=panel(m+18,sy,w-36,low-sy);
   art+=G(459,m+14,1,R(-95,-18,190,36,'#f9d971'),-6);
   label+=letterArt(s,m+16,cap-25,wide?74:104,ink,w-171,'start')+G(859,cap-(wide?54:84),.75,flower(0,0,54,hot,gold,paper,5,23));
   label+=footer(ink,hot,idx===3?'春日相见':'青春相见',false)
  }else if(i===6){
   back=hot;
   let y=m+(wide?119:194);
   label+=letterArt(s,m+12,y-22,wide?94:145,paper,1000-2*m-207,'start')+tag(idx>=6?'过早去':'武汉游',1000-m-90,y-(wide?62:77),178,69,gold,ink,40,-7);
   let wh=cap-y-16;
   const stripe=seq(25,j=>R(-bl+j*(1000+bl*2)/24,y-5,19,wh+8,gold));
   trim+=stripe;
   art=panel(m,y,1000-2*m,wh,cornerRect(m,y,1000-2*m,wh,48));
   label+=footer(paper,gold,idx>=6?'武汉 · 过早':'武汉 · 城市漫步',false);
  }else if(i===7){
   back=ink;let sy=m+32,lo=cap-(wide?109:145),w=1000-2*m;
   trim+=edges(m-14,m-18,w+28,cap-m+20,gold,2);
   art=panel(m+16,sy,w-32,lo-sy,cornerRect(m+16,sy,w-32,lo-sy,59));
   label+=title(500,cap-24,wide?79:103,paper,w-122)+footer(paper,gold,idx>=6?'汉口老味道':'武汉来信',false);
   for(let x of [m+56,1000-m-56])trim+=burst(x,cap-(wide?55:70),23,gold,8)
  }else if(i===8){
   back='#a9dedc';
   let t0=m+(wide?110:161),y=t0+25;
   trim+=seq(21,n=>C(35+n%2*933,15+n*H/21,12+n%3*4,[gold,white,hot][n%3]));
   label+=title(500,t0,wide?100:134,ink,1000-2*m-112,'sans',8);
   let h=cap-y-15;
   art=panel(m,y,1000-2*m,h,cornerRect(m,y,1000-2*m,h,Math.min(139,h*.33)));
   label+=footer(ink,hot,'武汉 · 早上好',false)
  }else{
   let y0=m+(wide?88:154),y=y0+(wide?47:65);
   label+=title(500,y0-8,wide?74:128,ink,1000-2*m-64);
   label+=T(nameEn,500,y0+(wide?29:49),small?31:23,ink,'line',800,4,'middle',1000-2*m-60);
   art=panel(-bl,y,1000+2*bl,cap-y-9);
   trim+=seq(2,z=>burst(z?W-m-4:m+4,y0-30,22,hot,6));
   label+=footer(ink,hot,'中国武汉    WUHAN')
  }
 }else if(k===1){
  back=senior?ink:i===3?'#773149':i===8?'#f6b535':i===6?'#293b39':ink;
  const typecolor=i===8?ink:paper,metal=soft?white:gold;
  const r=wide?Math.min(H*.38,277):Math.min(372,H*.32),x=wide?350:500,y=wide?H*.5:m+r-23;
  const mask=ovalPath(x,y,r,r);
  trim+=C(x,y,r+15,'none',metal,senior?6:3.4)+C(x,y,r+6,'none',paper,2.5);
  if(i===1||i===0)trim+=seq(52,n=>{let a=n/52*2*PI;return L(x+(r+19)*cos(a),y+(r+19)*sin(a),x+(r+(n%4===0?34:25))*cos(a),y+(r+(n%4===0?34:25))*sin(a),metal,n%4?2.6:5)});
  else if(!antique)trim+=seq(i===2?24:32,j=>{let a=j/(i===2?24:32)*2*PI;return C(x+(r+28)*cos(a),y+(r+28)*sin(a),i===8?13:i===7?4:7,metal)});
  let rad=(idx===0||idx===2?.997:idx===1?1.055:idx>=6?.951:1.01)*r/315;
  art+=cut(mask,C(x,y,r,paper)+G(x-500*rad,y-315*rad,rad,artOf(1)))+C(x,y,r,'none',paper,4);
  if(wide){
   let cx=794,n=Array.from(t),cols=n.length>6?2:1,q=Math.ceil(n.length/cols),span=Math.min(117,(H-219)/Math.max(3,q)),size=Math.min(111,span*.845,194/cols);
   for(let j=0;j<n.length;j++){
    let seat=Math.floor(j/q);
    let yy=H*.497+(j%q-(Math.min(n.length-q*seat,q)-1)/2)*span+size*.34;
    label+=letterArt(s,cx+(cols===1?0:seat===0?-.57:.57)*size,yy,size,typecolor,size*1.13,'middle',j,n[j])
   }
   if(antique)label+=chop(930,cap-29,42,red,paper);
   else label+=T(i===0?'WUHAN':zh,cx,m+27,24,metal,'sans',700,2,'middle',210)
  }else{
   let low=y+r+39,h=cap-low;
   let z=Math.min(gentle,h*.75);
   label+=title(500,low+h*.52+z*.31,z,typecolor,1000-2*m-22);
   label+=footer(typecolor,metal,zh,!antique);
   for(let q of [-1,1]){
    let x0=500+q*(r+49);
    trim+=antique?L(x0,y-70,x0,y+70,metal,4):G(x0,y,1,burst(0,-54,13,metal)+burst(0,0,20,metal)+burst(0,54,13,metal))
   }
  }
 }else{
  let edge=wide?16:24,rim=antique?ink:i===2?rust:i===7?green:hot;
  let lo=cap-(wide?124:167),xx=m+10,yy=m+49,w=1000-2*xx,h=lo-yy;
  back=antique?paper:rim;
  const c=antique?ink:paper;
  if(antique){
   trim+=edges(edge,edge,1000-edge*2,H-2*edge,i===4?red:ink,2);
   trim+=seq(4,j=>G(j%2?W-edge-14:edge+14,j>=2?H-edge-14:edge+14,1,burst(0,0,11,gold,8)));
   label+=T(zh,500,m+32,32,ink,face,900,5);
  }else{
   let dots=i===8?19:25;
   trim+=seq(dots,j=>C((j+.5)*W/dots,edge,8.3,paper)+C((j+.5)*W/dots,H-edge,8.3,paper));
   trim+=seq(2,j=>seq(Math.floor(H/40)-2,n=>C(j?1000-edge:edge,54+40*n,8.3,paper)));
   label+=T(i===0?nameEn:zh,500,m+29,small?30:24,paper,face,800,3.5,'middle',770);
  }
  const curve=Math.min(h*.28,105);
  let mask=i===7||i===1||i===4?frame(xx,yy+9,w,h-9):i===3||i===8?cornerRect(xx,yy+7,w,h-7,68):'M'+xx+' '+lo+'L'+xx+' '+(yy+curve)+'C'+[xx,yy-curve*.25,1000-xx,yy-curve*.25,1000-xx,yy+curve].join(' ')+'L'+(1000-xx)+' '+lo+'Z';
  art=panel(xx,yy,w,h,mask)+D(mask,'none',antique?green:paper,4);
  label+=title(senior?470:500,cap-25,wide?76:113,c,senior?Math.min(699,w-166):w-98);
  if(senior)label+=chop(879,cap-53,67,red,paper);
  label+=footer(c,antique?hot:paper,antique?'武 汉':'武汉　/　0'+(idx+1),false);
 }
 return {W,H,bl,mm,hh,all:layer('底色',R(-bl-1,-bl-1,W+bl*2+2,H+bl*2+2,back))+layer('边饰',trim)+layer(catalog[idx][0],art)+layer('题字',label)}
}

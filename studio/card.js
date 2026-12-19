// 明信片的两面共享净尺寸、出血和主题；画稿按正读方向交付。
function cardBack(s,k){
 const [mm,hh]=s.sizes[0],W=1000,H=hh*1000/mm,bl=s.bleed*1000/mm,unit=W/mm;
 const [stock,navy,scarlet,pale,gold,green,rust]=getPal(s,k);
 const typed=s.classic?subject(s):audience(s),idx=subject(s),elder=typed===5,kid=typed===8;
 const ink=contrast(navy)?'#23443c':navy,lead=tint(ink,'#563b2b',.18);
 const paper=tint(stock,'#fffef5',.73),edge=tint(ink,paper,.47),line=tint(ink,paper,.56);
 const accent=k===0?scarlet:k===1?green:rust,decor=tint(accent,ink,.24);
 const M=Math.max(52,5.5*unit),end=W-M,mid=534;
 const postBoxes=(x,y,side,c,width=2.5)=>seq(6,i=>D(frame(x+i*side*1.2,y,side,side),'none',c,width));
 let base=R(-bl-1,-bl-1,W+bl*2+2,H+bl*2+2,paper),art='',type='';
 const boxW=132,boxH=161,sx=end-boxW,sy=M;
 const perforation=(x,y,w,h,c)=>{
   let line=D(frame(x,y,w,h),'none',c,2.5);
   for(let i=0;i<10;i++)line+=C(x+(i+.5)*w/10,y,3.8,paper)+C(x+(i+.5)*w/10,y+h,3.8,paper);
   for(let i=0;i<12;i++)line+=C(x,y+(i+.5)*h/12,3.8,paper)+C(x+w,y+(i+.5)*h/12,3.8,paper);
   return line
 };
 art+=postBoxes(M,M,40,tint(scarlet,rust,.29),3.4);
 art+=perforation(sx,sy,boxW,boxH,edge);
 type+=T('贴邮票处',sx+boxW/2,sy+boxH*.54,20,edge,'sans',550,2,'middle',110);
 const label='明 信 片';
 type+=T(label,mid+9,M+27,33,ink,'serif',800,5,'middle',220)+T('POSTCARD',mid+8,M+58,17,lead,'line',700,4);
 let baseln=H-M-8,wrMax=H-M-151;
 art+=L(mid,M+104,mid,baseln-7,line,2);
 if(k===1)art+=L(mid+6,M+104,mid+6,baseln-7,line,1.3);
 art+=C(mid,M+101,5,decor)+C(mid,baseln-6,5,decor);
 // 写字行与收件区错开，右上角完全留给实体邮票。
 const guide=(x,y,w,c)=>seq(Math.floor(w/9),j=>L(x+j*9,y,x+j*9+5.2,y,c,1.55));
 const lines=elder?3:4,step=(wrMax-153)/(lines-1);
 for(let j=0;j<lines;j++)art+=guide(M,153+j*step,mid-M-49,line);
 const rx=mid+46,addrY=sy+boxH+55,delta=Math.min(82,(baseln-addrY-95)/2);
 type+=T('寄给',rx,addrY,elder?25:21,lead,'sans',600,2,'start');
 art+=L(rx+68,addrY+6,end,addrY+6,line,2.1)
     +L(rx,addrY+delta+6,end,addrY+delta+6,line,2.1)
     +L(rx,addrY+2*delta+6,end,addrY+2*delta+6,line,2.1);
 type+=T('寄件人邮编',end-196,baseln-8,elder?21:18,lead,'sans',500,1.4,'end');
 art+=postBoxes(end-179,baseln-30,24,edge,1.8);
 // 角标只取题材画面。小尺寸下省去微缩题字。
 const side=Math.min(118,H-M-wrMax-18),x=M+side/2,y=baseln-side*.5;
 const mask=k===1?ovalPath(x,y,side*.5,side*.5):k===2?cornerRect(x-side/2,y-side/2,side,side,6):cornerRect(x-side/2,y-side/2,side,side,kid?25:12);
 let scale=side/(idx>=6?780:712);
 art+=cut(mask,R(x-side/2,y-side/2,side,side,stock)+G(x-500*scale,y-315*scale,scale,vignette(s,k,idx,1)));
 art+=D(mask,'none',decor,2);
 if(k===1)art+=C(x,y,side*.5+4,'none',decor,1.5);
 let tx=x+side/2+22,tw=mid-tx-24;
 if(s.classic)type+=T(s.title,tx,y-10,41,ink,'serif',900,2,'start',tw);
 else type+=letterArt(s,tx+4,y-10,42,ink,tw-10,'start');
 type+=T('武汉   /   0'+(idx+1)+'    '+['A','B','C'][k],tx,y+23,17,lead,'sans',650,1.4,'start',tw)
      +T('街印',tx,y+46,15,lead,'sans',500,1.2,'start',tw);
 const pattern=signSamples(s);
 let wave='';
 for(let j=0;j<3;j++)wave+=band(34,t=>[652+127*t,M+22+10*j+4*sin(PI*3*t)-11*pattern.pulse(t)],t=>1.5+1.25*sin(PI*t),decor);
 art+=wave;
 return {W,H,bl,mm,hh,all:layer('暖白纸底',base)+layer('邮编、邮票位、手写区与主题小图',art)+layer('题字',type)}
}
function backArt(s,k,bleed=false){
 let {W,H,bl,mm,hh,all}=cardBack(s,k);if(!bleed)bl=0;
 let b=bleed?s.bleed*2:0,cid='reverse'+(++svgId);
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+fm(mm+b)+'mm" height="'+fm(hh+b)+'mm" viewBox="'+[-bl,-bl,W+2*bl,H+2*bl].map(fm).join(' ')+'" overflow="hidden"><title>'+esc(s.title)+' / '+family(s)[k][0]+' / 明信片背面</title><metadata>街印 · 明信片背面 · AI-assisted design</metadata><defs><clipPath id="'+cid+'">'+R(-bl,-bl,W+2*bl,H+2*bl,'#000')+'</clipPath></defs><g clip-path="url(#'+cid+')">'+all+'</g></svg>'
}
// 透明棉帆布空袋底图只用于效果预览，不进入生产文件。
const bagUrl=URL.createObjectURL(new Blob([Uint8Array.from(atob(canvasBase64),x=>x.charCodeAt(0))],{type:'image/svg+xml'}));
function tote(s,k){
 // 正面约在图中的 x=7.0..93%, y=30.7..98.4%。印花按袋身宽 350、高 400 mm 定位。
 let w=(s.sizes[1][0]/350)*85.8;
 return '<span class="cotton"><img class="toteBase" alt="" draggable="false" src="'+bagUrl+'"><span class="silk" style="width:'+w+'%">'+artwork(s,k,1)+'</span></span>'
}
function scene(s,k){
 let ratio=s.sizes[0][0]/s.sizes[0][1],ww=Math.min(32.6,21.4*ratio);
 const btn=(cl,name,n,svg)=>'<button type="button" class="mock '+cl+'" aria-label="'+name+'" title="'+name+'" onclick="'+n+'">'+svg+'</button>';
 return '<div class="scene"><div class="collection" style="--cw:'+fm(ww)+'%">'+
 btn('stationery frontFace','放大明信片正面','cardViewer(0)',artwork(s,k,0))+
 btn('stationery otherFace','放大明信片背面','cardViewer(1)',backArt(s,k))+
 btn('cottonMock','查看棉帆布袋与印花','bagViewer()',tote(s,k))+
 btn('magnet','放大冰箱贴','focusArt(2)',artwork(s,k,2))+
 '</div></div>'
}
let reverseProof=false;
function cardViewer(side=2){
 product=0;reverseProof=side===1;draw();
 let k=series,s=state;
 const face=(i)=>'<button type="button" class="zoomCard" aria-label="'+(i?'明信片背面':'明信片正面')+'" onclick="cardViewer('+(side===2?i:2)+')">'+(i?backArt(s,k):artwork(s,k,0))+'<small>'+(i?'背面　/　写信与地址':'正面　/　主题图案')+'</small></button>';
 modal('明信片 · '+family(s)[k][0],'<div class="cardSwitch" id="cardsView"><div class="row"><div class="seg">'+['正面','背面','并排看'].map((t,i)=>'<button aria-selected="'+(side===i)+'" onclick="cardViewer('+i+')">'+t+'</button>').join('')+'</div><span>'+sizeText(s,0)+'　单边出血 '+s.bleed+' mm</span></div>'+
 '<div class="postalSheet '+(side===2?'twins':'single')+'">'+(side===2?face(0)+face(1):face(side))+'</div><p class="small">双页文件按正面、背面排列。邮票框为留空示意，印前先核对翻面方向，邮寄请按实际要求贴票。</p>'+
 '<div class="outputs">'+(side===2?'':'<button class="soft" onclick="cardFile('+side+',true)">下载'+(side?'背':'正')+'面 SVG</button><button class="soft" onclick="cardFile('+side+',false)">下载'+(side?'背':'正')+'面 PDF</button>')+'<button class="cta" onclick="getPDF()">下载双页 PDF</button></div></div>',true)
}
async function cardFile(back,svg){
 if(!requested())return;
 const s=structuredClone(state),k=series,tag=titleOf(s,k,0)+(back?'-背面':'-正面');
 if(svg)return saveFile(tag+'.svg',back?backArt(s,k,true):artwork(s,k,0,true),'image/svg+xml');
 try{saveFile(tag+'.pdf',await pdf(s,k,0,back?'back':'front'),'application/pdf')}catch(e){info('出片失败，请在新版浏览器中打开。')}
}
function bagCloseups(s,k){
 return '<div class="fiberDetails"><figure class="materialPart"><span class="lookCloser">'+tote(s,k)+'</span><b>交叉加固走线</b><span class="captionMat">提手与袋口的接缝</span></figure><figure class="materialPart"><span class="lookCloser corner" style="--inspect:-'+fm(49+42.9*s.sizes[1][0]/350)+'%">'+tote(s,k)+'</span><b>棉帆布纹理</b><span class="captionMat">印花边缘与织物细节</span></figure></div>'
}
function bagViewer(pattern=false){
 product=1;draw();
 const s=state,k=series;
 modal('棉帆布袋 · '+family(s)[k][0],'<div class="cardSwitch" id="cottonView"><div class="row"><div class="seg"><button aria-selected="'+(!pattern)+'" onclick="bagViewer(false)">袋面效果</button><button aria-selected="'+pattern+'" onclick="bagViewer(true)">印花原稿</button></div><span>印花 '+sizeText(s,1)+'</span></div><div class="bagDetail">'+(pattern?artwork(s,k,1):tote(s,k)+bagCloseups(s,k))+'</div><p class="small">米白棉帆布、加固提带与袋边走线为效果示意。实际手感、厚度与印花色差需实物打样。PDF 和 SVG 只含平面印花。</p><div class="outputs"><button class="soft" onclick="getSVG()">印花 SVG</button><button class="cta" onclick="getPDF()">印花 PDF</button></div></div>',true)
}
function changeProofFace(back){reverseProof=!!back;draw()}
function showCardProof(){
 if(view!==2||product!==0)return;
 const kit=document.querySelector('.presskit');
 kit.querySelector('select').insertAdjacentHTML('afterend','<div class="faceSelect seg"><button onclick="changeProofFace(0)" aria-selected="'+!reverseProof+'">正面</button><button onclick="changeProofFace(1)" aria-selected="'+reverseProof+'">背面</button></div>');
 kit.querySelector('.cta').textContent='出片双页 PDF';
 const checkbox=kit.querySelector('input');
 checkbox.onchange=()=>$('proofArt').innerHTML=proof(state,series,0,checkbox.checked);
}

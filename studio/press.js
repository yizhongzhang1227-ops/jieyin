/* 街印的离线出片器。只使用本项目内的绘图指令。W3C SVG 到 PDF 路径，字形用高分辨率单色模板。 */
const enc=new TextEncoder(),bytes=x=>typeof x==='string'?enc.encode(x):x;
function concat(...arr){arr=arr.map(bytes);let out=new Uint8Array(arr.reduce((a,b)=>a+b.length,0)),pos=0;for(let a of arr){out.set(a,pos);pos+=a.length}return out}
const flate=async a=>new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
const rgb=c=>[1,3,5].map(i=>fm(parseInt(c.slice(i,i+2),16)/255)).join(' ');
function pdfPath(d){
 const ts=d.match(/(?:[-+]?\d*\.?\d+(?:e[-+]?\d+)?|[MLCZ])/g),out=[];let i=0;
 while(i<ts.length){
  let mode=ts[i++],qty={M:2,L:2,C:6,Z:0}[mode];
  if(qty===undefined)throw Error('路径无法解析 '+mode);
  if(qty)out.push(ts.slice(i,i+qty).map(fm).join(' '));
  out.push({M:'m',L:'l',C:'c',Z:'h'}[mode]);i+=qty
 }return out.join(' ')
}
async function incl(stream,meta=''){const bin=await flate(stream);return concat('<< '+meta+' /Length '+bin.length+' /Filter /FlateDecode >>\nstream\n',bin,'\nendstream')}
async function pdf(s,k,p,side='auto'){
 const [w,h]=s.sizes[p],unit=72/25.4,bd=s.bleed,pad=5+bd,pt=x=>fm(x*unit),b=[null,null,null],pages=[];
 const sides=p===0?(side==='front'?[false]:side==='back'?[true]:[false,true]):[false];
 for(const reverse of sides){
 const pageID=b.length,ct=pageID+1,res=[];
 pages.push(pageID+' 0 R');b.push(null,null);
 let xml=new DOMParser().parseFromString(reverse?backArt(s,k,true):artwork(s,k,p,true),'image/svg+xml');
 if(xml.querySelector('parsererror'))throw Error('图案异常');
 let ops=['q',fm(unit)+' 0 0 '+fm(-unit)+' '+pt(pad)+' '+pt(h+pad)+' cm',
 'q',[-bd,-bd,w+2*bd,h+2*bd].join(' ')+' re W n',
 [w/1000,0,0,w/1000,0,0].join(' ')+' cm'];
 ops[1]=[unit,0,0,-unit,pt(pad),pt(h+pad)].join(' ')+' cm';
 async function walk(el){
  const get=t=>el.getAttribute(t),n=t=>Number(get(t)),fill=get('fill'),line=get('stroke'),weight=n('stroke-width'),tag=el.localName,yes=fill&&fill!=='none',pen=line&&line!=='none'&&weight;
  if(tag==='g'||tag==='svg'){
   if(get('transform')){
    const mx=get('transform').slice(7,-1).split(/ +/).map(Number);
    ops.push('q',get('transform').slice(7,-1)+' cm');
    el._scale=(el.parentNode._scale||1)*Math.max(Math.hypot(mx[0],mx[1]),Math.hypot(mx[2],mx[3]))
   }else el._scale=el.parentNode._scale||1;
   if(get('data-mask'))ops.push('q',pdfPath(get('data-mask'))+' W n');
   for(let child of el.children)await walk(child);
   if(get('data-mask'))ops.push('Q');
   if(get('transform'))ops.push('Q');return
  }
  if(tag==='title'||tag==='metadata'||tag==='defs')return;
  if(tag!=='text'&&get('stroke-linecap')==='round')ops.push('q 1 J 1 j');
  if(yes)ops.push(rgb(fill)+' rg');
  if(pen)ops.push(rgb(line)+' RG '+weight+' w');
  let x=n('x'),y=n('y');
  if(tag==='text'){
   const text=el.textContent,z=n('font-size'),f=get('data-face'),wt=n('font-weight'),sp=n('letter-spacing'),a=get('text-anchor');
   const factor=w/1000*900/25.4*(el.parentNode._scale||1),cv=document.createElement('canvas'),ctx=cv.getContext('2d',{willReadFrequently:true});
   let tw=widthOf(text,z,f,wt,sp),margin=z*.16;
   cv.width=Math.ceil((tw+2*margin)*factor);cv.height=Math.ceil(z*1.56*factor);
   ctx.scale(factor,factor);ctx.font=font(z,f,wt);ctx.fillStyle='black';ctx.textBaseline='alphabetic';
   if(pen){ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=weight;ctx.strokeStyle='black';ctx.strokeText(text,margin,z*1.14)}
   if('letterSpacing' in ctx){ctx.letterSpacing=sp+'px';ctx.fillText(text,margin,z*1.14)}
   else {let left=margin;for(let c of text){ctx.fillText(c,left,z*1.14);left+=ctx.measureText(c).width+sp}}
   let pixels=ctx.getImageData(0,0,cv.width,cv.height).data,row=Math.ceil(cv.width/8),bits=new Uint8Array(row*cv.height);
   for(let yy=0,i=3;yy<cv.height;yy++)for(let xx=0;xx<cv.width;xx++,i+=4)if(pixels[i]>=110)bits[yy*row+(xx>>3)]|=128>>(xx%8);
   let id=b.length;
   b.push(await incl(bits,'/Type /XObject /Subtype /Image /ImageMask true /Width '+cv.width+' /Height '+cv.height+' /BitsPerComponent 1 /Decode [1 0]'));
   res.push('/T'+id+' '+id+' 0 R');
   let ww=cv.width/factor,hh=cv.height/factor;
   ops.push('q', [ww,0,0,-hh,x-margin-(a==='middle'?tw/2:a==='end'?tw:0),y-z*1.14+hh].map(fm).join(' ')+' cm /T'+id+' Do Q');
   cv.width=cv.height=1;return;
  }else if(tag==='rect'){ops.push([x,y,n('width'),n('height')].join(' ')+' re')}
  else if(tag==='circle'){
   x=n('cx');y=n('cy');let r=n('r'),t=r*.5522847498;
   ops.push(x+r+' '+y+' m',[x+r,y+t,x+t,y+r,x,y+r].map(fm).join(' ')+' c',[x-t,y+r,x-r,y+t,x-r,y].map(fm).join(' ')+' c',[x-r,y-t,x-t,y-r,x,y-r].map(fm).join(' ')+' c',[x+t,y-r,x+r,y-t,x+r,y].map(fm).join(' ')+' c h')
  }else if(tag==='path'){ops.push(pdfPath(get('d')))}
  else throw Error('无法输出 '+tag);
  ops.push(yes?(pen?'B':'f'):(pen?'S':'n'));if(get('stroke-linecap')==='round')ops.push('Q')
 }
 await walk(xml.documentElement);
 ops.push("Q","0 G 0.12 w");
 for(let i of [0,w])for(let j of [0,h]){
  let a=i?1:-1,b=j?1:-1;
  ops.push([i+(bd+1)*a,j,'m',i+(bd+4)*a,j,'l',i,j+(bd+1)*b,'m',i,j+(bd+4)*b,'l S'].join(' '));
 }
 ops.push('Q');
 let box=offset=>'['+[offset,offset,w+2*pad-offset,h+2*pad-offset].map(pt).join(' ')+']';
 b[pageID]='<< /Type /Page /Parent 2 0 R /MediaBox '+box(0)+' /TrimBox '+box(pad)+' /BleedBox '+box(5)+' /Resources << /XObject << '+res.join(' ')+' >> >> /Contents '+ct+' 0 R >>';
 b[ct]=await incl(bytes(ops.join('\n')));
 }
 b[1]='<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >> >>';
 b[2]='<< /Type /Pages /Kids ['+pages.join(' ')+'] /Count '+pages.length+' >>';
 const inf=b.length;b.push('<< /Title (JIEYIN 0'+(k+1)+' / '+products[p][1]+' / '+w+'x'+h+'mm) /Creator (JIEYIN - AI assisted artwork) /Subject (RGB - print at actual size - bleed '+bd+' mm) >>');
 let parts=[bytes('%PDF-1.7\n%âãÏÓ\n')],xref='0000000000 65535 f \n',size=parts[0].length;
 for(let i=1;i<b.length;i++){xref+=String(size).padStart(10,'0')+' 00000 n \n';let part=concat(i+' 0 obj\n',b[i],'\nendobj\n');parts.push(part);size+=part.length}
 return concat(...parts,'xref\n0 '+b.length+'\n'+xref+'trailer\n<< /Size '+b.length+' /Root 1 0 R /Info '+inf+' 0 R >>\nstartxref\n'+size+'\n%%EOF\n')
}
const crcTable=Array.from({length:256},(_,x)=>{for(let j=0;j<8;j++)x=x&1?0xedb88320^x>>>1:x>>>1;return x});
function zip(files){
 let all=[],dir=[],offset=0;
 const ui=(a,n)=>Uint8Array.from({length:n},(_,i)=>a>>>(8*i)&255),u=n=>ui(n,2),v=n=>ui(n,4);
 for(let [title,content] of files){
  let name=bytes(title),dat=bytes(content),crc=0xffffffff;for(let byte of dat)crc=crcTable[(crc^byte)&255]^crc>>>8;
  let parts=concat(u(20),u(2048),u(0),u(0),u((46<<9)|(12<<5)|18),v(~crc),v(dat.length),v(dat.length),u(name.length),u(0));
  let hdr=concat(v(0x04034b50),parts,name);
  dir.push(concat(v(0x02014b50),u(20),parts,u(0),u(0),u(0),v(0),v(offset),name));all.push(hdr,dat);offset+=hdr.length+dat.length
 }
 let cd=concat(...dir);return concat(...all,cd,v(0x06054b50),u(0),u(0),u(files.length),u(files.length),v(cd.length),v(offset),u(0))
}
function saveFile(name,data,type='application/octet-stream'){
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([data],{type}));link.download=name;document.body.append(link);link.click();setTimeout(()=>{URL.revokeObjectURL(link.href);link.remove()},30000)
}

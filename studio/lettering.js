// 题字样式。仅“面”“窝”的泡泡字采用手绘字形；其余按本机字形排版。
Object.assign(cssFont,{
 stone:"'Weibei SC','STKaiti','KaiTi','Songti SC',serif",
 plan:"'Lantinghei SC','Hiragino Sans GB','Microsoft YaHei',sans-serif",
 film:"'Yuppy SC','STKaiti','Kaiti SC','KaiTi',serif",
 pen:"'HanziPen SC','Hannotate SC','Kaiti SC','KaiTi',cursive",
 brush:"'Xingkai SC','STXingkai','Kaiti SC','KaiTi',serif",
 kai:"'Kaiti SC','STKaiti','KaiTi','Songti SC',serif",
 block:"'Wawati SC','Yuanti SC','Hiragino Sans GB','Microsoft YaHei',sans-serif",
 sign:"'Songti SC','STSong','SimSun',serif",
 soft:"'STYuanti-SC-Bold','Yuanti SC','YouYuan','Microsoft YaHei',sans-serif",
 marker:"'Hannotate SC','Yuanti SC','YouYuan','Microsoft YaHei',sans-serif",
 note:"'LingWai SC','HanziPen SC','Kaiti SC','KaiTi',cursive"
});
const faces=[
 ['金石魏碑','stone',800,'厚实碑刻，配细金影','Weibei SC'],
 ['蓝图方黑','plan',900,'紧凑字面，几何刻线','Lantinghei SC'],
 ['胶片美术字','film',550,'复古字形，略带暖影','Yuppy SC'],
 ['樱花手记','pen',700,'随笔起落，点缀花星','HanziPen SC'],
 ['疏影行书','brush',700,'舒展笔锋，保留飞白','Xingkai SC'],
 ['清朗大楷','kai',800,'放大字面，留足字距','Kaiti SC'],
 ['过早招牌','block',800,'粗字斜排，撞色投影','Wawati SC'],
 ['旧铺宋体','sign',900,'横细竖粗，稳重匾额','Songti SC'],
 ['糯米泡泡','soft',800,'圆头笔画，奶油描边','Yuanti SC'],
 ['桃子蜡笔','marker',800,'跳色手写，贴纸描边','Hannotate SC'],
 ['软糖圆体','soft',800,'圆润轻快，适合小物','Yuanti SC'],
 ['轻风小笺','note',650,'松弛连笔，细线衬字','LingWai SC']
];
const faceIndex=s=>s.typeId??audience(s);
function faceName(s){return s.classic?'通用款原排版':faces[faceIndex(s)][0]}
const candyPaths={
 '早':['M-28 -39L24 -39C29 -39 30 -37 30 -33L30 -3C30 0 29 3 24 3L-26 3C-30 3 -31 1 -31 -3L-31 -34C-31 -38 -30 -39 -28 -39ZM-29 -18L28 -18','M-40 21L40 19M0 5L1 43'],
 '安':['M-4 -44L3 -38 M-37 -19L-37 -29L36 -30L36 -20','M-3 -14C-6 -7 -13 4 -19 10C-1 16 18 27 34 39 M23 -4C20 21 0 34 -31 40M-40 -1L40 -2'],
 '武':['M-26 -34L-6 -34 M-40 -16L40 -18 M-28 2L-28 32 M-8 -13L-8 27 M-7 3L5 3 M-40 38L11 27','M12 -43C13 -3 20 32 37 40L42 22 M29 -39L38 -32'],
 '汉':['M-37 -38L-26 -31 M-41 -11L-30 -5 M-38 37L-26 14','M-13 -32L32 -33C31 -7 12 28 -13 39 M-9 -16C-3 12 22 31 41 39'],
 '可':['M-41 -35L41 -35M26 -33L26 34C26 41 20 41 11 39M-30 14L-30 -11L4 -11L4 14Z'],
 '爱':['M-29 -35L27 -42M-25 -26L-22 -21 M-3 -28L0 -23 M25 -30L20 -22 M-39 -5L-39 -13L38 -13L38 -5','M-8 -10C-11 13 -18 23 -36 40 M-26 0L31 0 M-11 13L22 13C12 28 0 35 -13 41 M-7 16C1 29 19 37 36 40'],
 '小':['M1 -38L1 31C1 43 -7 41 -15 37 M-24 -9C-26 0 -30 15 -40 24M24 -9C31 -2 38 11 40 21'],

 '面':[
 'M-38 -38 C-14 -39 18 -39 38 -38 M2 -37 L-6 -22',
 'M-35 33 L-35 -13 C-35 -19 -32 -21 -25 -21 L26 -21 C34 -21 36 -18 36 -10 L36 29 C36 37 33 39 26 39 L-26 39 C-32 39 -35 37 -35 33Z',
 'M-14 -20 L-14 37 M14 -20 L14 37 M-12 -2L12 -2 M-12 18L12 18'],
 '窝':[
 'M-1 -45 L3 -40 M-39 -26L-39 -30C-39 -34 -35 -35 -30 -35L31 -35C38 -35 40 -33 40 -28L40 -24',
 'M-16 -27L-26 -20 M17 -27L27 -20',
 'M-20 -8 C-20 -12 -18 -13 -13 -13 L15 -13 C19 -13 21 -12 21 -8 L21 -1 C21 2 18 3 14 3 L-12 3 C-18 3 -20 2 -20 -1Z',
 'M-35 40 L-35 22 C-35 17 -33 16 -27 16 L27 16 C33 16 35 17 35 23 L35 36 C35 42 31 42 23 41 M0 7 C0 22 -5 27 -16 34 M0 23 L14 32']
};
function bubbleGlyph(ch,a,b,h){
 let paths=candyPaths[ch],w=ch==='窝'?8.8:ch==='爱'?8.6:10.7;
 let line=(c,z)=>paths.map(d=>D(d,'none',c,z).replace('<path ','<path stroke-linejoin="round" stroke-linecap="round" ')).join('');
 let glint=!['面','窝'].includes(ch)?'':ch==='面'?D('M-31 -39L-18 -39 M-36 -9L-36 1','none','#ffffff',2.6):D('M-29 -36L-20 -36 M-36 24L-36 30','none','#ffffff',2.4);
 return G(2,4,1,line(b,w+8))+line(h,w+7)+line(a,w)+glint
}
function contrast(c){return (.299*parseInt(c.slice(1,3),16)+.587*parseInt(c.slice(3,5),16)+.114*parseInt(c.slice(5,7),16))>156}
const sizesByChar=new Map();
function letterInfo(ch,f,wt){
 let id=f+wt+ch;if(sizesByChar.has(id))return sizesByChar.get(id);
 const z=180;mctx.font=font(z,f,wt);
 const b=mctx.measureText(ch);
 let m={wd:b.width/z,h:(b.actualBoundingBoxAscent+b.actualBoundingBoxDescent)/z,mid:(b.actualBoundingBoxAscent-b.actualBoundingBoxDescent)*.5/z,x:(b.actualBoundingBoxRight-b.actualBoundingBoxLeft)*.5/z};
 sizesByChar.set(id,m);return m
}
function typeMark(tone,color,x,y,r){
 if(tone==='twinkle')return burst(x,y,r,color,4);
 if(tone==='heart')return G(x,y,r/42,D('M0 33C-76 -19 -26 -55 0 -24C24 -55 73 -14 0 33Z',color));
 return C(x,y,r,color)
}
function letterArt(s,x,y,z,c,max,anchor='middle',vertical=null,only,special=false){
 let fid=faceIndex(s),[,f,wt]=faces[fid],chars=[...(only??s.title)],n=chars.length;
 const v=vertical!==null,P=getPal(s,0),light=contrast(c),white='#fff8df',dark='#143850';
 const bubble=fid===8,playful=[3,6,8,9,10,11].includes(fid),inked=[0,4,5].includes(fid);
 const gap=([.08,.025,.07,.08,.04,.12,.145,.1,.18,.15,.09,.165][fid]??.07);
 const word=chars.map((ch,i)=>{
  const m=letterInfo(ch,f,wt);
  let hand=bubble&&Object.hasOwn(candyPaths,ch);
  let advance=hand?1.02:Math.max(.33,m.wd)*(fid===1?.93:1);
  return {ch,m,hand,advance}
 });
 const extras=!v&&[3,8,9,10,11].includes(fid)&&n<=8;
 const base=word.reduce((a,b)=>a+b.advance,0)+gap*(n-1);
 const width=base+(extras?.77:0);
 const size=Math.max(1,Math.min(z*(v?.94:fid===5?1.04:fid===1?1.04:playful?.94:1),max/(width+.14)));
 let dx=anchor==='start'?x+size*.02:x-size*base/2;
 const start=dx,cy=y-.35*z;
 let body='',dec='';
 const lean=[-6,4,-3,5,-4,3,0,2];
 for(let i=0;i<n;i++){
  const {ch,m,hand,advance}=word[i],j=v?vertical:i;
  const cx=dx+advance*size*.5,ang=(v?.46:1)*(playful?lean[j%8]*(bubble?1.08:fid===9?.9:fid===10?.48:.55):0);
  const sy=cy+(!v&&playful?size*[.008,-.032,.018,-.023,.025,-.008][j%6]:0);
  if(ch===' '){dx+=(advance+gap)*size;continue}
  let textColor=c;
  if(fid===8)textColor=['#126080','#df4c35','#117865','#b4365c'][j%4];
  if(fid===9)textColor=['#9a3353','#08736c','#c04428','#2a527b'][j%4];
  if(fid===10)textColor=light?white:(j%2?'#a6374c':'#14486a');
  let shape='';
  if(hand)shape=bubbleGlyph(ch,textColor,'#184568',white);
  else{
   let squeeze=fid===1?.93:1;
   let h=Math.max(.77,m.h),em=Math.min(108,(bubble?80:fid===6?85:fid===5?90:fid===9?80:fid===3?84:fid===11?85:88)/h);
   if(v)em*=.97;
   const txt=(clr,offX=0,offY=0,outline=0)=>{
    let data=T(ch,-m.x*em+offX,em*m.mid+offY,em,clr,f,wt,0,'start');
    if(outline)data=data.replace('<text ','<text stroke="'+clr+'" stroke-width="'+fm(outline)+'" stroke-linejoin="round" ');
    return data
   };
   if(fid===0)shape+=txt(light?'#73331b':P[4],2.5,3);
   if(fid===2)shape+=txt(light?'#824633':'#dfbc8a',2,2.8);
   if(fid===6)shape+=txt(light?'#562429':'#c85a28',4,5,3);
   if(fid===7)shape+=txt(light?'#a95422':P[4],2,2.8);
   if(fid===8||fid===9)shape+=txt(fid===9?'#874254':dark,2.3,3.7,12)+txt(white,0,0,10.5);
   if(fid===10)shape+=txt(light?dark:white,0,0,5);
   if(fid===3||fid===11)shape+=txt(light?'#733136':'#fff7e8',.6,1.25,3);
   shape+=txt(textColor,0,0,fid===5||fid===3||fid===11?1.6:fid===9||fid===8?2.7:0);
   if(fid===1)shape=G(0,0,squeeze,shape,0,1);
   if(fid===6)shape='<g transform="matrix(1 0 -0.095 1 0 0)">'+shape+'</g>';
  }
  body+='<g data-idx="'+i+'">'+G(cx,sy,size/100,shape,ang)+'</g>';
  dx+=(advance+gap)*size;
 }
 let end=dx-size*gap;
 if(extras){
  const left=start-.22*size,right=end+.19*size;
  const mayL=anchor==='middle'&&left>35;
  const shape=fid===8?'twinkle':fid===9?'heart':fid===3?'heart':'twinkle';
  if(mayL)dec+=typeMark('twinkle',light?'#ffbf45':P[4],left,cy+.10*size,.14*size)+C(left+.04*size,cy-.16*size,.04*size,c);
  dec+=typeMark(shape,bubble?'#d84637':light?'#ffd27a':'#c33856',right,cy-.20*size,.15*size);
  if(fid===8||fid===9)dec+=burst(right+.05*size,cy+.11*size,size*.078,dark)
 }
 const result=body+dec;
 return '<g data-lettering="'+faces[fid][0]+'" aria-label="'+esc(only??s.title)+'">'+result+'</g>'
}
function swatch(s,fid,w=334,h=96){
 const demo={...s,typeId:fid,classic:false},tone=getPal(demo,0);
 const fg=[1,2,6,7].includes(fid)?'#ffefce':fid===3?'#633247':fid===4?'#28342c':fid===5?'#153f35':'#123946';
 const bg=['#fff0cc','#173850','#372e29','#fff1f2','#faf2dc','#f4f4df','#da3e21','#15503e','#ace0e0','#ffdfcf','#fff4da','#fff7eb'][fid];
 return '<svg aria-hidden="true" viewBox="0 0 '+w+' '+h+'">'+R(0,0,w,h,bg)+letterArt(demo,w/2,h*.74,h*.69,fg,w-40)+'</svg>'
}
function typePanel(){
 const chosen=faceIndex(state),auto=audience(state);
 $('letterButton').innerHTML='<span class="typeLabel"><b>题字风格</b><small>'+(state.classic?'通用款':state.typeId==null?'客群推荐':'手动选择')+'</small></span><span class="typeSample">'+(state.classic?'通用款':swatch(state,chosen,253,71))+'</span><span class="typeName">'+(state.classic?'固定':faceName(state))+' <i>›</i></span>';
 $('letterButton').disabled=!!state.classic;
 $('letterButton').title=state.classic?'通用款保留原版，请先切换目标客群':'选择题字样式';
}
function setFace(id){
 state.typeId=id===null?null:id;
 $('dlg').close();draw();info('已应用「'+faceName(state)+'」到三种构图和九款产品');
}
function openFonts(match='all'){
 if(state.classic||!requested())return;
 const recommended=audience(state),now=faceIndex(state);
 const ids=match==='sweet'?[8,9,10,3,6,11]:match==='classic'?[0,2,4,5,7,11]:[recommended,...[8,9,10,3,11,5,4,0,1,2,6,7].filter(i=>i!==recommended)];
 const choices=ids.map(i=>'<button type="button" class="typeCard" aria-pressed="'+(i===now)+'" data-letter="'+i+'" onclick="setFace('+i+')"><div class="fontArea">'+swatch(state,i)+'</div><span class="fcRow"><b>'+faces[i][0]+'</b>'+(i===recommended?'<em>客群推荐</em>':'')+(i===now?'<em>当前</em>':'')+'</span><small>'+faces[i][3]+'</small></button>').join('');
 let filters=[['all','全部 12 款'],['sweet','可爱与手写'],['classic','雅致与复古']];
 modal('用「'+state.title+'」试字','<div id="letterDialog"><div class="row"><div class="tabsfont">'+filters.map(([id,t])=>'<button data-fontfilter="'+id+'" aria-pressed="'+(match===id)+'" onclick="openFonts(\''+id+'\')">'+t+'</button>').join('')+'</div><button class="link" id="autoText" onclick="setFace(null)">恢复推荐 · '+faces[recommended][0]+'</button></div><div class="typegrid">'+choices+'</div><p>选择后同步替换九款主标题。换客群会重新匹配题字。样式名为本项目设计方案，使用手绘笔画和设备字体。跨设备打样请用导出的 PDF。</p></div>',true)
}

let state=fresh(),series=0,product=1,view=0,toast,busy=false;
const titleOf=(s,k,p)=>s.title+'-'+faceName(s)+'-'+family(s)[k][0]+'-'+products[p][0]+'-'+s.sizes[p].join('x')+'mm';
const requested=()=>{if($('title').value.trim()!==state.title){info('主题还没生成，请先点击「生成」');$('title').focus();return false}return true};
function info(t){clearTimeout(toast);$('msg').textContent=t;$('msg').hidden=false;toast=setTimeout(()=>$('msg').hidden=true,3800)}
function modal(title,html,big=false){
 $('modtitle').textContent=title;$('inner').innerHTML=html;$('dlg').className=big?'large':'';
 if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0
}
function resetAll(){reverseProof=false;sideBySide=true;state=fresh();view=series=0;product=1;pos=49;$('title').value=state.title;draw();info('已恢复演示主题与默认规格')}
function shuffle(){if(!requested())return;state.variation++;draw();info('已按主题重排图案细节')}
function generate(t){
 t=t.trim().normalize('NFC');if(!/^[\p{Script=Han}a-zA-Z0-9· ]{1,12}$/u.test(t)||!/[^ ·]/.test(t))return info('请输入 1 至 12 个汉字、字母或数字，可含空格与间隔号');
 $('title').value=t;state.variation=state.title===t?state.variation+1:0;state.title=t;const i=pickSubject(t);if(i>=0&&i!==state.subject){state.subject=i;applyLook(i)}draw();info((i>=0?'已选取':'已沿用')+catalog[state.subject][0]+'，题字和九款图案已更新。')
}
$('theme').onsubmit=e=>{e.preventDefault();generate($('title').value)};
$('title').oninput=()=>{$('length').textContent=$('title').value.length+' / 12'};
document.querySelectorAll('.chips button').forEach(btn=>btn.onclick=()=>generate(btn.textContent));
document.querySelectorAll('#tabs button').forEach((e,i)=>e.onclick=()=>{view=i;draw()});
function focusArt(p){if(p===0)return cardViewer(2);if(p===1)return bagViewer();product=p;draw();let s=state;modal(family(s)[series][0]+'　'+products[p][0],'<div class="focusArt">'+artwork(s,series,p)+'</div><div class="outputs"><span>'+s.sizes[p].join(' × ')+' mm</span><button class="soft" onclick="getSVG()">下载 SVG</button><button class="cta" onclick="getPDF()">下载 PDF</button></div>',true)}
function go(k,p,v){reverseProof=false;series=k;product=p;view=v;if(view===3)pos=49;draw()}
function proof(s,k,p,show=true){
 const {W,H,all,bl,mm,hh}=p===0&&reverseProof?cardBack(s,k):design(s,k,p),u=1000/mm,edge=5*u,a=bl+edge,b=4*u;
 let guides='',ticks='';
 if(show){
 guides='<g fill="none" stroke-width="'+u*.35+'"><rect width="1000" height="'+H+'" stroke="#fa184c" stroke-dasharray="'+(u*2)+' '+u+'"/><rect x="'+b+'" y="'+b+'" width="'+(W-b*2)+'" height="'+(H-b*2)+'" stroke="#00acbb" stroke-dasharray="'+u*2+' '+u+'"/></g>';
 }
 for(let x of [0,W])for(let y of [0,H])ticks+=L(x+(x?1:-1)*(bl+u),y,x+(x?1:-1)*(bl+u*4),y,'#151515',.15*u)+L(x,y+(y?1:-1)*(bl+u),x,y+(y?1:-1)*(bl+u*4),'#151515',.15*u);
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+(W+a*2)+'" height="'+(H+a*2)+'" viewBox="'+[-a,-a,W+2*a,H+2*a].join(' ')+'">'+R(-a,-a,W+a*2,H+a*2,'#fff')+'<clipPath id="cut"><rect x="'+(-bl)+'" y="'+(-bl)+'" width="'+(W+2*bl)+'" height="'+(H+2*bl)+'"/></clipPath><g clip-path="url(#cut)">'+all+'</g>'+guides+ticks+'</svg>'
}
function sizeText(s,p,add=0){return s.sizes[p].map(n=>fm(n+add)).join(' × ')+' mm'}
function draw(){
 const s=state,k=series,p=product;
 $('length').textContent=$('title').value.length+' / 12';
 $('choices').innerHTML=family(s).map(([name,en],i)=>'<button class="choice" aria-pressed="'+(i===k)+'" onclick="go('+i+',product,view===1?0:view)">'+artwork(s,i,0)+'<span><b>'+name+'</b><small>'+en+'</small></span><i></i></button>').join('');
 $('tints').innerHTML=['随图案','日光','夜色','春信'].map((nm,i)=>'<button class="tint" aria-pressed="'+(i-1===s.color)+'" onclick="state.color='+(i-1)+';draw()"><i style="background:linear-gradient(90deg,'+getPal({...s,color:i-1},k).slice(0,3).map((c,i)=>c+' '+(i*33.333)+'% '+((i+1)*33.333)+'%').join(',')+')"></i>'+nm+'</button>').join('');
 soundUI();
 $('heading').innerHTML=esc(s.title)+' <small> / '+(view===1?'三套九款':family(s)[k][0])+'</small>';
 $('release').textContent=view===1?'ALL EDITIONS   /   03 × 03':'EDITION 0'+(1+k)+'   /   '+family(s)[k][1];
 document.querySelectorAll('#tabs button').forEach((e,i)=>e.setAttribute('aria-selected',i===view));
 const stage=$('stage');
 if(view===3){stage.innerHTML=compare(s,k,p)}else if(view===0){
 stage.innerHTML='<div class="stageTop"><div class="k">WUHAN　/　0'+(k+1)+'</div><button onclick="go(series,product,1)">九款总览 ↗</button></div>'+scene(s,k)+'<span class="stageTag">点击查看细节</span>'
 }else if(view===1){
 stage.innerHTML='<div class="grid">'+seq(3,p=>seq(3,k=>'<button aria-label="'+family(s)[k][0]+products[p][0]+'" class="tile" onclick="go('+k+','+p+',2)">'+artwork(s,k,p)+'<small>'+family(s)[k][0]+'　'+products[p][0]+'</small></button>'))+'</div>'
 }else{
 stage.innerHTML='<div class="sheet"><div class="figure" id="proofArt">'+proof(s,k,p)+'</div><div class="presskit"><select aria-label="选择产品" onchange="go(series,+this.value,2)">'+products.map((m,i)=>'<option value="'+i+'" '+(i===p?'selected':'')+'>'+m[0]+(i===1?'印花':'')+'</option>').join('')+'</select><dl><dt>成品净尺寸</dt><dd>'+sizeText(s,p)+'</dd><dt>含出血尺寸</dt><dd>'+sizeText(s,p,s.bleed*2)+'</dd><dt>PDF 纸张含标记边</dt><dd>'+sizeText(s,p,s.bleed*2+10)+'</dd></dl><p class="small"><b style="color:#bd2d44">红线</b> 裁切边界<br><b style="color:#027b89">青线</b> 向内 4 mm 参考线<br>辅助线不会印入文件</p><label><input type="checkbox" checked onchange="$(\'proofArt\').innerHTML=proof(state,series,product,this.checked)"> 显示辅助线</label><button class="soft sm" onclick="sizesDlg()">调整尺寸和出血</button><button class="cta sm" onclick="getPDF()">出片 PDF</button></div></div>'
 }
 $('products').innerHTML=products.map((m,i)=>'<button class="product '+(p===i?'sel':'')+'" onclick="go(series,'+i+',view===3?3:2)"><div class="mini">'+artwork(s,k,i)+'</div><div><b>'+m[0]+(i===1?'印花':'')+'</b><i>'+sizeText(s,i)+'</i></div><span class="arrow">↗</span></button>').join('');
 $('note').innerHTML='当前选中 <b>'+family(s)[k][0]+' / '+products[p][0]+(p===1?'印花':'')+'</b>　单边出血 '+s.bleed+' mm<br>'+(view===1?'点击任意一款，查看印刷边界。':family(s)[k][2]+'　/　'+catalog[subject(s)][0]);audienceBar();showCardProof();
 const ctl=document.querySelector('.under .btns');ctl.innerHTML=(view===0?'<button class="soft" onclick="cardViewer(2)">明信片正反面</button>':'')+'<button class="soft" onclick="getSVG()">'+(p===0?(view===2&&reverseProof?'背面 SVG':'正面 SVG'):'下载 SVG')+'</button><button class="cta" onclick="getPDF()">'+(p===0?'双页 PDF':'下载当前 PDF')+'</button>'
}
function sizesDlg(){
 let s=state;
 modal('印刷规格','<p>单位为毫米。帆布袋按 350 × 400 的袋身示意，交付正面矩形印花区域。冰箱贴按正方形裁切。</p><form id="dims"><div class="sizes"><b>产品</b><b>净宽</b><b>净高</b>'+seq(3,i=>'<label for="w'+i+'">'+products[i][0]+'<small>'+['横向画面','正面印花','正方形'][i]+'</small></label><input aria-label="'+products[i][0]+'宽" type="number" min="'+[120,165,50][i]+'" max="'+[220,290,100][i]+'" id="w'+i+'" value="'+s.sizes[i][0]+'" required><input aria-label="'+products[i][0]+'高" type="number" min="'+[80,190,50][i]+'" max="'+[160,330,100][i]+'" id="h'+i+'" value="'+s.sizes[i][1]+'" required '+(i===2?'readonly':'')+'>')+'<label for="bleed">单边出血</label><input type="number" id="bleed" value="'+s.bleed+'" step="0.5" min="1" max="5" required><span>1 至 5 mm</span></div><div class="small">明信片宽高比 1.30 至 1.58，袋面印花宽高比 0.78 至 1.00。超出模板范围时会提示修改。</div><div class="err" id="error" role="alert"></div><div class="outputs"><button type="button" class="soft" id="defaults">填入默认值</button><button class="accent">应用到九款</button></div></form>');
 $('w2').oninput=()=>$('h2').value=$('w2').value;
 $('defaults').onclick=()=>{for(let i=0;i<3;i++){ $('w'+i).value=products[i][2];$('h'+i).value=products[i][3] }$('bleed').value=3};
 $('dims').onsubmit=e=>{e.preventDefault();let sizes=products.map((_,i)=>[+$('w'+i).value,+$('h'+i).value]);let a=sizes[0][0]/sizes[0][1],b=sizes[1][0]/sizes[1][1];
 if(a<1.3||a>1.58)return $('error').textContent='请把明信片宽高比调整至 1.30 至 1.58，例如 150 × 100。';
 if(b<.78||b>1)return $('error').textContent='请把印花宽高比调整至 0.78 至 1.00，例如 220 × 260。';
 state.sizes=sizes;state.bleed=+$('bleed').value;$('dlg').close();view=2;draw();info('九款尺寸均已更新')}
}
const reference=[
 ['武汉市政府《黄鹤楼重建档案》','https://www.wuhan.gov.cn/zjwh/whrw/202608/t20260826_2838750.shtml'],
 ['武汉市政府《武汉长江大桥》','https://www.wuhan.gov.cn/sy/whyw/202412/t20241211_2496369.shtml'],
 ['武汉市政府《巴公房子复活记》','https://www.wuhan.gov.cn/sy/whyw/202205/t20220525_1976737.shtml'],
 ['武汉市政府《来武汉赏花》','https://www.wuhan.gov.cn/sy/tswh/202503/t20250303_2542574.shtml'],
 ['武汉市政府《沙湖公园四百种荷花进入最佳观赏期》','https://www.wuhan.gov.cn/sy/whyw/202606/t20260605_2773539.shtml'],
 ['武汉市商务局《谁说武汉十大名点只能用来吃？》','https://sw.wuhan.gov.cn/xwdt/gzdt/202412/t20241206_2494405.shtml']
]
function guide(){modal('从武汉图鉴到印刷文件','<h3>① 先选客群，再写字</h3><p>“客群选品”中有九组建议，按使用场景筛选。工作台下拉框可在保留题材时换客群，并应用相应的构图、配色、声纹强度和推荐产品。选通用款可看旧版。点“题字风格”可以单独换字，换客群时会恢复客群推荐。输入题字后按“生成”，如“黎黄陂路”会选中巴公房子，“过早”会选中热干面。未匹配到的文字保留当前插画。换构图和配色可看三种系列。</p><h3>② 把声音融入图案</h3><p>初始使用六秒合成节奏。点“声纹对照”看并排版本，按住“看原图”可在同一位置对比。也可切换“滑动对照”。轻柔、鲜明、浓郁对应 36%、84%、100%。录音时先确认使用权。录 6 秒或导入本地 WAV、MP3，比较同一段声音落在云、花和蒸汽上的差别。图中只保留平滑后的形态，无法还原原音。</p><h3>③ 核对规格</h3><p>点“九款总览”选产品。用“印刷规格”改净尺寸和单边出血。红线是裁切位置，青线是内缩 4 mm 的参考线。两条辅助线不会印入成品。</p><h3>④ 导出</h3><p>“导出九款”生成 9 个 PDF（含 3 份双页明信片）、12 个 SVG 和素材来源、尺寸与印务说明。PDF 按 100% 输出，图形为矢量，文字为 900 dpi 蒙版，RGB 颜色需按材料打样。明信片 PDF 第 1 页为正面，第 2 页为背面，SVG 正反分开。点商品样机的两张明信片可查看或单独下载。帆布袋只输出平面印花，不含样机材质。方形冰箱贴不含刀模。刷新会重置草稿，请先导出。</p>')}
function refs(s){
 const i=subject(s),r=reference[[0,1,2,3,3,4,5,5,5][i]],q=catalog[i];
 return [
 ['建议客群',s.classic?'通用款':buyer(s).who,s.classic?'沿用 3.0 版':(audience(s)===i?buyer(s).why:altWhy[audience(s)]),'选品假设，非用户调研结论'],
 ['主标题风格',faceName(s),s.classic?'通用款使用系统宋体、黑体':faces[faceIndex(s)][3]+'。首选字族 '+faces[faceIndex(s)][4]+'，缺字由设备回退。'+(faceIndex(s)===8?'面、窝、早、安、武、汉、可、爱、小采用街印手绘路径。':''),'本机字形与自绘装饰，样式名为项目内部名称'],
 ['题字',s.title,'工作台输入，使用自己的题字时请核实授权。','三套题签'],
 ['图案',q[0],'街印自绘矢量路径与参数构图，无外部照片、无第三方插画。地标是风貌插画，不作为历史测绘资料。','全部九款'],
 ['题材核对',r[0],r[1],'仅核对地域与题材信息，未取图'],
 ['声音素材',s.sound?s.audioName:'未使用',s.sound?s.source+'。仅在本机采样，不打包用户原音。摘要 '+s.finger:'原图','仅提取振幅'],
 ['声音设计',q[2]+'，融入 '+s.strength+'%',q[3]+' 将振幅分成 128 段后平滑取样，裁切标记与文字不随声改变。','三种构图'],
 ['样式与字体','街印自制，系统字体',family(s).map(e=>e[0]).join('、')+'。PDF 文字固化，未打包字体文件。商用前核对字体许可。','全部九款'],
 ['明信片背面','街印自绘','与正面共享净尺寸、出血及题材。邮票框不具邮资效力。','三套明信片背面'],
 ['棉帆布袋样机','本地矢量图形','代码绘制的棉帆布袋底图，叠印工作台图案。仅为视觉示意。','仅商品预览，不在印刷稿中'],
 ['制作参数','街印设计室','配色 '+['随图案','日光','夜色','春信'][s.color+1]+'，细节序号 '+(s.variation+1)+'。AI 辅助编程与本地绘制，无需网络。','全部九款']
 ]
}
function csv(rows){return '\ufeff'+rows.map(row=>row.map(c=>'"'+String(c).replace(/^[=+@\-\t\r]/,"'$&").replace(/"/g,'""')+'"').join(',')).join('\r\n')}
function srcCSV(s){return csv([['项目','来源','处理与授权说明','使用范围'],...refs(s)])}
function sourceDlg(){modal('素材来源与使用范围','<p>每次导出九款时，会按当前主题和声音同步生成这份登记表。</p><div class="src">'+refs(state).map(([name,src,note,target])=>'<section class="miniRef"><b>'+esc(name)+'　/　'+esc(src)+'</b>'+esc(note)+'<br><span class="small">'+target+'</span></section>').join('')+'</div><div class="outputs"><button class="cta" onclick="saveFile(\'街印-素材来源表.csv\',srcCSV(state),\'text/csv;charset=utf-8\')">下载来源表 CSV</button></div>')}
function audioDlg(){player?.pause();
 modal('录音或导入','<p>录下轻拍桌面的节奏，或选一段自己的录音。声音会自动融入当前图案。下方显示原始节奏，只供对照，不会作为条形图印在产品上。</p><div id="track"><svg viewBox="0 0 480 60">'+fingerprint(state,0,30,480,57,'#165041')+'</svg></div><p class="small">'+esc(state.sound?'已使用 '+state.audioName+'　/　'+state.source:'当前无声音。可选包内的合成 WAV，或点击换回示例。')+'</p><div class="file"><input aria-label="声音文件" type="file" id="audioFile" accept="audio/*,.wav,.mp3,.m4a"></div><p class="small">导入时取开头最多 15 秒。优先使用 WAV 或 MP3，单个文件上限 12 MB。</p><label>素材来源<input class="full" id="origin" maxlength="56" placeholder="如 本人录制，江滩风声"></label><label style="margin-top:12px"><input type="checkbox" id="rights"> 我确认声音为自录、自制、随附示例或公有领域素材。</label><div id="problem" class="err" role="status"></div><div class="outputs"><button class="soft" onclick="clearTrack()">停用声音</button><button class="soft" id="capture" onclick="recordAudio()">录 6 秒现场声音</button><button class="accent" id="listen" onclick="useAudio()">使用文件</button></div>');
 $('audioFile').onchange=()=>{let n=$('audioFile').files[0]?.name||'';if(n.includes('合成测试音'))$('origin').value='街印自制合成示例，非真实环境录音';else $('origin').value=''}
}
function clearTrack(){stopRec(true);player?.pause();Object.assign(state,{sound:null,demo:false,audioName:'',source:'',finger:'',strength:0});$('dlg').close();draw()}
async function extract(file){
 if(!file||file.size>12*1024*1024)throw Error('请选取不超过 12 MB 的录音');
 let raw=await file.arrayBuffer(),fp=crypto.subtle?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),v=>v.toString(16).padStart(2,'0')).join(''):'本机浏览器未启用摘要';
 let buf=await new OfflineAudioContext(1,44100,44100).decodeAudioData(raw);
 let n=Math.min(buf.length,15*buf.sampleRate),samples=buf.getChannelData(0),val=[];
 if(n<buf.sampleRate/4)throw Error('声音太短，请使用至少 0.25 秒的录音');
 for(let i=0;i<128;i++){let sum=0,l=Math.floor(i*n/128),r=Math.floor((i+1)*n/128);for(let j=l;j<r;j++)sum+=samples[j]*samples[j];val.push(Math.sqrt(sum/(r-l)))}
 let peak=Math.max(...val);if(peak<.0001) throw Error('这段录音几乎没有声音，请更换文件');
 return {sound:val.map(v=>fm(Math.sqrt(v/peak))),finger:fp,audioName:file.name.slice(0,120)}
}
async function useAudio(){
 let file=$('audioFile').files[0],source=$('origin').value.trim(),err=$('problem'),btn=$('listen');
 if(!file||!source||!$('rights').checked)return err.textContent='请选取文件，填写来源并确认使用权。';
 btn.disabled=true;err.textContent='正在本机提取…';
 try{
 let r=await extract(file);
 if(!$('dlg').open||btn!==$('listen'))return;
 setSound(r,source)
 }catch(e){err.textContent=e.message||'请重试 WAV 格式音频'}finally{btn.disabled=false}
}
async function getPDF(){if(!requested())return;let s=structuredClone(state),k=series,p=product;try{saveFile(titleOf(s,k,p)+(p===0?'-双面':'')+'.pdf',await pdf(s,k,p),'application/pdf')}catch(e){info('出片失败，请在新版 Chrome 中打开。'+e.message)}}
function getSVG(){if(!requested())return;if(product===0)return cardFile(view===2&&reverseProof,true);saveFile(titleOf(state,series,product)+'.svg',artwork(state,series,product,true),'image/svg+xml')}
async function buildFiles(s,update=()=>{}){
 let entries=[],rows=[['图案','产品','净宽 mm','净高 mm','单边出血 mm','含出血宽 mm','含出血高 mm','印刷稿','介质说明']];
 for(let k=0;k<3;k++)for(let p=0;p<3;p++){
  let name=titleOf(s,k,p)+(p===0?'-双面':''),[w,h]=s.sizes[p];
  update(1+k*3+p);
  entries.push(['01-印刷稿/'+name+'.pdf',await pdf(s,k,p)],['02-可编辑图案/'+name+(p===0?'-正面':'')+'.svg',artwork(s,k,p,true)]);
  if(p===0) entries.push(['02-可编辑图案/'+name+'-背面.svg',backArt(s,k,true)]);
  rows.push([family(s)[k][0],products[p][0],w,h,s.bleed,w+s.bleed*2,h+s.bleed*2,name+'.pdf',['双页 PDF，第一页正面，第二页背面。先核对翻面方向','袋身 350×400 mm 示意，文件只含矩形正面印花','方形平面贴，不含异形刀模'][p]])
 }
 entries.push(['03-素材来源表.csv',srcCSV(s)],['04-规格清单.csv',csv(rows)],['05-印务须知.txt',['街印 / '+s.title,'主标题样式为'+faceName(s)+'。自绘笔画用矢量路径输出。系统字在 PDF 中固化，SVG 按设备字体排版。','建议客群仅供内部选品参考。'+(s.classic?'通用款':buyer(s).who+'，建议主推'+products[buyer(s).product][0]+'。'),'每套含明信片正反面、帆布袋正面印花及方形冰箱贴正面。明信片 PDF 两页均为正读方向，正反 SVG 分开。请先用一张纸实测正反对位，按印厂设备确定翻面方向。贴票框仅作示意。单边出血 '+s.bleed+' mm。','以 PDF TrimBox 为成品净边，BleedBox 为出血边。MediaBox 在出血以外每边再留 5 mm 放裁切线。','请按 100% 实际尺寸输出。不要把含标记的整页缩进成品尺寸。以 PDF 打样，SVG 为可编辑源稿且含出血，编辑器字体可能替换。','图形为矢量路径，文字在 PDF 中固化为 900 dpi 单色模板。配色为 DeviceRGB，无嵌入 ICC 配置。按材料与承印方要求打样转色。','帆布袋按矩形整片转印设计，浅色底保留。异形、圆角、丝网分色、刀版等特殊工艺须另与印厂对稿。','装饰图案为风貌插画。素材记录见来源表。'].join('\n')]);
 return entries
}
async function doPack(){
 if(busy||!requested())return;
 let btn=$('pack'),label=btn.innerHTML,s=structuredClone(state);busy=true;btn.disabled=true;
 try{
  let files=await buildFiles(s,n=>btn.textContent='正在出片 '+n+' / 9');
  saveFile('街印-'+s.title+'-'+faceName(s)+'-'+(s.classic?'通用款':buyer(s).short)+'-九款打样包.zip',zip(files),'application/zip');info('已生成 9 份 PDF、12 份 SVG 和印务资料')
 }catch(e){info('未能完成出片。请使用新版 Chrome 或 Edge。'+e.message)}
 finally{busy=false;btn.disabled=false;btn.innerHTML=label}
}
function fiber(){
 let cv=document.createElement('canvas');cv.width=cv.height=160;let c=cv.getContext('2d'),r=rng(11);
 for(let i=0;i<160;i++)for(let j=0;j<160;j++){c.fillStyle='rgba(57,48,24,'+r()+')';c.fillRect(i,j,1,1)}
 document.documentElement.style.setProperty('--fiber','url('+cv.toDataURL()+')')
}
clientInit();fiber();makeIcons();draw()

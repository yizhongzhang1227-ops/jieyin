const segments=[
 ['全部客群',[5,3,8,0,1,2,4,6,7]],
 ['长者与雅礼',[5,4]],['旅行与收藏',[0,1,2]],['校园与亲子',[3,8]],['美食与乡情',[6,7]]
];
function recState(i){return {title:catalog[i][0],subject:i,aud:null,classic:false,color:-1,variation:0,bleed:3,sizes:products.map(p=>p.slice(2)),...sampleProfile(),strength:people[i].power}}
const fresh=()=>recState(8);
function makeIcons(){
 $('catalog').innerHTML=[5,3,8,0,1,2,4,6,7].map(i=>{
 let s=recState(i),bg=getPal(s,0)[0];
 return '<button class="pick" aria-label="'+catalog[i][0]+'" title="'+people[i].who+' · '+catalog[i][0]+'" onclick="pick('+i+')" data-i="'+i+'"><div class="icon"><svg viewBox="0 0 1000 630" overflow="hidden">'+R(0,0,1000,630,bg)+vignette(s,0,i)+'</svg></div><b>'+catalog[i][0]+'</b><small>'+people[i].short+'</small></button>'
 }).join('')
}
function applyLook(i){
 state.classic=false;state.typeId=null;state.aud=i===state.subject?null:i;state.color=-1;state.strength=state.sound?people[i].power:0;
 series=0;product=people[i].product;pos=49
}
function pick(i,ret=true){
 state.subject=i;if(ret)state.title=catalog[i][0];
 state.variation=0;$('title').value=state.title;
 applyLook(i);draw()
}
function newBuyer(n){
 if(n==='classic'){state.classic=true;state.color=-1;state.strength=state.sound?84:0;state.aud=null;series=0}
 else applyLook(+n);
 view=0;draw()
}
function audienceBar(){typePanel();
 let a=buyer(state),i=subject(state),r=audience(state),fixed=state.classic;
 $('catalog').querySelectorAll('[data-i]').forEach(e=>e.setAttribute('aria-pressed',+e.dataset.i===i));
 $('persona').value=fixed?'classic':String(r);
 $('matchText').textContent=fixed?'原版声景 / 自由搭配':a.scene;
 $('why').textContent=fixed?'使用统一的江城画报、圆景小章与汉口邮笺。选择客群查看专门设计的样式。':(i===r?a.why:altWhy[r]);
 $('pickTip').textContent=fixed?'通用款':'首选 '+products[a.product][0]+'　·　'+a.hue+'　·　'+faceName(state);
 $('restore').hidden=!fixed&&i===r;
 $('catalog').querySelectorAll('.pick small').forEach(e=>e.classList.toggle('dim',!!fixed));
 $('paletteName').textContent=state.color===-1&&!fixed?a.hue:['随图案','日光','夜色','春信'][state.color+1];
 if(!fixed){const m=$('products').children[a.product];m.classList.add('heroPick');m.querySelector('b').insertAdjacentHTML('beforeend','<span class="badge">推荐</span>')}
}
const altWhy=['双语地名与清晰主图，适合第一次到访时购买。','深蓝网格与取景刻度，突出画面的结构细节。','暖色胶片和留边，记录一路所见。','相纸与雾粉色衬底，可以把题字换成班名。','用墨色与朱砂题签，做一枚小幅收藏。','深色大字、宽松留白和低饱和配色，读得清，也便于日常使用。','用红黄撞色与醒目招牌做随手礼。','借老招牌的双线框和墨绿底，寄一份家乡记忆。','圆角和彩点搭配大字，留给亲子一起挑选。'];
function menu(segment=0){
 const group=segments[segment][1];
 const list=group.map(i=>{let a=people[i],s=recState(i);
 return '<button class="offer" data-rec="'+i+'" onclick="openOffer('+i+')"><div class="front">'+artwork(s,0,0)+'</div><div class="ob"><div class="row"><strong>'+a.who+'</strong><span>'+products[a.product][0]+'</span></div><p>'+catalog[i][0]+'　/　'+a.scene+'</p><div><b>'+faces[i][0]+'</b>　'+a.why+'</div></div></button>'}).join('');
 modal('按客群选品','<div id="uses"><p class="small">按建议的购买场景选择一款。选中后可换客群或改题字，保留当前声音。客群建议用于试销讨论，尚未经消费者调研。</p><div id="filters">'+segments.map(([name],i)=>'<button aria-pressed="'+(segment===i)+'" onclick="menu('+i+')">'+name+'</button>').join('')+'</div><div class="offers">'+list+'</div><div class="outputs"><button class="soft" onclick="sampleCSV()">导出九组客群选品表</button><button class="cta" onclick="$(\'dlg\').close()">返回设计室</button></div></div>',true)
}
function openOffer(n){$('dlg').close();view=0;pick(n)}
function sampleCSV(){
 let data=people.map((a,i)=>[a.who,catalog[i][0],a.scene,faces[i][0],products[a.product][0],a.names.join(' / '),a.hue,a.power+'%',a.why,'设计假设，尚未经市场验证']);
 saveFile('街印-客群选品表.csv',csv([['建议客群','主题','使用场景','推荐字样','主推产品','构图','主色','声音融入','设计思路','依据'],...data]),'text/csv;charset=utf-8')
}
function clientInit(){
 $('persona').innerHTML=people.map((a,i)=>'<option value="'+i+'">'+a.who+'</option>').join('')+'<option value="classic">通用款（3.0）</option>';
 $('persona').onchange=e=>newBuyer(e.target.value)
}

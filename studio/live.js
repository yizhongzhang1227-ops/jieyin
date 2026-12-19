function sampleProfile(){return {sound:[...sampleEnvelope],audioName:'合成测试音-渡船与脚步.wav',source:'街印自制合成示例，非真实环境录音',finger:sampleHash,demo:true}}
let pos=49,player;
function splitCompare(s,k,p){
 let [w,h]=s.sizes[p],text=s.strength>0&&s.sound?'已融入':'原图';
 return '<div id="comparison"><div id="wipe" style="aspect-ratio:'+w+'/'+h+';width:min(100%,'+Math.round(55*w/h)+'vh);--pos:'+pos+'%"><div class="orig">'+artwork({...s,strength:0},k,p)+'</div><div class="now">'+artwork(s,k,p)+'</div><div class="line"><b>↔</b></div><input type="range" min="0" max="100" value="'+pos+'" aria-label="原图与声景图对照分隔线" oninput="moveWipe(+this.value)"></div><div class="cmpfoot"><button onclick="moveWipe(100)">看原图</button><span>左侧原图　·　拖动分隔线　·　右侧'+text+'</span><button onclick="moveWipe(0)">看声景</button></div></div>'
}
function moveWipe(x){pos=x;let el=$('wipe');if(el){el.style.setProperty('--pos',x+'%');el.querySelector('input').value=x}}
function playDemo(){
 if(!state.demo){Object.assign(state,sampleProfile(),{strength:state.classic?84:buyer(state).power});pos=49;view=3;draw();return}
 if(!player){player=new Audio(sampleWave);player.onended=player.onpause=()=>{$('hear').textContent=state.demo?'▶ 试听示例':'换回示例'}}
 if(!player.paused){player.pause();return}
 player.currentTime=0;player.play().then(()=>$('hear').textContent='Ⅱ 暂停示例').catch(()=>info('播放失败，请在浏览器中打开或使用随包 WAV。'))
}
function soundUI(){
 const i=subject(state),el=$('force');
 $('catalog').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',i===+b.dataset.i));
 $('paletteName').textContent=['随图案','日光','夜色','春信'][state.color+1];
 $('voice').textContent='声纹落在'+catalog[i][2]+'里';
 $('tag').textContent=!state.sound||!state.strength?'原图':state.demo?'合成示例音':'自选声音';
 $('waveInfo').textContent=catalog[i][3];
 $('amount').textContent=state.strength+'%';
 el.value=state.strength;
 document.querySelectorAll('.ranges button').forEach(b=>b.dataset.selected=Number(b.value)===state.strength?'yes':'no');
 $('hear').textContent=state.demo?(player&&!player.paused?'Ⅱ 暂停示例':'▶ 试听示例'):'换回示例';
}
let nextFrame;
$('force').addEventListener('input',e=>{
 if(!state.sound)Object.assign(state,sampleProfile());
 state.strength=+e.target.value;if(pos===100)pos=48;
 $('amount').textContent=state.strength+'%';
 cancelAnimationFrame(nextFrame);nextFrame=requestAnimationFrame(draw)
});
function setSound(d,source){sideBySide=true;
 player?.pause();Object.assign(state,d,{demo:false,source,strength:state.strength||(state.classic?84:buyer(state).power)});
 pos=49;$('dlg').close();view=3;draw();info('已将这段声音融入九款图案，对照左右两幅设计。')
}
let sideBySide=true;
function switchView(b){sideBySide=b;pos=49;draw()}
function flipOriginal(on){
 let panel=$('duo');if(!panel)return;
 panel.classList.toggle('off',on);
 const b=$('pressOld');b.textContent=on?'松开看声景':'按住看原图';
 $('afterCaption').textContent=on?'原图　0%':(state.strength?'声景　'+state.strength+'%':'原图　0%')
}
function updateDepth(n){
 if(!state.sound&&n>0)Object.assign(state,sampleProfile());
 state.strength=n;pos=49;draw()
}
function compare(s,k,p){
 if(!sideBySide)return splitCompare(s,k,p).replace('</button><span>左侧','</button><button id="backDuo" onclick="switchView(true)">并排对照</button><span>左侧');
 const [w,h]=s.sizes[p],width='width:min(100%,'+Math.round(45*w/h)+'vh)';
 const baseline=()=>artwork({...s,strength:0},k,p);
 const chart='<div class="duorow"><div class="pair"><div style="'+width+'" class="artDuo">'+baseline()+'</div><b>原图　0%</b></div><div class="pair"><div class="artDuo" style="'+width+'"><div class="showAudio">'+artwork(s,k,p)+'</div><div class="noAudio">'+baseline()+'</div></div><b class="marked" id="afterCaption">'+(s.strength?'声景　'+s.strength+'%':'原图　0%')+'</b></div></div>';
 const hold='<button class="pressOld" id="pressOld" oncontextmenu="return false" onpointerdown="this.setPointerCapture(event.pointerId);flipOriginal(true)" onpointerup="flipOriginal(false)" onpointercancel="flipOriginal(false)" onlostpointercapture="flipOriginal(false)" onblur="flipOriginal(false)" onkeydown="if(event.key===\' \'){event.preventDefault();flipOriginal(true)}" onkeyup="flipOriginal(false)">按住看原图</button>';
 return '<div id="duo">'+chart+'<div class="duoActions">'+(s.strength?hold:'<button onclick="updateDepth(84)">开启声音效果</button>')+'<button id="wipeMode" onclick="switchView(false)">滑动对照</button><span>同一题材，同一构图</span></div></div>'
}
window.addEventListener('blur',()=>flipOriginal(false));

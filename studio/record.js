let recCtl=null;
function stopRec(drop=false){
 let r=recCtl;if(!r)return;
 r.dropped=drop;clearInterval(r.clock);clearTimeout(r.end);
 if(r.recorder?.state==='recording')r.recorder.stop();
 r.stream?.getTracks().forEach(t=>t.stop());recCtl=null
}
$('dlg').addEventListener('close',()=>stopRec(true));
async function recordAudio(){
 let status=$('problem'),btn=$('capture');
 if(recCtl){stopRec();return}
 if(!$('rights').checked){status.textContent='请先确认声音素材使用权。仅录自己的节奏，无需说姓名。';return}
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){status.textContent='这个浏览器不支持录音，请导入本地 WAV 文件。';return}
 let ctl={};recCtl=ctl;let stream;
 try{
  btn.disabled=true;status.textContent='请允许本页使用麦克风，或直接选择文件。';
  stream=await navigator.mediaDevices.getUserMedia({audio:true});
  if(recCtl!==ctl||!$('dlg').open){stream.getTracks().forEach(t=>t.stop());return}
  ctl.stream=stream;let recorder=new MediaRecorder(stream);ctl.recorder=recorder;
  let arr=[];recorder.ondataavailable=e=>{if(e.data.size)arr.push(e.data)};
  recorder.onstop=async()=>{
   if(ctl.dropped)return;
   btn.disabled=true;
   try{
    let file=new File(arr,['现场自录片段.'+(recorder.mimeType.includes('mp4')?'m4a':'webm')],{type:recorder.mimeType});
    let result=await extract(file);
    if(!$('dlg').open||btn!==$('capture'))return;
    setSound(result,$('origin').value.trim()||'本人现场录制，已确认使用权');
   }catch(e){status.textContent='未能提取，试着多录一会儿或导入 WAV。'}
   finally{btn.disabled=false;btn.textContent='录 6 秒现场声音';$('listen')&&($('listen').disabled=false)}
  };
  recorder.start();let n=6;
  btn.disabled=false;btn.textContent='停止并生成 · '+n+'s';status.textContent='正在采集，试试轻拍几下桌面。原音不上传、不保存。';
  $('listen').disabled=true;
  ctl.clock=setInterval(()=>{n--;btn.textContent='停止并生成 · '+n+'s'},1000);
  ctl.end=setTimeout(()=>stopRec(),6000)
 }catch(e){
  stopRec(true);btn.disabled=false;
  status.textContent='麦克风不可用或未获授权，可改用包内 WAV 示例。'
 }
}

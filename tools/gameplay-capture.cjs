/* Captura local en tiempo real. Conserva los tiempos del navegador y el audio Web Audio.
 * La imagen procede de la composición completa de la página (interfaz incluida).
 * No captura micrófono, cámara, escritorio ni sonido de otras aplicaciones. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');

function audioTap(){
 const Native=window.AudioContext||window.webkitAudioContext;
 if(!Native||!window.MediaRecorder)throw new Error('Este navegador no admite la captura de sonido.');
 const hub=new Native({sampleRate:48000}),mix=hub.createMediaStreamDestination(),taps=new WeakMap(),contexts=[];
 const connect=AudioNode.prototype.connect;
 function tap(ctx){
  const dest=ctx.createMediaStreamDestination(),source=hub.createMediaStreamSource(dest.stream);
  connect.call(source,mix);taps.set(ctx,dest);contexts.push(ctx);return ctx;
 }
 AudioNode.prototype.connect=function(dest,...args){
  const result=connect.call(this,dest,...args),out=taps.get(this.context);
  if(out&&dest===this.context.destination)connect.call(this,out,args[0]||0,0);
  return result;
 };
 window.AudioContext=class extends Native{constructor(...args){super(...args);tap(this);}};
 if(window.webkitAudioContext)window.webkitAudioContext=window.AudioContext;
 let recorder,chunks=[],start;
 window.__captureAudio={
  async start(){
   await hub.resume();await Promise.all(contexts.map(c=>c.resume()));
   if(!MediaRecorder.isTypeSupported('audio/webm;codecs=opus'))throw new Error('No hay codificador de audio Opus.');
   chunks=[];recorder=new MediaRecorder(mix.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:160000});
   recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
   recorder.start(500);start=(performance.timeOrigin+performance.now())/1000;
   return{start,contexts:contexts.length,sampleRate:hub.sampleRate};
  },
  async stop(){
   await new Promise((ok,bad)=>{recorder.onstop=ok;recorder.onerror=bad;recorder.stop();});
   const blob=new Blob(chunks,{type:recorder.mimeType});
   const base64=await new Promise((ok,bad)=>{const f=new FileReader();f.onerror=bad;f.onload=()=>ok(f.result.split(',')[1]);f.readAsDataURL(blob);});
   return{base64,start,end:(performance.timeOrigin+performance.now())/1000,contexts:contexts.length,bytes:blob.size};
  }
 };
}

function run(command,args){return new Promise((ok,bad)=>{
 const p=spawn(command,args,{stdio:['ignore','pipe','pipe']});let out='',err='';
 p.stdout.on('data',b=>out+=b);p.stderr.on('data',b=>err+=b);p.on('error',bad);
 p.on('close',code=>code?bad(new Error(command+': '+err.slice(-4000))):ok({out,err}));
});}

async function capture(page,{file,fps=30}){
 if(fs.existsSync(file))throw new Error('El archivo ya existe: '+file);
 const dir=path.dirname(file),stem=path.basename(file,'.mp4');fs.mkdirSync(dir,{recursive:true});
 const raw=path.join(dir,stem+'.imagen.mp4'),sound=path.join(dir,stem+'.audio.webm');
 const ff=spawn('ffmpeg',['-y','-hide_banner','-loglevel','error','-f','image2pipe','-framerate',String(fps),'-c:v','png','-i','pipe:0',
  '-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',raw],{stdio:['pipe','ignore','pipe']});
 let ffError='',fatal=null;ff.stderr.on('data',b=>ffError+=b);ff.stdin.on('error',e=>fatal=e);
 const encoded=new Promise((ok,bad)=>{ff.on('error',bad);ff.on('close',c=>c?bad(new Error(ffError)):ok());});
 // Conserva el rechazo hasta stop(), incluso si el proceso termina antes.
 encoded.catch(e=>fatal=e);
 const cdp=await page.context().newCDPSession(page);let chain=Promise.resolve(),first=null,origin=null,previous=null,lastSlot=-1,frames=0,sourceFrames=0,maxGap=0;const gaps=[];
 async function write(buf,count){for(let i=0;i<count;i++){
  if(fatal)throw fatal;
  if(!ff.stdin.write(buf))await new Promise((ok,bad)=>{const drain=()=>{ff.stdin.off('error',error);ok();},error=e=>{ff.stdin.off('drain',drain);bad(e);};ff.stdin.once('drain',drain);ff.stdin.once('error',error);});frames++;
 }}
 function accept(e){
  cdp.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(e=>fatal=e);
  const time=e.metadata.timestamp;
  if(!Number.isFinite(time)){fatal=new Error('Cuadro sin marca de tiempo.');return;}
  origin=origin??time;const slot=Math.floor((time-origin)*fps+.00001);
  if(slot<=lastSlot)return;lastSlot=slot;
  const buf=Buffer.from(e.data,'base64');sourceFrames++;
  chain=chain.then(async()=>{
   if(first===null){first=time;previous={buf,time};return;}
   const gap=time-previous.time;maxGap=Math.max(maxGap,gap);if(gap>.25)gaps.push({atSeconds:previous.time-first,durationSeconds:gap});
   await write(previous.buf,Math.max(0,slot-frames));previous={buf,time};
  }).catch(e=>{fatal=e;});
 }
 cdp.on('Page.screencastFrame',accept);
 const audio=await page.evaluate(()=>__captureAudio.start());
 await cdp.send('Page.startScreencast',{format:'png',everyNthFrame:1});
 return{
  async stop(){
   try{
   const end=await page.evaluate(()=>(performance.timeOrigin+performance.now())/1000);
   await cdp.send('Page.stopScreencast');cdp.off('Page.screencastFrame',accept);await chain;
   const a=await page.evaluate(()=>__captureAudio.stop());
   if(first===null)throw new Error('No se recibió imagen del navegador.');
   await write(previous.buf,Math.max(1,Math.round((end-first)*fps)-frames));ff.stdin.end();await encoded;
   if(fatal)throw fatal;
   fs.writeFileSync(sound,Buffer.from(a.base64,'base64'));
   const duration=frames/fps,trim=Math.max(0,first-a.start),delay=Math.max(0,Math.round((a.start-first)*1000));
   const filter=`atrim=start=${trim},asetpts=PTS-STARTPTS,adelay=${delay}:all=1,apad,atrim=duration=${duration},volume=2,alimiter=limit=0.95:level=false`;
   await run('ffmpeg',['-y','-hide_banner','-loglevel','error','-i',raw,'-i',sound,'-filter_complex',`[1:a]${filter}[a]`,
    '-map','0:v:0','-map','[a]','-c:v','copy','-c:a','aac','-b:a','192k','-t',String(duration),'-movflags','+faststart',file]);
   const probe=JSON.parse((await run('ffprobe',['-v','error','-show_streams','-show_format','-of','json',file])).out);
   const level=(await run('ffmpeg',['-hide_banner','-i',file,'-vn','-af','volumedetect','-f','null','-'])).err;
   const mean=Number(level.match(/mean_volume: ([-\d.]+)/)?.[1]??'-Infinity'),peak=Number(level.match(/max_volume: ([-\d.]+)/)?.[1]??'-Infinity');
   const report={file,duration,fps,speed:1,sourceFrames,sourceFps:sourceFrames/duration,maxSourceGapSeconds:maxGap,gaps,audioGainDb:6.02,
    firstVideoTimestamp:first,audioStartTimestamp:audio.start,audioTrimSeconds:trim,audioDelayMs:delay,
    gameAudioContexts:a.contexts,audioBytes:a.bytes,audioMeanDb:mean,audioPeakDb:peak,streams:probe.streams.map(s=>({type:s.codec_type,codec:s.codec_name,width:s.width,height:s.height,rate:s.avg_frame_rate,duration:s.duration})),
    warnings:[...(sourceFrames/duration<20?['Menos de 20 imágenes nuevas por segundo; comprobar si se debe a pantallas estáticas o a rendimiento.']:[]),...(maxGap>.25?['Se mantuvo una imagen más de 250 ms; consultar los intervalos y el estado del juego antes de considerarlo un tirón.']:[])]};
   if(!a.contexts||mean===-Infinity)throw new Error('Se generó video, pero falta sonido real del juego: '+file);
   fs.writeFileSync(path.join(dir,stem+'.captura.json'),JSON.stringify(report,null,2));
   await cdp.detach();return report;
   }catch(e){ff.stdin.destroy();ff.kill();await cdp.detach().catch(()=>{});throw e;}
  }
 };
}
module.exports={audioTap,capture,run};

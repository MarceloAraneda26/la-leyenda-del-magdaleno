/* Prueba de integración: dos destellos con tonos simultáneos permiten medir la sincronía real. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const {chromium}=require('./browser.cjs'),{audioTap,capture}=require('./gameplay-capture.cjs');
const day=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Santiago'}),out=path.resolve(__dirname,'../qa/gameplay-mejorado-'+day),file=path.join(out,'sincronia_'+Date.now()+'.mp4');
function bytes(args){const p=spawnSync('ffmpeg',['-hide_banner','-loglevel','error',...args],{maxBuffer:8*1024*1024});assert.equal(p.status,0,p.stderr?.toString());return p.stdout;}
function starts(values,threshold,rate){const found=[];let active=false,last=-Infinity;for(let i=0;i<values.length;i++){const on=Math.abs(values[i])>threshold;if(on&&!active&&i/rate-last>.3){found.push(i/rate);last=i/rate;}active=on;}return found;}
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome',args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const context=await browser.newContext({viewport:{width:640,height:360}});await context.addInitScript(audioTap);
  const page=await context.newPage();await page.goto('http://127.0.0.1:4173/');
  await page.setContent('<style>html,body{margin:0;width:100%;height:100%;background:#000}.marker{position:absolute;top:0;left:0;width:12px;height:12px;background:red;animation:move 2s linear infinite alternate}@keyframes move{to{transform:translateX(620px)}}</style><div class="marker"></div>');
  await page.evaluate(()=>{window.testAudio=new AudioContext();});
  const recording=await capture(page,{file,fps:30});
  await page.evaluate(()=>{for(const delay of [1200,3200])setTimeout(()=>requestAnimationFrame(()=>{
   document.body.style.background='#fff';const o=testAudio.createOscillator(),g=testAudio.createGain();g.gain.value=.3;o.frequency.value=880;o.connect(g).connect(testAudio.destination);o.start();o.stop(testAudio.currentTime+.09);
   setTimeout(()=>document.body.style.background='#000',100);
  }),delay);});
  await page.waitForTimeout(4400);const media=await recording.stop();
  const video=bytes(['-i',file,'-vf','scale=1:1,format=gray','-f','rawvideo','-pix_fmt','gray','pipe:1']);
  const pcm=bytes(['-i',file,'-vn','-ac','1','-ar','48000','-f','s16le','pipe:1']);
  const samples=Array.from({length:pcm.length/2},(_,i)=>pcm.readInt16LE(i*2)/32768);
  const flashes=starts(video,150,30),tones=starts(samples,.06,48000);
  assert.equal(flashes.length,2,'No se capturaron los dos destellos.');assert.equal(tones.length,2,'No se capturaron los dos tonos.');
  const offsets=flashes.map((t,i)=>tones[i]-t);assert(offsets.every(t=>Math.abs(t)<.1),'Desfase audiovisual mayor de 100 ms: '+offsets);
  assert(media.sourceFps>=24,'La captura no alcanza 24 cuadros nuevos por segundo.');
  const report={passed:true,flashes,tones,offsetSeconds:offsets,media};fs.writeFileSync(path.join(out,'sincronia-check.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify({passed:true,offsetMs:offsets.map(t=>Math.round(t*1000)),sourceFps:media.sourceFps}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

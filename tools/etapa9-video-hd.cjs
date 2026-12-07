'use strict';
// Etapa 9: graba el videoclip de revisión en 1080p, solo en local (127.0.0.1, nada se publica).
// Los cuadros salen del lienzo en PNG sin pérdida y van directo a ffmpeg (sin JPG intermedio), se agrandan
// al doble sin suavizado (pixel art limpio) y se codifican con H.264 CRF 16. El audio se copia sin recodificar.
// Si el servidor local no está arriba, lo levanta y lo baja al terminar. Graba en un .parcial.mp4 y lo
// renombra solo si termina bien. Conviene lanzarlo como proceso aparte porque tarda unos 17 minutos.
// Uso: node tools/etapa9-video-hd.cjs <salida.mp4> [pista.m4a] [fps]
const path=require('node:path'),fs=require('node:fs'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),{chromium}=require('./browser.cjs');
const URL_LOCAL='http://127.0.0.1:4173/prototipo/etapa9.html';
const vivo=()=>new Promise(ok=>http.get(URL_LOCAL,r=>{r.resume();ok(r.statusCode===200);}).on('error',()=>ok(false)));
(async()=>{const [outArg,audioArg,fpsArg]=process.argv.slice(2);if(!outArg)throw new Error('Falta la salida .mp4');
 const out=path.resolve(outArg),tmp=out.replace(/\.mp4$/i,'')+'.parcial.mp4',fps=Number(fpsArg||30);
 const audio=path.resolve(audioArg||path.join(root,'qa/etapa9/pista-video.m4a'));
 let srv=null;if(!await vivo()){srv=spawn(process.execPath,['tools/server.cjs'],{cwd:root,stdio:'ignore'});
  for(let i=0;i<50&&!await vivo();i++)await new Promise(r=>setTimeout(r,200));if(!await vivo())throw new Error('No levantó el servidor local');}
 const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','png','-framerate',String(fps),'-i','-','-i',audio,
  '-vf','scale=1920:1080:flags=neighbor','-c:v','libx264','-preset','slow','-crf','16','-tune','animation','-pix_fmt','yuv420p',
  '-c:a','copy','-movflags','+faststart','-shortest',tmp],{stdio:['pipe','inherit','inherit']});
 const fin=new Promise((ok,mal)=>ff.on('close',c=>c?mal(new Error('ffmpeg '+c)):ok()));
 const escribir=buf=>new Promise(ok=>{if(ff.stdin.write(buf))ok();else ff.stdin.once('drain',ok);});
 const b=await chromium.launch({headless:true,channel:'chrome'});const errors=[];
 try{const p=await b.newPage({viewport:{width:1100,height:760}});p.on('pageerror',e=>errors.push(e.message));
  await p.goto(URL_LOCAL+'?qa=1');await p.waitForFunction(()=>window.__listo,null,{timeout:30000});
  await p.evaluate(()=>{document.getElementById('debug').hidden=true;});
  const dur=await p.evaluate(()=>Etapa9Guion.duracion),n=Math.floor(dur*fps);
  for(let i=0;i<n;i++){const data=await p.evaluate(t=>{etapa9QA.seek(t);return document.getElementById('clip').toDataURL('image/png');},i/fps);
   await escribir(Buffer.from(data.split(',')[1],'base64'));if(i%600===0)console.log('cuadro',i,'de',n);}
 }finally{await b.close();ff.stdin.end();if(srv)srv.kill();}
 await fin;fs.rmSync(out,{force:true});fs.renameSync(tmp,out);console.log(JSON.stringify({out,errors}));
})().catch(e=>{console.error(e);process.exitCode=1;});

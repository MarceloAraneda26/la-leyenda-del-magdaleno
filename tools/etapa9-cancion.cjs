/* Etapa 9: pone la canción del grupo («ALAPTUYÚ») en el videoclip. Solo local, usa ffmpeg; no publica nada.
 * Uso: node tools/etapa9-cancion.cjs <grabacion.wav|mp3|m4a> [--voz voz_sola.wav]
 * - La grabación debe partir donde parte el videoclip (segundo 0 = primera imagen).
 * - --voz: la pista de voz sola de la misma grabación (el estudio o el programa de grabación la puede exportar).
 *   Con ella el lipsync es preciso; sin ella se calcula desde la mezcla y abre la boca también con algunos instrumentos.
 * Qué hace:
 *  1. Respalda etapa9-guion.js y etapa9-voz.js en prototipo/respaldos-cancion/<fecha>/.
 *  2. Convierte la grabación a prototipo/musica/alaptuyu.m4a (AAC 192 kb/s).
 *  3. En el guion: audio, pistaDePrueba:false y duracion (largo de la canción).
 *  4. Recalcula el lipsync (tools/etapa9-voz.cjs) en prototipo/etapa9-voz.js.
 *  5. Actualiza las listas de sw.js (tools/aventura-sw.cjs).
 *  6. Sugiere pulsos por minuto y fase. NO mueve los cortes: BPM, FASE y los pulsos de cada toma se ajustan
 *     a mano en etapa9-guion.js según dónde caen estrofas, coros y puente de la grabación real. */
'use strict';
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const root=path.resolve(__dirname,'..'),proto=path.join(root,'prototipo'),guionFile=path.join(proto,'etapa9-guion.js'),vozFile=path.join(proto,'etapa9-voz.js');
const args=process.argv.slice(2),vi=args.indexOf('--voz'),voz=vi>=0?args.splice(vi,2)[1]:null,input=args[0];
if(!input||!fs.existsSync(input)){console.error('Uso: node tools/etapa9-cancion.cjs <grabacion> [--voz voz_sola.wav]');process.exit(1);}
if(voz&&!fs.existsSync(voz)){console.error('No existe la pista de voz: '+voz);process.exit(1);}
const OUT='musica/alaptuyu.m4a';

const dur=f=>Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',f]).toString().trim());

// Pulsos por minuto y fase sugeridos: flujo de energía cada 10 ms y autocorrelación entre 70 y 180 pulsos por minuto.
function tempo(file){
 const SR=11025,HOP=110.25,raw=execFileSync('ffmpeg',['-v','error','-i',file,'-ac','1','-ar',String(SR),'-f','f32le','-'],{maxBuffer:1<<30});
 const x=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4),N=Math.floor(x.length/HOP)-1,e=new Float64Array(N),o=new Float64Array(N);
 for(let i=0;i<N;i++){let s=0;const a=Math.floor(i*HOP);for(let j=0;j<441&&a+j<x.length;j++)s+=x[a+j]*x[a+j];e[i]=Math.log(1e-9+s);}
 for(let i=1;i<N;i++)o[i]=Math.max(0,e[i]-e[i-1]);
 let best=null;for(let bpm=70;bpm<=180;bpm+=.05){const lag=6000/bpm;let s=0;for(let i=0;i+lag*4<N;i+=1){const k=Math.round(i+lag);s+=o[i]*o[k];}if(!best||s>best.s)best={bpm,s};}
 const per=6000/best.bpm;let ph=null;for(let off=0;off<per;off+=.5){let s=0;for(let t=off;t<N;t+=per)s+=o[Math.round(t)]||0;if(!ph||s>ph.s)ph={off,s};}
 return{bpm:+best.bpm.toFixed(2),fase:+(ph.off/100).toFixed(3)};
}

const stamp=new Date().toISOString().slice(0,16).replace(/[:T]/g,'-'),bak=path.join(proto,'respaldos-cancion',stamp);
fs.mkdirSync(bak,{recursive:true});for(const f of[guionFile,vozFile])fs.copyFileSync(f,path.join(bak,path.basename(f)));
console.log('Respaldo en',path.relative(root,bak));

fs.mkdirSync(path.join(proto,'musica'),{recursive:true});
execFileSync('ffmpeg',['-v','error','-y','-i',input,'-vn','-ac','2','-ar','44100','-c:a','aac','-b:a','192k','-movflags','+faststart',path.join(proto,OUT)]);
const largo=dur(path.join(proto,OUT));console.log('Canción:',OUT,largo.toFixed(2)+' s');

let g=fs.readFileSync(guionFile,'utf8');const prev=Number((g.match(/duracion:([\d.]+)/)||[])[1]);
const rep=(re,val,name)=>{if(!re.test(g))throw new Error('No encontré '+name+' en etapa9-guion.js');g=g.replace(re,val);};
rep(/audio:'[^']*'/,`audio:'${OUT}'`,'audio');rep(/pistaDePrueba:true/,'pistaDePrueba:false','pistaDePrueba');rep(/duracion:[\d.]+/,'duracion:'+Math.ceil(largo),'duracion');
fs.writeFileSync(guionFile,g);console.log('Guion: audio, pistaDePrueba:false y duracion', Math.ceil(largo),'(antes '+prev+')');

execFileSync(process.execPath,[path.join(__dirname,'etapa9-voz.cjs'),...(voz?['--voz',voz]:[path.join(proto,OUT)]),vozFile],{stdio:'inherit'});
console.log('Lipsync recalculado '+(voz?'desde la pista de voz':'desde la mezcla (menos preciso)'));

require('./aventura-sw.cjs')();console.log('sw.js al día');
const t=tempo(path.join(proto,OUT));
console.log(`\nSugerencia (revisar escuchando): BPM ${t.bpm}, FASE ${t.fase} s (en el guion hoy: ${(g.match(/BPM=([\d.]+)/)||[])[1]} y ${(g.match(/FASE=([\d.]+)/)||[])[1]}).`);
if(Math.abs(Math.ceil(largo)-prev)>2)console.log('Ojo: la canción dura distinto que el montaje ('+prev+' s). Hay que mover los pulsos de las tomas y los créditos.');
console.log('Siguen: ajustar BPM, FASE y pulsos en prototipo/etapa9-guion.js, cargar letra y créditos, y revisar con tools/etapa9-video-hd.cjs.');

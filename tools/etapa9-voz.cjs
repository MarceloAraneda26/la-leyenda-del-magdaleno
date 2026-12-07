'use strict';
// Apertura de boca para el lipsync de la etapa 9 (solo local, usa ffmpeg).
// Uso recomendado, con la pista de voz separada (ver tools/etapa9-separar-voz.py):
//   node tools/etapa9-voz.cjs --voz voz_sola.wav prototipo/etapa9-voz.js
// Uso de respaldo, desde la mezcla (menos preciso: la guitarra y los teclados del centro también abren la boca):
//   node tools/etapa9-voz.cjs <cancion.m4a> prototipo/etapa9-voz.js
const fs=require('node:fs'),{execFileSync}=require('node:child_process');
const args=process.argv.slice(2),vi=args.indexOf('--voz'),stem=vi>=0?args.splice(vi,2)[1]:null,[inp,out]=stem?[stem,args[0]]:args;
const SR=16000,HOP=320,FPS=SR/HOP;
const loc=(a,w,fn)=>a.map((_,i)=>{let v=a[i];for(let j=Math.max(0,i-w);j<=Math.min(a.length-1,i+w);j++)v=fn(v,a[j]);return v;});

// Con la pista de voz: energía en la banda de la voz (250 a 4.000 Hz) cada 20 ms, en dB. Bajo GATE dB no hay
// voz (lo que queda es filtración de los instrumentos) y la boca se cierra.
const GATE=-40;
function desdeVoz(){const N=1024,raw=execFileSync('ffmpeg',['-v','error','-i',inp,'-af','highpass=f=250,lowpass=f=4000','-ac','1','-ar',String(SR),'-f','f32le','-'],{maxBuffer:1<<30});
 const f=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4),T=Math.floor((f.length-N)/HOP),E=[];
 for(let t=0;t<T;t++){let e=0;for(let i=0;i<N;i++)e+=f[t*HOP+i]**2;E.push(10*Math.log10(e/N+1e-12));}
 // Sílabas: se resta el piso de cada medio segundo y se normaliza contra el máximo de cada 2 s.
 const lo=loc(E,12,Math.min),hi=loc(E,50,Math.max),o=[];
 for(let t=0;t<T;t++){const base=Math.max(lo[t],GATE-2);let x=(E[t]-base-2)/Math.max(10,hi[t]-base);if(E[t]<GATE)x=0;o.push(Math.max(0,Math.min(1,x))**.8);}
 return o;}

// Desde la mezcla: voz al centro del estéreo, sin la batería (medianas en tiempo y frecuencia), en dB.
function desdeMezcla(){const N=1024,raw=execFileSync('ffmpeg',['-v','error','-i',inp,'-ac','2','-ar',String(SR),'-f','f32le','-'],{maxBuffer:1<<30});
 const f=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4),len=f.length/2,frames=Math.floor((len-N)/HOP);
 function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]];}}
  for(let s=2;s<=n;s<<=1){const a=-2*Math.PI/s,wr=Math.cos(a),wi=Math.sin(a);for(let i=0;i<n;i+=s){let cr=1,ci=0;for(let k=0;k<s/2;k++){const p=i+k,q=p+s/2,tr=re[q]*cr-im[q]*ci,ti=re[q]*ci+im[q]*cr;re[q]=re[p]-tr;im[q]=im[p]-ti;re[p]+=tr;im[p]+=ti;const nr=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=nr;}}}}
 const K0=Math.round(280/SR*N),K1=Math.round(3500/SR*N),NB=K1-K0,win=Float64Array.from({length:N},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/N));
 const S=Array.from({length:frames},()=>new Float32Array(NB)),lr=new Float64Array(N),li=new Float64Array(N),rr=new Float64Array(N),ri=new Float64Array(N);
 for(let t=0;t<frames;t++){const o=t*HOP;for(let i=0;i<N;i++){lr[i]=f[(o+i)*2]*win[i];rr[i]=f[(o+i)*2+1]*win[i];li[i]=0;ri[i]=0;}fft(lr,li);fft(rr,ri);
  for(let k=K0;k<K1;k++){const pl=lr[k]**2+li[k]**2,pr=rr[k]**2+ri[k]**2,cross=Math.hypot(lr[k]*rr[k]+li[k]*ri[k],li[k]*rr[k]-lr[k]*ri[k]),sim=pl+pr>0?2*cross/(pl+pr):0;
   S[t][k-K0]=Math.hypot((lr[k]+rr[k])/2,(li[k]+ri[k])/2)*sim**3;}}
 const med=a=>{const b=Float32Array.from(a).sort();return b[b.length>>1];},E=new Float64Array(frames);
 for(let t=0;t<frames;t++){let e=0;for(let k=0;k<NB;k++){const col=[];for(let d=-8;d<=8;d++)col.push(S[Math.min(frames-1,Math.max(0,t+d))][k]);const h=med(col);
   const row=[];for(let d=-8;d<=8;d++)row.push(S[t][Math.min(NB-1,Math.max(0,k+d))]);const p=med(row),m=h*h/(h*h+p*p+1e-12);e+=(S[t][k]*m)**2;}E[t]=10*Math.log10(e+1e-10);}
 const gate=[...E].sort((a,b)=>a-b)[Math.floor(frames*.25)],lo=loc(E,12,Math.min),hi=loc(E,50,Math.max),o=[];
 for(let t=0;t<frames;t++){const range=Math.max(9,hi[t]-lo[t]);let x=(E[t]-lo[t]-2)/range;if(E[t]<gate)x=0;o.push(Math.max(0,Math.min(1,x))**.8);}
 return o;}

const o=stem?desdeVoz():desdeMezcla(),frames=o.length;
// Suavizado corto (ataque inmediato, caída de unos 60 ms) y cierre de valores mínimos.
const q=[];let prev=0;for(let t=0;t<frames;t++){let x=o[t]>prev?o[t]:prev*.6+o[t]*.4;prev=x;q.push(Math.round((x<.1?0:x)*35).toString(36));}
fs.writeFileSync(out,`/* Etapa 9: apertura de boca de quien canta (lipsync), ${FPS} cuadros por segundo, 0 a z (0 a 35).
 * ${stem?'Calculada de la pista de voz separada de la canción de referencia (sin intro ni diálogo): la boca se abre\n * solo cuando hay voz y se cierra en los silencios y en las partes instrumentales.':'Calculada de la mezcla de la canción de referencia: voz al centro del estéreo y sin la batería.'}
 * Cuando llegue la grabación del grupo se vuelve a calcular con tools/etapa9-voz.cjs. */
window.Etapa9Voz={fps:${FPS},datos:'${q.join('')}'};
`);
const open=q.filter(c=>c!=='0').length/q.length;let changes=0;for(let i=1;i<q.length;i++)if((q[i]==='0')!==(q[i-1]==='0'))changes++;
console.log('cuadros',frames,'abierta',(open*100).toFixed(1)+'%','cierres/aperturas por segundo',(changes/(frames/FPS)).toFixed(2));

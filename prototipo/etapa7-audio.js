/* Sonido de la etapa 7: efectos de golpes y música de la junta, sintetizados en el navegador (sin archivos).
 * Comparte la preferencia de sonido del juego publicado (clave magdaleno_sound_v1) y parte silenciado si no hay preferencia. */
(() => {
 'use strict';
 const KEY='magdaleno_sound_v1';
 let muted=true;try{muted=localStorage.getItem(KEY)!=='on';}catch{}
 let ctx=null,master=null,noise=null,next=0,step=0,theme='',listeners=[];
 // Música: cumbia chiptune por oleada (sube el tempo) y un tema de ceremonia para el cierre.
 const THEMES={
  junta:{tempo:118,root:146.83,chords:[0,5,7,5],melody:[7,-1,9,7,5,-1,4,5,7,-1,12,-1,9,7,5,4,2,-1,4,5,7,-1,5,4,2,-1,0,2,4,-1,-1,-1],lead:'square'},
  final:{tempo:136,root:146.83,chords:[0,3,5,7],melody:[12,-1,10,12,15,-1,12,10,7,-1,10,-1,12,10,7,5,7,-1,5,7,10,-1,7,5,3,-1,5,7,0,-1,-1,-1],lead:'square'},
  ceremonia:{tempo:100,root:174.61,chords:[0,5,7,0],melody:[0,4,7,12,-1,11,12,-1,9,-1,7,-1,5,4,5,7,4,-1,7,12,16,-1,14,12,11,-1,7,-1,12,-1,-1,-1],lead:'triangle'}
 };
 function init(){if(muted)return;if(!ctx){try{ctx=new(window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=.8;const comp=ctx.createDynamicsCompressor();master.connect(comp).connect(ctx.destination);
   const len=ctx.sampleRate*.5;noise=ctx.createBuffer(1,len,ctx.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;}catch{ctx=null;}}
  // El iPhone usa además «interrupted», tras una llamada o al cambiar de aplicación.
  if(ctx&&!['running','closed'].includes(ctx.state))ctx.resume().catch(()=>{});}
 const ready=()=>!muted&&ctx&&ctx.state==='running';
 function tone(f,end,d,type='square',vol=.04,delay=0){if(!ready())return;const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(master);o.start(t);o.stop(t+d+.02);}
 function hiss(d,freq,vol=.08,delay=0,q=1,type='bandpass'){if(!ready())return;const t=ctx.currentTime+delay,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;f.type=type;f.frequency.value=freq;f.Q.value=q;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f).connect(g).connect(master);s.start(t);s.stop(t+d+.02);}
 const notes=(list,type,vol,gap)=>list.forEach((f,i)=>f&&tone(f,f,gap*1.3,type,vol,i*gap));
 // Efectos: el golpe del protagonista cambia según el movimiento (0 jab, 1 cruzado, 2 patada).
 const SFX={
  jab:()=>{hiss(.06,1800,.10);tone(220,90,.07,'square',.035);},
  cruzado:()=>{hiss(.08,1300,.12);tone(170,60,.10,'square',.045);},
  patada:()=>{hiss(.11,900,.14);tone(130,45,.14,'triangle',.07);},
  aliado:()=>{hiss(.05,1500,.05);tone(200,90,.05,'square',.018);},
  guardia:()=>{hiss(.14,3200,.10,0,3);tone(880,330,.12,'square',.03);},
  recibe:()=>{tone(150,55,.22,'sawtooth',.05);hiss(.12,500,.08);},
  fuera:()=>{hiss(.35,700,.07,0,.7,'lowpass');tone(300,120,.25,'triangle',.04);hiss(.7,2400,.025,.15,.5);},
  carga:()=>tone(180,720,.35,'square',.03),
  remate:()=>{tone(110,40,.5,'sawtooth',.07);hiss(.45,600,.16,0,.6,'lowpass');tone(660,1320,.3,'square',.025,.05);},
  cote:()=>{for(let i=0;i<3;i++)tone(700,1100,.16,'square',.03,i*.12);},
  cura:()=>notes([523,659,784,1047],'triangle',.04,.07),
  especial:()=>notes([784,988,1175],'square',.025,.05),
  descanso:()=>notes([392,330,262],'triangle',.035,.1),
  oleada:()=>{tone(440,440,.18,'square',.04);tone(554,554,.18,'square',.04,.18);tone(659,659,.32,'square',.045,.36);hiss(.5,2600,.025,.36,.5);},
  checkpoint:()=>notes([523,659,784,659,1047],'square',.035,.08),
  entrada:()=>tone(330,250,.06,'triangle',.015),
  dialogo:()=>tone(330,460,.035,'square',.02),
  victoria:()=>{notes([523,523,523,659,0,784,0,1047],'square',.045,.13);notes([262,0,330,0,392,0,523],'triangle',.05,.15);hiss(1.6,2200,.03,.3,.4);},
  derrota:()=>notes([392,370,349,330,262],'triangle',.05,.17),
  agua:()=>{hiss(.5,1400,.12,0,.8,'lowpass');hiss(.35,4200,.05,.05,2);tone(520,180,.18,'sine',.04,.02);},
  campeon:()=>{notes([196,0,196,233,262],'sawtooth',.05,.12);hiss(.8,2200,.03,.2,.5);},
  aviso:()=>{tone(90,60,.5,'sawtooth',.06);tone(180,120,.5,'square',.02);},
  embestida:()=>{hiss(.5,700,.12,0,.6,'lowpass');tone(70,40,.45,'sawtooth',.07);},
  choque:()=>{tone(60,30,.35,'square',.1);hiss(.4,500,.2,0,.5,'lowpass');notes([1047,0,1047],'triangle',.03,.06);},
  vuelve:()=>notes([262,247,233,220],'sawtooth',.04,.12)
 };
 function sfx(kind){if(SFX[kind])SFX[kind]();}
 const EVENT={hit:null,'ally-hit':'aliado','guard-break':'guardia',hurt:'recibe',out:'fuera','power-start':'carga',power:'remate',cote:'cote','ally-heal':'cura','ally-special':'especial','ally-rest':'descanso','wave-start':'oleada',checkpoint:'checkpoint',entry:'entrada',finish:'victoria',lost:'derrota',agua:'agua',campeon:'campeon','campeon-enojado':'campeon','embestida-aviso':'aviso',embestida:'embestida',choque:'choque','campeon-vuelve':'vuelve','campeon-fuera':'fuera'};
 // Traduce los eventos de la simulación a efectos (máximo uno de cada tipo por paso).
 function events(sim){if(!ready())return;const done=new Set();for(const e of sim.events){if(done.has(e))continue;done.add(e);
   if(e==='hit'){sfx(['jab','cruzado','patada'][sim.player.move||0]||'jab');continue;}const k=EVENT[e];if(k)sfx(k);}}
 // Programa las notas con algo de anticipación para que el ritmo no dependa de los cuadros.
 function music(mode,sim){if(!ready())return;// Tras ganar, la música calla durante la fanfarria y el diálogo final, y vuelve con la ceremonia.
  const want=mode==='end'?'ceremonia':sim?.finished?'':mode==='play'||mode==='dialog'?(sim&&sim.wave>=5?'final':'junta'):'';
  if(want!==theme){theme=want;step=0;next=ctx.currentTime+.05;}if(!theme)return;
  const p=THEMES[theme],tempo=theme==='junta'?p.tempo+((sim?.wave||1)-1)*5:p.tempo,quiet=mode==='dialog'?.45:1,beat=60/tempo/2;
  while(next<ctx.currentTime+.15){const d=next-ctx.currentTime,i=step++,s=i%32,root=p.root*Math.pow(2,p.chords[Math.floor(s/8)]/12),n=p.melody[s];
   if(n>=0){const f=p.root*2*Math.pow(2,n/12);tone(f,f,beat*.8,p.lead,.016*quiet,d);}
   if(i%2===0)tone(root/2,root/2,beat*1.1,'triangle',.05*quiet,d);else tone(root*Math.pow(2,7/12)/2,root*Math.pow(2,7/12)/2,beat*.7,'triangle',.03*quiet,d);
   // Güiro y bombo de cumbia: el güiro en cada corchea y el bombo en los tiempos fuertes.
   hiss(beat*.35,5200,(i%2?.012:.02)*quiet,d,2);
   if(i%4===0)tone(110,40,.12,'sine',.08*quiet,d);
   if(i%4===2&&theme!=='ceremonia')hiss(.07,1800,.03*quiet,d,.8);
   next+=beat;}}
 function reflect(){listeners.forEach(fn=>fn(!muted));}
 function toggle(){muted=!muted;try{localStorage.setItem(KEY,muted?'off':'on');}catch{}if(!muted){init();}else{theme='';}reflect();}
 function onChange(fn){listeners.push(fn);fn(!muted);}
 // Los navegadores exigen un gesto del usuario antes de sonar.
 for(const ev of ['pointerdown','click','keydown'])window.addEventListener(ev,init,{passive:true});
 document.addEventListener('visibilitychange',()=>{if(ctx&&!document.hidden)init();});
 window.Etapa7Audio={sfx,events,music,toggle,onChange,init,get muted(){return muted;}};
})();

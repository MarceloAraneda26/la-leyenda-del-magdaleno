/* Sonido sintetizado para las etapas 5, 6 y 8 y el epílogo (sin archivos de audio).
 * Comparte la preferencia magdaleno_sound_v1 y parte silenciado. Música baja para no tapar diálogos ni avisos. */
(() => {
 'use strict';
 const KEY='magdaleno_sound_v1';let muted=true;try{muted=localStorage.getItem(KEY)!=='on';}catch{}
 let ctx=null,master=null,musicBus=null,noise=null,next=0,step=0,theme='',listeners=[],engine=null;
 const THEMES={
  agua:{tempo:96,root:164.81,chords:[0,5,9,7],melody:[0,-1,7,-1,12,-1,9,-1,5,-1,9,-1,12,-1,-1,-1,9,-1,12,-1,16,-1,12,-1,7,-1,11,-1,7,-1,-1,-1],lead:'sine'},
  ruta:{tempo:126,root:130.81,chords:[0,5,3,7],melody:[0,-1,3,5,7,-1,5,3,0,-1,3,-1,5,3,2,-1,0,-1,3,5,7,-1,10,-1,7,5,3,-1,2,-1,0,-1],lead:'square'},
  persecucion:{tempo:148,root:146.83,chords:[0,0,5,7],melody:[12,-1,10,12,7,-1,10,-1,12,15,12,10,7,-1,5,7,12,-1,10,12,15,-1,17,15,12,-1,10,-1,7,-1,-1,-1],lead:'sawtooth'},
  calma:{tempo:84,root:174.61,chords:[0,5,7,5],melody:[0,-1,4,-1,7,-1,4,-1,5,-1,9,-1,7,-1,-1,-1,4,-1,7,-1,12,-1,11,-1,9,-1,7,-1,5,-1,-1,-1],lead:'triangle'},
  bodega:{tempo:132,root:110,chords:[0,3,5,3],melody:[0,3,7,-1,6,-1,3,-1,0,3,7,10,7,-1,3,-1,0,-1,3,5,6,-1,5,3,0,-1,-1,-1,7,6,3,-1],lead:'square'},
  fiesta:{tempo:118,root:164.81,chords:[0,5,7,0],melody:[7,-1,9,7,5,-1,4,5,7,-1,12,-1,9,7,5,4,2,-1,4,5,7,-1,5,4,2,-1,0,2,4,-1,-1,-1],lead:'square'},
  final:{tempo:92,root:196,chords:[0,5,3,7],melody:[0,4,7,12,-1,11,12,-1,9,-1,7,-1,5,4,5,7,4,-1,7,12,16,-1,14,12,11,-1,7,-1,12,-1,-1,-1],lead:'triangle'}};
 function init(){if(muted)return;if(!ctx){try{ctx=new(window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=.75;const comp=ctx.createDynamicsCompressor();master.connect(comp).connect(ctx.destination);musicBus=ctx.createGain();musicBus.gain.value=.45;musicBus.connect(master);
   const len=ctx.sampleRate*.5;noise=ctx.createBuffer(1,len,ctx.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;}catch{ctx=null;}}
  // El iPhone usa además «interrupted», tras una llamada o al cambiar de aplicación.
  if(ctx&&!['running','closed'].includes(ctx.state))ctx.resume().catch(()=>{});}
 const ready=()=>!muted&&ctx&&ctx.state==='running';
 function tone(f,end,d,type='square',vol=.04,delay=0,bus){if(!ready())return;const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(bus||master);o.start(t);o.stop(t+d+.02);}
 function hiss(d,freq,vol=.08,delay=0,q=1){if(!ready())return;const t=ctx.currentTime+delay,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f).connect(g).connect(master);s.start(t);s.stop(t+d+.02);}
 const SFX={choque:()=>{hiss(.25,600,.16);tone(120,50,.2,'square',.06);},roce:()=>hiss(.12,1800,.05),bocina:()=>{tone(392,392,.35,'square',.035);tone(494,494,.35,'square',.03);},cote:()=>{tone(660,990,.25,'square',.05);tone(880,1320,.3,'triangle',.04,.12);},
  barrera:()=>{tone(300,600,.4,'triangle',.05);},portón:()=>{hiss(.5,300,.08);tone(90,70,.4,'square',.04);},checkpoint:()=>[523,659,784].forEach((f,i)=>tone(f,f,.18,'triangle',.05,i*.08)),dialogo:()=>tone(880,880,.04,'square',.015),
  lomo:()=>tone(90,60,.15,'square',.05),amp:()=>{hiss(.4,250,.14);tone(80,40,.4,'sawtooth',.05);},
  disparo:()=>{hiss(.18,2600,.08,0,3);tone(520,260,.12,'sine',.03);},mareo:()=>[784,988,1175].forEach((f,i)=>tone(f,f*.9,.1,'square',.03,i*.05)),recoger:()=>[660,880,1320].forEach((f,i)=>tone(f,f,.1,'square',.04,i*.06)),
  puerta:()=>{tone(200,120,.3,'square',.05);hiss(.3,500,.05);},daño:()=>{tone(220,110,.2,'sawtooth',.06);},vacio:()=>tone(160,140,.08,'square',.04),
  acierto:()=>tone(880,1320,.12,'square',.045),error:()=>{tone(220,160,.25,'sawtooth',.05);},pop:()=>{tone(1200,300,.12,'sine',.08);},brindis:()=>[1568,2093,2637].forEach((f,i)=>tone(f,f,.5,'sine',.04,i*.03)),victoria:()=>[523,659,784,1047].forEach((f,i)=>tone(f,f,.3,'square',.05,i*.12)),
  // Etapa 5: impulso, brazada, burbujas y choque con el buzo.
  impulso:()=>{hiss(.45,900,.12);tone(180,620,.35,'sine',.07);},brazada:()=>hiss(.28,520,.035),burbuja:()=>{const f=420+Math.random()*380;tone(f,f*1.9,.11,'sine',.03);tone(f*1.2,f*2.2,.09,'sine',.02,.12);},buzo:()=>{hiss(.3,260,.16);tone(150,60,.3,'triangle',.09);},
  // Etapa 6: campana del cruce, paso del tren, salto y aterrizaje.
  campana:()=>{for(let i=0;i<4;i++)tone(i%2?740:880,i%2?740:880,.12,'square',.03,i*.25);},tren:()=>{hiss(2.4,140,.16);tone(70,62,2.4,'sawtooth',.035);tone(330,262,.9,'square',.03,.1);tone(392,311,.9,'square',.025,.1);},
  salto:()=>{tone(220,660,.35,'triangle',.05);hiss(.35,1400,.04);},aterriza:()=>{hiss(.3,400,.14);tone(110,55,.25,'square',.06);},
 };
 function sfx(name){init();SFX[name]?.();}
 function music(name){if(muted||!ctx){theme=name||'';return;}if(name!==theme){theme=name||'';next=ctx.currentTime+.05;step=0;}if(!theme||!ready())return;const th=THEMES[theme];if(!th)return;const beat=60/th.tempo/2;
  while(next<ctx.currentTime+.25){const m=th.melody[step%32],chord=th.chords[Math.floor(step/8)%4];if(step%4===0)tone(th.root*Math.pow(2,chord/12)/2,th.root*Math.pow(2,chord/12)/2,beat*3.2,'triangle',.05,next-ctx.currentTime,musicBus);
   if(m>=0)tone(th.root*Math.pow(2,m/12),th.root*Math.pow(2,m/12),beat*.9,th.lead,.022,next-ctx.currentTime,musicBus);if(step%2===1&&theme!=='calma'&&theme!=='final'&&theme!=='agua'){if(ready()){const t=next,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;f.type='highpass';f.frequency.value=7000;g.gain.setValueAtTime(.025,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);s.connect(f).connect(g).connect(musicBus);s.start(t);s.stop(t+.06);}}
   next+=beat;step++;}}
 // Motor: zumbido continuo que sigue la velocidad; se apaga con el silencio o fuera de la partida.
 function motor(speed,on=true){if(!ready()||!on){if(engine){engine.g.gain.setTargetAtTime(0,ctx.currentTime,.05);}return;}
  if(!engine){const o=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain();o.type='sawtooth';f.type='lowpass';f.frequency.value=380;g.gain.value=0;o.connect(f).connect(g).connect(master);o.start();engine={o,g,f};}
  engine.o.frequency.setTargetAtTime(38+Math.abs(speed)*.22,ctx.currentTime,.08);engine.g.gain.setTargetAtTime(.018+Math.min(.02,Math.abs(speed)/15000),ctx.currentTime,.1);}
 function duck(on){if(musicBus&&ctx)musicBus.gain.setTargetAtTime(on?.2:.45,ctx.currentTime,.15);}
 function reflect(){listeners.forEach(f=>f(!muted));}
 function toggle(){muted=!muted;try{localStorage.setItem(KEY,muted?'off':'on');}catch{}if(!muted)init();else{if(engine)engine.g.gain.value=0;}theme='';reflect();}
 function onChange(f){listeners.push(f);f(!muted);}
 for(const ev of ['pointerdown','click'])document.addEventListener(ev,()=>{if(!muted)init();},{passive:true});
 document.addEventListener('visibilitychange',()=>{if(ctx&&!document.hidden)init();});
 window.AventuraAudio={sfx,music,motor,duck,toggle,onChange,init,get muted(){return muted;}};
})();

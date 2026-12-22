/* Grabador histórico de revisión: acelera secciones y NO captura audio.
 * Para evaluar velocidad real, interfaz móvil y sonido, usar video-gameplay-real.cjs.
 * Video de gameplay local de las ocho etapas, jugado por los bots de las pruebas. Siempre en 1080p:
 * cuadros PNG sin pérdida, 1920 × 1080 y H.264 CRF 16.
 * Uso: node tools/video-gameplay.cjs [etapas...]   (por ejemplo: node tools/video-gameplay.cjs 1 5)
 * Requiere el servidor local (node tools/server.cjs) y ffmpeg en el PATH. Solo lee 127.0.0.1; no publica nada.
 * Los cuadros de animación del juego (requestAnimationFrame y performance.now) quedan bajo un reloj virtual:
 * cada cuadro del video avanza el juego un tiempo fijo y luego se captura, así el video sale fluido aunque
 * la captura sea más lenta que el tiempo real. Los temporizadores y animaciones CSS siguen en tiempo real. */
const {chromium}=require('./browser.cjs'),primeCampaign=require('./campaign-fixture.cjs'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const BASE=(process.env.MAGDALENO_TEST_URL||'http://127.0.0.1:4173').replace(/\/$/,''),HERO=process.env.VIDEO_HERO||'marcelo';
const OUT=process.env.VIDEO_OUT||path.join(__dirname,'../qa/video'),FPS=30,W=1920,H=1080,FRAME=1000/FPS;
const JOIN=process.argv[2]==='unir',wanted=process.argv.slice(2).map(Number).filter(Boolean);fs.mkdirSync(OUT,{recursive:true});
const NAMES={1:'La montaña',2:'La Camanchaca de Parral',3:'La Bajada de Buenos Aires',4:'Los recuerdos y el último Magdaleno',5:'La Balsa',6:'Reparto en Parral',7:'Plaza de Parral',8:'Fórmula del caos'};
const log=(...a)=>console.log(new Date().toISOString().slice(11,19),...a);

function encoder(file){
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(FPS),'-c:v','png','-i','pipe:0',
  '-vf',`scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2,format=yuv420p`,
  '-c:v','libx264','-preset','slow','-crf','16','-tune','animation','-r',String(FPS),'-movflags','+faststart',file],{stdio:['pipe','inherit','inherit']});
 const done=new Promise((ok,bad)=>ff.on('close',c=>c===0?ok():bad(new Error('ffmpeg terminó con código '+c))));
 let frames=0;
 return{get frames(){return frames;},
  async write(buf,n=1){for(let i=0;i<n;i++){frames++;if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));}},
  end(){ff.stdin.end();return done;}};
}

async function card(page,enc,eyebrow,title,sub,seconds=2.6){
 await page.setContent(`<!doctype html><meta charset="utf-8"><style>html,body{margin:0;height:100%;background:#120c1c;color:#f6ead2;font-family:Georgia,serif}
 body{display:grid;place-items:center;text-align:center}.e{letter-spacing:.35em;font:600 22px system-ui,sans-serif;color:#e7a94a}h1{font-size:64px;margin:18px 40px 14px;line-height:1.1}p{font:20px system-ui,sans-serif;color:#cdbfa6;margin:0}
 .b{width:120px;height:3px;background:#e7a94a;margin:22px auto 0}</style><div><div class="e">${eyebrow}</div><h1>${title}</h1><p>${sub}</p><div class="b"></div></div>`);
 await enc.write(await page.screenshot({type:'png'}),Math.round(seconds*FPS));
}

let lastShot=null;
async function shot(page){for(let i=0;i<3;i++){try{return lastShot=await page.screenshot({type:'png',timeout:20000});}catch(e){log('captura lenta, reintento',i+1);}}if(lastShot)return lastShot;throw new Error('No se pudo capturar la página');}
const advance=(page,ms)=>page.evaluate(ms=>window.__advance(ms),ms);
// Reloj virtual de cuadros: se instala antes que cualquier script del juego.
const VIRTUAL=()=>{let now=0,id=0;const q=new Map();
 window.requestAnimationFrame=cb=>{q.set(++id,cb);return id;};window.cancelAnimationFrame=k=>q.delete(k);performance.now=()=>now;
 window.__advance=ms=>{const end=now+ms;while(now<end-.01){now=Math.min(end,now+1000/60);const cbs=[...q.values()];q.clear();for(const cb of cbs){try{cb(now);}catch(e){console.error(e);}}}};};
// Avanza el reloj de la página y captura un cuadro.
async function tickShot(page,enc,ms=FRAME){await advance(page,ms);await enc.write(await shot(page));}
// Mientras alguien habla, el reloj avanza en cada cuadro para que la cinemática (cámara, boca, subtítulo) se vea en movimiento.
async function talk(page,enc,seconds){const n=Math.round(seconds*FPS);for(let i=0;i<n;i++)await tickShot(page,enc);}
const hold=(len)=>Math.min(4.2,Math.max(1.7,1.1+len*.032));

async function newPage(browser,fixture){
 const ctx=await browser.newContext({viewport:{width:W,height:H},deviceScaleFactor:1});const page=await ctx.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 if(fixture!=null)await primeCampaign(page,fixture);
 await page.addInitScript(VIRTUAL);
 return{ctx,page,errors};
}
async function waitFor(page,fn,arg,ms=15000){
 // waitForFunction no depende del reloj de la página, pero por seguridad se avanza un poco mientras se espera.
 const end=Date.now()+ms;while(Date.now()<end){if(await page.evaluate(fn,arg).catch(()=>false))return;await advance(page,50).catch(()=>{});await new Promise(r=>setTimeout(r,40));}
 throw new Error('Tiempo de espera agotado: '+fn);
}

// Conversaciones de la campaña (src/story.js): se muestran el tiempo de lectura y se avanzan.
async function storyHold(page,enc){
 let any=false;
 for(let i=0;i<60;i++){
  const len=await page.evaluate(()=>{const s=window.Magdaleno?.story;if(!s?.active)return -1;return (document.getElementById('story-line')?.textContent||'').length;});
  if(len<0)break;any=true;await talk(page,enc,hold(Math.min(len,140)));
  await page.evaluate(()=>window.Magdaleno.story.next());
 }
 return any;
}

/* ---------- Etapa 1 ---------- */
async function etapa1(page,enc){
 await page.goto(BASE+'/?qa=1');await waitFor(page,()=>window.Magdaleno?.state==='title');
 await enc.write(await shot(page),2*FPS);
 await page.evaluate(h=>{const a=__magdaleno,M=a.M;a.setManual();a.start(h);a.render?.();M.render();
  // Bot de tools/playthrough.cjs, separado en pasos.
  let jumping=0,frames=0;
  window.__v1=k=>{for(let i=0;i<k;i++){
   if(M.state==='dialogue')return M.render(),'dialogue';
   if(M.state!=='play')return M.render(),M.state;
   const s=M.session,p=s.player;frames++;
   const releaseJumpFrame=jumping===0&&M.keys.Space&&!M.keys.ArrowDown;
   const rescue=s.rescues.find(r=>!r.done);
   let target=rescue?.x??(s.boss&&!s.boss.dead?s.boss.x-170:(s.cols-4)*M.T);let enemy=null;
   if(s.boss?.active)enemy=s.boss;else{const c=s.enemies.filter(e=>!e.dead&&!e.routeId&&Math.abs(e.x-p.x)<245&&(e.x>p.x-150||rescue?.started));c.sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x));enemy=c[0]||null;}
   let direction=Math.sign(target-p.x),dropThrough=false;
   if(enemy){const distance=Math.abs(enemy.x-p.x);
    dropThrough=p.onGround&&enemy.y-p.y>65&&M.oneWayAt(Math.floor(p.x/M.T),Math.floor((p.y+.5)/M.T));
    direction=distance>68?Math.sign(enemy.x-p.x):distance<44?-Math.sign(enemy.x-p.x):0;
    if(s.boss?.active&&enemy.st==='warn'&&enemy.attack===0&&enemy.id==='matahombres')direction=-Math.sign(enemy.x-p.x);
    if(distance<80&&!direction&&p.face!==Math.sign(enemy.x-p.x))direction=Math.sign(enemy.x-p.x);
    if(p.energy>=100&&distance<145&&p.onGround)M.input('KeyV',frames%10===0);else M.input('KeyV',false);
    if(p.onGround&&jumping===0){const high=!['carabinero','matahombres'].includes(enemy.id)&&enemy.y<390;
     const charge=s.boss?.active&&enemy.id==='carabinero'&&enemy.st==='warn'&&enemy.attack===0&&enemy.tm<.22;
     const wave=s.boss?.active&&enemy.id==='matahombres'&&enemy.st==='warn'&&enemy.attack===2&&enemy.tm<.12;
     if((high&&distance<115)||charge||wave)jumping=18;}
   }else M.input('KeyV',false);
   const moving=direction||p.face,ahead=Math.floor((p.x+moving*43)/M.T),floorRow=Math.floor((p.y+.5)/M.T),wallAhead=M.solidAt(ahead,floorRow-1);
   let supportAhead=false;for(let r=floorRow;r<12;r++)supportAhead||=M.solidAt(ahead,r)||M.oneWayAt(ahead,r);
   const shotNear=s.shots.some(q=>Math.abs(q.x-p.x)<95&&q.y>p.y-65&&q.y<p.y+10&&(q.x-p.x)*q.vx<0);
   if(p.onGround&&jumping===0&&(((!supportAhead&&Math.abs(p.vx)>5)||wallAhead||p.hitWall)||shotNear))jumping=18;
   M.input('ArrowDown',!!dropThrough);M.input('Space',!releaseJumpFrame&&(dropThrough||jumping>0));if(jumping>0)jumping--;
   M.input('ArrowRight',direction>0);M.input('ArrowLeft',direction<0);M.input('KeyZ',true);
   const interact=frames%20===0&&((rescue&&!rescue.started&&Math.abs(rescue.x-p.x)<85)||(!rescue&&s.boss&&!s.boss.active&&!s.boss.dead&&Math.abs(s.boss.x-p.x)<215)||(!rescue&&(!s.boss||s.boss.dead)&&p.x>(s.cols-5)*M.T));
   M.input('KeyE',!!interact);M.update(M.STEP);
  }M.render();return M.state;};
 },HERO);
 for(let f=0;f<FPS*400;f++){
  const st=await page.evaluate(()=>__v1(3));
  if(st==='dialogue'){const len=await page.evaluate(()=>(document.getElementById('dialogue-text')?.textContent||'').length);await talk(page,enc,hold(len));await page.evaluate(()=>{const M=__magdaleno.M;M.clearInput();M.nextDialogue();M.update(M.STEP);M.render();});continue;}
  if(await storyHold(page,enc))continue;
  if(st!=='play'){log('etapa 1 termina en',st);break;}
  await enc.write(await shot(page));
 }
 for(let f=0;f<4.5*FPS;f++){await page.evaluate(()=>{const M=__magdaleno.M;M.update(M.STEP);M.update(M.STEP);M.render();});await enc.write(await shot(page));}
}

/* ---------- Etapa 2 ---------- */
async function etapa2(page,enc){
 await page.goto(BASE+'/etapa2.html?qa=1');await waitFor(page,()=>window.Parral?.loaded);
 await enc.write(await shot(page),2*FPS);
 await page.evaluate(h=>{const a=__parral,P=a.P,M=a.M;a.setManual();P.start(h);a.step(0);
  const tap=code=>{a.key(code,true);P.tick(M.STEP);a.key(code,false);};
  window.__v2=k=>{for(let i=0;i<k&&P.state==='play';i++){if(window.Magdaleno.story?.active)break;
   const s=P.session,next=s.obstacles.find(o=>!o.checked&&o.at>s.distance);let key=null;
   if(next&&next.at-s.distance<42){const blocked=s.obstacles.filter(o=>!o.checked&&o.at===next.at).map(o=>o.lane),safe=[-1,0,1].filter(l=>!blocked.includes(l)).sort((x,y)=>Math.abs(x-s.targetLane)-Math.abs(y-s.targetLane))[0];if(s.targetLane!==safe)key=safe>s.targetLane?'ArrowRight':'ArrowLeft';}
   if(s.coteJoined&&s.cooldown<=0&&s.gap<105)tap('KeyV');else if(key)tap(key);else P.tick(M.STEP);
  }a.step(0);return P.state;};
 },HERO);
 for(let f=0;f<FPS*400;f++){if(await storyHold(page,enc))continue;const st=await page.evaluate(()=>__v2(3));if(st!=='play'){log('etapa 2 termina en',st);break;}await enc.write(await shot(page));}
 await storyHold(page,enc);
 for(let f=0;f<5*FPS;f++){await page.evaluate(()=>__parral.step(2));await enc.write(await shot(page));}
}

/* ---------- Etapa 3 ---------- */
async function etapa3(page,enc){
 await page.goto(BASE+'/etapa3.html?qa=1');await waitFor(page,()=>window.Scooter?.loaded);
 await enc.write(await shot(page),2*FPS);
 await page.evaluate(h=>{const a=__scooter,S=a.S,M=a.M;a.setManual();S.start(h,false,501);a.step(0);
  const tap=code=>{a.key(code,true);S.tick(M.STEP);a.key(code,false);};let wait=0;
  window.__v3=k=>{for(let i=0;i<k&&S.state==='play';i++){if(window.Magdaleno.story?.active)break;const s=S.session;
   // En cada rescate se espera un momento antes de aceptar, para que se vea la parada.
   if(s.waiting!==null){if(++wait>70){wait=0;tap('KeyE');}else S.tick(M.STEP);continue;}
   const next=s.obstacles.find(o=>!o.checked&&o.at+S.kinds[o.kind].span>s.distance);let key=null;
   if(next&&next.at-s.distance<130){const blocked=s.obstacles.filter(o=>!o.checked&&o.at===next.at).map(o=>o.lane),safe=[-1,0,1].filter(l=>!blocked.includes(l)).sort((x,y)=>Math.abs(x-s.targetLane)-Math.abs(y-s.targetLane))[0];if(safe!==s.targetLane)key=safe<s.targetLane?'ArrowUp':'ArrowDown';}
   if(key)tap(key);else S.tick(M.STEP);
  }a.step(0);return S.state;};
 },HERO);
 for(let f=0;f<FPS*400;f++){if(await storyHold(page,enc))continue;const st=await page.evaluate(()=>__v3(2));/* 2 pasos de 1/60 s por cuadro a 30 fps: velocidad real (antes 4, el doble) */if(st!=='play'){log('etapa 3 termina en',st);break;}await enc.write(await shot(page));}
 await storyHold(page,enc);
 for(let f=0;f<3*FPS;f++){await page.evaluate(()=>__scooter.step(1));await enc.write(await shot(page));}
 await page.evaluate(()=>{__scooter.S.trade();__scooter.step(1);});await storyHold(page,enc);
 for(let f=0;f<4.5*FPS;f++){await page.evaluate(()=>__scooter.step(2));await enc.write(await shot(page));}
}

/* ---------- Etapa 4 ---------- */
async function etapa4(page,enc){
 await page.goto(BASE+'/etapa4.html?qa=1');await waitFor(page,()=>window.Etapa4?.loaded);
 await enc.write(await shot(page),2*FPS);
 await page.evaluate(h=>{__e4.setHero(h);__e4.begin(1);__e4.render();},HERO);
 const e4=(fn,arg)=>page.evaluate(fn,arg),frame=async(n=2)=>{await e4(n=>__e4.step(n),n);await enc.write(await shot(page));};
 const drain=async()=>{for(let i=0;i<60;i++){const len=await e4(()=>{const d=__e4.dialog();if(!d)return -1;__e4.render();return(document.getElementById('e4-line')?.textContent||'').length;});if(len<0)return;await talk(page,enc,hold(len));await e4(()=>__e4.next());await e4(()=>__e4.step(1));}};
 await drain();
 for(let i=0;i<100&&await e4(()=>__e4.mode())!=='huincha';i++)await frame(2);
 // Huincha: caminar a la derecha; en cada recuerdo se ve la escena completa y se sigue con Enter.
 await e4(()=>__e4.key('ArrowRight',true));
 for(let f=0;f<FPS*300;f++){const s=await e4(()=>({mode:__e4.mode(),ready:!!(__e4.hu.focus&&__e4.hu.ready)}));if(s.mode!=='huincha')break;
  if(s.ready){await enc.write(await shot(page),FPS);await e4(()=>{const a=__e4;a.key('Enter',true);a.step(1);a.key('Enter',false);a.key('ArrowRight',true);});}
  await frame(3);}
 await e4(()=>__e4.key('ArrowRight',false));
 for(let i=0;i<200&&!await e4(()=>!!__e4.dialog());i++)await frame(2);
 await drain();
 // Calle: bot de tools/etapa4-check.cjs.
 await e4(()=>{let f=0;window.__v4=k=>{const a=__e4;for(let i=0;i<k&&a.mode()==='street';i++){f++;const s=a.st,pl=s.p;const live=s.enemies.filter(e=>!e.flee);const near=live.sort((x,y)=>Math.abs(x.x-pl.x)-Math.abs(y.x-pl.x))[0];let right=true,left=false;
  if(near){const dx=near.x-pl.x;right=dx>40;left=dx<-40;a.key('KeyZ',Math.abs(dx)<70&&f%10<5);}else a.key('KeyZ',false);
  const q=s.shots.find(q=>Math.abs(q.x-pl.x)<120&&Math.sign(pl.x-q.x)===Math.sign(q.vx));a.key('Space',!!q&&pl.on);a.key('ArrowRight',right);a.key('ArrowLeft',left);a.step(1);}
  if(a.mode()!=='street')['KeyZ','Space','ArrowRight','ArrowLeft'].forEach(c=>a.key(c,false));return a.mode();};});
 for(let f=0;f<FPS*300;f++){if(await e4(()=>!!__e4.dialog())){await drain();continue;}const m=await e4(()=>__v4(3));await enc.write(await shot(page));if(m!=='street'){log('calle termina en',m);break;}}
 await drain();
 // PONG contra Don Mario.
 for(let f=0;f<FPS*300;f++){if(await e4(()=>!!__e4.dialog())){await drain();continue;}
  const m=await e4(()=>{const a=__e4;for(let i=0;i<4&&a.mode()==='pong'&&!a.dialog();i++){const pg=a.pg,t=pg.ball?pg.ball.y:300;a.key('ArrowUp',t<pg.py-8);a.key('ArrowDown',t>pg.py+8);a.step(1);}if(a.mode()!=='pong'){a.key('ArrowUp',false);a.key('ArrowDown',false);}a.render();return a.mode();});
  await enc.write(await shot(page));if(m!=='pong'){log('pong termina en',m);break;}}
 // Cierre: entrega, brindis, un tramo de créditos y pantalla final.
 for(let f=0;f<Math.round(610/2+150);f++){if(await e4(()=>!!__e4.dialog())){await drain();continue;}await frame(2);}
 await e4(()=>{const a=__e4;a.key('Enter',true);a.step(1);a.key('Enter',false);a.step(2);});
 for(let f=0;f<4*FPS;f++)await frame(1);
}

/* ---------- Etapas 5 a 8 (prototipo/) ---------- */
const PROTO={
 5:{qa:'etapa5QA',setup(){
  const route=[[400,220],[800,220],[925,220],[950,410],[1250,410],[1460,220],[1610,220],[2040,220],[2230,220],[2300,430],[2610,440],[2840,220],[3000,220],[3410,220],[3500,410],[3870,410],[4100,300],[4380,230],[4530,220],[4740,200],[5000,190],[5110,190],[5290,400],[5500,430],[5760,430],[5790,250],[6140,240],[6290,250],[6430,250],[6640,240],[6830,330],[7010,330],[7180,250],[7345,250],[7480,440],[7760,300],[7950,200],[8210,200],[8290,420],[8490,410],[8660,220],[8880,300],[9080,400],[9330,390],[9600,390],[9690,240],[9950,220],[10130,155]];
  let i=0;window.__vdrive=()=>{const s=etapa5QA.snapshot().sim;while(i<route.length-1&&Math.hypot(s.x-route[i][0],s.y-route[i][1])<=22)i++;const[x,y]=route[i],dx=x-s.x,dy=y-s.y;

   const S5=Etapa5Sim,l=S5.C.logs.find(l=>l.x>s.x&&l.x-s.x<62&&x>l.x),wait=l&&![0,.2,.4,.6].every(t=>{const top=S5.logY(l,s.time+t);return s.y<top-26||s.y>top+l.h+26;});
   return{ArrowRight:!wait&&dx>12,ArrowLeft:dx<-12||(wait&&l.x-s.x<52),ArrowDown:dy>12,ArrowUp:dy<-12,KeyC:s.coteCD<=0,Space:!!s.tangled};};}},
 6:{qa:'etapa6QA',setup(){window.__vdrive=()=>{etapa6QA.demo(true);return{};};}},
 7:{qa:'etapa7QA',setup(){window.__vdrive=()=>{etapa7QA.demo(true);return{};};}},
 8:{qa:'etapa8QA',setup(){window.__vdrive=()=>{etapa8QA.demo(true);return{};};}},
};
// Teclas por eventos reales del navegador sobre el documento (llegan a los mismos manejadores que el teclado).
const PRESS=()=>{window.__vheld=window.__vheld||new Set();window.__vpress=want=>{const fire=(type,code)=>document.body.dispatchEvent(new KeyboardEvent(type,{code,key:code,bubbles:true,cancelable:true}));
 for(const[code,on]of Object.entries(want)){const once=code==='KeyC'||code==='KeyV';if(on&&!__vheld.has(code)){fire('keydown',code);if(once)fire('keyup',code);else __vheld.add(code);}else if(!on&&__vheld.has(code)){fire('keyup',code);__vheld.delete(code);}}};
 window.__vrelease=()=>{for(const c of __vheld)document.body.dispatchEvent(new KeyboardEvent('keyup',{code:c,key:c,bubbles:true}));__vheld.clear();};};

async function proto(n,page,enc){
 const cfg=PROTO[n];await page.goto(`${BASE}/prototipo/etapa${n}.html?qa=1&libre=1&hero=${HERO}`);
 await waitFor(page,q=>window[q]&&window[q].snapshot().mode==='title',cfg.qa);
 for(let f=0;f<2.2*FPS;f++)await tickShot(page,enc);
 await page.evaluate(PRESS);await page.evaluate(cfg.setup);
 await page.evaluate(()=>document.getElementById('start').click());
 let line=null,lineFrames=0,need=0,endFrames=0,stuck=0;const speed=n===7?1.5:n===5?1.5:1.25;
 for(let f=0;f<FPS*900;f++){
  const st=await page.evaluate(q=>{const s=window[q].snapshot();const d=document.getElementById('dialog');
   return{mode:s.mode,key:s.mode==='dialog'?(d?.textContent||''):null};},cfg.qa);
  if(st.mode==='dialog'){if(st.key!==line){line=st.key;lineFrames=0;need=Math.round(hold(Math.min(line.length,160))*FPS);}
   if(++lineFrames>=need){await page.evaluate(q=>window[q].advance(),cfg.qa);line=null;}
   await page.evaluate(()=>window.__vrelease&&__vrelease());await tickShot(page,enc);continue;}
  line=null;
  if(st.mode==='play'||st.mode==='reto'){const want=await page.evaluate(()=>__vdrive());await page.evaluate(w=>__vpress(w),want);await tickShot(page,enc,FRAME*speed);continue;}
  if(st.mode==='result'){await tickShot(page,enc);if(++stuck>3*FPS){stuck=0;await page.evaluate(()=>document.getElementById('result-next').click());}continue;}
  if(st.mode==='lost'){log('etapa',n,'derrota: reintento');await tickShot(page,enc);if(++stuck>2*FPS){stuck=0;await page.evaluate(()=>{const b=document.getElementById('retry');b&&b.click();});}continue;}
  if(st.mode==='paused'){await page.evaluate(()=>document.getElementById('resume')?.click());continue;}
  if(st.mode==='end'||st.mode==='final'){await tickShot(page,enc);++endFrames;
   // Etapa 7: la celebración espera el botón VER RESULTADOS antes de mostrar la tarjeta final.
   if(endFrames===Math.round(3.5*FPS))await page.evaluate(()=>{const b=document.getElementById('show-results');if(b&&!b.hidden)b.click();});
   if(endFrames>7*FPS)break;continue;}
  await tickShot(page,enc);// cartel, escena, título intermedio u otro estado animado
  if(st.mode==='title'&&++stuck>3*FPS){log('etapa',n,'quedó en el título');break;}
 }
}

async function join(){
 // Portada y cierre, y luego las ocho etapas en orden sin recodificar (mismo formato en todos los clips).
 const browser=await chromium.launch({headless:true,channel:'chrome'});const page=await browser.newPage({viewport:{width:W,height:H}});
 const intro=encoder(path.join(OUT,'portada.mp4'));await card(page,intro,'GAMEPLAY COMPLETO · VERSIÓN LOCAL','La Leyenda del Magdaleno','Etapas 1 a 8 · Jugado por los bots de prueba · Sin audio',4);await intro.end();
 const outro=encoder(path.join(OUT,'cierre.mp4'));await card(page,outro,'FIN DEL RECORRIDO','Ocho etapas de principio a fin','Video de revisión interna · No publicar',3.5);await outro.end();await browser.close();
 const parts=['portada',...[1,2,3,4,5,6,7,8].map(n=>'etapa'+n),'cierre'].map(p=>path.join(OUT,p+'.mp4'));for(const p of parts)if(!fs.existsSync(p))throw new Error('Falta '+p);
 const listFile=path.join(OUT,'lista.txt');fs.writeFileSync(listFile,parts.map(p=>`file '${p.split(path.sep).join('/')}'`).join('\n'));
 const final=path.join(OUT,'La_Leyenda_del_Magdaleno_gameplay_etapas_1_a_8.mp4');
 await new Promise((ok,bad)=>spawn('ffmpeg',['-y','-loglevel','error','-f','concat','-safe','0','-i',listFile,'-c','copy','-movflags','+faststart',final],{stdio:'inherit'}).on('close',c=>c?bad(new Error('concat '+c)):ok()));log('listo',final);
}

(async()=>{
 if(JOIN)return join();
 const browser=await chromium.launch({headless:true,channel:'chrome',args:['--mute-audio']});const report=[];
 try{
  const list=wanted.length?wanted:[1,2,3,4,5,6,7,8];
  for(const n of list){
   const file=path.join(OUT,`etapa${n}.mp4`),enc=encoder(file),t0=Date.now();
   const {ctx,page,errors}=await newPage(browser,n===2?1:n===3?2:n===4?3:null);
   log('etapa',n,'grabando');
   await card(page,enc,`ETAPA ${n}`,NAMES[n],n<=4?'Primera aventura':'Segunda aventura · «La fórmula imposible»');
   try{if(n<=4)await [null,etapa1,etapa2,etapa3,etapa4][n](page,enc);else await proto(n,page,enc);}
   catch(e){errors.push('GRABACIÓN: '+e.message);log('etapa',n,'error',e.message);}
   await ctx.close();await enc.end();
   const r={etapa:n,archivo:file,segundos:Math.round(enc.frames/FPS),minutosGrabando:+((Date.now()-t0)/60000).toFixed(1),errores:errors.slice(0,10)};report.push(r);log(JSON.stringify(r));
  }
 }finally{await browser.close();fs.writeFileSync(path.join(OUT,'reporte'+(wanted.length?'-'+wanted.join('-'):'')+'.json'),JSON.stringify(report,null,2));}
})().catch(e=>{console.error(e);process.exitCode=1;});

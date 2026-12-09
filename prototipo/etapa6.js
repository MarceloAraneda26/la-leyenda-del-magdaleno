/* Etapa 6 · La última entrega. Interfaz, guardado, diálogos y controles sobre Etapa6Sim. */
(() => {
 'use strict';
 const M=window.Magdaleno,S=window.Etapa6Sim,D=window.Etapa6Data,E=window.Escenas,A=window.AventuraAudio,$=id=>document.getElementById(id);
 const KEY='magdaleno_etapa6_v1',canvas=$('city'),images={},portraits={},held=new Map(),keyHolds=new Set(),qa=new URLSearchParams(location.search).has('qa');
 const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches,coarse=matchMedia('(pointer: coarse)').matches;
 let cine=null,drawer=null,mode='loading',hero=M.campaignHero?.()||'marcelo',sim=S.create(hero),demo=null,last=0,acc=0,dialog=null,saved=null,toastLeft=0,cartelLeft=0,coteRing=0,slow=0,banner=null,shakeNext=0,focus=null,zanjaSaid=false,pendingCote=false,loadOK=false,scene=null,sceneT=0,bot=false;
 let base={time:0,hits:0,cote:0},radio=[],radioLeft=0;

 // Guardado propio de la etapa; no toca la campaña publicada.
 function readSave(){try{const q=JSON.parse(localStorage.getItem(KEY));if(q?.schema===1&&M.order.includes(q.hero)&&Number.isInteger(q.checkpoint)&&q.checkpoint>=0&&q.checkpoint<=3&&Number.isFinite(q.integrity))return{...q,stats:{time:+q.stats?.time||0,hits:+q.stats?.hits||0,cote:+q.stats?.cote||0}};}catch{}return null;}
 const totals=()=>({time:base.time+sim.time,hits:base.hits+sim.hits,cote:base.cote+sim.coteUses});
 function save(){const q={schema:1,hero,checkpoint:sim.checkpoint,integrity:Math.round(sim.integrity),completed:!!sim.finished,usedAlley:!!sim.usedAlley,stats:totals()};try{localStorage.setItem(KEY,JSON.stringify(q));saved=q;}catch{}}
 saved=readSave();if(!M.campaignHero?.()&&saved)hero=saved.hero;

 const name=id=>id==='hero'?M.heroes[hero].name:M.heroes[id]?.name||D.names[id]||id;
 const who=id=>id==='hero'?hero:id;
 // Retratos: la cabeza de cada sprite o un dibujo simple para quienes no tienen sprite.
 function portrait(id){id=who(id);if(portraits[id]!==undefined)return portraits[id];const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  const img=images[id],b=M.assetBounds?.[id];
  if(img&&b){const side=Math.min(b.w,b.h)*.92;g.fillStyle='#1d3a3f';g.fillRect(0,0,64,64);g.drawImage(img,b.x+(b.w-side)/2,b.y,side,side,2,4,60,60);}
  else{g.fillStyle='#1d3a3f';g.fillRect(0,0,64,64);const bg={repartidor:'#f1f1ec','repartidor-tel':'#f1f1ec','repartidor-audio':'#f1f1ec',elegante:'#1e2328',voz:'#0d0e10'}[id]||'#555';
   g.fillStyle=bg;g.fillRect(14,40,36,24);g.fillStyle='#d8b48c';g.beginPath();g.arc(32,28,13,0,7);g.fill();
   if(id.startsWith('repartidor')){g.fillStyle='#5a2d63';g.fillRect(17,13,30,8);g.fillRect(17,19,36,4);g.fillStyle='#7a3c8c';for(const [x,y] of [[26,50],[30,50],[28,54],[34,50],[32,54]]){g.beginPath();g.arc(x+4,y,2.4,0,7);g.fill();}}
   else if(id==='elegante'){g.fillStyle='#2a2522';g.fillRect(19,14,26,8);g.fillStyle='#111';g.fillRect(21,25,9,5);g.fillRect(34,25,9,5);g.fillRect(29,26,6,2);g.fillStyle='#9aa3ab';g.fillRect(14,40,36,3);}
   else{g.fillStyle='#0d0e10';g.beginPath();g.arc(32,28,14,0,7);g.fill();g.fillStyle='#e9e5da';g.font='bold 18px system-ui';g.textAlign='center';g.fillText('?',32,35);}}
  return portraits[id]=c.toDataURL();}

 function clearInput(){keyHolds.clear();held.clear();pendingCote=false;document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'));}
 function setMode(next){mode=next;clearInput();for(const id of ['title','paused','dialog','lost','result','final','cartel'])$(id).hidden=next!==id;
  const active=!['title','loading'].includes(next);$('hud').hidden=!active;$('controls').hidden=next!=='play';$('pause').disabled=next!=='play';
  if(next!=='play'){$('radio').hidden=true;if(['dialog','result','final','title'].includes(next)){$('toast').hidden=true;toastLeft=0;}}A.duck(next==='dialog');if(next!=='play')A.motor(0,false);
  requestAnimationFrame(()=>drawer?.resize());}
 function select(id){hero=id;document.querySelectorAll('.hero').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.hero===id)));}
 function toast(message,seconds=3){$('toast').textContent=message;$('toast').hidden=false;$('status').textContent=message;toastLeft=seconds;}

 // Conversaciones que detienen la partida.
 // Conversaciones como cinemática (src/cinematica.js). Sobre una escena pintada, quien habla queda en una esquina y la escena se ve nítida.
 function dialogue(lines,after,opts={}){dialog={lines,index:0,after};scene=opts.scene||null;sceneT=0;cine?.start(lines.map(l=>who(l[0])).concat(hero),{lead:hero,place:opts.place||'Parral',style:scene&&scene!=='balsa'?'narrador':undefined});$('location').textContent=opts.place||'PARRAL';$('dialog').classList.toggle('over-scene',!!scene);$('dialog').classList.toggle('scene-bottom',scene==='poster');setMode('dialog');showLine();$('next').focus({preventScroll:true});}
 function showLine(){const [id,line]=dialog.lines[dialog.index];$('speaker').textContent=name(id);$('line').textContent=line;const src=portrait(id);$('portrait').src=src;$('portrait').hidden=!src;$('status').textContent=name(id)+': '+line;A.sfx('dialogo');cine?.say(who(id),line,{name:name(id),portrait:src||undefined});
  $('next').textContent=dialog.index===dialog.lines.length-1?'CONTINUAR →':'SEGUIR →';}
 function advance(){if(!dialog)return;if(++dialog.index<dialog.lines.length){showLine();return;}const done=dialog.after;dialog=null;scene=null;cine?.stop();done();}
 function skip(){if(!dialog)return;dialog.index=dialog.lines.length-1;advance();}

 // Radio: comentarios breves que no detienen la conducción.
 function queue(lines){if(!lines)return;for(const l of lines)radio.push(l);}
 // Avisos del momento: pasan delante de la cola y cortan la línea que se está mostrando.
 function urgent(lines){if(!lines)return;radio.unshift(...lines);radioLeft=Math.min(radioLeft,.01);}
 function radioStep(dt){if(radioLeft>0){radioLeft-=dt;if(radioLeft<=0)$('radio').hidden=true;return;}const next=radio.shift();if(!next)return;const [id,line]=next;
  const box=$('radio');box.querySelector('img').src=portrait(id);box.querySelector('b').textContent=name(id)+':';box.querySelector('.radio-line').textContent=line;box.hidden=false;radioLeft=Math.min(5,Math.max(2.6,1.4+line.length*.05));A.sfx('dialogo');}

 function showCartel(after){reflect();setMode('cartel');cartelLeft=reduceMotion?1:1.8;cartelAfter=after;}
 let cartelAfter=null;
 function play(){setMode('play');canvas.focus({preventScroll:true});}
 function begin(resume=false){
  select(hero);radio=[];radioLeft=0;toastLeft=0;$('toast').hidden=true;
  if(resume&&saved&&!saved.completed){hero=saved.hero;select(hero);sim=S.create(hero,{checkpoint:saved.checkpoint,integrity:saved.integrity});base={...saved.stats};sim.usedAlley=sim.usedAlley||!!saved.usedAlley;drawer.view.ready=false;
   toast(saved.checkpoint===0?'De vuelta en la salida de la montaña.':'De vuelta en el último punto de regreso.');showCartel(play);return;}
  sim=S.create(hero);base={time:0,hits:0,cote:0};drawer.view.ready=false;save();reflect();
  dialogue(D.intro,()=>showCartel(play),{scene:'balsa',place:'LA BALSA · AL ATARDECER'});}
 function retry(){const cp=sim.checkpoint,integ=sim.integrity;base=totals();const alley=sim.usedAlley,said=sim.said;sim=S.create(hero,{checkpoint:cp,integrity:integ});sim.said={...said};sim.usedAlley=sim.usedAlley||alley;sim.lowWarned=false;delete sim.said.ruido;delete sim.said.despacio;
  drawer.view.ready=false;radio=[];radioLeft=0;save();toast(cp===0?'De vuelta en la salida de la montaña.':'Punto de regreso '+cp+' · la carga se ordenó un poco.');play();}

 function purchase(){dialogue(D.compra,()=>{S.startChase(sim);save();A.sfx('checkpoint');toast('Protege la caja: llega al estacionamiento junto a la plaza.',4);play();},{place:'PARRAL · ÚLTIMA PARADA'});}
 function finish(){save();M.aventura?.complete(6,hero);A.sfx('victoria');
  dialogue(D.llegada,()=>{stats();setMode('result');$('result-next').focus({preventScroll:true});},{place:'ESTACIONAMIENTO · JUNTO A LA PLAZA'});}
 const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
 function stats(){const t=totals(),rows=[['Conductor',M.heroes[hero].name],['Tiempo',clock(t.time)],['Carga',Math.round(sim.integrity)+' %'],['Choques',t.hits],['Ayudas de Coté',t.cote],['Atajo de servicio',sim.usedAlley?'Sí':'No']];
  $('stats').replaceChildren(...rows.flatMap(([k,v])=>{const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;return[dt,dd];}));}
 function lose(){save();const line=D.fallo.find(l=>l[0]===hero)||D.fallo[D.fallo.length-1];$('lost-line').textContent=name(line[0])+': '+line[1];A.sfx('daño');setMode('lost');$('retry').focus({preventScroll:true});}

 function handle(ev){
  if(ev.startsWith('say:')){const id=ev.slice(4);if(/^(tren|salto|zanja)/.test(id)){urgent(D.radio[id]);return;}queue(id==='conductor'?D.driver[hero]:D.radio[id]);return;}
  switch(ev){
   case 'van-espera':queue(D.radio['van-espera']);break;
   case 'hit':A.sfx('choque');if(navigator.vibrate&&coarse)try{navigator.vibrate(30);}catch{}break;
   case 'bump':A.sfx('lomo');break;
   case 'horn':A.sfx('bocina');break;
   // Momentos de la persecución: cruce del tren y salto del atajo, con cámara lenta breve.
   case 'tren-aviso':toast('Paso a nivel: viene el tren.');break;
   case 'campana':A.sfx('campana');break;
   case 'tren':A.sfx('tren');shakeNext=7;if(!focus)focus={x:(S.C.rail.col+2)*S.T,y:(S.RAIL_Y+1)*S.T,left:2.2,w:.45};break;
   case 'justo':slow=1.1;banner={text:'¡JUSTO!',left:1.4};focus={x:(S.C.rail.col+2)*S.T,y:(S.RAIL_Y+1)*S.T,left:2.6};break;
   case 'salto':A.sfx('salto');slow=.9;banner={text:'¡VUELAAA!',left:1.2};urgent(D.radio.salto);break;
   case 'aterriza':A.sfx('aterriza');shakeNext=9;break;
   case 'zanja':if(!zanjaSaid){zanjaSaid=true;urgent(D.radio.zanja);}break;
   case 'amp':A.sfx('amp');break;
   case 'barrier':A.sfx('barrera');toast('La barrera se abrió.');break;
   case 'gate':A.sfx('portón');toast('Portón cerrado: los rivales se quedan afuera.');break;
   case 'cote':A.sfx('cote');coteRing=1;toast('Coté: lo distraigo · los autos cercanos frenan.');break;
   case 'tobi':queue(D.radio.tobi);toast('Tobi protegió la caja: el golpe fue menor.');break;
   case 'pallo':queue(D.radio.pallo);toast('Pallo revisó la carga · +15');break;
   case 'checkpoint':save();A.sfx('checkpoint');if(!sim.events.includes('pallo'))toast('Punto de regreso guardado.');break;
   case 'arrive':purchase();break;
   case 'lost':lose();break;
   case 'parked':finish();break;
  }}
 function input(){const has=d=>[...keyHolds].some(c=>KEYS[c]===d)||[...held.values()].includes(d);const brake=has('brake'),auto=$('auto-throttle').checked;
  return{throttle:has('gas')||(auto&&!brake),brake,left:has('left'),right:has('right'),cote:pendingCote};}
 function update(dt){if(mode!=='play')return;const ctl=bot?S.autopilot(sim,dt):input();pendingCote=false;S.step(sim,ctl,dt);
  for(const ev of sim.events)handle(ev);}
 function reflect(){
  $('hero-name').textContent=M.heroes[hero].name;const v=Math.round(sim.integrity);$('integrity').value=v;$('integrity-text').textContent=v;$('integrity').setAttribute('aria-label',(sim.phase?'Carga':'Furgón')+': '+v+' de 100');
  document.querySelector('.meter-label').textContent=sim.phase?'CARGA':'FURGÓN';
  $('objective').textContent=sim.finished?'Entrega completada':sim.phase===0?(sim.van.done?'Acércate despacio al furgón del Repartidor':'Sigue al Repartidor (flecha amarilla)'):sim.gateClosed?'Estaciona despacio en el espacio marcado':!sim.barrierOpen&&sim.checkpoint>=2?'Llega al estacionamiento junto a la plaza':'Protege la caja · llega al estacionamiento';
  const chip=$('chip-base');chip.textContent=sim.finished?'BASE DE UVA ✓':sim.phase?'BASE DE UVA · EN EL FURGÓN':'BASE DE UVA · PENDIENTE';chip.classList.toggle('pending',!sim.finished);
  const cote=$('cote'),cd=sim.coteCD;cote.disabled=cd>0;cote.querySelector('small').textContent=cd>0?Math.ceil(cd)+' s':'COTÉ';cote.querySelector('.cooldown').style.height=Math.min(100,cd/S.C.coteCooldown*100)+'%';}

 function paintScene(dt){const g=canvas.getContext('2d'),v=drawer.view;sceneT+=dt;g.setTransform(v.dpr,0,0,v.dpr,0,0);g.imageSmoothingEnabled=false;
  if(scene==='balsa'){E.balsa(g,v.w,v.h,sceneT,'dusk');E.group(g,[...M.order,'cote'],v.w,v.h,v.h*.94,reduceMotion?0:sceneT,{still:reduceMotion});}
  else if(scene==='poster')E.poster(g,v.w,v.h,reduceMotion?0:sceneT);}
 function frame(ms){const dt=Math.min(.1,(ms-last)/1000||0);last=ms;
  if(banner)banner.left-=dt;if(focus){focus.left-=dt;if(focus.left<=0)focus=null;}
  if(mode==='play'){acc+=dt*(slow>0?.4:1);slow=Math.max(0,slow-dt);let loops=0;while(acc>=1/60&&loops++<7){update(1/60);acc-=1/60;if(mode!=='play'){acc=0;break;}}radioStep(dt);reflect();}else acc=0;
  if(mode==='cartel'){cartelLeft-=dt;if(cartelLeft<=0){const f=cartelAfter;cartelAfter=null;f?.();}}
  if(toastLeft>0){toastLeft-=dt;if(toastLeft<=0)$('toast').hidden=true;}
  coteRing=Math.max(0,coteRing-dt*1.6);
  if(drawer){
   if(mode==='title'&&demo){for(let i=0;i<2;i++){S.step(demo,S.autopilot(demo,1/60,{noCote:true}),1/60);if(demo.finished||demo.lost||demo.arrived)demo=S.create(demo.hero);}drawer.draw(demo,dt,'title',{images,reduceMotion});demo.events=[];}
   else if(scene&&(mode==='dialog'))paintScene(dt);
   else{drawer.draw(sim,dt,mode==='play'?'play':mode==='paused'?'paused':'dialog',{images,reduceMotion,coteRing,banner,shake:shakeNext,focus});shakeNext=0;sim.events=[];}}
  const theme=mode==='title'?'':mode==='result'||mode==='final'?'calma':scene==='poster'?'fiesta':sim.phase===1?'persecucion':'ruta';A.music(theme);
  if(mode==='play')A.motor(Math.hypot(sim.player.vx,sim.player.vy),true);
  requestAnimationFrame(frame);}

 // Selección de conductor.
 for(const id of M.order){const button=document.createElement('button');button.className='hero';button.dataset.hero=id;button.type='button';button.setAttribute('aria-pressed',String(hero===id));const img=document.createElement('img');img.src='../assets/'+id+'.png';img.alt='';const label=document.createElement('span');label.textContent=M.heroes[id].name;button.append(img,label);button.onclick=()=>select(id);$('heroes').append(button);}
 $('auto-throttle').checked=coarse;
 $('start').onclick=()=>{A.init();begin();};$('continue').onclick=()=>{A.init();begin(true);};
 $('pause').onclick=()=>{if(mode==='play'){save();setMode('paused');$('resume').focus({preventScroll:true});}};
 $('resume').onclick=play;$('restart').onclick=retry;$('retry').onclick=retry;
 const toMenu=()=>{save();saved=readSave();$('continue').hidden=!saved||saved.completed;setMode('title');$('start').focus({preventScroll:true});};
 $('menu').onclick=toMenu;$('lost-menu').onclick=toMenu;$('next').onclick=advance;$('skip').onclick=skip;
 $('result-next').onclick=()=>dialogue(D.transicion,()=>{setMode('final');$('to-plaza').href=M.aventura?M.aventura.href('etapa7.html',hero):'etapa7.html';$('to-plaza').focus({preventScroll:true});},{scene:'poster',place:'PLAZA DE PARRAL · AFICHE'});
 $('again').onclick=()=>{saved=null;try{localStorage.removeItem(KEY);}catch{}$('continue').hidden=true;setMode('title');$('start').focus({preventScroll:true});};
 $('sound').onclick=()=>A.toggle();
 A.onChange(on=>{$('sound').setAttribute('aria-pressed',String(on));$('sound').setAttribute('aria-label',on?'Silenciar sonido':'Activar sonido');$('sound').querySelector('span').textContent=on?'SONIDO':'SILENCIO';});
 // Coté: un toque o clic (también con Enter si el botón tiene foco).
 $('cote').addEventListener('pointerdown',e=>{if(mode==='play'&&!$('cote').disabled){e.preventDefault();pendingCote=true;}});
 $('cote').addEventListener('click',e=>{if(e.detail===0&&mode==='play')pendingCote=true;});
 // Botones mantenidos: dirección, acelerador y freno. Cada dedo se sigue por separado.
 const holdButtons=[...document.querySelectorAll('[data-steer]').values()].map(b=>[b,b.dataset.steer]).concat([[$('gas'),'gas'],[$('brake'),'brake']]);
 for(const [button,action] of holdButtons){
  button.addEventListener('pointerdown',e=>{if(mode!=='play')return;e.preventDefault();held.set(e.pointerId+':'+action,action);button.classList.add('held');try{button.setPointerCapture(e.pointerId);}catch{}});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,e=>{held.delete(e.pointerId+':'+action);if(![...held.values()].includes(action))button.classList.remove('held');});
  button.addEventListener('contextmenu',e=>e.preventDefault());}
 const KEYS={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'gas',KeyW:'gas',ArrowDown:'brake',KeyS:'brake',Space:'brake'};
 window.addEventListener('keydown',e=>{
  if(e.code==='Escape'){if(mode==='play')$('pause').click();else if(mode==='paused')$('resume').click();return;}
  if(e.code==='KeyM'&&!e.repeat&&!e.target.closest('input')){A.toggle();return;}
  if(e.target.closest('button,a,input'))return;
  if(mode==='dialog'&&(e.code==='Enter'||e.code==='Space')){e.preventDefault();if(!e.repeat)advance();return;}
  if(mode!=='play')return;if(KEYS[e.code]){e.preventDefault();keyHolds.add(e.code);}
  if((e.code==='KeyC'||e.code==='KeyE')&&!e.repeat)pendingCote=true;});
 window.addEventListener('keyup',e=>{keyHolds.delete(e.code);});
 function autoPause(){clearInput();if(mode==='play'){save();setMode('paused');}}
 window.addEventListener('blur',autoPause);document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause();});
 window.addEventListener('pagehide',()=>{if(loadOK&&['play','paused','lost'].includes(mode))save();});
 new ResizeObserver(()=>drawer?.resize()).observe(canvas.parentElement);
 window.addEventListener('orientationchange',autoPause);

 async function load(){try{
  await Promise.all([...M.order,'cote'].map(id=>new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>{images[id]=image;resolve();};image.onerror=()=>reject(new Error('No se pudo cargar '+(M.heroes[id]?.name||'Coté')+'; recarga la página.'));image.src='../assets/'+id+'.png';})));
  M.images=images;drawer=window.Etapa6Draw.make(canvas);drawer.resize();if(M.Cinematica)cine=M.Cinematica.hook({stage:canvas.parentElement,dialog:$('dialog'),next:$('next'),skip:$('skip'),images,bounds:M.assetBounds});demo=S.create('marcelo');loadOK=true;
  $('start').disabled=false;$('start').textContent='PARTIR A PARRAL';$('continue').hidden=!saved||saved.completed;setMode('title');reflect();
 }catch(error){$('load-error').textContent=error.message;$('load-error').hidden=false;$('start').textContent='NO SE PUDO CARGAR';}}

 if(qa)window.etapa6QA={
  snapshot:()=>({mode,hero,scene,phase:sim.phase,checkpoint:sim.checkpoint,integrity:sim.integrity,finished:sim.finished,lost:sim.lost,usedAlley:sim.usedAlley,barrierOpen:sim.barrierOpen,gateClosed:sim.gateClosed,time:sim.time,radio:radio.length,radioVisible:!$('radio').hidden,dialog:dialog?{index:dialog.index,total:dialog.lines.length,speaker:$('speaker').textContent}:null,saved:readSave(),aventura:M.aventura?.load(),view:drawer?{...drawer.view}:null}),
  select,start:begin,advance,skip,retry,
  // Avanza la partida sin esperar al reloj; el piloto automático conduce si bot=true.
  run(seconds,useBot=true){bot=useBot;const n=Math.round(seconds*60);for(let i=0;i<n&&mode==='play';i++)update(1/60);bot=false;reflect();return this.snapshot();},
  // Video y demostraciones: el piloto automático conduce dentro del bucle normal de cuadros.
  demo(on=true){bot=!!on;},
  sim:()=>sim,place(x,y,a=0){const p=sim.player;p.x=x;p.y=y;p.a=a;p.vx=p.vy=0;drawer.view.ready=false;},
  lose(){sim.integrity=0;sim.lost=true;handle('lost');},pause:autoPause};
 load();requestAnimationFrame(frame);
})();

/* Etapa 8 · Fórmula del caos. Interfaz: prólogo, bodega en primera persona, campeonato del enmascarado y epílogo en La Balsa. */
(() => {
 'use strict';
 const M=window.Magdaleno,S=window.Etapa8Sim,R=window.Etapa8Retos,D=window.Etapa8Data,E=window.Escenas,A=window.AventuraAudio,X=window.MagdalenoExtras,$=id=>document.getElementById(id);
 const KEY='magdaleno_etapa8_v1',canvas=$('game'),images={},sprites={},portraits={},held=new Map(),keyHolds=new Set(),qa=new URLSearchParams(location.search).has('qa');
 const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches,coarse=matchMedia('(pointer: coarse)').matches;
 let cine=null,drawer=null,mode='loading',part='A',hero=M.campaignHero?.()||'marcelo',sim=S.create(hero),reto=null,retoIndex=0,dialog=null,saved=null,last=0,acc=0,toastLeft=0,coteRing=0,scene=null,sceneT=0,timed=null,bot=false;
 let padKey='',revealed=false,pulse={},stick={x:0,y:0,id:null},radio=[],radioLeft=0,extra={retoTime:0,retoFails:0,retos:0};

 // Guardado: parte, punto de regreso de la bodega y reto en curso. Los datos inválidos se ignoran.
 function readSave(){try{const q=JSON.parse(localStorage.getItem(KEY));if(q?.schema===1&&M.order.includes(q.hero)&&['A','B','E'].includes(q.part)&&Number.isInteger(q.reto)&&q.reto>=0&&q.reto<R.ORDER.length)return q;}catch{}return null;}
 function save(completed=false){const q={schema:1,hero,part,snapshot:part==='A'?sim.snapshot:null,reto:retoIndex,round:reto?.id==='brindis'?reto.round:0,completed:completed||!!saved?.completed&&part==='E',extra,statsA:{...sim.stats,time:sim.time}};try{localStorage.setItem(KEY,JSON.stringify(q));saved=q;}catch{}}
 saved=readSave();if(!M.campaignHero?.()&&saved)hero=saved.hero;

 const name=id=>id==='hero'?M.heroes[hero].name:M.heroes[id]?.name||D.names[id]||id;
 const who=id=>id==='hero'?hero:id;
 function portrait(id){id=who(id);if(portraits[id]!==undefined)return portraits[id];const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  if(images[id]){R.face(g,id,32,32,64);}else if(id==='negroni'){E.negroniFace(g,32,32,64);}
  else{g.fillStyle='#1d1626';g.fillRect(0,0,64,64);if(id==='enmascarado'||id==='voz')R.enmascarado(g,32,118,96,0,false);else{g.fillStyle='#d9c7ff';g.font='bold 30px system-ui';g.textAlign='center';g.fillText('?',32,44);}}
  return portraits[id]=c.toDataURL();}

 function clearInput(){keyHolds.clear();held.clear();pulse={};stick={x:0,y:0,id:null};$('knob').style.transform='';document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'));}
 const OVER=['title','paused','dialog','lost','final','cartel','reto-fallo','howto'];
 function setMode(next){mode=next;clearInput();for(const id of OVER)$(id).hidden=next!==id;
  $('hud').hidden=['title','loading','final'].includes(next)||part!=='A';$('controls').hidden=next!=='play';$('reto-controls').hidden=next!=='reto';$('reto-prompt').hidden=next!=='reto';$('pause').disabled=!['play','reto'].includes(next);
  if(next!=='play')$('radio').hidden=true;if(['dialog','final','title','scene'].includes(next)){$('toast').hidden=true;toastLeft=0;}A.duck(next==='dialog');requestAnimationFrame(()=>drawer?.resize());}
 function select(id){hero=id;document.querySelectorAll('.hero').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.hero===id)));}
 function toast(m,s=3){$('toast').textContent=m;$('toast').hidden=false;$('status').textContent=m;toastLeft=s;}

 // Conversaciones como cinemática (src/cinematica.js). Sobre una escena pintada, quien habla queda en una esquina y la escena se ve nítida.
 function dialogue(lines,after,opts={}){dialog={lines,index:0,after};scene=opts.scene||null;sceneT=0;cine?.start(lines.map(l=>who(l[0])).concat(hero),{lead:hero,place:opts.place||'La Bodega',style:scene&&scene!=='balsa'?'narrador':undefined});$('location').textContent=opts.place||'LA BODEGA';$('dialog').classList.toggle('over-scene',!!scene);$('dialog').classList.toggle('scene-bottom',!!opts.bottom);setMode('dialog');showLine();$('next').focus({preventScroll:true});}
 function showLine(){const [id,line]=dialog.lines[dialog.index];$('speaker').textContent=name(id);$('line').textContent=line;$('portrait').src=portrait(id);$('portrait').hidden=false;$('status').textContent=name(id)+': '+line;A.sfx('dialogo');cine?.say(who(id),line,{name:name(id),portrait:$('portrait')});}
 function advance(){if(!dialog)return;if(++dialog.index<dialog.lines.length){showLine();return;}const done=dialog.after;dialog=null;scene=null;cine?.stop();done();}
 function skip(){if(!dialog)return;dialog.index=dialog.lines.length-1;advance();}
 // Escenas con tiempo propio (mezcla, revelación, brindis y cielo). Se pueden adelantar después de un momento.
 function showScene(fn,seconds,after,sfx){timed={fn,seconds,after,t:0};if(sfx)A.sfx(sfx);setMode('scene');}
 function endScene(){if(!timed)return;const f=timed.after;timed=null;f();}
 function cartel(eyebrow,title,sub,after){$('cartel-eyebrow').textContent=eyebrow;$('cartel-title').innerHTML='';const parts=title.split('|');$('cartel-title').append(parts[0]);if(parts[1]){$('cartel-title').append(document.createElement('br'));const em=document.createElement('em');em.textContent=parts[1];$('cartel-title').append(em);}$('cartel-sub').textContent=sub||'';
  setMode('cartel');timed={fn:null,seconds:reduceMotion?1.2:2,after,t:0};}

 function queue(lines){if(lines)for(const l of lines)radio.push(l);}
 function radioStep(dt){if(radioLeft>0){radioLeft-=dt;if(radioLeft<=0)$('radio').hidden=true;return;}const n=radio.shift();if(!n)return;const [id,line]=n,box=$('radio');box.querySelector('img').src=portrait(id);box.querySelector('b').textContent=name(id)+':';box.querySelector('.radio-line').textContent=line;box.hidden=false;radioLeft=Math.min(5,Math.max(2.4,1.3+line.length*.05));}

 // ---- Parte A: la bodega ----
 function begin(resume=false){X.partida(!!(resume&&saved&&!saved.completed));select(hero);radio=[];radioLeft=0;drawer.resize();
  if(resume&&saved&&!saved.completed){hero=saved.hero;select(hero);extra={retoTime:0,retoFails:0,retos:0,...saved.extra};
   if(saved.part==='A'){part='A';sim=S.create(hero,{snapshot:saved.snapshot||{}});reflect();cartel('ETAPA 8','LA BODEGA',sim.checkpoint?'Punto de regreso '+sim.checkpoint:'Desde la entrada',play);return;}
   sim=S.create(hero);sim.stats={...sim.stats,...(saved.statsA||{})};sim.time=+saved.statsA?.time||0;
   if(saved.part==='B'){startB(saved.reto,saved.round,true);return;}
   epilogo();return;}
  part='A';sim=S.create(hero);extra={retoTime:0,retoFails:0,retos:0};save();reflect();
  dialogue(D.prologo,()=>cartel('ETAPA 8','FÓRMULA|DEL CAOS','Recupera el Tiempo Embotellado',()=>{toast('Dispara la fórmula fallida para marear a los rivales.',4);play();}),{scene:(g,w,h,t,i)=>E.taller(g,w,h,t,{hero,errors:i>=2&&i<5,mix:i>=3?'fail':'none',level:i>=3?.75:.35,dizzy:i>=5&&i<=7,rivalImg:sprites['flaite_izquierda_0'],hood:i>=11}),place:'LA PLAZA · DE NOCHE'});}
 function play(){setMode('play');canvas.focus({preventScroll:true});}
 function retryA(){const q=sim.snapshot,keepStats={...sim.stats},t=sim.time;sim=S.create(hero,{snapshot:q});sim.stats=keepStats;sim.time=t;radio=[];radioLeft=0;save();toast('De vuelta en el punto '+sim.checkpoint+'. Ánimo y fórmula recuperados.');play();}
 function lose(){save();A.sfx('daño');setMode('lost');$('retry').focus({preventScroll:true});X.derrota({seguir:()=>$('retry').focus({preventScroll:true})});}
 function handle(ev){
  if(ev.startsWith('say:')){const id=ev.slice(4);queue(D.radio[id]);return;}
  if(ev.startsWith('ayuda:')){A.sfx('cote');queue(D.radio[ev]);toast(D.ayudas[hero]);return;}
  if(ev.startsWith('cerrada:')){queue(D.radio[ev]);A.sfx('error');return;}
  if(ev.startsWith('recoge:')){const k=ev.slice(7);A.sfx('recoger');if(k==='h')toast('Empanada: +30 de ánimo');if(k==='f')toast('Bidón azul: +50 de fórmula');if(k==='k'){queue(D.radio.azul);toast('Llave azul');}if(k==='q'){queue(D.radio.roja);toast('Llave roja');}if(k==='t'){queue(D.radio.tiempo);toast('¡Tiempo Embotellado! Se abre la sala del fondo.',4);save();}return;}
  switch(ev){case 'disparo':A.sfx('disparo');break;case 'vacio':A.sfx('vacio');break;case 'acierto':break;case 'mareado':A.sfx('mareo');break;case 'hurt':A.sfx('daño');break;
   case 'puerta':A.sfx('puerta');break;case 'interrumpido':toast('¡Pose interrumpida!');break;case 'cote':A.sfx('cote');coteRing=1;queue(D.radio.cote);toast('Coté: te los freno · los rivales a la vista se congelan');break;
   case 'checkpoint':save();A.sfx('checkpoint');toast('Punto de regreso '+sim.checkpoint+' guardado');break;case 'lost':lose();break;case 'jefe':save();startB(0,0);break;}}
 function input(){const has=d=>[...keyHolds].some(c=>KEYS[c]===d)||[...held.values()].includes(d);const dead=(v,z)=>Math.abs(v)<z?0:Math.sign(v)*Math.min(1,(Math.abs(v)-z)/(1-z));
  const turnStick=dead(stick.x,.14),fwdStick=dead(-stick.y,.18);
  return{forward:(has('fwd')?1:0)-(has('back')?1:0)+fwdStick,strafe:(has('sright')?1:0)-(has('sleft')?1:0),turn:(has('tright')?1:0)-(has('tleft')?1:0)+Math.sign(turnStick)*Math.abs(turnStick)**1.4*.9,fire:has('fire'),ability:!!pulse.ability,cote:!!pulse.cote};}
 function updateA(dt){X.tick(dt);const ctl=bot?S.autopilot(sim,dt):input();pulse={};S.step(sim,ctl,dt);for(const ev of sim.events)handle(ev);}
 // El panel se refresca en cada cuadro: solo se escribe lo que cambió, para no recalcular estilos y posiciones 60 veces por segundo.
 const pon=(el,k,v)=>{if(el[k]!==v)el[k]=v;},rotulo=(el,v)=>{if(el.getAttribute('aria-label')!==v)el.setAttribute('aria-label',v);};
 function reflect(){pon($('hero-name'),'textContent',M.heroes[hero].name);const hp=Math.round(sim.hp),am=Math.round(sim.ammo);pon($('animo'),'value',hp);pon($('formula'),'value',am);rotulo($('animo'),'Ánimo: '+hp);rotulo($('formula'),'Fórmula: '+am);
  const ob=S.objective(sim).id;pon($('objective'),'textContent',{azul:'Busca la llave azul en la sala de las columnas',['puerta-azul']:'Abre la puerta azul del patio',roja:'Busca la llave roja en el salón del escenario',['puerta-roja']:'Abre la puerta roja del escenario',tiempo:'Recupera el Tiempo Embotellado',fondo:'Entra a la sala del fondo'}[ob]);
  pon($('chip-azul'),'hidden',!sim.keys.azul||sim.checkpoint>=1);pon($('chip-roja'),'hidden',!sim.keys.roja||sim.checkpoint>=2);const ct=$('chip-tiempo');pon(ct,'textContent',sim.keys.tiempo?'TIEMPO EMBOTELLADO ✓':'TIEMPO EMBOTELLADO');ct.classList.toggle('pending',!sim.keys.tiempo);
  for(const [id,cd,max] of [['cote',sim.coteCD,S.C.coteCooldown],['ability',sim.abilityCD,S.C.abilityCooldown]]){const b=$(id);pon(b,'disabled',cd>0);pon(b.querySelector('small'),'textContent',cd>0?Math.ceil(cd)+' s':id==='cote'?'COTÉ':S.C.abilities[hero]);pon(b.querySelector('.cooldown').style,'height',Math.max(0,Math.min(100,Math.round(cd/max*100)))+'%');}}

 // ---- Parte B: el campeonato ----
 function startB(index,round=0,resume=false){part='B';retoIndex=index;reto=null;save();$('chip-esencia').textContent='ÚLTIMA CASILLA';
  const intro=()=>retoIntro(index,round);
  if(index===0&&!resume)dialogue([...D.jefe,['enmascarado',D.provoca[hero]]],intro,{scene:salaScene,place:'SALA DEL FONDO'});else intro();}
 const salaScene=(g,w,h,t)=>E.salaJefe(g,w,h,t,{hero,still:reduceMotion});
 function retoIntro(i,round=0){const id=R.ORDER[i];retoIndex=i;save();dialogue(D.retos[id].intro,()=>howto(i,round),{scene:salaScene,place:'CAMPEONATO · RETO '+(i+1)});}
 // Tarjeta «Cómo se juega»: meta, control según el aparato, la trampa del reto y una demostración en bucle.
 // Espera a que el jugador diga que está listo; la demostración usa otra semilla, así no adelanta el orden real.
 const ctlText=id=>coarse?R.INFO[id].steps.touchShort:R.INFO[id].steps.keysShort;
 let demo=null;
 function howto(i,round=0,again=false){const id=R.ORDER[i],st=R.INFO[id].steps;retoIndex=i;
  $('howto-eyebrow').textContent=(again?'RECUERDA · ':'')+'RETO '+(i+1)+' DE 5 · CÓMO SE JUEGA';$('howto-title').textContent=R.INFO[id].name;$('howto-meta').textContent=st.meta;
  $('howto-ctl').textContent=coarse?st.touch:st.keys+' En pantalla táctil: '+st.touch.charAt(0).toLowerCase()+st.touch.slice(1);$('howto-ojo').textContent=st.ojo;
  $('reto-listo').textContent=again?'¡LISTO! REINTENTAR':'¡LISTO! EMPEZAR';$('howto-hint').textContent=(reduceMotion?'':'La imagen es una demostración. ')+(coarse?'Toca el botón cuando estés listo.':'Enter o Espacio para empezar.');
  demo={i,round,t:0,wait:0,reto:null,input:null};setMode('howto');sizeDemo();$('reto-listo').focus({preventScroll:true});}
 function newDemo(){const id=R.ORDER[demo.i],c=R.create(id,{seed:5000+demo.i*31+Math.floor(demo.t)});c.phase='play';c.t=0;demo.reto=c;demo.left={alseco:9,decabeza:9,africano:10,brindis:9,ultima:8}[id];}
 function sizeDemo(){const cv=$('demo'),r=cv.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);if(r.width>0){cv.width=Math.round(r.width*dpr);cv.height=Math.round((r.height||r.width*9/16)*dpr);}}
 function demoStep(dt){if(!demo)return;demo.wait+=dt;if(!demo.reto)newDemo();
  // Pasos fijos de 1/60 s, como el reto real (el jugador de ejemplo toca en el cuadro exacto).
  if(!reduceMotion){demo.acc=(demo.acc||0)+dt;let n=0;while(demo.acc>=1/60&&n++<7){demo.acc-=1/60;if(demo.left<=0||demo.reto.state!=='play')newDemo();const c=demo.reto,inp=R.auto(c),kind=inp.tap?'tap':inp.dir?'dir':Number.isFinite(inp.pos)?'pos':inp.pick?'pick':null;
   if(kind)demo.input={kind,val:inp.dir||inp.pick||inp.pos,age:0};else if(demo.input)demo.input.age+=1/60;R.step(c,inp,1/60);demo.t+=1/60;demo.left-=1/60;}}
  const c=demo.reto,cv=$('demo'),g=cv.getContext('2d'),dpr=cv.width/Math.max(1,cv.getBoundingClientRect().width||cv.width);g.setTransform(dpr,0,0,dpr,0,0);g.imageSmoothingEnabled=false;
  R.drawDemo(g,c,cv.width/dpr,cv.height/dpr,hero,{time:demo.t,input:demo.input});
  if(bot&&demo.wait>2.5)startFromHowto();}
 function startFromHowto(){if(mode!=='howto'||!demo)return;const {i,round}=demo;demo=null;beginReto(i,round);}
 // En la última ronda del brindis, los amigos cambian de lugar en los botones.
 function orderPad(){const o=reto?.id==='brindis'&&reto.order,key=o?o.join():'';if(key===padKey)return;padKey=key;document.querySelectorAll('.reto-pad.friends button').forEach(b=>{b.style.order=o?String(o.indexOf(b.dataset.pick)):'';});}
 function beginReto(i,round=0){const id=R.ORDER[i];demo=null;reto=R.create(id,{seed:1000+i*77+extra.retoFails*13,round});if(X.tranquilo&&reto.need>1)reto.need=Math.round(reto.need*.8);retoIndex=i;lastMsg='';
  $('reto-teclas').textContent='Teclado: '+R.INFO[id].steps.keys;$('reto-teclas').hidden=coarse;
  document.querySelectorAll('.reto-pad').forEach(p=>p.classList.toggle('on',p.dataset.kind===R.INFO[id].kind));setMode('reto');canvas.focus({preventScroll:true});}
 function retoInput(){const has=d=>[...keyHolds].some(c=>RKEYS[c]===d);const out={...pulse};pulse={};if(!Number.isFinite(out.pos)&&slider.active)out.pos=slider.pos;if(!out.axis&&!Number.isFinite(out.pos))out.axis=(has('right')?1:0)-(has('left')?1:0);return out;}
 function updateB(dt){X.tick(dt);const inp=bot?R.auto(reto):retoInput();R.step(reto,inp,dt);extra.retoTime+=dt;
  for(const ev of reto.events){if(ev==='acierto'){A.sfx('acierto');flash('ok');}if(ev==='error'){A.sfx('error');flash('bad');}if(ev==='pop')A.sfx('pop');if(ev==='go')A.sfx('checkpoint');if(ev==='turno')toast('¡Tu turno!',1.5);if(ev==='ronda')toast('Ronda '+(reto.round+1)+': '+reto.seq.length+' nombres',2);if(ev==='trampa')toast('¡Trampa! Esa era del enmascarado',1.3);if(ev==='rush')toast('¡Al seco, al seco!',1.5);if(ev==='racha'){A.sfx('pop');toast('¡Racha de '+reto.combo+'!',1.1);}if(ev==='vuelta')toast('¡La sala da una vuelta entera!',1.3);if(ev==='reves')toast('¡Al revés!',1.2);if(ev==='aviso-rafaga')toast('¡Viene una ráfaga!',1);if(ev==='hipo')toast('¡Hip!',.8);if(ev==='baraja')toast('¡Cambiaron de lugar!',1.8);if(ev==='mascara')toast('¡Quieto! No toques a nadie',1.3);if(ev==='doble')toast('Dos amigos: en orden',1.3);if(ev==='quieto'){A.sfx('acierto');flash('ok');}}
  orderPad();
  if(reto.state==='win'){extra.retos++;A.sfx('victoria');const i=retoIndex,id=reto.id;reto=null;dialogue(D.retos[id].win,()=>{if(i+1<R.ORDER.length)retoIntro(i+1);else victoria();},{scene:salaScene,place:'CAMPEONATO'});}
  else if(reto.state==='fail'){extra.retoFails++;save();$('fallo-reto').textContent=R.INFO[reto.id].name;$('fallo-line').textContent=name('enmascarado')+': '+D.retos.fallo[0][1];const why=R.failReason(reto);$('fallo-why').textContent=why.why;$('fallo-tip').textContent='Consejo: '+why.tip;A.sfx('error');setMode('reto-fallo');$('reto-retry').focus({preventScroll:true});X.derrota({cuenta:'retos',seguir:()=>$('reto-retry').focus({preventScroll:true})});}}
 // Aviso superior (instrucción y marcador), color de alerta, control que pulsa durante «¡PREPARADOS!» y barra táctil del africano.
 let lastMsg='';
 function retoHud(){const msg=R.prompt(reto);if(msg!==lastMsg){lastMsg=msg;$('reto-msg').textContent=msg;}pon($('reto-score'),'textContent',R.score(reto));$('reto-prompt').classList.toggle('alerta',R.alerta(reto));
  const pad=document.querySelector('.reto-pad.on');if(pad)pad.classList.toggle('preparar',reto.phase==='intro');document.querySelector('.reto-pad.friends').classList.toggle('barajado',reto.id==='brindis'&&!!reto.order&&reto.sub==='input');
  if(reto.id==='africano'){const z=$('slider-zone'),k=$('slider-knob');z.style.left=(reto.z-reto.zw/2)*100+'%';z.style.width=reto.zw*100+'%';z.classList.toggle('dentro',reto.inside);
   k.style.left=reto.x*100+'%';k.classList.toggle('fuera',!reto.inside&&reto.phase==='play');k.classList.toggle('hipo',reto.hipo>0);$('slider').setAttribute('aria-valuenow',Math.round(reto.x*100));}}
 function flash(k){const st=canvas.parentElement;st.classList.remove('flash-ok','flash-bad');void st.offsetWidth;st.classList.add(k==='ok'?'flash-ok':'flash-bad');}

 // ---- Epílogo ----
 function victoria(){part='E';save();$('chip-esencia').textContent='ESENCIA «LISTERINE» ✓';dialogue(D.victoria,()=>{toast('Inventario: Esencia ficticia, apodada «Listerine». No es enjuague de verdad.',4);epilogo();},{scene:salaScene,place:'SALA DEL FONDO'});}
 function epilogo(){part='E';revealed=false;save();
  cartel('EPÍLOGO','DE VUELTA|EN LA BALSA','De noche, junto a la cabaña',()=>
   dialogue(D.epilogo,()=>showScene((g,w,h,t,k)=>E.mesa(g,w,h,t,{items:5,mix:k,still:reduceMotion}),3,()=>
    dialogue(D.prueba,()=>dialogue(D.llega,()=>showScene((g,w,h,t,k)=>E.revelacion(g,w,h,t,{k:k*2.2}),2.8,()=>
     (revealed=true,dialogue)(D.revelacion,()=>showScene((g,w,h,t)=>E.mesa(g,w,h,t,{items:5,mix:1,seven:true,toast:true,still:reduceMotion}),2.6,()=>
      showScene((g,w,h,t)=>E.cielo(g,w,h,t,D.cierre),4,finalCard),'brindis'),{scene:(g,w,h,t)=>E.mesa(g,w,h,t,{items:5,mix:1,seven:true,still:reduceMotion}),place:'LA BALSA · LA JUNTA COMPLETA'})),
     {scene:(g,w,h,t)=>E.mesa(g,w,h,t,{items:5,mix:1,masked:true,still:reduceMotion}),place:'LA BALSA · LA ENTRADA'}),{scene:(g,w,h,t)=>E.mesa(g,w,h,t,{items:5,mix:1,still:reduceMotion}),place:'LA BALSA · LA PRUEBA'})),
   {scene:(g,w,h,t,i)=>E.mesa(g,w,h,t,{items:Math.max(0,i),still:reduceMotion}),place:'LA BALSA · LA MEZCLA'}));}
 // Etapa secreta: registro aparte, para no tocar la validación de magdaleno_campaign_v1 (acepta hasta 8).
 // El menú de revisión existe solo en el servidor local. La etapa 9 también, salvo que src/data.js la marque como publicada
 // (M.etapa9Publica); mientras no lo esté, el desbloqueo queda guardado en el sitio publicado, pero sin pista.
 const LOCAL=['127.0.0.1','localhost','[::1]'].includes(location.hostname)||location.hostname.endsWith('.localhost');
 function unlockSecret(){if(M.aventura?.free)return false;const K='magdaleno_secreto_v1';let prev=null;try{prev=JSON.parse(localStorage.getItem(K)||'null');}catch{}
  try{localStorage.setItem(K,JSON.stringify({version:1,unlocked:true,seen:prev?.version===1&&prev.seen===true}));}catch{return false;}return true;}
 // Videoclip de la etapa 9: enlace a Drive (solo lectura, compartido con el grupo), visible para quien ya terminó la campaña.
 function secretoGuardado(){try{return JSON.parse(localStorage.getItem('magdaleno_secreto_v1')||'null')?.unlocked===true;}catch{return false;}}
 function finalCard(){save(true);M.aventura?.complete(8,hero);const secret=unlockSecret();$('pista').hidden=!(secret&&(LOCAL||M.etapa9Publica===true));$('locales').hidden=!LOCAL;$('videoclip').hidden=$('videoclip-nota').hidden=!(secret||secretoGuardado());A.sfx('victoria');const t=sim.time+extra.retoTime,acc=sim.stats.disparos?Math.round(sim.stats.aciertos/sim.stats.disparos*100):0;
  const rows=[['Protagonista',M.heroes[hero].name],['Tiempo',Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')],['Rivales mareados',sim.stats.mareados],['Puntería',acc+' %'],['Ayudas y Coté',sim.stats.ayudas+sim.stats.cote],['Retos superados',extra.retos+' de 5'],['Reintentos de retos',extra.retoFails]];
  $('stats').replaceChildren(...rows.flatMap(([k,v])=>{const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;return[dt,dd];}));X.cerrar({tiempo:t,punteria:acc});X.mostrar($('stats').parentElement,$('stats').nextElementSibling);setMode('final');$('final').querySelector('a').focus({preventScroll:true});}

 // ---- Bucle ----
 function frame(ms){const dt=Math.min(.1,(ms-last)/1000||0);last=ms;
  if(mode==='play'||mode==='reto'){acc+=dt;let n=0;while(acc>=1/60&&n++<7){if(mode==='play')updateA(1/60);else if(mode==='reto')updateB(1/60);else break;acc-=1/60;}if(mode!=='play'&&mode!=='reto')acc=0;}else acc=0;
  if(mode==='play'){radioStep(dt);reflect();}if(mode==='howto')demoStep(dt);
  if(timed&&(mode==='cartel'||mode==='scene')){timed.t+=dt;if(timed.t>=timed.seconds){const f=timed.after;timed=null;f();}}
  if(toastLeft>0){toastLeft-=dt;if(toastLeft<=0)$('toast').hidden=true;}coteRing=Math.max(0,coteRing-dt*1.6);
  if(drawer){const v=drawer.view,g=canvas.getContext('2d');g.setTransform(v.dpr,0,0,v.dpr,0,0);g.imageSmoothingEnabled=false;sceneT+=dt;
   if(mode==='dialog'&&scene)scene(g,v.w,v.h,sceneT,dialog?.index??0);
   else if(mode==='scene'&&timed?.fn)timed.fn(g,v.w,v.h,sceneT,Math.min(1,timed.t/(timed.seconds*.8)));
   else if(part==='B'&&(mode==='reto'||mode==='reto-fallo'||mode==='paused')&&reto){R.draw(g,reto,v.w,v.h,hero,{time:sceneT,ctl:ctlText(reto.id)});retoHud();}
   else if(part==='E'){E.mesa(g,v.w,v.h,sceneT,revealed?{items:5,mix:1,seven:true,still:true}:{items:0,still:true});}
   else if(part==='B'){E.salaJefe(g,v.w,v.h,sceneT,{hero,still:true});}
   else{drawer.draw(sim,dt,mode==='play'?'play':mode==='paused'?'paused':'other',{reduceMotion,coteRing});}}
  A.music(mode==='title'?'':part==='A'?(mode==='dialog'?'calma':'bodega'):part==='B'?'fiesta':mode==='final'?'final':'calma');
  requestAnimationFrame(frame);}

 // ---- Controles ----
 for(const id of M.order){const b=document.createElement('button');b.className='hero';b.dataset.hero=id;b.type='button';b.setAttribute('aria-pressed',String(hero===id));const img=document.createElement('img');img.src='../assets/'+id+'.png';img.alt='';const l=document.createElement('span');l.textContent=M.heroes[id].name;b.append(img,l);b.onclick=()=>select(id);$('heroes').append(b);}
 $('start').onclick=()=>{A.init();begin();};$('continue').onclick=()=>{A.init();begin(true);};
 function pause(){if(mode==='play'||mode==='reto'){save();$('pause-help').textContent=part==='A'?'Al volver al último punto recuperas ánimo y fórmula.':(reto?R.INFO[reto.id].how+' ':'')+'Volver al último punto repite solo el reto actual.';setMode('paused');$('resume').focus({preventScroll:true});}}
 $('pause').onclick=pause;$('resume').onclick=()=>{if(part==='B'&&reto){setMode('reto');document.querySelectorAll('.reto-pad').forEach(p=>p.classList.toggle('on',p.dataset.kind===R.INFO[reto.id].kind));}else play();};
 $('restart').onclick=()=>{if(part==='B')beginReto(retoIndex,reto?.id==='brindis'?reto.round:0);else retryA();};$('retry').onclick=retryA;
 const toMenu=()=>{save();saved=readSave();$('continue').hidden=!saved||saved.completed;setMode('title');$('start').focus({preventScroll:true});};
 $('menu').onclick=toMenu;$('lost-menu').onclick=toMenu;$('reto-menu').onclick=toMenu;$('reto-retry').onclick=()=>beginReto(retoIndex,reto?.id==='brindis'?reto.round:0);
 $('reto-ayuda').onclick=()=>howto(retoIndex,reto?.id==='brindis'?reto.round:0,true);$('reto-listo').onclick=startFromHowto;
 $('next').onclick=advance;$('skip').onclick=skip;$('again').onclick=()=>{saved=null;try{localStorage.removeItem(KEY);}catch{}$('continue').hidden=true;part='A';setMode('title');};$('again-epilogo').onclick=()=>epilogo();
 $('sound').onclick=()=>A.toggle();A.onChange(on=>{$('sound').setAttribute('aria-pressed',String(on));$('sound').setAttribute('aria-label',on?'Silenciar sonido':'Activar sonido');$('sound').querySelector('span').textContent='SONIDO: '+(on?'SÍ':'NO');});
 // Zonas táctiles grandes: en los retos, toda la pantalla recibe el mismo gesto que el control de abajo (un solo gesto por reto).
 // Al seco: tocar en cualquier parte. De cabeza: tocar el lado de la sala (arriba, abajo, izquierda o derecha del centro).
 // El africano: deslizar el dedo de lado a lado; la posición del dedo se alinea con la barra dibujada. Las reglas no cambian.
 const stagePad={id:null};
 function stageXY(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top,w:r.width,h:r.height};}
 function stageAxis(e){const p=stageXY(e);return Math.max(0,Math.min(1,(p.x-p.w*.08)/(p.w*.62)));}
 canvas.addEventListener('pointerdown',e=>{if(mode==='scene'&&timed&&timed.t>.8){endScene();return;}
  if(mode!=='reto'||!reto)return;const kind=R.INFO[reto.id].kind;
  if(kind==='tap'){e.preventDefault();pulse.tap=true;}
  else if(kind==='dirs'){const p=stageXY(e),dx=p.x-p.w*(p.w<520?.42:.45),dy=p.y-p.h*.5;if(Math.hypot(dx,dy)<Math.min(p.w,p.h)*.08)return;e.preventDefault();pulse.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');}
  else if(kind==='axis'){e.preventDefault();stagePad.id=e.pointerId;try{canvas.setPointerCapture(e.pointerId);}catch{}slider.active=true;slider.pos=stageAxis(e);}});
 canvas.addEventListener('pointermove',e=>{if(e.pointerId===stagePad.id&&mode==='reto')slider.pos=stageAxis(e);});
 for(const t of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(t,e=>{if(e.pointerId===stagePad.id){stagePad.id=null;slider.active=false;}});
 // Palanca: un dedo controla avance y giro; el otro queda libre para disparar.
 const st=$('stick');st.addEventListener('pointerdown',e=>{if(mode!=='play')return;e.preventDefault();stick.id=e.pointerId;try{st.setPointerCapture(e.pointerId);}catch{}moveStick(e);});
 st.addEventListener('pointermove',e=>{if(e.pointerId===stick.id)moveStick(e);});
 for(const t of ['pointerup','pointercancel','lostpointercapture'])st.addEventListener(t,e=>{if(e.pointerId===stick.id){stick={x:0,y:0,id:null};$('knob').style.transform='';}});
 function moveStick(e){const r=st.getBoundingClientRect(),rad=r.width/2;let x=(e.clientX-r.left-rad)/rad,y=(e.clientY-r.top-rad)/rad;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}stick.x=x;stick.y=y;$('knob').style.transform=`translate(${x*rad*.6}px,${y*rad*.6}px)`;}
 const fire=$('fire');fire.addEventListener('pointerdown',e=>{if(mode!=='play')return;e.preventDefault();held.set(e.pointerId+':fire','fire');fire.classList.add('held');try{fire.setPointerCapture(e.pointerId);}catch{}});
 for(const t of ['pointerup','pointercancel','lostpointercapture'])fire.addEventListener(t,e=>{held.delete(e.pointerId+':fire');if(![...held.values()].includes('fire'))fire.classList.remove('held');});
 for(const [id,k] of [['cote','cote'],['ability','ability']]){$(id).addEventListener('pointerdown',e=>{if(mode==='play'&&!$(id).disabled){e.preventDefault();pulse[k]=true;}});$(id).addEventListener('click',e=>{if(e.detail===0&&mode==='play')pulse[k]=true;});}
 for(const b of [fire,$('cote'),$('ability'),st])b.addEventListener('contextmenu',e=>e.preventDefault());
 // Controles de los retos.
 $('tap').addEventListener('pointerdown',e=>{if(mode==='reto'){e.preventDefault();pulse.tap=true;}});$('tap').addEventListener('click',e=>{if(e.detail===0&&mode==='reto')pulse.tap=true;});
 document.querySelectorAll('[data-dir]').forEach(b=>{b.addEventListener('pointerdown',e=>{if(mode==='reto'){e.preventDefault();pulse.dir=b.dataset.dir;}});b.addEventListener('click',e=>{if(e.detail===0&&mode==='reto')pulse.dir=b.dataset.dir;});});
 const slider={active:false,pos:.5},sl=$('slider');function slide(e){const r=sl.getBoundingClientRect();slider.pos=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));$('slider-knob').style.left=slider.pos*100+'%';sl.setAttribute('aria-valuenow',Math.round(slider.pos*100));}
 sl.addEventListener('pointerdown',e=>{if(mode!=='reto')return;e.preventDefault();slider.active=true;try{sl.setPointerCapture(e.pointerId);}catch{}slide(e);});sl.addEventListener('pointermove',e=>{if(slider.active)slide(e);});
 for(const t of ['pointerup','pointercancel','lostpointercapture'])sl.addEventListener(t,()=>{slider.active=false;});
 const pad=document.querySelector('.reto-pad.friends');R.FRIENDS.forEach((id,i)=>{const b=document.createElement('button');b.type='button';b.dataset.pick=id;b.dataset.mando=['X','Y','B','A','LB','RB'][i];b.setAttribute('aria-label',(i+1)+': '+(M.heroes[id]?.name||'Coté'));const img=document.createElement('img');img.alt='';img.src='../assets/'+id+'.png';const l=document.createElement('span');l.textContent=(i+1)+' '+(M.heroes[id]?.name||'Coté');b.append(img,l);
  b.addEventListener('pointerdown',e=>{if(mode==='reto'){e.preventDefault();pulse.pick=id;}});b.addEventListener('click',e=>{if(e.detail===0&&mode==='reto')pulse.pick=id;});pad.append(b);});
 const KEYS={KeyW:'fwd',ArrowUp:'fwd',KeyS:'back',ArrowDown:'back',ArrowLeft:'tleft',ArrowRight:'tright',KeyA:'sleft',KeyD:'sright',Space:'fire',KeyJ:'fire'};
 const RKEYS={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
 window.addEventListener('keydown',e=>{
  if(e.code==='Escape'){if(mode==='play'||mode==='reto')pause();else if(mode==='paused')$('resume').click();return;}
  if(e.code==='KeyM'&&!e.repeat){A.toggle();return;}if(e.target.closest('button,a,input'))return;
  if(mode==='dialog'&&(e.code==='Enter'||e.code==='Space')){e.preventDefault();if(!e.repeat)advance();return;}
  if(mode==='scene'&&(e.code==='Enter'||e.code==='Space')&&timed?.t>.8){e.preventDefault();endScene();return;}
  if(mode==='howto'&&(e.code==='Enter'||e.code==='Space')){e.preventDefault();if(!e.repeat)startFromHowto();return;}
  if(mode==='play'){if(KEYS[e.code]){e.preventDefault();keyHolds.add(e.code);}if(!e.repeat&&e.code==='KeyQ')pulse.ability=true;if(!e.repeat&&e.code==='KeyC')pulse.cote=true;}
  if(mode==='reto'){if(['Space','Enter'].includes(e.code)){e.preventDefault();if(!e.repeat)pulse.tap=true;}const dir={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[e.code];if(dir&&!e.repeat&&reto&&R.INFO[reto.id].kind==='dirs'){e.preventDefault();pulse.dir=dir;}
   if(RKEYS[e.code]){e.preventDefault();keyHolds.add(e.code);}const n=Number(e.key);if(n>=1&&n<=6&&!e.repeat)pulse.pick=R.FRIENDS[n-1];}});
 window.addEventListener('keyup',e=>keyHolds.delete(e.code));
 function autoPause(){clearInput();if(mode==='play'||mode==='reto')pause();}
 window.addEventListener('blur',autoPause);document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause();});window.addEventListener('orientationchange',autoPause);
 window.addEventListener('pagehide',()=>{if(drawer&&!['title','loading'].includes(mode))save();});new ResizeObserver(()=>{drawer?.resize();if(mode==='howto')sizeDemo();}).observe(canvas.parentElement);

 async function load(){try{// Una imagen que falla se vuelve a pedir dos veces antes de darla por perdida.
  const img=(src,store,key,quedan=2)=>new Promise((ok,bad)=>{const i=new Image();i.onload=()=>{store[key]=i;ok();};i.onerror=()=>quedan?setTimeout(()=>img(src,store,key,quedan-1).then(ok,bad),quedan>1?500:1500):bad(new Error('No se pudo cargar '+src+'; recarga la página.'));i.src=src;});
  const jobs=[...M.order,'cote','enmascarado'].map(id=>img(M.rutaSprite(id,'../'),images,id));jobs.push(img(M.rutaSprite('invitado','../'),images,E.INVITADO));
  // Rivales: las mismas láminas livianas de la etapa 7 (seis archivos en vez de 48 cuadros sueltos). Cada cuadro se recorta la primera
  // vez que se usa; el lado izquierdo es el espejo exacto del derecho.
  const L=window.MAGDALENO_MOTION_V2.livianas.rivals,hojas={},cuadro=(k,d,f)=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');if(d==='izquierda'){g.translate(256,0);g.scale(-1,1);}g.drawImage(hojas[k],f*256,0,256,256,0,0,256,256);return c;};
  for(const k of Object.keys(S.C.KINDS)){jobs.push(img('movimiento-v2/'+L[k],hojas,k));for(const d of ['derecha','izquierda'])for(let f=0;f<4;f++){let c;Object.defineProperty(sprites,`${k}_${d}_${f}`,{get:()=>c||=cuadro(k,d,f)});}}
  await Promise.all(jobs);M.images=images;drawer=window.Etapa8Draw.make(canvas,sprites);drawer.resize();if(M.Cinematica)cine=M.Cinematica.hook({stage:canvas.parentElement,dialog:$('dialog'),next:$('next'),skip:$('skip'),images,bounds:M.assetBounds});
  $('start').disabled=false;$('start').textContent='ENTRAR A LA BODEGA →';$('continue').hidden=!saved||saved.completed;setMode('title');
 }catch(e){$('load-error').textContent=e.message;$('load-error').hidden=false;$('start').textContent='NO SE PUDO CARGAR';}}
 if(qa)window.etapa8QA={
  snapshot:()=>({mode,part,hero,retoIndex,reto:reto?{id:reto.id,state:reto.state,phase:reto.phase}:null,dialog:dialog?{index:dialog.index,total:dialog.lines.length,speaker:$('speaker').textContent}:null,hp:sim.hp,ammo:sim.ammo,checkpoint:sim.checkpoint,keys:{...sim.keys},finished:sim.finished,stats:{...sim.stats},extra:{...extra},saved:readSave(),aventura:M.aventura?.load(),timed:!!timed}),
  select,start:begin,advance,skip,endScene,finalCard,sim:()=>sim,listo:()=>startFromHowto(),retoVivo:()=>reto,
  // Video y demostraciones: los bots juegan bodega y retos dentro del bucle normal de cuadros.
  demo(on=true){bot=!!on;},
  runA(seconds,useBot=true){bot=useBot;for(let i=0;i<seconds*60&&mode==='play';i++)updateA(1/60);bot=false;reflect();return this.snapshot();},
  runB(seconds,how='auto'){for(let i=0;i<seconds*60&&mode==='reto';i++){const inp=how==='auto'?R.auto(reto):how==='wrong'?R.wrong(reto):{};R.step(reto,inp,1/60);reto.events.length&&reto.state!=='play'&&0;if(reto.state!=='play'){pulse={};bot=how==='auto';updateB(0);bot=false;break;}}return this.snapshot();},
  lose(){sim.hp=0;sim.lost=true;handle('lost');},place(x,y,a=0){Object.assign(sim.player,{x,y,a});}};
 load();requestAnimationFrame(frame);
})();

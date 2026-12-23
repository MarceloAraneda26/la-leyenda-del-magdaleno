(() => {
  'use strict';
  const M=window.Magdaleno,S=window.Etapa5Sim,E=window.MagdalenoExtras,$=id=>document.getElementById(id),KEY='magdaleno_etapa5_prototipo_v1',A=window.AventuraAudio;
  const canvas=$('water'),images={},bounds=M.assetBounds||{},held=new Map(),keyHolds=new Set();
  let cine=null,drawer=null,mode='loading',hero=M.campaignHero?.()||'marcelo',sim=S.create(hero),last=0,acc=0,dialog=null,saved=null,toastLeft=0,strokeLeft=.5,bubbleLeft=2,pendingBoost=false,pendingCote=false,loadOK=false;
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function readSave(){try{const q=JSON.parse(localStorage.getItem(KEY));if(q?.schema===1&&M.order.includes(q.hero)&&Number.isInteger(q.checkpoint)&&q.checkpoint>=0&&q.checkpoint<=S.C.checkpoints.length)return q;}catch{}return null;}
  function save(){const q={schema:1,hero,checkpoint:sim.checkpoint,hasIngredient:sim.hasIngredient,pages:[...sim.pages],completed:sim.finished};try{localStorage.setItem(KEY,JSON.stringify(q));saved=q;}catch{} }
  saved=readSave();if(saved&&!M.campaignHero?.())hero=saved.hero;
  function clearInput(){keyHolds.clear();held.clear();pendingBoost=pendingCote=false;document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'));}
  function setMode(next){mode=next;clearInput();for(const id of ['title','paused','dialog','end'])$(id).hidden=next!==id;
    const active=['play','paused','dialog','end'].includes(next);$('hud').hidden=!active;$('controls').hidden=next!=='play';$('pause').disabled=next!=='play';
    requestAnimationFrame(()=>drawer?.resize());
  }
  function select(id){hero=id;document.querySelectorAll('.hero').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.hero===id)));E.ventaja($('hero-ventaja'),id);}
  const ZONAS=['',' · esquiva al buzo o llama a Coté',' · las algas frenan, el IMPULSO las corta',' · espera el momento de pasar',' · se ve poco: COTÉ alumbra'];
  function toast(message,seconds=3){$('toast').textContent=message;$('toast').hidden=false;$('status').textContent=message;toastLeft=seconds;}
  // Conversaciones como cinemática (src/cinematica.js): los que hablan aparecen en escena.
  const idOf=w=>w==='hero'?hero:M.Cinematica?M.Cinematica.idOf(w):w;
  function dialogue(lines,after){dialog={lines,index:0,after};setMode('dialog');cine?.start(lines.map(l=>idOf(l[0])).concat(hero),{lead:hero,place:$('location')?.textContent||'La Balsa'});showLine();$('next').focus();}
  function showLine(){const [who,line]=dialog.lines[dialog.index];$('speaker').textContent=who==='hero'?M.heroes[hero].name:who;$('line').textContent=line;$('status').textContent=$('speaker').textContent+': '+line;cine?.say(idOf(who),line,{name:$('speaker').textContent});A.sfx('dialogo');}
  function advance(){if(!dialog)return;if(++dialog.index<dialog.lines.length){showLine();return;}const done=dialog.after;dialog=null;cine?.stop();done();}
  // Igual que en las etapas 6 y 8: se cierra la conversación y sigue lo que venía después.
  function skip(){if(!dialog)return;dialog.index=dialog.lines.length-1;advance();}
  function begin(resume=false){
    sim=S.create(hero,resume?saved:null);drawer.view.camera=Math.max(0,sim.x-drawer.view.w*.35);acc=0;toastLeft=0;$('toast').hidden=true;E.partida(resume);
    if(resume){setMode('play');canvas.focus();return;}
    dialogue([['Chelo','Se acabó la última botella. Si queremos otro Magdaleno, vamos a tener que encontrar la fórmula.'],['Pallo','El cuaderno empieza por el Agua Clara. Recuperamos el recipiente y volvemos a la playita.'],['Coté','Yo me quedo atenta. Si la corriente los frena, me llaman.']],()=>{setMode('play');save();canvas.focus();});
  }
  // Cierre en la playita (narrativa, etapa 5): el cuaderno muestra una dirección de reparto en Parral.
  function finish(){save();A.sfx('victoria');M.aventura?.complete(5,hero);dialogue([['hero','¡Tenemos el Agua Clara! Falta bastante, pero ya empezamos.'],['Coté','Salgan por la bandera. Revisamos el cuaderno en la orilla.'],
    ['Chelo','Se hizo visible una dirección. Un reparto en Parral.'],['Chelo','Mira el weon. Era una receta con misiones secundarias.'],['Pallo','Todavía no tenemos ni la base.'],['Ruzio','Pero tenemos agua.'],['Coté','Y una sola toalla seca. No la agarren todos.']],
    ()=>{const n=sim.pages.length,all=S.C.pages.length;$('end-pages').textContent=n===all?'¡Cuaderno completo! Encontraste las '+all+' páginas.':`Páginas del cuaderno: ${n} de ${all}.`+(n?'':' Están fuera del camino corto.');E.cerrar({paginas:n});E.mostrar($('end-pages').parentElement,$('end-pages').nextElementSibling);$('to-parral').href=M.aventura?M.aventura.href('etapa6.html',hero):'etapa6.html';setMode('end');$('to-parral').focus();});}
  function resetAtCheckpoint(){S.respawn(sim);sim.events=[];save();setMode('play');canvas.focus();}
  function update(dt){
    if(mode!=='play')return;
    const direction=d=>[...keyHolds].some(code=>keys[code]===d)||[...held.values()].includes(d);
    S.step(sim,{left:direction('left'),right:direction('right'),up:direction('up'),down:direction('down'),boost:pendingBoost,cote:pendingCote},dt);E.tick(dt);pendingBoost=pendingCote=false;
    for(const event of sim.events){
      if(event==='boost')A.sfx('impulso');
      if(event==='checkpoint'){save();A.sfx('checkpoint');toast('Punto de regreso guardado · resistencia recuperada');}
      if(event==='cote'){A.sfx('cote');toast('Coté: viene fuerte la corriente, se las calmo · corriente calmada');}
      if(event==='ingredient'){save();A.sfx('recoger');toast('¡Agua Clara recuperada! Busca la bandera de salida.');}
      if(event==='hit'){A.sfx('buzo');toast(sim.zone===3?'¡Cuidado con los troncos! Pasa cuando dejen el espacio libre.':'¡Cuidado con el buzo!');}
      if(event==='zone'){A.sfx('checkpoint');toast(S.C.zones[sim.zone].name+ZONAS[sim.zone]);}
      if(event==='page'){save();A.sfx('recoger');toast(`Página del cuaderno · ${sim.pages.length} de ${S.C.pages.length}`);}
      if(event==='chase'){A.sfx('buzo');toast('¡Agua Clara recuperada! Un buzo te sigue: nada hacia la bandera.',4);}
      if(event==='respawn'){save();A.sfx('daño');toast('De vuelta en el último punto de regreso.');E.derrota({parar:()=>setMode('paused'),seguir:()=>{setMode('play');canvas.focus();}});}
      if(event==='respiro')toast('Pallo respira hondo · recupera un punto de resistencia');
      if(event==='finish')finish();
    }
    // Brazadas al moverse y burbujas cada tanto.
    if(Math.hypot(sim.vx,sim.vy)>45&&(strokeLeft-=dt)<=0){strokeLeft=.62;A.sfx('brazada');}
    if((bubbleLeft-=dt)<=0){bubbleLeft=1.6+Math.random()*2.4;A.sfx('burbuja');}
    if(toastLeft>0){toastLeft-=dt;if(toastLeft<=0)$('toast').hidden=true;}
    reflect();
  }
  function reflect(){
    $('hero-name').textContent=M.heroes[hero].name;$('health').textContent='♥\uFE0E'.repeat(sim.hp)+'♡'.repeat(sim.max-sim.hp);$('health').setAttribute('aria-label',`Resistencia: ${sim.hp} de ${sim.max}`);
    $('pages').textContent=`▤ ${sim.pages.length}/${S.C.pages.length}`;$('pages').setAttribute('aria-label',`Páginas del cuaderno: ${sim.pages.length} de ${S.C.pages.length}`);$('progress').value=Math.round(sim.x/S.C.width*100);$('objective').textContent=sim.hasIngredient?'Vuelve a la playita →':'Recupera el Agua Clara →';
    $('boost').disabled=sim.boostCD>0;$('boost').querySelector('small').textContent=sim.boostCD>0?`${Math.ceil(sim.boostCD)} s`:'IMPULSO';
    $('cote').disabled=sim.coteCD>0;$('cote').querySelector('small').textContent=sim.coteCD>0?`${Math.ceil(sim.coteCD)} s`:'COTÉ';
  }
  function frame(ms){const dt=Math.min(.10,(ms-last)/1000||0);last=ms;if(mode==='play'){acc+=dt;let loops=0;while(acc>=1/60&&loops++<7){update(1/60);acc-=1/60;if(mode!=='play'){acc=0;break;}}}else acc=0;
    drawer?.render(sim,reduceMotion?1/60:dt,mode);A.music(mode==='play'?'agua':mode==='dialog'||mode==='end'?'calma':'');requestAnimationFrame(frame);
  }
  for(const id of M.order){const button=document.createElement('button');button.className='hero';button.dataset.hero=id;button.type='button';button.setAttribute('aria-pressed',String(hero===id));const img=document.createElement('img');img.src='../assets/'+id+'.png';img.alt='';const name=document.createElement('span');name.textContent=M.heroes[id].name;button.append(img,name);button.onclick=()=>select(id);$('heroes').append(button);}select(hero);
  $('sound').onclick=()=>A.toggle();A.onChange(on=>{$('sound').setAttribute('aria-pressed',String(on));$('sound').setAttribute('aria-label',on?'Silenciar sonido':'Activar sonido');$('sound').querySelector('span').textContent='SONIDO: '+(on?'SÍ':'NO');});
  $('start').onclick=()=>{A.init();begin();};$('continue').onclick=()=>{A.init();hero=saved.hero;select(hero);begin(true);};$('pause').onclick=()=>{if(mode==='play'){setMode('paused');$('resume').focus();}};
  $('resume').onclick=()=>{setMode('play');canvas.focus();};$('restart').onclick=resetAtCheckpoint;
  $('menu').onclick=()=>{save();$('continue').hidden=false;setMode('title');$('start').focus();};$('next').onclick=advance;$('skip').onclick=skip;
  $('again').onclick=()=>{setMode('title');$('continue').hidden=true;$('start').focus();};
  $('boost').addEventListener('pointerdown',e=>{if(mode==='play'&&!$('boost').disabled){e.preventDefault();pendingBoost=true;}});
  $('cote').addEventListener('pointerdown',e=>{if(mode==='play'&&!$('cote').disabled){e.preventDefault();pendingCote=true;}});
  // Enter/Space también deben activar botones con foco sin depender de un puntero.
  $('boost').addEventListener('click',e=>{if(e.detail===0&&mode==='play')pendingBoost=true;});$('cote').addEventListener('click',e=>{if(e.detail===0&&mode==='play')pendingCote=true;});
  document.querySelectorAll('[data-direction]').forEach(button=>{
    button.addEventListener('pointerdown',e=>{if(mode!=='play')return;e.preventDefault();held.set(e.pointerId,button.dataset.direction);button.classList.add('held');button.setPointerCapture(e.pointerId);});
    for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,e=>{held.delete(e.pointerId);if(![...held.values()].includes(button.dataset.direction))button.classList.remove('held');});
  });
  const keys={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down'};
  window.addEventListener('keydown',e=>{
    if(e.code==='Escape'){if(mode==='play')$('pause').click();else if(mode==='paused')$('resume').click();return;}
    if(e.code==='KeyM'&&!e.repeat){A.toggle();return;}
    if(e.target.closest('button'))return;
    if(mode==='dialog'&&(e.code==='Enter'||e.code==='Space')){e.preventDefault();if(!e.repeat)advance();return;}
    if(mode!=='play')return;if(keys[e.code]){e.preventDefault();keyHolds.add(e.code);}
    if(e.code==='Space'){e.preventDefault();if(!e.repeat)pendingBoost=true;}if(e.code==='KeyC'&&!e.repeat)pendingCote=true;
  });
  window.addEventListener('keyup',e=>{if(keys[e.code])keyHolds.delete(e.code);});
  function autoPause(){clearInput();if(mode==='play'){save();setMode('paused');}}
  window.addEventListener('blur',autoPause);document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause();});
  window.addEventListener('pagehide',()=>{if(loadOK&&['play','paused'].includes(mode))save();});
  new ResizeObserver(()=>drawer?.resize()).observe(canvas.parentElement);
  window.addEventListener('resize',()=>{if(mode==='play')autoPause();drawer?.resize();});
  async function load(){try{
    await window.MagdalenoSwim?.load();
    await Promise.all([...M.order,'cote'].map(id=>new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>{images[id]=image;resolve();};image.onerror=()=>reject(new Error('No se pudo cargar '+M.heroes[id]?.name+'; recarga la página.'));image.src='../assets/'+id+'.png';})));
    drawer=window.Etapa5Draw.make(canvas,images,bounds);drawer.resize();if(M.Cinematica)cine=M.Cinematica.hook({stage:canvas.parentElement,dialog:$('dialog'),next:$('next'),skip:$('skip'),images,bounds:M.assetBounds});loadOK=true;$('start').disabled=false;$('start').textContent='INICIAR INMERSIÓN →';$('continue').hidden=!saved||saved.completed;setMode('title');reflect();
  }catch(error){$('load-error').textContent=error.message;$('load-error').hidden=false;$('start').textContent='NO SE PUDO CARGAR';}}
  if(new URLSearchParams(location.search).has('qa'))window.etapa5QA={snapshot:()=>({mode,hero,sim:JSON.parse(JSON.stringify(sim)),view:{...drawer?.view},held:held.size}),start:begin,advance,step:(input,n=1)=>{for(let i=0;i<n;i++)S.step(sim,input,1/60);reflect();return sim;},setPosition:(x,y)=>{sim.x=x;sim.y=y;sim.vx=sim.vy=0;},pause:autoPause};
  load();requestAnimationFrame(frame);
})();

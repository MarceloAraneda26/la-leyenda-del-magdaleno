/* Móvil principal: entrada de dos pulgares en horizontal o en vertical, y cámara que acompaña la partida. */
(() => {
  'use strict';
  const M=window.Magdaleno,root=document.documentElement,$=id=>document.getElementById(id);
  const mobile=matchMedia('(pointer:coarse), (max-width:900px)'),touch=matchMedia('(pointer:coarse), (any-pointer:coarse) and (max-width:900px)'),portrait=matchMedia('(orientation:portrait)');
  const stage=document.querySelector('.game-frame'),canvas=$('game'),status=$('mobile-health').closest('.mobile-status');
  const rotate=$('rotate-screen'),help=$('touch-onboarding'),interact=document.querySelector('[data-key=KeyE]'),drop=document.querySelector('[data-key=ArrowDown]');
  let scale=1,stageWidth=960,stageHeight=540,vertical=false,view=null,camY=0,helpClosed=false,helpUntil=0,last='',lastCallout='',lastTransform='';
  try{helpClosed=localStorage.getItem('magdaleno_touch_help_v1')==='seen';}catch{}
  function state(){root.dataset.gameState=M.state;if(M.state==='paused')$('pause-save-status').textContent=M.saveAvailable===false?'El navegador no permite guardar. Conserva esta pestaña abierta; la partida está solo en memoria.':'Tu progreso se guarda en los puntos de control y al reunir a cada amigo.';const active=!!M.session&&['play','dialogue','paused'].includes(M.state);status.hidden=!M.mobileUI||!active;rotate.hidden=!(vertical&&M.state==='paused');if(M.state!=='play')help.hidden=true;if(!M.mobileUI){canvas.style.transform='';lastTransform='';}}
  function layout(){M.mobileUI=mobile.matches;M.tactil=touch.matches;root.dataset.mobile=String(M.mobileUI);root.dataset.touch=String(touch.matches);vertical=touch.matches&&portrait.matches;root.dataset.vertical=String(vertical);M.camLead=M.mobileUI?330:350;M.htmlCallouts=M.mobileUI;const rect=stage.getBoundingClientRect();scale=rect.width/M.W;stageWidth=rect.width;stageHeight=rect.height;M.viewInset=M.mobileUI?{left:Math.min(240,Math.ceil(172/Math.max(.1,scale))),right:Math.min(250,Math.ceil(180/Math.max(.1,scale)))}:{left:0,right:0};
    if(vertical){encuadrar(0);pintarVista();}else if(view||M.textMin){if(view){const p=view.s.player;M.cam=M.clamp(p.x-(p.face>0?330:M.W-330),0,view.s.cols*M.T-M.W);}view=null;M.textMin=0;canvas.style.width='';stage.style.background='';lastTransform='';}
    state();}
  /* En vertical el cuadro muestra una parte del escenario: 520 px del mundo, con el protagonista a un costado y casi 400 px
   * libres hacia donde mira, lo mismo que dejan ver los pulgares en horizontal. Con un jefe se abre hasta 720 px para que
   * quepan los dos. La cámara centra el lienzo en esa ventana y el recorte se informa en M.viewInset. */
  const LIBRE=520,JEFE=720;
  function encuadrar(dt){
    const s=M.session;if(!s||!stageWidth||!stageHeight){view=null;return;}
    const p=s.player,b=s.boss,duelo=!!(b?.active&&!b.dead),fin=!!(M.celebrating&&b),base=Math.min(M.W,Math.max(LIBRE,stageWidth*480/stageHeight)),dx=b?b.x-p.x:0;
    const ancho=duelo?M.clamp(Math.abs(dx)+230,base,Math.max(base,JEFE)):base,lado=ancho/2-70;
    const off=fin?dx-170:duelo?M.clamp(dx/2,-lado,lado):p.face*ancho*.27,fondo=s.cols*M.T;
    if(!view||view.s!==s||view.fin!==fin){view={s,fin,ancho,off,left:0};M.cam=M.clamp(p.x+off-M.W/2,0,fondo-M.W);}
    else{view.ancho=M.lerp(view.ancho,ancho,Math.min(1,dt*4));view.off=M.lerp(view.off,off,Math.min(1,dt*5));}
    view.left=M.clamp(M.clamp(p.x+view.off-view.ancho/2,0,fondo-view.ancho)-M.cam,0,M.W-view.ancho);
    M.viewInset={left:view.left,right:M.W-view.ancho-view.left};
  }
  function pintarVista(){
    if(!view)return;const k=stageWidth/view.ancho,alto=M.H*k,width=(M.W*k).toFixed(1)+'px';M.textMin=12/k;
    // Si sobra alto, el escenario se apoya abajo y arriba sigue el cielo; si falta, la vista sube con el salto.
    const visible=stageHeight/k;camY=M.lerp(camY,M.clamp(view.s.player.y-170,0,Math.max(0,M.H-visible)),.18);
    const transform='translate3d('+(-view.left*k).toFixed(1)+'px,'+(alto<=stageHeight?stageHeight-alto:-camY*k).toFixed(1)+'px,0)';
    if(canvas.style.width!==width)canvas.style.width=width;if(transform!==lastTransform){canvas.style.transform=transform;lastTransform=transform;}
    const cielo=M.zones[view.s.zone].sky;if(stage.dataset.cielo!==cielo||!stage.style.background){stage.dataset.cielo=cielo;stage.style.background=cielo;}
  }
  const setState=M.setState;M.setState=function(value){setState(value);state();reflectInstall();};
  const update=M.update;M.update=function(dt){if(vertical&&M.session){M.camLead=M.W/2-(view?.off||0);update(dt);encuadrar(dt);return;}if(M.mobileUI&&M.session)M.camLead=M.session.player.face>0?330:M.W-330;update(dt);};
  function orientation(){M.clearInput();if(M.state==='play')M.pause();layout();}
  mobile.addEventListener('change',layout);touch.addEventListener('change',layout);portrait.addEventListener('change',orientation);new ResizeObserver(layout).observe(stage);window.visualViewport?.addEventListener('resize',layout);
  $('dialogue').addEventListener('click',event=>{if(!event.target.closest('#dialogue-next'))M.nextDialogue();});
  $('touch-onboarding-dismiss').onclick=()=>{helpClosed=true;help.hidden=true;try{localStorage.setItem('magdaleno_touch_help_v1','seen');}catch{}};
  const render=M.render;M.render=function(){
    render();if(!M.mobileUI)return;
    const s=M.session,playing=M.state==='play',p=s?.player;
    if(s&&['play','dialogue','paused','ending'].includes(M.state)){if(vertical){if(!view)encuadrar(0);pintarVista();}else{const visible=stageHeight/Math.max(.1,scale),base=Math.max(0,565-visible),target=Math.max(0,Math.min(base,p.y-170));camY=M.lerp(camY,target,.18);const offset=visible>=540?(stageHeight-540*scale)/2:-camY*scale;const transform='translate3d(0,'+offset.toFixed(1)+'px,0)';if(transform!==lastTransform){canvas.style.transform=transform;lastTransform=transform;}}}
    const prompt=playing?M.prompt||'':'',notice=playing?(M.notice?.life>0?M.notice.text:M.banner>0?M.zones[s.zone].name:''):'';
    const value=prompt+'|'+notice;if(value!==lastCallout){lastCallout=value;$('mobile-prompt').textContent=prompt.replace(/^E · /,'').replace(/^Z · /,'ARMA · ').replace(/^↓ · /,'');$('mobile-notice').textContent=notice.replace('Z: ARMA · X: LANZAR · V: DEFINITIVA · E: AYUDAR','MUEVE · SALTA · USA TU ARMA').replace('NUDO CON Z','NUDO CON TU ARMA').replace('X: LANZA TU ARMA','LANZA TU ARMA').replace('↓: AGÁCHATE Y ESQUIVA','AGACHA: ESQUIVA').replace('↓ + ESPACIO: BAJA DE UNA PLATAFORMA','BAJAR: TOCA ↓ SOBRE UNA PLATAFORMA').replace('ESPACIO: SALTA LOS ESCALONES','SALTAR: SUPERA LOS ESCALONES');$('mobile-callout').hidden=!prompt&&!notice;}
    interact.hidden=!playing||!/^E · /.test(prompt);if(!interact.hidden)interact.querySelector('small').textContent=prompt.includes('SEGUIR')?'SEGUIR':prompt.includes('HABLAR')||prompt.includes('FISCALIZACIÓN')?'HABLAR':'AYUDAR';
    const canDrop=playing&&M.canDrop(),word=canDrop?'BAJAR':'AGACHA';drop.hidden=!playing;if(!drop.classList.contains('is-held')&&drop.lastChild.textContent!==word){drop.lastChild.textContent=word;drop.setAttribute('aria-label',canDrop?'Bajar de plataforma':'Agacharse');}
    const boss=s?.boss,showBoss=!!(boss?.active&&!boss.dead&&['play','paused'].includes(M.state));root.dataset.boss=String(showBoss);$('mobile-boss').hidden=!showBoss;if(showBoss){$('mobile-boss-name').textContent=boss.id==='carabinero'?'FISCALIZACIÓN':'MATAHOMBRES';$('mobile-boss-health').style.width=Math.max(0,boss.hp/boss.max*100)+'%';}
    if(!s)return;const hp=Math.max(0,Math.ceil(p.hp)),energy=Math.min(100,Math.floor(p.energy)),routes=Object.keys(M.progress.flags).filter(key=>key.startsWith('desvio_')&&M.progress.flags[key]).length;
    const hud=[s.hero,hp,energy,s.fichas.length,s.score,routes,p.onGround,p.ult>0,M.ammo()].join(':');if(hud!==last){last=hud;$('mobile-hero').textContent=M.heroes[s.hero].name.toUpperCase();$('mobile-health').textContent=hp;$('mobile-energy').textContent=energy;$('mobile-health-bar').style.width=hp+'%';$('mobile-energy-bar').style.width=energy+'%';$('mobile-fichas').textContent=s.fichas.length+'/5 AMIGOS';$('mobile-fichas').append(document.createElement('br'),s.score+' PTS · '+routes+'/6');const shots=M.ammo(),thrower=document.querySelector('[data-key=KeyX]');$('touch-ammo').textContent=shots+'/'+M.tiros.max;thrower.setAttribute('aria-disabled',String(!shots));$('touch-energy').textContent=energy>=100?'LISTA':energy+'/100';const ultimate=document.querySelector('[data-key=KeyV]');ultimate.classList.toggle('is-ready',energy>=100);ultimate.setAttribute('aria-disabled',String(energy<100||!p.onGround||p.ult>0));}
    if(!helpClosed&&playing&&touch.matches){if(!helpUntil)helpUntil=M.time+8;help.hidden=M.time>helpUntil||p.x>480;}else help.hidden=true;
  };
  const fullscreen=$('fullscreen-button');fullscreen.hidden=!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
  fullscreen.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.webkitFullscreenElement)document.webkitExitFullscreen();else{const shell=document.querySelector('.shell');if(shell.requestFullscreen)await shell.requestFullscreen();else shell.webkitRequestFullscreen();/* Se amplía en la orientación en que se está jugando: solo se fija la horizontal. */if(!portrait.matches&&screen.orientation?.lock)await screen.orientation.lock('landscape').catch(()=>{});}}catch{M.notify('NO SE PUDO AMPLIAR LA PANTALLA');}};
  for(const element of [canvas,document.querySelector('.touch-controls')])element.addEventListener('contextmenu',event=>event.preventDefault());
  let installPrompt;const install=$('install-button');
  function reflectInstall(){install.hidden=!!M.session&&['play','dialogue','paused'].includes(M.state)||matchMedia('(display-mode:standalone)').matches||!!navigator.standalone;}
  // En iPhone y iPad no hay instalación automática, y la app instalada guarda aparte de Safari.
  const apple='standalone' in navigator&&navigator.maxTouchPoints>0,comoInstalar=apple?'INSTALAR: toca Compartir → Agregar a pantalla de inicio. La app parte con el avance en cero.':'INSTALAR: menú del navegador → Agregar a pantalla de inicio';
  install.onclick=async()=>{if(installPrompt){await installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;}else if(M.state==='title'){$('loading-message').textContent=comoInstalar;$('loading-message').style.display='block';$('loading-message').scrollIntoView({block:'center'});}else M.notify(apple?'INSTALAR: COMPARTIR · AGREGAR A PANTALLA DE INICIO':'INSTALAR: MENÚ DEL NAVEGADOR · AGREGAR A PANTALLA DE INICIO');};
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;reflectInstall();});window.addEventListener('appinstalled',()=>{install.hidden=true;installPrompt=null;});
  if('serviceWorker' in navigator&&window.isSecureContext&&!new URLSearchParams(location.search).has('qa'))window.addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js').catch(()=>{});});
  layout();reflectInstall();
})();

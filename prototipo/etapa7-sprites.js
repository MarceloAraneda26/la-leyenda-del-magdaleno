/* Modelos de combate desarmado (combate-assets-v1) para los cinco protagonistas.
 * Elige el cuadro según el estado del luchador y lo dibuja con los pies en el suelo.
 * Marcha y curación usan movimiento-v2. Con ?modelos=0 se vuelve al cuerpo articulado para comparar. */
(() => {
 'use strict';
 const MAN=window.MAGDALENO_COMBAT_ASSETS,MOTION=window.MAGDALENO_MOTION_V2,COMBAT='combate-assets-v1/',WALK='movimiento-v2/',atlas={},motions={};
 const L={...MAN?.livianas,...MOTION?.livianas},enabled=!!MAN?.livianas&&!!MOTION?.livianas&&new URLSearchParams(location.search).get('modelos')!=='0';
 const ANIM={jab:'jab',cross:'cruzado',kick:'patada'};
 // Cada lámina se pide una vez; si falla, se reintenta sola y después queda libre para pedirla de nuevo. Resuelve igual aunque
 // falle: en ese caso el luchador se dibuja con el cuerpo articulado, nunca invisible.
 const jobs=new Map(),wait=ms=>new Promise(r=>setTimeout(r,ms));
 function sheet(store,key,src){if(!src||store[key])return Promise.resolve();if(jobs.has(src))return jobs.get(src);
  const once=()=>new Promise((ok,bad)=>{const img=new Image();img.onload=()=>(img.decode?img.decode().catch(()=>{}):Promise.resolve()).then(()=>{store[key]=img;ok();});img.onerror=bad;img.src=src;});
  const job=once().catch(()=>wait(900).then(once)).catch(()=>{jobs.delete(src);});jobs.set(src,job);return job;}
 // Al abrir la página solo lo común a toda partida: las seis tribus y Coté.
 function load(){if(!enabled)return Promise.resolve(false);
  return Promise.all([sheet(motions,'cote',WALK+L.sets.cote),...Object.entries(L.rivals).map(([id,src])=>sheet(motions,'rival/'+id,WALK+src))]).then(()=>true);}
 // Los luchadores se piden cuando se sabe quiénes pelean: combate, marcha y remate (Pallo, su curación).
 const done=new Set(),ready=ids=>!enabled||ids.every(id=>done.has(id));
 function prepare(ids){if(!enabled)return Promise.resolve();
  return Promise.all([...new Set(ids)].map(id=>Promise.all([sheet(atlas,id,L.combate[id]&&COMBAT+L.combate[id]),sheet(motions,id,L.sets[id]&&WALK+L.sets[id]),
   id==='pallo'?sheet(motions,'pallo_curacion',WALK+L.sets.pallo_curacion):sheet(motions,'power/'+id,L.powers[id]&&WALK+L.powers[id])]).then(()=>{done.add(id);})));}
 function has(id){return enabled&&!!(id==='cote'?motions.cote:atlas[id]);}
 // Las láminas miran a la derecha. La izquierda era su espejo exacto (tools/prepare-laminas-webp.cjs), así que se voltea al dibujar.
 function paint(g,img,frame,columns,h,body,an,dir){const F=256,k=h/body;g.save();g.imageSmoothingEnabled=false;if(!(dir>0))g.scale(-1,1);
  g.drawImage(img,frame%columns*F,Math.floor(frame/columns)*F,F,F,-an.x*k,-an.y*k,F*k,F*k);g.restore();}
 // Cuadro según el estado: golpe en curso (mismos tiempos que la simulación), remate, ayuda, golpe recibido o guardia.
 // La marcha avanza sus cuadros por distancia recorrida; no reutiliza cargas de patada.
 const IDLE=[0,7,0,14];
 function frameFor(a,id,time){const C=window.Etapa7Sim.C;
  // Golpe recibido (dura 0,28 s): primero la reacción y al final la guardia 3, como la animación «reaccion» de la lámina.
  if(a.hurt>0)return a.hurt>.1?15:14;
  if(a.ultAge>=0){const def=C.powers[id],t=a.ultAge;
   if(id==='marcelo')return t<.15?1:(Math.floor(t/.07)%2?2:5);
   if(id==='ruzio')return t<def.impact?4:t<def.impact+.18?5:6;
   if(id==='pulga')return t<def.impact*.5?8:t<def.impact?9:t<def.impact+.2?11:12;
   if(id==='tobi')return t<def.impact?4:t<def.impact+.25?5:6;
   return t<def.impact?7:0;}
  if(a.attackAge>=0){const anim=MAN.animations[ANIM[C.moves[a.move||0].kind]];let ms=a.attackAge*1000;for(let i=0;i<anim.frames.length;i++){ms-=anim.durations[i];if(ms<0)return anim.frames[i];}return anim.frames[anim.frames.length-1];}
  if(a.special>0)return id==='pulga'?11:2;
  const off=a.ally?2:0;
  if(Math.hypot(a.vx||0,a.vy||0)>30)return 0;
  return IDLE[(Math.floor(time*2.2)+off)%4];}
 // Dibuja el cuadro con el ancla de los pies en (0,0); h es la altura del cuerpo en pantalla.
 function motionDraw(g,id,dir,h,a){const power=a.ultAge>=0||a.special>0,cast=id==='pallo'&&power,img=motions[cast?'pallo_curacion':power?'power/'+id:id];if(!img)return false;
  let frame;if(id==='cote')frame=a.shout?2:a.cheer?3:0;else if(power){const def=window.Etapa7Sim.C.powers[id],t=a.ultAge>=0?a.ultAge:(.7-a.special)/.7*def.duration;frame=cast?(t<.16?0:t<.34?1:t<.65?2:3):(t<def.impact*.25?0:t<def.impact-.02?1:t<def.impact+.18?2:3);}else frame=((Math.floor((a.walkPhase||0)/Math.PI*2)%4)+4)%4;
  paint(g,img,frame,4,h,MOTION.bodyHeight,MOTION.anchor.derecha,dir);return true;}
 function draw(g,id,dir,frame,h,a){if(id==='cote')return motionDraw(g,id,dir,h,a||{});const img=atlas[id];if(!img)return false;
  if(a&&a.hurt<=0&&a.attackAge<0&&((a.ultAge>=0||a.special>0)||(a.ultAge<0&&!a.special&&Math.hypot(a.vx||0,a.vy||0)>30))&&motionDraw(g,id,dir,h,a))return true;
  const ch=MAN.characters[id];paint(g,img,frame,ch.columns,h,MAN.frame.bodyHeight,ch.anchor.derecha,dir);return true;}
 function drawRival(g,e,time,h){const img=enabled&&motions['rival/'+e.type];if(!img)return false;const def=window.Etapa7Sim.C.rivals[e.type],striking=e.attackAge>=def.wind-.025&&e.attackAge<def.wind+.18,frame=striking?(e.combo===2?3:2):e.attackAge>=0||e.stun>0||!e.moving?0:Math.floor((e.walkPhase||0)/Math.PI*2)%2;g.save();if(e.hit>0)g.globalAlpha*=.72;paint(g,img,frame,4,h,MOTION.bodyHeight,MOTION.anchor.derecha,e.face);g.restore();return true;}
 window.Etapa7Sprites={load,prepare,ready,has,frameFor,draw,drawRival,enabled};
})();

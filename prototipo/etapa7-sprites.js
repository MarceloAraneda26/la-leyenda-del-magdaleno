/* Modelos de combate desarmado (combate-assets-v1) para los cinco protagonistas.
 * Elige el cuadro según el estado del luchador y lo dibuja con los pies en el suelo.
 * Marcha y curación usan movimiento-v2. Con ?modelos=0 se vuelve al cuerpo articulado para comparar. */
(() => {
 'use strict';
 const MAN=window.MAGDALENO_COMBAT_ASSETS,MOTION=window.MAGDALENO_MOTION_V2,base='combate-assets-v1/',atlas={},motions={};
 const enabled=!!MAN&&new URLSearchParams(location.search).get('modelos')!=='0';
 const ANIM={jab:'jab',cross:'cruzado',kick:'patada'};
 function load(){if(!enabled)return Promise.resolve(false);
  const jobs=[];for(const [id,ch] of Object.entries(MAN.characters))for(const [side,src] of Object.entries(ch.atlases))jobs.push(new Promise(resolve=>{const img=new Image();img.onload=()=>{atlas[id+'/'+side]=img;resolve();};img.onerror=()=>resolve();img.src=base+src;}));
  for(const [id,sides]of Object.entries(MOTION?.sets||{}))for(const [side,src]of Object.entries(sides))jobs.push(new Promise(resolve=>{const img=new Image();img.onload=()=>{motions[id+'/'+side]=img;resolve();};img.onerror=()=>resolve();img.src='movimiento-v2/'+src;}));
  for(const [id,sides]of Object.entries(MOTION?.rivals||{}))for(const [side,src]of Object.entries(sides))jobs.push(new Promise(resolve=>{const img=new Image();img.onload=()=>{motions['rival/'+id+'/'+side]=img;resolve();};img.onerror=()=>resolve();img.src='movimiento-v2/'+src;}));
  for(const [id,sides]of Object.entries(MOTION?.powers||{}))for(const [side,src]of Object.entries(sides))jobs.push(new Promise(resolve=>{const img=new Image();img.onload=()=>{motions['power/'+id+'/'+side]=img;resolve();};img.onerror=()=>resolve();img.src='movimiento-v2/'+src;}));
  return Promise.all(jobs).then(()=>Object.keys(atlas).length>0);}
 function has(id){return enabled&&(id==='cote'?!!motions['cote/derecha']&&!!motions['cote/izquierda']:!!atlas[id+'/derecha']&&!!atlas[id+'/izquierda']);}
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
 function motionDraw(g,id,dir,h,a){const power=a.ultAge>=0||a.special>0,cast=id==='pallo'&&power,side=dir>0?'derecha':'izquierda',img=motions[(cast?'pallo_curacion':power?'power/'+id:id)+'/'+side];if(!img)return false;
  let frame;if(id==='cote')frame=a.shout?2:a.cheer?3:0;else if(power){const def=window.Etapa7Sim.C.powers[id],t=a.ultAge>=0?a.ultAge:(.7-a.special)/.7*def.duration;frame=cast?(t<.16?0:t<.34?1:t<.65?2:3):(t<def.impact*.25?0:t<def.impact-.02?1:t<def.impact+.18?2:3);}else frame=((Math.floor((a.walkPhase||0)/Math.PI*2)%4)+4)%4;
  const k=h/MOTION.bodyHeight,an=MOTION.anchor[side];g.save();g.imageSmoothingEnabled=false;g.drawImage(img,frame*256,0,256,256,-an.x*k,-an.y*k,256*k,256*k);g.restore();return true;}
 function draw(g,id,dir,frame,h,a){if(id==='cote')return motionDraw(g,id,dir,h,a||{});const side=dir>0?'derecha':'izquierda',img=atlas[id+'/'+side];if(!img)return false;
  if(a&&a.hurt<=0&&a.attackAge<0&&((a.ultAge>=0||a.special>0)||(a.ultAge<0&&!a.special&&Math.hypot(a.vx||0,a.vy||0)>30))&&motionDraw(g,id,dir,h,a))return true;
  const ch=MAN.characters[id],F=MAN.frame.width,k=h/MAN.frame.bodyHeight,an=ch.anchor[side],col=frame%ch.columns,row=Math.floor(frame/ch.columns);
  g.save();g.imageSmoothingEnabled=false;g.drawImage(img,col*F,row*F,F,F,-an.x*k,-an.y*k,F*k,F*k);g.restore();return true;}
 function drawRival(g,e,time,h){const side=e.face>0?'derecha':'izquierda',img=enabled&&motions['rival/'+e.type+'/'+side];if(!img)return false;const def=window.Etapa7Sim.C.rivals[e.type],striking=e.attackAge>=def.wind-.025&&e.attackAge<def.wind+.18,frame=striking?(e.combo===2?3:2):e.attackAge>=0||e.stun>0||!e.moving?0:Math.floor((e.walkPhase||0)/Math.PI*2)%2,k=h/MOTION.bodyHeight,an=MOTION.anchor[side];g.save();g.imageSmoothingEnabled=false;if(e.hit>0)g.globalAlpha*=.72;g.drawImage(img,frame*256,0,256,256,-an.x*k,-an.y*k,256*k,256*k);g.restore();return true;}
 window.Etapa7Sprites={load,has,frameFor,draw,drawRival,enabled};
})();

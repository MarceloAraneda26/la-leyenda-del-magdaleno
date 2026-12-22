/* Control de consola en las ocho etapas. Lee el control con la API Gamepad solo si hay uno conectado y la página tiene el foco,
 * y lo traduce a las mismas teclas que ya usa cada etapa. En los menús mueve el foco entre los botones visibles y A los presiona. */
(() => {
'use strict';
const E=window.MagdalenoExtras,etapa=E?.etapa||1,M=window.Magdaleno;
// Botones del control estándar: A 0, B 1, X 2, Y 3, LB 4, RB 5, LT 6, RT 7, Start 9, cruceta 12 a 15.
const A=0,B=1,X=2,Y=3,LB=4,RB=5,LT=6,RT=7,START=9;
const CIUDAD={[A]:'Space',[X]:'KeyZ',[B]:'KeyX',[Y]:'KeyV',[LB]:'KeyE',[RB]:'KeyE'};
const MAPA={1:CIUDAD,4:CIUDAD,2:{[A]:'Space',[X]:'KeyV',[Y]:'KeyV'},3:{[A]:'Space',[B]:'KeyZ',[LT]:'KeyZ',[X]:'KeyE',[Y]:'KeyE',[LB]:'KeyE'},
 5:{[A]:'Space',[X]:'KeyC',[Y]:'KeyC',[B]:'KeyC'},6:{[A]:'ArrowUp',[RT]:'ArrowUp',[B]:'Space',[LT]:'Space',[X]:'KeyC',[Y]:'KeyC'},
 7:{[A]:'KeyZ',[X]:'KeyZ',[Y]:'KeyV',[B]:'KeyV'},8:{[A]:'Space',[RT]:'Space',[X]:'KeyQ',[Y]:'KeyC',[B]:'KeyC'}}[etapa]||{};
const RETO={[X]:'Digit1',[Y]:'Digit2',[B]:'Digit3',[A]:'Digit4',[LB]:'Digit5',[RB]:'Digit6'};
const CASA='A saltar · X arma · B lanzar · Y definitiva · LB ayudar';
const GUIA={1:CASA,4:CASA,2:'Palanca carril · A saltar · X ánimo de Coté',3:'Palanca carril · A saltar · B frenar · X rescatar',5:'Palanca nadar · A impulso · X Coté',
 6:'A acelerar · B frenar · palanca girar · X Coté',7:'Palanca moverse · A combo · Y remate',8:'Palanca izquierda caminar · derecha girar · A disparar · X ayuda · Y Coté'}[etapa]||'';
// Capas que tapan la partida, de la más alta a la más baja.
const CAPAS=['.sonido-pregunta','.campaign-gate','.aventura-gate','#story-screen','#dialogue','#e4-dialog','#dialog','#error-screen','#ending-screen','#pause-screen','#runner-modal','#scooter-modal','#e4-pause','#e4-end','.overlay','#title-screen','#start-menu','#e4-title'];
// En las conversaciones los botones pueden estar ocultos (se avanza tocando la escena): igual son un menú y A equivale a Enter.
const CHARLA=/^(story-screen|dialogue|e4-dialog|dialog)$/;
const PRINCIPAL='#next,#dialogue-next,#e4-next,#story-next,#continue:not([hidden]),#continue-button,#runner-continue,#scooter-continue,#e4-continue,.si,.primary';
const visible=el=>!!el&&!el.closest('[hidden],[inert]')&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden';
const botones=capa=>[...capa.querySelectorAll('button,a[href]')].filter(b=>visible(b)&&!b.disabled);
function capa(){for(const c of CAPAS)for(const el of document.querySelectorAll(c))if(CHARLA.test(el.id)?!el.closest('[hidden],[inert]')&&el.getClientRects().length:visible(el)&&botones(el).length)return el;return null;}
const suelto=()=>[...document.querySelectorAll('#e4-hu-next,#e4-skip')].find(visible);
const enReto=()=>visibleControl('#reto-controls');
const visibleControl=s=>{const el=document.querySelector(s);return !!el&&!el.hidden;};
const enJuego=()=>etapa<5||visibleControl('#controls')||enReto();

const lienzo=()=>document.querySelector('#game,#water')||document.body,TECLA={Space:' ',KeyZ:'z',KeyX:'x',KeyV:'v',KeyE:'e',KeyC:'c',KeyQ:'q',KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d'};
const enviar=(tipo,code,repeat=false)=>lienzo().dispatchEvent(new KeyboardEvent(tipo,{code,key:TECLA[code]||(code.startsWith('Digit')?code.slice(5):code),bubbles:true,cancelable:true,repeat}));
const puestas=new Map();
// Se repiten las direcciones y lo que se usa manteniendo; saltar, lanzar y las definitivas van una vez por toque.
const repite=code=>code.startsWith('Arrow')||['KeyW','KeyA','KeyS','KeyD','KeyZ'].includes(code)||(code==='Space'&&(etapa===6||etapa===8)&&!enReto());
function teclas(quiere,ahora){for(const code of [...puestas.keys()])if(!quiere.has(code)){puestas.delete(code);enviar('keyup',code);}
 for(const code of quiere){if(!puestas.has(code)){puestas.set(code,ahora);enviar('keydown',code);}else if(repite(code)&&ahora-puestas.get(code)>120){puestas.set(code,ahora);enviar('keydown',code,true);}}}
const soltar=()=>teclas(new Set(),0);

let pad=null,antes=new Set(),ignorar=new Set(),enMenu=null,cuando=0,andando=false,avisado=false;
const presionado=(p,i)=>{const b=p.buttons[i];return !!b&&(b.pressed||b.value>.4);};
const eje=(p,i,usado)=>{const v=p.axes[i]||0;return Math.abs(v)>(usado?.3:.45)?Math.sign(v):0;};
function lectura(p){const s=new Set();p.buttons.forEach((_,i)=>{if(presionado(p,i))s.add(i);});
 const dir=(menos,mas,ax,dMenos,dMas)=>{const v=eje(p,ax,antes.has(menos)||antes.has(mas));if(v<0||(dMenos!=null&&s.has(dMenos)))s.add(menos);if(v>0||(dMas!=null&&s.has(dMas)))s.add(mas);};
 dir('izq','der',0,14,15);dir('arr','aba',1,12,13);dir('girarIzq','girarDer',2);return s;}
function juego(s){const q=new Set(),pon=(k,code)=>{if(s.has(k)&&!ignorar.has(k))q.add(code);};
 if(enReto()){for(const [i,code] of Object.entries(document.querySelector('.reto-pad.friends.on')?RETO:{[A]:'Space',[X]:'Space'}))pon(Number(i),code);
  pon('izq','ArrowLeft');pon('der','ArrowRight');pon('arr','ArrowUp');pon('aba','ArrowDown');return q;}
 for(const [i,code] of Object.entries(MAPA))pon(Number(i),code);
 if(etapa===8){pon('izq','KeyA');pon('der','KeyD');pon('arr','KeyW');pon('aba','KeyS');pon('girarIzq','ArrowLeft');pon('girarDer','ArrowRight');return q;}
 pon('izq','ArrowLeft');pon('der','ArrowRight');
 // En las etapas de caminar, arriba también es saltar: la palanca sube solo donde de verdad se sube.
 if([3,5,7].includes(etapa)||M?.subirConPalanca)pon('arr','ArrowUp');
 if(etapa!==2&&etapa!==6)pon('aba','ArrowDown');
 return q;}
// Menús: el botón más cercano en la dirección pedida.
function mover(c,dx,dy){const lista=botones(c);if(!lista.length)return;const aqui=lista.includes(document.activeElement)?document.activeElement:null;
 if(!aqui){(lista.find(b=>b.matches(PRINCIPAL))||lista[0]).focus();return;}
 const r=aqui.getBoundingClientRect(),cx=r.x+r.width/2,cy=r.y+r.height/2;let mejor=null,costo=1e9;
 for(const b of lista){if(b===aqui)continue;const q=b.getBoundingClientRect(),x=q.x+q.width/2-cx,y=q.y+q.height/2-cy,avance=x*dx+y*dy,lado=Math.abs(x*dy)+Math.abs(y*dx);if(avance<4)continue;const v=avance+lado*2.2;if(v<costo){costo=v;mejor=b;}}
 if(mejor){mejor.focus();mejor.scrollIntoView({block:'nearest'});}}
function menu(c,s,ahora){const nuevo=k=>s.has(k)&&!antes.has(k)&&!ignorar.has(k),dirs={izq:[-1,0],der:[1,0],arr:[0,-1],aba:[0,1]};
 if(c)for(const [k,[dx,dy]] of Object.entries(dirs)){if(nuevo(k)){mover(c,dx,dy);cuando=ahora+380;}else if(s.has(k)&&antes.has(k)&&ahora>cuando){mover(c,dx,dy);cuando=ahora+160;}}
 if(nuevo(A)){const libre=suelto();if(c&&botones(c).length){const lista=botones(c),foco=document.activeElement;(lista.includes(foco)?foco:lista.find(b=>b.matches(PRINCIPAL))||lista[0]).click();}else if(libre)libre.click();else{enviar('keydown','Enter');enviar('keyup','Enter');}}
 else if(nuevo(START)){const portada=c?.matches('#title-screen,#start-menu,#e4-title,#title');if(portada)botones(c).find(b=>b.matches(PRINCIPAL))?.click();else{(c?.matches('.sonido-pregunta')?document.activeElement:lienzo()).dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true,cancelable:true}));enviar('keyup','Escape');}}
 else if(nuevo(B)&&c?.matches('.sonido-pregunta')){document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true,cancelable:true}));}}

let aviso=null,reloj=0;
function avisar(){if(!GUIA||avisado)return;avisado=true;aviso?.remove();aviso=document.createElement('p');aviso.className='mando-aviso';aviso.setAttribute('role','status');aviso.textContent='Control: '+GUIA+' · Start pausa';document.body.append(aviso);clearTimeout(reloj);reloj=setTimeout(()=>aviso.remove(),7000);}
const estilo=document.createElement('style');estilo.textContent='.mando-aviso{position:fixed;left:50%;bottom:max(10px,env(safe-area-inset-bottom));z-index:60;max-width:92vw;margin:0;padding:8px 14px;transform:translateX(-50%);border:1px solid #edb55b;border-radius:9px;background:#0b1b29ee;color:#f0e9d9;font:600 14px/1.4 system-ui,sans-serif;letter-spacing:0;text-align:center;pointer-events:none}'+
 'html.con-mando button:focus,html.con-mando a:focus{outline:3px solid #9edac8;outline-offset:3px}'+
 'html.con-mando .reto-pad.friends [data-mando]::after{content:attr(data-mando);display:inline-block;margin-left:6px;padding:0 6px;border-radius:9px;background:#f0e9d9;color:#1c2430;font:800 12px/18px system-ui,sans-serif}';
document.head.append(estilo);
function cuadro(ahora){
 const lista=[...(navigator.getGamepads?.()||[])].filter(p=>p&&p.connected!==false);
 if(!lista.length){andando=false;pad=null;enMenu=null;soltar();antes=new Set();document.documentElement.classList.remove('con-mando');return;}
 requestAnimationFrame(cuadro);
 // Manda el último control que se movió.
 const usado=lista.find(p=>p.buttons.some((_,i)=>presionado(p,i))||p.axes.some(v=>Math.abs(v)>.45));if(usado)pad=usado.index;const p=lista.find(q=>q.index===pad);
 if(!p||!document.hasFocus()||document.hidden){soltar();return;}
 const s=lectura(p);if(s.size)document.documentElement.classList.add('con-mando');
 const c=capa(),esMenu=!!c||!enJuego()||!!suelto();
 // Al pasar de un menú a la partida, lo que venía apretado no cuenta hasta soltarlo.
 if(esMenu!==enMenu){if(enMenu!==null)ignorar=new Set(s);enMenu=esMenu;}
 for(const k of [...ignorar])if(!s.has(k))ignorar.delete(k);
 if(esMenu){soltar();menu(c,s,ahora);}else{if(s.size)avisar();teclas(juego(s),ahora);if(s.has(START)&&!antes.has(START)&&!ignorar.has(START)){enviar('keydown','Escape');enviar('keyup','Escape');}}
 antes=s;}
const partir=()=>{if(!andando){andando=true;requestAnimationFrame(cuadro);}};
addEventListener('gamepadconnected',partir);addEventListener('blur',soltar);if([...(navigator.getGamepads?.()||[])].some(Boolean))partir();
window.MagdalenoMando={activo:()=>pad===null||!document.documentElement.classList.contains('con-mando')?null:[...navigator.getGamepads()].find(p=>p?.index===pad)||null,get enMenu(){return enMenu!==false;},guia:GUIA};
// Si se vuelve al teclado, al mouse o a la pantalla, se vibra y se marca como antes.
for(const t of ['pointerdown','keydown'])addEventListener(t,e=>{if(e.isTrusted)document.documentElement.classList.remove('con-mando');},true);
})();

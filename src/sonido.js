/* Preguntas iniciales, iguales en todas las etapas: si se juega en teléfono o computador y si va con sonido.
 * Cada una se muestra una sola vez, mientras no exista su preferencia (magdaleno_equipo_v1 y magdaleno_sound_v1).
 * El toque en el botón de sonido sirve además como el gesto que piden los navegadores para poder sonar.
 * La portada de cada etapa deja un botón para cambiar de equipo. Con ?qa=1 (pruebas) no se pregunta. */
(() => {
'use strict';
const KEY='magdaleno_sound_v1',M=window.Magdaleno,EQ=window.MagdalenoEquipo;
const audio=()=>window.AventuraAudio||window.Etapa7Audio||M?.audio;
function pending(){try{return !!audio()&&localStorage.getItem(KEY)===null;}catch{return false;}}
const NOMBRE={telefono:'TELÉFONO O TABLET',computador:'COMPUTADOR'},DETALLE={telefono:'Botones en la pantalla',computador:'Teclado'};
let css=false;
function style(){if(css)return;css=true;const s=document.createElement('style');s.textContent=
  '.sonido-pregunta{position:fixed;inset:0;z-index:70;display:grid;place-items:center;padding:16px;overflow:auto;background:#061420e6;font-family:system-ui,sans-serif}'+
  '.sonido-pregunta>div{width:min(100%,400px);padding:24px;border:1px solid #edb55b;border-radius:12px;background:#102537;color:#f0e9d9;text-align:center;box-shadow:0 18px 60px #000a}'+
  '.sonido-pregunta h2{margin:0 0 8px;font:800 24px/1.2 system-ui,sans-serif;letter-spacing:0;color:#f5d487}.sonido-pregunta p{margin:0 0 18px;font:400 15px/1.5 system-ui,sans-serif;color:#d6e0e2}'+
  '.sonido-pregunta button{display:block;width:100%;min-height:50px;margin:10px 0 0;padding:10px;border-radius:9px;font:800 15px/1.2 system-ui,sans-serif;cursor:pointer;border:1px solid #7f9aa8;background:#1d3a4d;color:#f0e9d9}'+
  '.sonido-pregunta button small{display:block;margin-top:4px;font:400 13px/1.2 system-ui,sans-serif}'+
  '.sonido-pregunta .si{background:#edb55b;border-color:#edb55b;color:#1c2430}.sonido-pregunta button:focus-visible{outline:3px solid #9edac8;outline-offset:3px}'+
  '.equipo-cambiar,.extras-opciones{display:block;width:fit-content;min-height:44px;margin:6px auto 0;padding:6px 12px;border:0;background:none;color:inherit;font:600 13px/1.3 system-ui,sans-serif;letter-spacing:0;text-align:center;text-decoration:underline;text-underline-offset:3px;cursor:pointer;opacity:.9}'+
  // Etapas 1 a 4: en la misma línea del título o del botón de comenzar, para que se vea sin bajar en celular horizontal.
  '.equipo-cambiar.en-linea,.extras-opciones.en-linea{display:inline-block;align-self:center;min-height:44px;margin:0;padding:6px 8px;color:#b9c6d6;white-space:nowrap}'+
  // En la etapa 1 la fila mide 18 px: no la agranda, y donde se cruza con las etapas o los amigos mandan ellos.
  '.selection-heading .equipo-cambiar,.selection-heading .extras-opciones{margin:-13px 0}#title-screen .selection-heading~*,#title-screen .campaign-nav{position:relative;z-index:1}';
 document.head.append(s);}
// Muestra una pregunta con dos o más respuestas; la primera es la destacada y la que toma Enter.
function preguntar(titulo,texto,opciones,cerrar,done){
 style();const main=document.querySelector('main'),box=document.createElement('section');box.className='sonido-pregunta';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','sonido-titulo');
 box.innerHTML='<div><h2 id="sonido-titulo"></h2><p></p></div>';box.querySelector('h2').textContent=titulo;box.querySelector('p').textContent=texto;
 const answer=v=>{main?.removeAttribute('inert');box.remove();done(v);};
 const botones=opciones.map(([v,label,clase,detalle])=>{const b=document.createElement('button');b.type='button';b.className=clase;b.dataset.valor=v;b.textContent=label;if(detalle){const s=document.createElement('small');s.textContent=detalle;b.append(s);}b.onclick=()=>answer(v);box.firstChild.append(b);return b;});
 // Las teclas de la pregunta no llegan al juego que está detrás.
 box.addEventListener('keydown',e=>{e.stopPropagation();if(e.code==='Escape'){e.preventDefault();answer(cerrar);}else if(['Tab','ArrowUp','ArrowDown'].includes(e.code)){e.preventDefault();const n=botones.length,i=botones.indexOf(document.activeElement);botones[(i+(e.code==='ArrowUp'||(e.code==='Tab'&&e.shiftKey)?n-1:1))%n].focus();}});
 main?.setAttribute('inert','');document.body.append(box);botones[0].focus({preventScroll:true});
}
window.MagdalenoDialogo=preguntar;
// Lo que detecta el navegador va primero y destacado: en la mayoría de los casos basta con aceptar.
function equipo(primero,done){const otro=primero==='telefono'?'computador':'telefono';
 preguntar('¿Dónde vas a jugar?','Así te mostramos los controles que corresponden.',[[primero,NOMBRE[primero],'si '+primero,DETALLE[primero]],[otro,NOMBRE[otro],otro,DETALLE[otro]]],primero,v=>done(EQ.guardar(v)));}
function sonido(done){preguntar('¿Jugar con sonido?','Tiene música y efectos. Puedes cambiarlo cuando quieras con el botón de sonido.',[['on','SÍ, CON SONIDO','si'],['off','SIN SONIDO','no']],'off',v=>{const a=audio();if(v==='on'&&a.muted)a.toggle();else if(v==='off')try{localStorage.setItem(KEY,'off');}catch{}done();});}
function foco(){document.querySelector('#start:not([disabled]),#start-button:not([disabled]),#runner-start,#scooter-start,#e4-start')?.focus({preventScroll:true});}
function ask(){
 const fin=recargar=>recargar?location.reload():foco(),luego=recargar=>pending()?sonido(()=>fin(recargar)):fin(recargar);
 if(EQ?.pendiente())equipo(EQ.detectado,luego);else if(pending())luego(false);
}
// En la portada queda a la vista para qué equipo están puestos los controles, y se puede cambiar.
function boton(){const inicio=document.querySelector('#runner-start,#scooter-start,#e4-start'),lugar=document.querySelector('#title .title-card,#title-screen .selection-heading')||inicio?.parentElement;if(!EQ||!lugar)return;style();const b=document.createElement('button');b.type='button';b.className='equipo-cambiar'+(document.getElementById('title')?'':' en-linea');b.textContent=(EQ.actual==='telefono'?'Controles de teléfono':'Controles de computador')+' · cambiar';
 b.onclick=()=>equipo(EQ.actual,recargar=>{if(recargar)location.reload();else b.focus({preventScroll:true});});lugar.append(b);
 const X=window.MagdalenoExtras;if(!X)return;
 const o=document.createElement('button');o.type='button';o.className='extras-opciones'+(document.getElementById('title')?'':' en-linea');o.onclick=()=>X.opciones(()=>o.focus({preventScroll:true}));lugar.append(o);X.reflejar();}
function inicio(){
 // Si la etapa está bloqueada manda ese aviso; se pregunta en la que corresponda jugar.
 if(document.querySelector('.campaign-gate,.aventura-gate'))return;
 boton();if(!new URLSearchParams(location.search).has('qa'))ask();
}
// Apenas la página está lista (y después de los avisos de etapa bloqueada), para que nunca aparezca con la partida empezada.
if(document.readyState==='complete')inicio();else document.addEventListener('DOMContentLoaded',inicio);
})();

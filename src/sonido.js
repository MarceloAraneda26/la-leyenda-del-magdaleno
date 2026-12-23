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
// Muestra una pregunta con dos o más respuestas; la primera es la destacada y la que toma Enter.
function preguntar(titulo,texto,opciones,cerrar,done){
 const main=document.querySelector('main'),box=document.createElement('section');box.className='capa sonido-pregunta';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','sonido-titulo');
 box.innerHTML='<div class="panel"><h2 id="sonido-titulo"></h2><p></p><div class="acciones"></div></div>';box.querySelector('h2').textContent=titulo;box.querySelector('p').textContent=texto;
 const answer=v=>{main?.removeAttribute('inert');box.remove();done(v);};
 const botones=opciones.map(([v,label,clase,detalle])=>{const b=document.createElement('button');b.type='button';b.className=clase+(/^si\b/.test(clase)?' primary':' secondary');b.dataset.valor=v;b.textContent=label;if(detalle){const s=document.createElement('small');s.textContent=detalle;b.append(s);}b.onclick=()=>answer(v);box.querySelector('.acciones').append(b);return b;});
 // Las teclas de la pregunta no llegan al juego que está detrás.
 // Espacio o Enter que venían apretados de la partida no responden: hace falta una pulsación nueva.
 box.addEventListener('keydown',e=>{e.stopPropagation();if(e.repeat&&['Space','Enter','NumpadEnter'].includes(e.code)){e.preventDefault();return;}if(e.code==='Escape'){e.preventDefault();answer(cerrar);}else if(['Tab','ArrowUp','ArrowDown'].includes(e.code)){e.preventDefault();const n=botones.length,i=botones.indexOf(document.activeElement);botones[(i+(e.code==='ArrowUp'||(e.code==='Tab'&&e.shiftKey)?n-1:1))%n].focus();}});
 main?.setAttribute('inert','');document.body.append(box);botones[0].focus({preventScroll:true});
}
window.MagdalenoDialogo=preguntar;
// Lo que detecta el navegador va primero y destacado: en la mayoría de los casos basta con aceptar.
function equipo(primero,done){const otro=primero==='telefono'?'computador':'telefono';
 preguntar('¿Dónde vas a jugar?','Así te mostramos los controles que corresponden.',[[primero,NOMBRE[primero],'si '+primero,DETALLE[primero]],[otro,NOMBRE[otro],otro,DETALLE[otro]]],primero,v=>done(EQ.guardar(v)));}
// En iPhone y iPad el modo silencio del equipo también calla el juego.
const SILENCIO='standalone' in navigator&&navigator.maxTouchPoints>0?' Si no oyes nada, revisa que el equipo no esté en silencio.':'';
function sonido(done){preguntar('¿Jugar con sonido?','Tiene música y efectos. Puedes cambiarlo cuando quieras con el botón de sonido.'+SILENCIO,[['on','SÍ, CON SONIDO','si'],['off','SIN SONIDO','no']],'off',v=>{const a=audio();if(v==='on'&&a.muted)a.toggle();else if(v==='off')try{localStorage.setItem(KEY,'off');}catch{}done();});}
function foco(){document.querySelector('#start:not([disabled]),#start-button:not([disabled]),#runner-start,#scooter-start,#e4-start')?.focus({preventScroll:true});}
function ask(){
 const fin=recargar=>recargar?location.reload():foco(),luego=recargar=>pending()?sonido(()=>fin(recargar)):fin(recargar);
 if(EQ?.pendiente())equipo(EQ.detectado,luego);else if(pending())luego(false);
}
// En la portada queda a la vista para qué equipo están puestos los controles, y se puede cambiar.
function boton(){const lugar=document.querySelector('.portada .enlaces');if(!EQ||!lugar)return;const b=document.createElement('button');b.type='button';b.className='text-button equipo-cambiar';b.textContent=(EQ.actual==='telefono'?'Controles de teléfono':'Controles de computador')+' · cambiar';
 b.onclick=()=>equipo(EQ.actual,recargar=>{if(recargar)location.reload();else b.focus({preventScroll:true});});lugar.append(b);
 const X=window.MagdalenoExtras;if(!X)return;
 const o=document.createElement('button');o.type='button';o.className='text-button extras-opciones';o.onclick=()=>X.opciones(()=>o.focus({preventScroll:true}));lugar.append(o);X.reflejar();}
function inicio(){
 // Si la etapa está bloqueada manda ese aviso; se pregunta en la que corresponda jugar.
 if(document.querySelector('.campaign-gate,.aventura-gate'))return;
 boton();if(!new URLSearchParams(location.search).has('qa'))ask();
}
// Apenas la página está lista (y después de los avisos de etapa bloqueada), para que nunca aparezca con la partida empezada.
if(document.readyState==='complete')inicio();else document.addEventListener('DOMContentLoaded',inicio);
})();

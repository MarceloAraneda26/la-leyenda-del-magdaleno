/* Pregunta inicial de sonido, igual en todas las etapas.
 * Se muestra una sola vez, mientras no exista la preferencia magdaleno_sound_v1. El toque en el botón sirve además
 * como el gesto que piden los navegadores para poder sonar. Con ?qa=1 (pruebas) no aparece. */
(() => {
'use strict';
const KEY='magdaleno_sound_v1',M=window.Magdaleno;
const audio=()=>window.AventuraAudio||window.Etapa7Audio||M?.audio;
function pending(){try{return localStorage.getItem(KEY)===null;}catch{return false;}}
function ask(){
 // Si la etapa está bloqueada manda ese aviso; se pregunta en la que corresponda jugar.
 if(!audio()||!pending()||document.querySelector('.campaign-gate,.aventura-gate'))return;
 const css=document.createElement('style');css.textContent=
  '.sonido-pregunta{position:fixed;inset:0;z-index:70;display:grid;place-items:center;padding:16px;background:#061420e6;font-family:system-ui,sans-serif}'+
  '.sonido-pregunta>div{width:min(100%,400px);padding:24px;border:1px solid #edb55b;border-radius:12px;background:#102537;color:#f0e9d9;text-align:center;box-shadow:0 18px 60px #000a}'+
  '.sonido-pregunta h2{margin:0 0 8px;font:800 24px/1.2 system-ui,sans-serif;letter-spacing:0;color:#f5d487}.sonido-pregunta p{margin:0 0 18px;font:400 15px/1.5 system-ui,sans-serif;color:#d6e0e2}'+
  '.sonido-pregunta button{display:block;width:100%;min-height:50px;margin:10px 0 0;padding:10px;border-radius:9px;font:800 15px/1.2 system-ui,sans-serif;cursor:pointer;border:1px solid #7f9aa8;background:#1d3a4d;color:#f0e9d9}'+
  '.sonido-pregunta .si{background:#edb55b;border-color:#edb55b;color:#1c2430}.sonido-pregunta button:focus-visible{outline:3px solid #9edac8;outline-offset:3px}';
 document.head.append(css);
 const box=document.createElement('section');box.className='sonido-pregunta';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','sonido-titulo');
 box.innerHTML='<div><h2 id="sonido-titulo">¿Jugar con sonido?</h2><p>Tiene música y efectos. Puedes cambiarlo cuando quieras con el botón de sonido.</p><button type="button" class="si">SÍ, CON SONIDO</button><button type="button" class="no">SIN SONIDO</button></div>';
 const main=document.querySelector('main'),yes=box.querySelector('.si'),no=box.querySelector('.no');
 function answer(on){const a=audio();if(on&&a.muted)a.toggle();else if(!on)try{localStorage.setItem(KEY,'off');}catch{}
  main?.removeAttribute('inert');box.remove();css.remove();document.querySelector('#start:not([disabled]),#start-button:not([disabled]),#runner-start,#scooter-start,#e4-start')?.focus({preventScroll:true});}
 yes.onclick=()=>answer(true);no.onclick=()=>answer(false);
 // Las teclas de la pregunta no llegan al juego que está detrás.
 box.addEventListener('keydown',e=>{e.stopPropagation();if(e.code==='Escape'){e.preventDefault();answer(false);}else if(e.code==='Tab'){e.preventDefault();(document.activeElement===yes?no:yes).focus();}});
 main?.setAttribute('inert','');document.body.append(box);yes.focus({preventScroll:true});
}
if(new URLSearchParams(location.search).has('qa'))return;
// Apenas la página está lista (y después de los avisos de etapa bloqueada), para que nunca aparezca con la partida empezada.
if(document.readyState==='complete')ask();else document.addEventListener('DOMContentLoaded',ask);
})();

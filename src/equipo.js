/* Teléfono o computador: respeta lo que la persona eligió al comenzar (src/sonido.js hace la pregunta).
 * El juego y sus estilos deciden con las consultas «pointer» y «hover» del navegador, que se equivocan en notebooks
 * táctiles y tablets con teclado. Si hay una elección guardada, aquí se reemplazan esas consultas en un solo lugar:
 * en matchMedia y en las reglas @media ya cargadas. Va sin defer, después de los estilos y antes de los demás scripts. */
(() => {
 'use strict';
 const KEY='magdaleno_equipo_v1',original=window.matchMedia.bind(window);
 const leer=()=>{try{const v=localStorage.getItem(KEY);return v==='telefono'||v==='computador'?v:null;}catch{return null;}};
 const detectado=original('(pointer:coarse)').matches?'telefono':'computador',elegido=leer(),SI='(min-width: 0px)',NO='(min-width: 99999px)';
 const cambiar=q=>q.replace(/\(\s*(?:any-)?pointer\s*:\s*(coarse|fine)\s*\)/g,(_,v)=>(v==='coarse')===(elegido==='telefono')?SI:NO)
  .replace(/\(\s*(?:any-)?hover\s*:\s*(none|hover)\s*\)/g,(_,v)=>(v==='none')===(elegido==='telefono')?SI:NO);
 if(elegido){
  window.matchMedia=q=>original(cambiar(q));
  const recorrer=reglas=>{for(const r of reglas){if(r.media){const n=cambiar(r.media.mediaText);if(n!==r.media.mediaText)r.media.mediaText=n;}if(r.cssRules)recorrer(r.cssRules);}};
  for(const hoja of document.styleSheets)try{recorrer(hoja.cssRules);}catch{}
 }
 const E=window.MagdalenoEquipo={KEY,detectado,actual:elegido||detectado,pendiente:()=>{try{return localStorage.getItem(KEY)===null;}catch{return false;}},
  // Guarda la elección y dice si hay que recargar para que se note.
  guardar(v){try{localStorage.setItem(KEY,v);}catch{return false;}return v!==E.actual;}};
})();

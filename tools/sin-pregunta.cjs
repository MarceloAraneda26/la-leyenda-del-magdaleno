/* Deja contestada la pregunta inicial de sonido (sin sonido). La pregunta se prueba en inicio-check.cjs. */
module.exports=target=>target.addInitScript(()=>{try{if(!localStorage.getItem('magdaleno_sound_v1'))localStorage.setItem('magdaleno_sound_v1','off');}catch{}});

/* Contexto de dibujo aislado: el torneo no carga herramientas ni poderes de armas. */
(() => {
 'use strict';const M=window.Magdaleno;M.clamp=window.Etapa7Sim.clamp;M.lerp=(a,b,t)=>a+(b-a)*t;
 M.rng=seed=>{let s=seed>>>0;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296);};
 M.images={};M.bounds=M.assetBounds;M.ctx=document.getElementById('game').getContext('2d');M.ctx.imageSmoothingEnabled=false;
})();

/* Pantallas de conversación compartidas, con avance manual y progreso guardable. */
(() => {'use strict';
const M=window.Magdaleno,D=M.story={active:false},host=document.querySelector('.runner-stage');
const screen=document.createElement('section');screen.id='story-screen';screen.className='story-screen';screen.hidden=true;screen.setAttribute('role','dialog');screen.setAttribute('aria-modal','true');screen.setAttribute('aria-labelledby','story-speaker');screen.setAttribute('aria-describedby','story-line');
screen.innerHTML='<div class="panel story-card"><div class="story-meta"><span id="story-location"></span><span id="story-count"></span></div><div class="story-content"><canvas id="story-portrait" width="96" height="96" aria-hidden="true"></canvas><div class="story-copy"><h2 id="story-speaker"></h2><span id="story-role"></span><p id="story-line"></p></div></div><div class="story-actions"><span>Sin apuro. Tú avanzas la conversación.</span><button id="story-skip" class="text-button story-skip" type="button">Saltar conversación</button><button id="story-next" class="primary" type="button">SEGUIR →</button></div></div>';
host.append(screen);
const $=id=>document.getElementById(id),g=$('story-portrait').getContext('2d');
const cast={cote:['Coté','AMIGA · LA VOZ QUE CUIDA AL GRUPO'],vecino:['Vecino Clandestino','BOTILLERO DE EL VECINO'],camanchaca:['La Camanchaca','LA VOZ DE LOS PENDIENTES'],califa:['La Vieja Califa','ALMACENERA DE EL MUÑECO']};
function portrait(id){
 g.imageSmoothingEnabled=false;g.clearRect(0,0,96,96);g.fillStyle='#203748';g.fillRect(0,0,96,96);
 const img=M.images[id],b=M.bounds[id];
 if(img&&b){const sw=b.w*.64,sh=b.h*.34,k=Math.min(88/sw,90/sh);g.drawImage(img,b.x+(b.w-sw)/2,b.y,sw,sh,(96-sw*k)/2,96-sh*k,sw*k,sh*k);return;}
 // La Camanchaca no es una persona: es niebla con dos luces.
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x*3,y*3,w*3,h*3);};
 if(id==='camanchaca'){for(let i=0;i<7;i++){rect(2+i%3,4+i*3,25-i%2*4,4,['#82979d','#9daaad','#aeb8b6'][i%3]);}rect(7,10,3,2,'#dce0cc');rect(21,10,3,2,'#dce0cc');return;}
}
D.validProgress=(value,script)=>!!value&&value.id===script.id&&Number.isInteger(value.index)&&value.index>=0&&value.index<=script.lines.length&&typeof value.done==='boolean'&&value.done===(value.index===script.lines.length);
// Cinemática (src/cinematica.js): los que hablan aparecen en escena; quien no tiene sprite sale con su retrato.
let cine=null;function cineStart(){const C=M.Cinematica;if(!C)return;if(!cine)cine=C.hook({stage:host,dialog:screen,next:$('story-next'),skip:$('story-skip'),get images(){return M.images;},get bounds(){return M.bounds;}});const ids=D.script.lines.map(l=>l.who);cine.start(ids,{lead:ids.find(id=>M.heroes[id]),place:D.script.location});}
function progress(){return{id:D.script.id,index:D.index,done:D.index===D.script.lines.length};}
function paint(){const l=D.script.lines[D.index],hero=M.heroes[l.who],meta=hero?[hero.name,hero.role]:cast[l.who]||[l.who,''];$('story-location').textContent=D.script.location;$('story-count').textContent=(D.index+1)+' / '+D.script.lines.length;$('story-speaker').textContent=meta[0];$('story-role').textContent=meta[1];$('story-line').textContent=l.text;$('story-next').textContent=D.index===D.script.lines.length-1?D.script.lastLabel:'SEGUIR →';portrait(l.who);if(cine?.active)cine.say(l.who,l.text,{name:meta[0],portrait:hero?null:$('story-portrait')});$('accessible-status').textContent=meta[0]+': '+l.text;D.onProgress?.(progress());}
D.close=()=>{D.active=false;cine?.stop();screen.hidden=true;host.querySelector('canvas').classList.remove('story-scene-enter');M.clearInput();};
D.open=({script,index=0,onProgress,onDone})=>{D.close();D.script=script;D.index=Math.min(Math.max(0,index),script.lines.length-1);D.onProgress=onProgress;D.onDone=onDone;D.active=true;screen.hidden=false;host.querySelector('canvas').classList.add('story-scene-enter');cineStart();paint();$('story-next').focus({preventScroll:true});};
D.next=()=>{if(!D.active)return false;D.index++;if(D.index<D.script.lines.length){paint();M.audio.sfx('dialog');}else{const done=D.onDone;D.onProgress?.(progress());D.close();done?.();}return true;};
// Saltar pasa a la última línea y la cierra: queda guardada como vista y la etapa sigue igual que al leerla completa.
D.skip=()=>{if(!D.active)return false;D.index=D.script.lines.length-1;return D.next();};
$('story-next').onclick=D.next;$('story-skip').onclick=D.skip;
document.addEventListener('keydown',e=>{if(!D.active)return;if(e.code==='Tab'){e.preventDefault();e.stopImmediatePropagation();$(document.activeElement?.id==='story-next'?'story-skip':'story-next').focus({preventScroll:true});return;}if(e.target.id==='story-skip'||!['Enter','Space'].includes(e.code)||!(screen.contains(e.target)||e.target.id==='story-next'||e.target===document.body||e.target.id==='game'))return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)D.next();},true);
})();

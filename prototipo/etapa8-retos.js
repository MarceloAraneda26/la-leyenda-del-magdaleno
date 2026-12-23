/* Etapa 8 · Parte B: el campeonato de fiesta del enmascarado.
 * Cinco retos arcade con elixir ficticio: ritmo, orientación, estabilidad, memoria y relevo.
 * No muestran cantidades ni técnicas reales; un fallo repite solo el reto (o la ronda) en curso. */
(() => {
 'use strict';
 const ORDER=['alseco','decabeza','africano','brindis','ultima'];
 const FRIENDS=['marcelo','ruzio','pulga','tobi','pallo','cote'];
 const ACTIONS={marcelo:'conecta el notebook',ruzio:'sujeta el barril',pulga:'mide con calma',tobi:'levanta la mesa',pallo:'revisa el color',cote:'ordena al grupo'};
 // how: resumen de una línea (pausa y pruebas). steps: la tarjeta «Cómo se juega» que aparece antes del primer intento.
 const INFO={
  alseco:{name:'AL SECO',kind:'tap',how:'Toca al ritmo cuando cada burbuja entre al círculo amarillo. Las burbujas rojas con máscara son trampas: no las toques. Al final el ritmo se acelera.',
   steps:{meta:'Toca justo cuando cada burbuja entre al círculo amarillo. Hay que acertar 18 de 24.',touch:'Toca en cualquier parte de la pantalla del reto, o el botón TOCA de abajo.',touchShort:'toca la pantalla',keys:'Espacio o Enter.',keysShort:'Espacio',ojo:'Las burbujas rojas con máscara son trampas. Tocarlas o tocar fuera de tiempo suma un error: más de 3 y se pierde.'}},
  decabeza:{name:'DE CABEZA',kind:'dirs',how:'La sala gira. Marca hacia qué lado de tu pantalla quedó lo que se nombra: techo, suelo, puerta o ventana. Si dice AL REVÉS, marca el lado opuesto.',
   steps:{meta:'La sala gira. Busca la palabra que se nombra y marca hacia qué lado de tu pantalla quedó. Hay que acertar 9 de 12.',touch:'Toca la pantalla del lado donde quedó: arriba, abajo, a la izquierda o a la derecha de la sala.',touchShort:'toca ese lado de la pantalla',keys:'Flechas del teclado.',keysShort:'flechas',ojo:'Si el aviso se pone rosado y dice AL REVÉS, marca el lado opuesto. Desde la pregunta 8 la sala da una vuelta entera antes de quedar quieta.'}},
  africano:{name:'EL AFRICANO',kind:'axis',how:'Mantén tu indicador blanco dentro de la zona verde. Adentro el vaso se llena y afuera se vacía: llénalo antes de 24 s. Ojo con las ráfagas y el hipo.',
   steps:{meta:'Mantén tu indicador blanco dentro de la zona verde. Adentro el vaso se llena y afuera se vacía. Llénalo antes de 24 s.',touch:'Deja el dedo en cualquier parte de la pantalla y deslízalo de lado a lado: el indicador sigue al dedo. También sirve la barra de abajo.',touchShort:'desliza el dedo de lado a lado',keys:'Flechas ← → (o A y D).',keysShort:'← →',ojo:'Las flechas celestes avisan hacia dónde la ráfaga va a empujar la zona. El hipo (rosado) te mueve de golpe: corrige al tiro. La zona se achica con el tiempo.'}},
  brindis:{name:'EL BRINDIS IMPOSIBLE',kind:'pick',how:'Memoriza el orden del brindis y repítelo tocando a los amigos. Son tres rondas; en la última los amigos cambian de lugar. Las caras grises son distracciones.',
   steps:{meta:'Mira el orden en que aparecen los amigos y repítelo. Son tres rondas: 4, 5 y 6 nombres.',touch:'Los botones con las caras de los amigos.',touchShort:'los botones de los amigos',keys:'Teclas 1 a 6 (el número está en cada botón).',keysShort:'teclas 1 a 6',ojo:'Las caras grises de «¡MIRA ACÁ!» no cuentan. El enmascarado habla encima y en la ronda 3 los botones cambian de lugar.'}},
  ultima:{name:'LA ÚLTIMA RONDA',kind:'pick',how:'Relevo: toca al amigo que aparece antes de que se acabe su barra. Si salen dos, tócalos en orden. Si aparece la máscara, no toques a nadie.',
   steps:{meta:'Toca al amigo que aparece antes de que se acabe su barra amarilla. Hay que lograr 11 de 14 turnos.',touch:'Los botones con las caras de los amigos.',touchShort:'los botones de los amigos',keys:'Teclas 1 a 6 (el número está en cada botón).',keysShort:'teclas 1 a 6',ojo:'Si salen dos, toca primero al 1.º y después al 2.º. Si aparece la máscara, no toques a nadie hasta que se vaya.'}}};
 const ARROW={up:'↑',down:'↓',left:'←',right:'→'}; // ◀ y ▶ salen como emoji en el iPhone y pierden su color.
 const rng=seed=>{let s=(seed>>>0)||1;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296);};
 const DIRS={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
 const ROOM={techo:'up',suelo:'down',puerta:'left',ventana:'right'};
 const rot=(d,q)=>{let [x,y]=DIRS[d];for(let i=0;i<q;i++)[x,y]=[-y,x];return Object.keys(DIRS).find(k=>DIRS[k][0]===x&&DIRS[k][1]===y);};

 function create(id,opts={}){const r=rng(opts.seed||7),c={id,info:INFO[id],t:0,phase:'intro',state:'play',events:[],r,seed:opts.seed||7};
  // Al seco: calma, síncopa y remate rápido. Las burbujas rojas (trampas) caen entre notas largas.
  if(id==='alseco'){const parts=[[.6,.6,.6,.6,.6,.6,.6,.6],[.3,.3,.6,.3,.3,.6,.45,.45],[.26,.26,.26,.26,.26,.26,.26,.6]],traps=[[1,2],[2,5],[7]];let at=1.6;c.notes=[];c.rush=0;
   parts.forEach((gaps,k)=>{if(k===2)c.rush=at;gaps.forEach((g,i)=>{c.notes.push({at,judged:false,hit:false,part:k});if(traps[k].includes(i)&&g>=.45)c.notes.push({at:at+g/2,judged:false,hit:false,trap:true,part:k});at+=g;});});
   c.hits=0;c.misses=0;c.strays=0;c.need=18;c.combo=0;c.best=0;c.rushSaid=false;c.real=c.notes.filter(n=>!n.trap).length;}
  // De cabeza: doce preguntas; desde la quinta algunas son AL REVÉS y desde la octava la sala da una vuelta entera antes de quedar quieta.
  if(id==='decabeza'){c.prompts=[];let q=0;for(let i=0;i<12;i++){q=(q+1+Math.floor(r()*3))%4;const target=Object.keys(ROOM)[Math.floor(r()*4)],reves=i>=4&&(i%3===1||i===10),spin=i>=7&&i%2===1;c.prompts.push({q,target,reves,spin,limit:3.2-i*.1+(spin?.7:0)});}c.i=0;c.pt=0;c.ok=0;c.bad=0;c.need=9;c.angle=0;c.wobble=0;}
  // El africano: la zona se achica, llegan ráfagas avisadas y el hipo empuja el indicador.
  if(id==='africano'){c.x=.5;c.z=.5;c.zoff=0;c.progress=0;c.limit=24;c.zw=.26;c.inside=false;c.phaseShift=r()*6;c.gusts=[4.5,9,13,16.5,19.5].map(at=>({at,dir:r()<.5?-1:1,warned:false,done:false}));c.hiccups=[6.5,11,15,18].map(at=>({at,dir:r()<.5?-1:1,done:false}));c.warn=null;c.hipo=0;}
  if(id==='brindis'){c.round=Math.max(0,Math.min(2,opts.round||0));c.rounds=[4,5,6];newRound(c);}
  // La última ronda: turnos simples, dobles (dos amigos en orden) y trampas de la máscara (no tocar a nadie).
  if(id==='ultima'){c.prompts=[];for(let i=0;i<14;i++){const kind=[4,9].includes(i)?'trampa':[6,11,13].includes(i)?'doble':'uno';let who=FRIENDS[Math.floor(r()*FRIENDS.length)],who2=null;if(kind==='doble')do who2=FRIENDS[Math.floor(r()*FRIENDS.length)];while(who2===who);
    c.prompts.push({kind,who:kind==='trampa'?null:who,who2,limit:kind==='trampa'?1.5:kind==='doble'?2.7-i*.04:2.1-i*.06});}c.i=0;c.pt=0;c.sub=0;c.ok=0;c.bad=0;c.need=11;c.flash=0;}
  return c;}
 function newRound(c){const len=c.rounds[c.round];c.seq=[];for(let i=0;i<len;i++){let w;do w=FRIENDS[Math.floor(c.r()*FRIENDS.length)];while(w===c.seq[i-1]);c.seq.push(w);}c.decoys=c.seq.map(()=>c.r()<(c.round?.7:.5)?FRIENDS[Math.floor(c.r()*FRIENDS.length)]:null);c.show=0;c.input=[];c.sub='show';c.wait=0;
  // En la última ronda los amigos cambian de lugar en los botones.
  c.order=null;if(c.round===c.rounds.length-1){const o=[...FRIENDS];for(let i=o.length-1;i>0;i--){const j=Math.floor(c.r()*(i+1));[o[i],o[j]]=[o[j],o[i]];}if(o.every((id,i)=>id===FRIENDS[i]))o.reverse();c.order=o;}}
 const showTime=c=>c.seq.length*1.05+.6;
 const opposite={up:'down',down:'up',left:'right',right:'left'};
 const answer=p=>{const d=rot(ROOM[p.target],p.q);return p.reves?opposite[d]:d;};

 // input: {tap, dir, axis, pos, pick}. tap/dir/pick son pulsos de un cuadro.
 function step(c,input={},dt=1/60){c.events=[];if(c.state!=='play')return c;c.t+=dt;if(c.fb)c.fb.age+=dt;
  // fb: respuesta inmediata al acierto o al error. Solo se dibuja; no cambia las reglas.
  const fb=(text,ok,o={})=>{c.fb={text,ok,age:0,...o};};
  if(c.phase==='intro'){if(c.t>=1.4){c.phase='play';c.t=0;c.events.push('go');}return c;}
  const ev=e=>c.events.push(e);
  if(c.id==='alseco'){if(!c.rushSaid&&c.t>=c.rush-1.1){c.rushSaid=true;ev('rush');}
   if(input.tap){let best=null,bd=1;for(const n of c.notes){if(n.judged)continue;const d=Math.abs(n.at-c.t);if(d<bd){bd=d;best=n;}}
    if(best&&bd<=.2&&best.trap){best.judged=true;best.hit=true;c.strays++;c.combo=0;ev('trampa');ev('error');fb('¡ERA TRAMPA!',false);}
    else if(best&&bd<=.2){best.judged=true;best.hit=true;best.grade=bd<=.09?'perfecto':'bien';c.hits++;c.combo++;c.best=Math.max(c.best,c.combo);ev('acierto');fb(best.grade==='perfecto'?'¡PERFECTO!':'¡BIEN!',true);if(c.combo===8||c.combo===16)ev('racha');}else{c.strays++;c.combo=0;ev('error');fb('FUERA DE TIEMPO',false);}}
   for(const n of c.notes)if(!n.judged&&c.t-n.at>.2){n.judged=true;if(!n.trap){c.misses++;c.combo=0;ev('error');fb('SE PASÓ',false);}}
   if(c.notes.every(n=>n.judged)){c.state=c.hits>=c.need&&c.strays<=3?'win':'fail';ev(c.state);}}
  if(c.id==='decabeza'){const p=c.prompts[c.i];c.pt+=dt;const target=Math.PI/2*p.q;let d=target-c.angle;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;c.angle+=d*Math.min(1,dt*9);
   c.spin=p.spin?Math.max(0,1-c.pt/.8):0;c.wobble=Math.max(0,c.wobble-dt*.6);
   if(input.dir&&c.pt>(p.spin?.8:.3)){if(input.dir===answer(p)){c.ok++;ev('acierto');fb('¡BIEN!',true);}else{c.bad++;ev('error');fb('ERA',false,{dir:answer(p)});}next();}
   else if(c.pt>p.limit+.3){c.bad++;ev('error');fb('TIEMPO · ERA',false,{dir:answer(p)});next();}
   function next(){if(p.spin)c.wobble=1;c.i++;c.pt=0;if(c.i>=c.prompts.length||c.bad>c.prompts.length-c.need){c.state=c.ok>=c.need?'win':'fail';ev(c.state);}else{if(c.prompts[c.i].spin)ev('vuelta');if(c.prompts[c.i].reves)ev('reves');}}}
  if(c.id==='africano'){const k=1+c.t/14;c.zw=.26-.1*Math.min(1,c.t/c.limit);
   for(const g of c.gusts){if(!g.warned&&c.t>=g.at-.8){g.warned=true;c.warn={dir:g.dir,until:g.at};ev('aviso-rafaga');}if(!g.done&&c.t>=g.at){g.done=true;c.zoff+=g.dir*.3;c.warn=null;ev('rafaga');}}
   for(const h of c.hiccups)if(!h.done&&c.t>=h.at){h.done=true;c.x+=h.dir*.2;c.hipo=.6;ev('hipo');}c.hipo=Math.max(0,c.hipo-dt);
   c.zoff*=Math.exp(-dt*.45);const base=.5+.25*Math.sin(c.t*.85*k+c.phaseShift)+.09*Math.sin(c.t*2.1*k);c.z=Math.max(.13,Math.min(.87,base+c.zoff));
   // Con el dedo (pos), el indicador sigue al dedo en unos 33 ms. Antes tardaba unos 110 ms, que se sumaban a la reacción de la persona:
   // con 0,18 s de reacción, el dedo ganaba 4 de 60 partidas y el teclado 59. Ahora el dedo gana 57 de 60, a la par del teclado o algo por debajo.
   if(Number.isFinite(input.pos))c.x+=(input.pos-c.x)*Math.min(1,dt*30);else c.x+=(input.axis||0)*.95*dt;c.x=Math.max(0,Math.min(1,c.x));
   const inside=Math.abs(c.x-c.z)<c.zw/2;if(inside!==c.inside){c.inside=inside;if(inside)ev('dentro');}
   c.progress=Math.max(0,Math.min(100,c.progress+(inside?13:-6)*dt));
   if(c.progress>=100){c.state='win';ev('pop');ev('win');}else if(c.t>=c.limit){c.state='fail';ev('fail');}}
  if(c.id==='brindis'){if(c.sub==='show'){c.show+=dt;if(c.show>=showTime(c)){c.sub='input';c.wait=0;ev('turno');if(c.order)ev('baraja');}}
   else{c.wait+=dt;if(input.pick){const want=c.seq[c.input.length];if(input.pick===want){c.input.push(input.pick);ev('acierto');fb('✓',true);if(c.input.length===c.seq.length){if(c.round+1>=c.rounds.length){c.state='win';ev('win');}else{c.round++;ev('ronda');newRound(c);}}}else{c.failInfo={pos:c.input.length+1,want,got:input.pick};c.state='fail';ev('error');ev('fail');}}
    else if(c.wait>12){c.failInfo={timeout:true};c.state='fail';ev('fail');}}}
  if(c.id==='ultima'){const p=c.prompts[c.i];c.pt+=dt;c.flash=Math.max(0,c.flash-dt);
   if(p.kind==='trampa'){if(input.pick&&c.pt>.15){c.bad++;ev('trampa');ev('error');fb('¡ERA LA MÁSCARA!',false);c.flash=.25;nx();}else if(c.pt>p.limit){c.ok++;ev('quieto');fb('¡BIEN QUIETO!',true);nx();}}
   else if(input.pick&&c.pt>.15){const want=c.sub?p.who2:p.who;if(input.pick===want){if(p.kind==='doble'&&!c.sub){c.sub=1;ev('acierto');fb('¡AHORA EL 2.º!',true);}else{c.ok++;ev('acierto');fb('¡BIEN!',true);c.flash=.25;nx();}}else{c.bad++;ev('error');fb('ERA',false,{who:want});c.flash=.25;nx();}}
   else if(c.pt>p.limit){c.bad++;ev('error');fb('MUY TARDE · ERA',false,{who:c.sub?p.who2:p.who});nx();}
   function nx(){c.i++;c.pt=0;c.sub=0;if(c.i>=c.prompts.length||c.bad>c.prompts.length-c.need){c.state=c.ok>=c.need?'win':'fail';ev(c.state);}else{const q=c.prompts[c.i];if(q.kind==='trampa')ev('mascara');if(q.kind==='doble')ev('doble');}}}
  return c;}

 // Entrada ideal, para pruebas automáticas.
 function auto(c){if(c.phase!=='play'||c.state!=='play')return{};
  if(c.id==='alseco'){const n=c.notes.find(n=>!n.judged&&!n.trap);return n&&Math.abs(n.at-c.t)<1/90?{tap:true}:{};}
  if(c.id==='decabeza'){const p=c.prompts[c.i];return c.pt>(p.spin?.95:.5)?{dir:answer(p)}:{};}
  if(c.id==='africano')return{pos:c.z};
  if(c.id==='brindis')return c.sub==='input'&&c.wait>.3?{pick:c.seq[c.input.length]}:{};
  if(c.id==='ultima'){const p=c.prompts[c.i];return p.kind!=='trampa'&&c.pt>.4?{pick:c.sub?p.who2:p.who}:{};}return{};}
 // Entrada equivocada, para comprobar el fallo.
 function wrong(c){if(c.phase!=='play'||c.state!=='play')return{};if(c.id==='alseco')return{};
  if(c.id==='decabeza'){const p=c.prompts[c.i];return c.pt>(p.spin?.95:.5)?{dir:opposite[answer(p)]}:{};}
  if(c.id==='africano')return{pos:c.z>.5?0:1};
  if(c.id==='brindis')return c.sub==='input'&&c.wait>.3?{pick:FRIENDS.find(f=>f!==c.seq[c.input.length])}:{};
  if(c.id==='ultima'){const p=c.prompts[c.i];return c.pt>.4?{pick:FRIENDS.find(f=>f!==(c.sub?p.who2:p.who))}:{};}return{};}
 function progress(c){if(c.id==='alseco')return c.notes.filter(n=>n.judged).length/c.notes.length;if(c.id==='decabeza'||c.id==='ultima')return c.i/c.prompts.length;if(c.id==='africano')return c.progress/100;if(c.id==='brindis')return(c.round+(c.sub==='input'?c.input.length/c.seq.length:0))/c.rounds.length;return 0;}
 const PLACE={techo:'el TECHO',suelo:'el SUELO',puerta:'la PUERTA',ventana:'la VENTANA'};
 const NAMES={marcelo:'Chelo',ruzio:'Ruzio',pulga:'Pulga',tobi:'Tobi',pallo:'Pallo',cote:'Coté'};
 const nm=id=>(typeof M!=='undefined'&&M?.heroes?.[id]?.name)||NAMES[id]||id;
 const trapNear=c=>c.notes.some(n=>n.trap&&!n.judged&&n.at-c.t<.9&&n.at-c.t>-.2);
 // Instrucción del momento (línea grande del aviso superior).
 function prompt(c){if(c.phase==='intro')return'¡PREPARADOS!';
  if(c.id==='alseco')return trapNear(c)?'¡Roja con máscara: no la toques!':c.t>=c.rush-.3?'¡AL SECO! Ahora van más seguido':'Toca cuando la burbuja entre al círculo';
  if(c.id==='decabeza'){const p=c.prompts[c.i];return p?(p.reves?'AL REVÉS: marca lo opuesto '+PLACE[p.target].replace(/^el /,'al ').replace(/^la /,'a la '):'¿Hacia dónde quedó '+PLACE[p.target]+'?'):'';}
  if(c.id==='africano')return c.warn?'¡Ráfaga! La zona se irá '+(c.warn.dir>0?'a la derecha →':'← a la izquierda'):c.hipo>0?'¡Hipo! Vuelve a la zona verde':c.inside?'¡Ahí! El vaso se llena':'Fuera de la zona: el vaso se vacía';
  if(c.id==='brindis')return c.sub==='show'?'Memoriza el orden del brindis':'Repite el orden tocando a los amigos'+(c.order?' · ¡cambiaron de lugar!':'');
  if(c.id==='ultima'){const p=c.prompts[c.i];return p?(p.kind==='trampa'?'¡Quieto! No toques a nadie':p.kind==='doble'?(c.sub?'Ahora toca a '+nm(p.who2):'Dos amigos: primero '+nm(p.who)+', después '+nm(p.who2)):'Toca a '+nm(p.who)):'';}return'';}
 // Marcador del reto (línea pequeña bajo el aviso): cuánto falta y cuántos errores quedan.
 function score(c){if(c.phase==='intro')return'';
  if(c.id==='alseco')return'Aciertos '+c.hits+' de '+c.need+' · errores '+c.strays+' (máx. 3)'+(c.combo>=4?' · racha '+c.combo:'');
  if(c.id==='decabeza')return'Pregunta '+Math.min(c.i+1,c.prompts.length)+' de '+c.prompts.length+' · aciertos '+c.ok+' de '+c.need+' · errores '+c.bad+' (máx. '+(c.prompts.length-c.need)+')';
  if(c.id==='africano')return'Vaso '+Math.round(c.progress)+' % · quedan '+Math.max(0,Math.ceil(c.limit-c.t))+' s';
  if(c.id==='brindis')return'Ronda '+(c.round+1)+' de '+c.rounds.length+' · '+(c.sub==='show'?'nombre '+Math.min(c.seq.length,Math.floor(c.show/1.05)+1):'llevas '+c.input.length)+' de '+c.seq.length;
  if(c.id==='ultima')return'Turno '+Math.min(c.i+1,c.prompts.length)+' de '+c.prompts.length+' · bien '+c.ok+' de '+c.need+' · errores '+c.bad+' (máx. '+(c.prompts.length-c.need)+')';return'';}
 // Hay una trampa o variante en pantalla: el aviso cambia de color.
 function alerta(c){if(c.phase!=='play'||c.state!=='play')return false;
  if(c.id==='alseco')return trapNear(c)||c.t>=c.rush-.3;
  if(c.id==='decabeza'){const p=c.prompts[c.i];return!!p&&(p.reves||(c.spin||0)>0);}
  if(c.id==='africano')return!!c.warn||c.hipo>0;
  if(c.id==='brindis')return!!c.order&&c.sub==='input';
  if(c.id==='ultima'){const p=c.prompts[c.i];return!!p&&p.kind!=='uno';}return false;}
 // Por qué se perdió y un consejo concreto, para la tarjeta de reintento.
 function failReason(c){const lim=c.prompts?c.prompts.length-c.need:0;
  if(c.id==='alseco')return c.strays>3?{why:'Hubo '+c.strays+' toques fuera de tiempo o en burbujas rojas, y el máximo es 3.',tip:'Espera a que la burbuja cubra el círculo amarillo y deja pasar las rojas con máscara.'}
   :{why:'Acertaste '+c.hits+' notas y hacían falta '+c.need+'.',tip:'Toca justo cuando la burbuja entra al círculo amarillo. En el remate final las notas van más seguidas.'};
  if(c.id==='decabeza')return{why:c.bad>lim?'Llegaste a '+c.bad+' errores y el máximo es '+lim+'.':'Acertaste '+c.ok+' y hacían falta '+c.need+'.',tip:'Busca la palabra dentro de la sala y toca la flecha hacia ese lado de tu pantalla. Si el aviso dice AL REVÉS, el lado opuesto.'};
  if(c.id==='africano')return{why:'El vaso llegó a '+Math.round(c.progress)+' % en 24 s.',tip:'Dentro de la zona verde el vaso sube y fuera baja. Cuando veas las flechas celestes, muévete hacia donde apuntan.'};
  if(c.id==='brindis'){const f=c.failInfo||{};return{why:f.timeout?'Pasaron 12 s sin completar el orden.':f.want?'En el lugar '+f.pos+' iba '+nm(f.want)+' y tocaste a '+nm(f.got)+'.':'El orden no coincidió.',tip:'Repite los nombres en voz baja mientras aparecen. Las caras grises de «¡MIRA ACÁ!» no cuentan.'};}
  if(c.id==='ultima')return{why:c.bad>lim?'Llegaste a '+c.bad+' errores y el máximo es '+lim+'.':'Lograste '+c.ok+' turnos y hacían falta '+c.need+'.',tip:'Toca la cara apenas aparezca. Si son dos, primero el 1.º. Con la máscara, manos quietas.'};
  return{why:'',tip:''};}

 // ---------- Dibujo (solo navegador) ----------
 const M=typeof window!=='undefined'?window.Magdaleno:null;
 // Enmascarado: sudadera con capucha y máscara. «sitting» lo recorta a la altura de los muslos, para ponerlo detrás de una mesa.
 function enmascarado(g,x,y,h,t=0,sitting=false){const img=M?.images?.enmascarado,b=M?.assetBounds?.enmascarado;if(!img||!b)return;const bob=Math.sin(t*2)*h*.008,k=h*1.17/b.h,alto=sitting?Math.round(b.h*.66):b.h;
  g.save();g.imageSmoothingEnabled=false;g.fillStyle='#00000040';g.beginPath();g.ellipse(x,y,b.w*k*.4,h*.05,0,0,7);g.fill();g.drawImage(img,b.x,b.y,b.w,alto,x-b.w*k/2,y-(sitting?h*.1:0)-alto*k+(sitting?bob:0),b.w*k,alto*k);g.restore();}
 // Sprite en gris y oscuro (caras que no cuentan o que ya salieron). Se arma una vez con modos de fusión: Safari no aplica «filter» en un
 // lienzo y las caras quedarían a color, iguales a las que sí cuentan.
 const grises={};
 function enGris(id,b){if(grises[id])return grises[id];const c=document.createElement('canvas'),q=c.getContext('2d');c.width=b.w;c.height=b.h;const pon=()=>q.drawImage(M.images[id],b.x,b.y,b.w,b.h,0,0,b.w,b.h);
  pon();q.globalCompositeOperation='saturation';q.fillStyle='#808080';q.fillRect(0,0,b.w,b.h);q.globalCompositeOperation='multiply';q.fillStyle='#8c8c8c';q.fillRect(0,0,b.w,b.h);q.globalCompositeOperation='destination-in';pon();return grises[id]=c;}
 function hero(g,id,x,y,h,opt={}){const img=M?.images?.[id],b=M?.assetBounds?.[id];if(!img||!b)return;const w=b.w*h/b.h;g.save();g.imageSmoothingEnabled=false;g.translate(x,y);if(opt.rot)g.rotate(opt.rot);if(opt.flip)g.scale(-1,1);g.drawImage(img,b.x,b.y,b.w,b.h,-w/2,-h,w,h);g.restore();}
 function face(g,id,x,y,size,opt={}){const img=M?.images?.[id],b=M?.assetBounds?.[id];g.save();g.fillStyle=opt.bg||'#173f47';g.fillRect(x-size/2,y-size/2,size,size);
  if(img&&b){g.imageSmoothingEnabled=false;const side=Math.min(b.w,b.h)*.92,[src,sx,sy]=opt.gray?[enGris(id,b),0,0]:[img,b.x,b.y];g.drawImage(src,sx+(b.w-side)/2,sy,side,side,x-size/2,y-size/2,size,size);}
  if(opt.ring){g.strokeStyle=opt.ring;g.lineWidth=Math.max(3,size*.06);g.strokeRect(x-size/2,y-size/2,size,size);}g.restore();}
 function bottle(g,x,y,h,level,color='#7ee0c8'){g.save();g.translate(x,y);const w=h*.34;g.fillStyle='#ffffff22';g.strokeStyle='#d8f3ea';g.lineWidth=2;g.beginPath();g.rect(-w/2,-h*.72,w,h*.72);g.moveTo(-w*.18,-h*.72);g.rect(-w*.18,-h,w*.36,h*.28);g.fill();g.stroke();
  g.fillStyle=color;const lh=h*.68*Math.max(0,Math.min(1,level));g.fillRect(-w/2+3,-lh-3,w-6,lh);g.fillStyle='#ffffff55';g.fillRect(-w/2+5,-h*.68,4,h*.6);g.restore();}
 function backdrop(g,w,h,t){const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2a1636');gr.addColorStop(1,'#120b18');g.fillStyle=gr;g.fillRect(0,0,w,h);
  for(let i=0;i<14;i++){const x=(i*137)%w,y=(i*71)%(h*.5);g.fillStyle=`hsla(${(i*47+t*40)%360},80%,60%,${.25+.2*Math.sin(t*3+i)})`;g.beginPath();g.arc(x,y,3+i%3,0,7);g.fill();}
  g.fillStyle='#3b2412';g.fillRect(0,h*.78,w,h*.22);g.fillStyle='#4a2e18';for(let x=0;x<w;x+=46)g.fillRect(x,h*.78,2,h*.22);}
 // Texto con contorno, legible sobre cualquier fondo.
 function label(g,text,x,y,size,color,weight=900){g.font=`${weight} ${size}px system-ui`;g.textAlign='center';g.lineJoin='round';g.lineWidth=Math.max(3,size*.2);g.strokeStyle='#120b18';g.strokeText(text,x,y);g.fillStyle=color;g.fillText(text,x,y);}
 // Respuesta inmediata: sube y se desvanece en 0,8 s. Si fue un error, muestra lo correcto (la flecha o el amigo).
 function popup(g,c,x,y,small){const f=c.fb;if(!f||f.age>.8)return;g.save();g.globalAlpha=Math.max(0,Math.min(1,1-(f.age-.45)/.35));const size=small?17:25,col=f.ok?'#7dffb0':'#ff8f80',yy=y-f.age*26;
  label(g,f.text+(f.dir?' '+ARROW[f.dir]:'')+(f.who?' '+nm(f.who).toUpperCase():''),x,yy,size,col);g.restore();}
 // Altura de la barra del africano: deja libre el aviso superior.
 const barY=h=>Math.max(h*.27,100);
 function draw(g,c,w,h,heroId,opt={}){const t=opt.time||0;backdrop(g,w,h,t);const P=progress(c),small=w<520;
  // Mesa y enmascarado a un costado.
  enmascarado(g,small?w*.84:w*.86,h*.8,small?h*.3:h*.34,t,true);g.fillStyle='#5a3418';g.fillRect(small?w*.68:w*.72,h*.72,small?w*.32:w*.26,h*.06);
  const cx=small?w*.42:w*.45,stage={x:cx,y:h*.5};
  if(c.id==='alseco'){const lane=h*.36,hx=w*.16;g.fillStyle='#00000055';g.fillRect(0,lane-34,w*.7,68);g.strokeStyle='#ffe28a';g.lineWidth=4;g.beginPath();g.arc(hx,lane,28,0,7);g.stroke();
   const speed=w*.36,rush=c.t>=c.rush-.3;if(rush){g.fillStyle='#ff9a3c22';g.fillRect(0,lane-34,w*.7,68);}
   for(const n of c.notes){if(n.judged&&!n.hit&&!n.trap)continue;const x=hx+(n.at-c.t)*speed;if(x<-40||x>w*.72)continue;if(n.judged){g.globalAlpha=Math.max(0,1-(c.t-n.at)*3);}
    if(n.trap){g.fillStyle=n.hit?'#ff5a4a':'#c8323a';g.beginPath();g.arc(x,lane,n.hit?28:18,0,7);g.fill();g.fillStyle='#ece8dd';g.beginPath();g.ellipse(x,lane,7,9,0,0,7);g.fill();g.fillStyle='#1b1a1f';g.fillRect(x-5,lane-3,3,2);g.fillRect(x+2,lane-3,3,2);
     // Aviso sobre la trampa mientras se acerca al círculo.
     if(!n.judged&&n.at-c.t<.9){g.strokeStyle='#ff8f80';g.lineWidth=3;g.beginPath();g.moveTo(x-13,lane-13);g.lineTo(x+13,lane+13);g.stroke();label(g,'¡NO!',x,lane-24,small?13:16,'#ff8f80');}}
    else{g.fillStyle=n.judged?'#ffe28a':n.part===2?'#ffb35c':'#7ee0c8';g.beginPath();g.arc(x,lane,n.judged?30:18,0,7);g.fill();}g.globalAlpha=1;}
   g.textAlign='center';if(rush){g.fillStyle='#ffb35c';g.font=`900 ${small?20:28}px system-ui`;g.fillText('¡AL SECO, AL SECO!',w*.36,lane-48);}
   // El círculo dice qué hacer; la respuesta al toque aparece en el mismo lugar.
   // En la demostración angosta, la respuesta va sobre el círculo y el texto más chico, para no chocar con el protagonista.
   const fy=small&&h<420?lane-44:lane+58;if(c.fb&&c.fb.age<=.8)popup(g,c,hx+(small?14:0),fy,small);else label(g,'TOCA AQUÍ',hx,small&&h<420?lane+40:lane+52,small&&h<420?10:small?12:14,'#ffe28a',800);
   if(c.combo>=4){g.fillStyle='#fff3a8';g.font=`800 ${small?14:18}px system-ui`;g.textAlign='center';g.fillText('RACHA ×'+c.combo,hx,lane+82);}
   hero(g,heroId,w*.3,h*.86,h*.36,{rot:-.12-(rush?.08*Math.abs(Math.sin(t*10)):0)});bottle(g,w*.3+h*.07,h*.86-h*.31,h*.18,1-Math.min(1,c.hits/c.need));}
  if(c.id==='decabeza'){const p=c.prompts[c.i]||c.prompts[c.prompts.length-1],s=Math.min(w*.62,h*.6),spin=c.spin||0,extra=spin*spin*(3-2*spin)*Math.PI*2+Math.sin(t*5)*.06*(c.wobble||0);g.save();g.translate(stage.x,stage.y);g.rotate(c.angle+extra);
   g.fillStyle='#3a2a46';g.fillRect(-s/2,-s/2,s,s);g.fillStyle='#f6d36b';g.beginPath();g.arc(0,-s/2+18,12,0,7);g.fill();g.fillStyle='#ffffff40';g.beginPath();g.moveTo(-30,-s/2+20);g.lineTo(30,-s/2+20);g.lineTo(55,-s/2+70);g.lineTo(-55,-s/2+70);g.fill();
   g.fillStyle='#7a2f3a';g.fillRect(-s*.35,s/2-26,s*.7,22);g.fillStyle='#6b4423';g.fillRect(-s/2,-s*.18,22,s*.42);g.fillStyle='#c9a46a';g.fillRect(-s/2+14,s*.02,5,5);
   g.fillStyle='#89c9ef';g.fillRect(s/2-26,-s*.2,22,s*.3);g.strokeStyle='#e8f6ff';g.lineWidth=2;g.strokeRect(s/2-26,-s*.2,22,s*.3);
   g.font=`bold ${Math.max(11,s*.05)}px system-ui`;g.fillStyle='#fff8';g.textAlign='center';g.fillText('TECHO',0,-s/2+46);g.fillText('SUELO',0,s/2-32);g.save();g.translate(-s/2+38,0);g.rotate(-Math.PI/2);g.fillText('PUERTA',0,0);g.restore();g.save();g.translate(s/2-40,0);g.rotate(Math.PI/2);g.fillText('VENTANA',0,0);g.restore();
   g.restore();hero(g,heroId,stage.x,stage.y+s*.18,s*.42,{rot:Math.sin(t*4)*.08*(c.wobble||0)});
   g.textAlign='center';if(p.reves&&c.state==='play'){g.fillStyle='#ff9ad5';g.font=`900 ${small?20:28}px system-ui`;g.fillText('¡AL REVÉS!',stage.x,stage.y-s/2-14);}
   else if(spin>0){g.fillStyle='#fff3a8';g.font=`900 ${small?18:24}px system-ui`;g.fillText('¡VUELTA!',stage.x,stage.y-s/2-14);}
   // Tras cada respuesta: «¡BIEN!» o la flecha que correspondía.
   popup(g,c,stage.x,Math.min(h-24,stage.y+s/2+30),small);}
  if(c.id==='africano'){const bx=w*.08,bw=w*.62,by=barY(h);g.fillStyle='#00000066';g.fillRect(bx,by-16,bw,32);g.fillStyle=c.inside?'#5fe39a':'#3fae74';g.fillRect(bx+(c.z-c.zw/2)*bw,by-16,c.zw*bw,32);
   label(g,'ZONA',bx+c.z*bw,by+5,small?10:13,'#0e3837',800);
   // Indicador: blanco con borde verde si está dentro, rojo si está fuera, rosado con hipo.
   const ix=bx+c.x*bw,col=c.hipo>0?'#ff9ad5':c.inside?'#fff':'#ff8f80';g.fillStyle='#120b18';g.fillRect(ix-6,by-26,12,52);g.fillStyle=col;g.fillRect(ix-4,by-24,8,48);
   if(c.hipo<=0&&c.phase==='play')label(g,'TÚ',ix,by-30,small?11:14,col,800);
   if(c.warn){const blink=.5+.5*Math.sin(t*20);g.globalAlpha=.4+.6*blink;g.strokeStyle='#bfe6f2';g.lineWidth=4;for(let i=0;i<3;i++){const yy=by+30+i*12,x0=bx+bw*(c.warn.dir>0?.15:.85),len=bw*.5*c.warn.dir;g.beginPath();g.moveTo(x0,yy);g.lineTo(x0+len,yy);g.lineTo(x0+len-12*c.warn.dir,yy-7);g.stroke();}g.globalAlpha=1;label(g,c.warn.dir>0?'¡RÁFAGA! La zona se va →':'← ¡RÁFAGA! La zona se va',bx+bw/2,by+82,small?14:22,'#bfe6f2');}
   if(c.hipo>0)label(g,'¡HIP!',ix,by-32,small?16:22,'#ff9ad5');
   // Vaso grande: adentro sube, afuera baja.
   {const vx=bx+bw+(small?12:22),vw=small?20:28,vh=small?70:96,vy=by-16;g.fillStyle='#00000080';g.fillRect(vx,vy,vw,vh);g.fillStyle='#c98a3a';const lh=vh*c.progress/100;g.fillRect(vx+2,vy+vh-lh,vw-4,lh);g.strokeStyle='#e9f7ff';g.lineWidth=2;g.strokeRect(vx,vy,vw,vh);
    label(g,'VASO',vx+vw/2,vy-6,small?10:12,'#e9f7ff',800);label(g,Math.round(c.progress)+'%',vx+vw/2,vy+vh+(small?14:18),small?11:14,'#ffe28a',800);
    if(c.phase==='play'&&c.state==='play')label(g,c.inside?'▲':'▼',vx+vw/2,vy+vh/2+6,small?14:18,c.inside?'#7dffb0':'#ff8f80');}
   const lean=-.35+(c.inside?-.05:.08)*Math.sin(t*8);hero(g,heroId,w*.38,h*.88,h*.44,{rot:lean});
   // Vaso ancho de utilería con elixir ficticio, en el gesto de la referencia: cabeza atrás y el vaso en la boca.
   g.save();g.translate(w*.38+Math.sin(lean)*h*.42*-1+6,h*.88-h*.4);g.rotate(lean-.4);g.fillStyle='#ffffff30';g.strokeStyle='#e9f7ff';g.lineWidth=2;g.beginPath();g.moveTo(-26,-8);g.lineTo(26,-8);g.lineTo(18,30);g.lineTo(-18,30);g.closePath();g.fill();g.stroke();g.fillStyle='#c98a3a';g.fillRect(-20,14-c.progress*.12,40,12+c.progress*.12-10);g.restore();
   if(c.state==='win'){g.fillStyle='#fff3a8';g.font='900 46px system-ui';g.textAlign='center';g.fillText('¡POP!',w*.38,h*.38);}}
  if(c.id==='brindis'){const n=c.seq.length,size=Math.min(86,w*.6/n);
   if(c.sub==='show'){const i=Math.floor(c.show/1.05),k=c.show-i*1.05;if(i<n&&k<.85){face(g,c.seq[i],stage.x,stage.y,size*1.6,{ring:'#ffe28a'});label(g,(i+1)+'.º',stage.x,stage.y+size*.8+(small?20:26),small?15:20,'#ffe28a');
     if(c.decoys[i]){const dx=stage.x+(i%2?-1:1)*size*1.9;face(g,c.decoys[i],dx,stage.y-size*.6,size*.9,{gray:true,ring:'#8a6bb0'});g.fillStyle='#e7d6ff';g.font='bold 14px system-ui';g.textAlign='center';g.fillText('¡MIRA ACÁ!',dx,stage.y-size*1.2);label(g,'NO CUENTA',dx,stage.y+(small?6:10),small?11:13,'#cbb8e8',800);}}}
   else{if(c.round>=1){const words=['¡Tobi!','No, Pallo…','¿Coté?','¡Salud!','Ruzio primero','¿Era Pulga?','Marcelo, ¿no?'],k=Math.floor(t*1.3)%words.length,bxp=small?w*.74:w*.78,byp=h*.3;g.fillStyle='#ffffffe0';g.beginPath();g.ellipse(bxp,byp,small?52:66,22,0,0,7);g.fill();g.beginPath();g.moveTo(bxp+18,byp+16);g.lineTo(bxp+34,byp+38);g.lineTo(bxp+4,byp+20);g.fill();g.fillStyle='#2a1636';g.textAlign='center';g.font=`bold ${small?12:15}px system-ui`;g.fillText(words[k],bxp,byp+5);}
    if(c.order){g.fillStyle='#ff9ad5';g.textAlign='center';g.font=`900 ${small?15:20}px system-ui`;g.fillText('¡LOS BOTONES CAMBIARON DE LUGAR!',stage.x,stage.y-size-12);}
    // Casillas numeradas: la que sigue parpadea.
    for(let i=0;i<n;i++){const x=stage.x+(i-(n-1)/2)*(size+10),y=stage.y;if(i<c.input.length)face(g,c.input[i],x,y,size,{ring:'#5fe39a'});else{const next=i===c.input.length;g.strokeStyle=next?`rgba(255,226,138,${.6+.4*Math.sin(t*8)})`:'#ffffff55';g.lineWidth=next?3:2;g.strokeRect(x-size/2,y-size/2,size,size);g.fillStyle=next?'#ffe28a':'#ffffff55';g.font=`bold ${small?20:26}px system-ui`;g.textAlign='center';g.fillText('?',x,y+9);}
     g.fillStyle='#ffffffaa';g.font=`700 ${small?10:12}px system-ui`;g.textAlign='center';g.fillText((i+1)+'.º',x,y+size/2+(small?13:16));}
    popup(g,c,stage.x,stage.y+size/2+(small?34:44),small);}}
  if(c.id==='ultima'){const p=c.prompts[c.i],size=Math.min(130,h*.3);popup(g,c,stage.x,stage.y-20-size*.55-(small?10:16),small);if(p){const left=1-c.pt/p.limit;g.textAlign='center';
    if(p.kind==='trampa'){const shake=Math.sin(t*30)*2;g.fillStyle='#24222c';g.beginPath();g.arc(stage.x+shake,stage.y-20,size*.55,0,7);g.fill();g.fillStyle='#ece8dd';g.beginPath();g.ellipse(stage.x+shake,stage.y-20,size*.34,size*.42,0,0,7);g.fill();g.fillStyle='#1b1a1f';g.fillRect(stage.x+shake-size*.2,stage.y-20-size*.12,size*.13,size*.07);g.fillRect(stage.x+shake+size*.07,stage.y-20-size*.12,size*.13,size*.07);g.fillRect(stage.x+shake-size*.1,stage.y-20+size*.18,size*.2,size*.04);
     g.fillStyle='#ff9ad5';g.font=`900 ${small?18:24}px system-ui`;g.fillText('¡QUIETO! No toques a nadie',stage.x,stage.y+96);g.fillStyle='#ff9ad5';}
    else if(p.kind==='doble'){const sz=size*.78,gap=sz*.72;face(g,p.who,stage.x-gap,stage.y-20,sz,{ring:c.sub?'#5fe39a':'#ffe28a',gray:!!c.sub});face(g,p.who2,stage.x+gap,stage.y-20,sz,{ring:c.sub?'#ffe28a':'#ffffff66'});g.fillStyle='#fff';g.font=`900 ${small?20:26}px system-ui`;g.fillText('Y',stage.x,stage.y-12);
     label(g,'1.º',stage.x-gap,stage.y-20-sz/2-6,small?14:18,c.sub?'#7dffb0':'#ffe28a');label(g,'2.º',stage.x+gap,stage.y-20-sz/2-6,small?14:18,c.sub?'#ffe28a':'#ffffffaa');g.textAlign='center';
     g.font=`bold ${small?15:20}px system-ui`;g.fillText(nm(p.who)+' y después '+nm(p.who2),stage.x,stage.y+96);g.fillStyle='#ffe28a';}
    else{face(g,p.who,stage.x,stage.y-20,size,{ring:'#ffe28a'});g.fillStyle='#fff';g.font=`bold ${small?15:20}px system-ui`;g.fillText(nm(p.who)+' '+ACTIONS[p.who],stage.x,stage.y+96);g.fillStyle='#ffe28a';}
    g.fillRect(stage.x-80,stage.y+60,160*Math.max(0,left),8);}}
  // Barra general del reto.
  g.fillStyle='#00000080';g.fillRect(0,h-10,w,10);g.fillStyle='#ffe28a';g.fillRect(0,h-10,w*P,10);
  if(c.phase==='intro'){g.fillStyle='#000a';g.fillRect(0,0,w,h);g.fillStyle='#ffe28a';g.textAlign='center';g.font=`900 ${small?30:46}px system-ui`;g.fillText(c.info.name,w/2,h*.45);g.fillStyle='#fff';g.font=`600 ${small?14:18}px system-ui`;g.fillText('¡PREPARADOS!',w/2,h*.45+40);
   if(opt.ctl){g.fillStyle='#bfe6f2';g.font=`700 ${small?13:17}px system-ui`;g.fillText('Tu control: '+opt.ctl,w/2,h*.45+(small?68:76));}}}
 // Demostración de la tarjeta «Cómo se juega»: el mismo dibujo, el aviso del momento y qué está tocando el jugador de ejemplo.
 function drawDemo(g,c,w,h,heroId,opt={}){draw(g,c,w,h,heroId,opt);const small=w<520,inp=opt.input,t=opt.time||0;
  const msg=prompt(c);if(msg){g.font=`800 ${small?12:15}px system-ui`;const tw=g.measureText(msg).width+18,al=alerta(c);g.fillStyle=al?'#ff9ad5':'#0b1e22e8';g.fillRect(w/2-tw/2,6,tw,small?22:26);g.fillStyle=al?'#2a1636':'#ffe28a';g.textAlign='center';g.fillText(msg,w/2,small?22:25);}
  g.fillStyle='#ffe28a';g.fillRect(6,h-34,small?104:128,20);g.fillStyle='#2a1636';g.font=`900 ${small?10:12}px system-ui`;g.textAlign='left';g.fillText('DEMOSTRACIÓN',12,h-20);
  if(!inp||inp.age>.45)return;g.save();g.globalAlpha=1-inp.age/.45;const sz=small?16:22;
  if(inp.kind==='tap'){const lane=h*.36,hx=w*.16;g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(hx,lane,28+inp.age*50,0,7);g.stroke();label(g,'¡TOCA!',hx,lane-42,sz,'#fff');}
  else if(inp.kind==='dir'){const s=Math.min(w*.62,h*.6),cx=small?w*.42:w*.45;label(g,'TOCA '+ARROW[inp.val],Math.min(w-50,cx+s/2+44),h*.5,sz,'#fff');}
  else if(inp.kind==='pos'){const bx=w*.08,bw=w*.62,by=barY(h),x=bx+c.x*bw+Math.sin(t*3)*2;g.fillStyle='#fff';g.beginPath();g.moveTo(x,by+20);g.lineTo(x-9,by+36);g.lineTo(x+9,by+36);g.fill();label(g,'ARRASTRA',x,by+52,small?11:14,'#fff',800);}
  else if(inp.kind==='pick')label(g,'TOCA A '+nm(inp.val).toUpperCase(),w*.42,h-44,sz,'#fff');
  g.restore();}
 const api={ORDER,FRIENDS,ACTIONS,INFO,create,step,auto,wrong,progress,prompt,score,alerta,failReason,rot,ROOM,answer};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else window.Etapa8Retos={...api,draw,drawDemo,enmascarado,hero,face,bottle};
})();

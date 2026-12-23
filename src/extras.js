/* Extras comunes a las ocho etapas: dificultad, ayuda tras varias derrotas, ventajas por amigo, vibración y medallas.
 * Va después de data.js y antes de los archivos de cada etapa. Guarda en este navegador:
 * - magdaleno_dificultad_v1: normal o tranquilo.  - magdaleno_vibracion_v1: on u off.
 * - magdaleno_medallas_v1: la mejor medalla y el mejor tiempo de cada etapa.
 * - magdaleno_partida_v1: los contadores de la partida en curso de cada etapa (caídas, tiempo, metas).
 * Con ?libre=1 no se registran medallas; con ?qa=1 no se ofrece la ayuda, salvo que se agregue ?ayuda=1. */
(() => {
'use strict';
const DIF='magdaleno_dificultad_v1',VIB='magdaleno_vibracion_v1',MED='magdaleno_medallas_v1',PAR='magdaleno_partida_v1';
const params=new URLSearchParams(location.search),libre=params.has('libre'),preguntaAyuda=!params.has('qa')||params.has('ayuda');
const etapa=Number(document.documentElement.dataset.campaignStage||(location.pathname.match(/etapa([1-9])(?:\.html)?$/)||[])[1]||1);
const leer=k=>{try{return localStorage.getItem(k);}catch{return null;}},guardar=(k,v)=>{try{localStorage.setItem(k,v);return true;}catch{return false;}};
const objeto=k=>{try{const o=JSON.parse(leer(k)||'null');return o&&typeof o==='object'&&!Array.isArray(o)?o:{};}catch{return {};}};
let dificultad=leer(DIF)==='tranquilo'?'tranquilo':'normal',vibracion=leer(VIB)!=='off';
const NOMBRE={bronce:'BRONCE',plata:'PLATA',oro:'ORO'},ORDEN=['','bronce','plata','oro'],nivel=m=>Math.max(0,ORDEN.indexOf(m));

// Qué cambia al elegir a cada amigo en las etapas donde antes daba lo mismo.
const VENTAJAS={
 2:{marcelo:'El ánimo de Coté se recarga antes',ruzio:'El primer choque de cada tramo no quita vida',pulga:'Salta más alto y más lejos',tobi:'La niebla lo alcanza menos y retoma antes el ritmo',pallo:'Recupera una vida cada 15 segundos sin chocar'},
 5:{marcelo:'Ve más lejos en la poza oscura y ubica las páginas',ruzio:'Tiene un punto más de resistencia',pulga:'Su impulso se recarga antes',tobi:'Las algas y las corrientes lo frenan la mitad',pallo:'Recupera un punto cada 15 segundos sin golpes'}};

// Metas de cada medalla. Bronce es terminar; el oro se gana solo en modo normal.
const d=(r,k)=>r[k]||0,METAS={
 1:{plata:[[r=>d(r,'derrotas')<=3,'caer 3 veces o menos']],oro:[[r=>d(r,'derrotas')<=1,'caer 1 vez o ninguna'],[r=>d(r,'desvios')>=6,'encontrar los 6 desvíos']]},
 2:{plata:[[r=>d(r,'derrotas')<=2,'caer 2 veces o menos']],oro:[[r=>!d(r,'derrotas'),'no caer'],[r=>d(r,'choques')<=3,'chocar 3 veces o menos']]},
 3:{plata:[[r=>d(r,'derrotas')<=2,'caer 2 veces o menos']],oro:[[r=>!d(r,'derrotas'),'no caer'],[r=>d(r,'racha')>=20,'esquivar 20 obstáculos seguidos']]},
 4:{plata:[[r=>d(r,'derrotas')<=2,'caer 2 veces o menos']],oro:[[r=>!d(r,'derrotas'),'no caer'],[r=>!d(r,'pong'),'ganar el PONG a la primera']]},
 5:{plata:[[r=>d(r,'derrotas')<=2,'volver a la superficie 2 veces o menos']],oro:[[r=>!d(r,'derrotas'),'no quedarte sin resistencia'],[r=>d(r,'paginas')>=6,'reunir las 6 páginas']]},
 6:{plata:[[r=>d(r,'carga')>=70,'entregar la carga con 70 % o más']],oro:[[r=>d(r,'carga')>=85,'entregar la carga con 85 % o más'],[r=>!d(r,'derrotas'),'no perder el reparto']]},
 7:{plata:[[r=>d(r,'derrotas')<=2,'perder 2 veces o menos']],oro:[[r=>!d(r,'derrotas'),'no perder ningún combate'],[r=>d(r,'pileta')>=3,'mandar 3 rivales a la pileta']]},
 8:{plata:[[r=>d(r,'derrotas')+d(r,'retos')<=3,'fallar 3 veces o menos']],oro:[[r=>!d(r,'derrotas'),'no caer en la bodega'],[r=>d(r,'retos')<=1,'repetir 1 reto o ninguno'],[r=>d(r,'punteria')>=60,'acertar el 60 % de los disparos']]}};

// Partida en curso: los contadores siguen al continuar desde un punto guardado.
let ultima=0,rechazada=false,seguidas=0;
const nueva=()=>({derrotas:0,tiempo:0,facil:dificultad==='tranquilo',parcial:false,cierre:null});
let run=(()=>{const r=objeto(PAR)[etapa];return r&&Number.isFinite(r.tiempo)&&Number.isFinite(r.derrotas)?r:null;})();
function persistir(){ultima=run?.tiempo||0;if(libre||!run)return;const o=objeto(PAR);o[etapa]=run;guardar(PAR,JSON.stringify(o));}
// Se llama al comenzar (continuar=false) o al retomar (true). Una partida guardada antes de existir las medallas queda como parcial: da bronce.
function partida(continuar=false){if(!continuar)run=nueva();else if(!run){run=nueva();run.parcial=true;}if(!continuar)seguidas=0;if(dificultad==='tranquilo'&&!run.cierre)run.facil=true;persistir();return run;}
const actual=()=>run||partida(true);
function sumar(k,n=1){const r=actual();r[k]=(r[k]||0)+n;persistir();return r[k];}
function anotar(k,v){const r=actual();if(r[k]===v)return;r[k]=v;persistir();}
function mayor(k,v){if(v>(actual()[k]||0))anotar(k,v);}
function tick(dt){if(!run||!(dt>0))return;run.tiempo+=dt;if(dificultad==='tranquilo')run.facil=true;if(run.tiempo-ultima>5)persistir();}

function guardarDificultad(v){dificultad=v==='tranquilo'?'tranquilo':'normal';guardar(DIF,dificultad);if(run&&dificultad==='tranquilo'){run.facil=true;persistir();}reflejar();}
/* Una derrota. A la tercera en la misma visita se ofrece bajar la dificultad, una sola vez:
 * cuenta dice a qué contador va (las metas lo usan); parar() detiene la partida que quedó detrás y seguir() la reanuda. */
function derrota({parar,seguir,cuenta='derrotas'}={}){sumar(cuenta);seguidas++;vibrar('derrota');
 if(seguidas<3||rechazada||dificultad==='tranquilo'||!preguntaAyuda||!window.MagdalenoDialogo||document.querySelector('.sonido-pregunta'))return false;
 rechazada=true;parar?.();
 window.MagdalenoDialogo('¿Bajamos la dificultad?','En modo tranquilo los golpes duelen la mitad y hay más vidas. Puedes cambiarlo cuando quieras en la portada.',
  [['si','SÍ, MODO TRANQUILO','si','Con medallas hasta la de plata'],['no','SEGUIR EN NORMAL','no']],'no',v=>{if(v==='si')guardarDificultad('tranquilo');seguir?.(v==='si');});
 return true;}

const mejor=(n=etapa)=>{const m=objeto(MED)[n];return m&&nivel(m.medalla)&&Number.isFinite(m.tiempo)?m:null;};
const reloj=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
// Cierra la partida, guarda lo mejor de esta etapa y devuelve qué mostrar.
let cierre=null;
function cerrar(datos={}){const r=actual();
 // Volver a ver el final no cambia el resultado.
 if(r.cierre)return cierre=r.cierre;Object.assign(r,datos);const m=METAS[etapa],faltan=k=>m[k].filter(([ok])=>!ok(r)).map(([,t])=>t);
 const plata=faltan('plata'),oro=faltan('oro'),medalla=r.parcial||plata.length?'bronce':oro.length||r.facil?'plata':'oro';
 const previa=mejor(),tiempo=Math.max(1,Math.round(r.tiempo)),record=!r.parcial&&!!previa&&tiempo<previa.tiempo&&previa.tiempo>0;
 const falta=r.parcial?'Juega la etapa desde el comienzo para optar a plata y oro':medalla==='bronce'?'Para la de plata: '+plata.join(' y '):medalla==='plata'?'Para la de oro: '+[...oro,...(r.facil?['jugar en modo normal']:[])].join(' y '):'';
 cierre=r.cierre={medalla,tiempo,record,falta,parcial:r.parcial};
 if(!libre){const o=objeto(MED),sube=nivel(medalla)>nivel(previa?.medalla),t=r.parcial?previa?.tiempo||0:previa?.tiempo>0?Math.min(previa.tiempo,tiempo):tiempo;
  o[etapa]={medalla:sube||!previa?medalla:previa.medalla,tiempo:t,dificultad:sube||!previa?(r.facil?'tranquilo':'normal'):previa.dificultad||'normal'};guardar(MED,JSON.stringify(o));persistir();}
 reflejar();return cierre;}
// Bloque con la medalla para el panel final de la etapa (reemplaza el anterior si ya estaba).
function mostrar(lugar,antes=null,c=cierre){if(!lugar||!c)return null;lugar.querySelector('.extras-medalla')?.remove();const s=document.createElement('div');s.className='extras-medalla';s.dataset.medalla=c.medalla;
 const mejorT=mejor()?.tiempo,b=document.createElement('strong');b.textContent='MEDALLA DE '+NOMBRE[c.medalla];const t=document.createElement('span');
 t.textContent=c.parcial?'':'Tiempo '+reloj(c.tiempo)+(c.record?' · nuevo récord':mejorT&&mejorT<c.tiempo?' · récord '+reloj(mejorT):'');const f=document.createElement('small');f.textContent=c.falta?c.falta+'.':'No queda nada por mejorar.';
 s.append(b,...(t.textContent?[t]:[]),f);if(antes)antes.before(s);else lugar.append(s);return s;}

// Vibración: el control si se está usando y, en teléfonos, el propio equipo.
const PULSO={golpe:[60,.5],poder:[120,.9],derrota:[220,1],leve:[25,.25]};
function vibrar(tipo){if(!vibracion)return;const [ms,f]=PULSO[tipo]||PULSO.golpe;
 try{const pad=window.MagdalenoMando?.activo?.(),v=pad?.vibrationActuator;if(v?.playEffect){Promise.resolve(v.playEffect('dual-rumble',{duration:ms,strongMagnitude:f,weakMagnitude:f*.7})).catch(()=>{});return;}}catch{}
 if(matchMedia('(pointer:coarse)').matches)try{navigator.vibrate?.(ms*.6|0);}catch{}}
function guardarVibracion(v){vibracion=!!v;guardar(VIB,vibracion?'on':'off');if(vibracion)vibrar('golpe');}
// Los golpes y las definitivas ya pasan por el sonido de cada etapa: desde ahí se vibra.
const SONIDOS={hurt:'golpe',choque:'golpe','daño':'golpe',buzo:'golpe',ultimate:'poder',cote:'leve'};
function engancharAudio(){const a=window.AventuraAudio||window.Magdaleno?.audio;if(!a||a.vibra)return;a.vibra=true;
 const sfx=a.sfx;a.sfx=function(k,...x){if(SONIDOS[k])vibrar(SONIDOS[k]);return sfx.call(this,k,...x);};
 if(a.power){const power=a.power;a.power=function(id,fase,...x){if(fase==='impact')vibrar('poder');return power.call(this,id,fase,...x);};}}

// Menú de las ocho etapas, igual en todas las portadas: lo arma y lo pinta quien lleva el progreso (src/campaign.js o prototipo/campana.js).
function menuEtapas(antes){const nav=document.createElement('nav');nav.className='campaign-nav';nav.setAttribute('aria-label','Progreso de la campaña');const estado=document.createElement('span');estado.dataset.campaignStatus='';nav.append(estado);
 for(let n=1;n<=8;n++){const a=document.createElement('a');a.dataset.stage=n;nav.append(a);}antes.before(nav);return nav;}
function pintarEtapas(completas,ruta,abierta=0){document.querySelectorAll('[data-campaign-status]').forEach(e=>{e.textContent=completas>=8?'CAMPAÑA COMPLETA · REPITE LAS OCHO ETAPAS':'CAMPAÑA · '+completas+'/8 ETAPAS COMPLETADAS';});
 document.querySelectorAll('.campaign-nav a[data-stage]').forEach(a=>{const n=Number(a.dataset.stage),[clave,texto]=n===abierta&&n>completas?['jugar','JUGAR']:n>completas+1?['bloqueada','BLOQUEADA']:n<=completas?['lista','✓']:['jugar','JUGAR'];a.href=ruta(n);a.setAttribute('aria-disabled',String(clave==='bloqueada'));if(n===etapa)a.setAttribute('aria-current','page');
  const nombre=document.createElement('span'),sep=document.createElement('i'),estado=document.createElement('span');nombre.textContent='ETAPA '+n;sep.textContent=' · ';estado.dataset.estado=clave;estado.textContent=texto;a.replaceChildren(nombre,sep,estado);});}
// Portada: botón con la dificultad y la mejor medalla; abre las opciones.
const TEXTO={normal:'Modo normal',tranquilo:'Modo tranquilo'};
function reflejar(){document.querySelectorAll('.extras-opciones').forEach(b=>{b.textContent='';const m=mejor();if(m){const c=document.createElement('i');c.className='extras-moneda';c.dataset.medalla=m.medalla;c.setAttribute('role','img');c.setAttribute('aria-label','Medalla de '+m.medalla);b.append(c);}const t=document.createElement('span');t.textContent=TEXTO[dificultad]+' · opciones';b.append(t);});
 document.querySelectorAll('.campaign-nav a[data-stage]').forEach(a=>{const m=mejor(Number(a.dataset.stage));if(m){a.dataset.medalla=m.medalla;a.title='Medalla de '+m.medalla+(m.tiempo?', '+reloj(m.tiempo):'');}else delete a.dataset.medalla;});}
// Al cambiar una opción el panel se vuelve a armar: el foco queda en la misma.
function opciones(volver,foco){const m=mejor(),marca=m?'Tu mejor marca aquí: medalla de '+m.medalla+(m.tiempo?', '+reloj(m.tiempo):'')+'.':'Aún no tienes medalla en esta etapa: termínala para ganar la primera.';
 window.MagdalenoDialogo('OPCIONES',marca,[
  ['dificultad','DIFICULTAD: '+(dificultad==='normal'?'NORMAL':'TRANQUILA'),'no',dificultad==='normal'?'Tocar para que los golpes duelan la mitad y haya más vidas':'Tocar para volver a la dificultad normal, con medallas de oro'],
  ['vibracion','VIBRACIÓN: '+(vibracion?'SÍ':'NO'),'no','En teléfonos y controles que vibran'],['listo','LISTO','si']],'listo',v=>{
   if(v==='dificultad')guardarDificultad(dificultad==='normal'?'tranquilo':'normal');else if(v==='vibracion')guardarVibracion(!vibracion);
   if(v==='listo')volver?.();else opciones(volver,v);});
 if(foco)document.querySelector('.sonido-pregunta [data-valor='+foco+']')?.focus({preventScroll:true});}
// Línea con la ventaja del amigo elegido en la portada de las etapas 2 y 5.
function ventaja(lugar,hero){if(!lugar)return;const t=VENTAJAS[etapa]?.[hero];if(t)lugar.textContent=t+'.';lugar.hidden=!t;}

window.MagdalenoExtras={etapa,libre,VENTAJAS,METAS,partida,sumar,anotar,mayor,tick,derrota,cerrar,mostrar,mejor,reloj,vibrar,opciones,reflejar,menuEtapas,pintarEtapas,ventaja,guardarDificultad,guardarVibracion,
 get dificultad(){return dificultad;},get tranquilo(){return dificultad==='tranquilo';},get vibracion(){return vibracion;},get partidaActual(){return run;},get cierre(){return cierre;},
 dano:n=>dificultad==='tranquilo'?n*.5:n,corazones:(n=3)=>dificultad==='tranquilo'?n+2:n};
document.addEventListener('DOMContentLoaded',()=>{engancharAudio();reflejar();});
})();

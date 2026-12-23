/* Progreso de «La fórmula imposible» (etapas 5 a 8) y su enlace con la campaña principal.
 * - magdaleno_aventura_v1 guarda qué etapas 5 a 8 se terminaron y el último protagonista.
 * - magdaleno_campaign_v1 (el mismo registro que usan las etapas 1 a 4) avanza solo en orden: la etapa n cuenta si ya estaba la n-1.
 * - Las etapas 5 a 8 se bloquean hasta terminar la anterior. ?libre=1 abre cualquiera sin registrar progreso; ?qa=1 abre sin bloqueo para las pruebas. */
(() => {
 'use strict';
 const M=window.Magdaleno,KEY='magdaleno_aventura_v1',CAMPAIGN='magdaleno_campaign_v1',params=new URLSearchParams(location.search);
 const free=params.has('libre'),qa=params.has('qa'),stage=Number((location.pathname.match(/etapa([5-8])\.html$/)||[])[1]||0);
 const read=(k,store=localStorage)=>{try{return JSON.parse(store.getItem(k)||'null');}catch{return null;}};
 const valid=r=>r?.version===1&&Array.isArray(r.completed)&&r.completed.every(n=>Number.isInteger(n)&&n>=5&&n<=8);
 function load(){const r=read(KEY);return valid(r)?{version:1,completed:[...new Set(r.completed)].sort(),hero:M.order.includes(r.hero)?r.hero:null}:{version:1,completed:[],hero:null};}
 // Registro de campaña: el mejor válido entre localStorage y sessionStorage, igual que src/campaign.js.
 const validCampaign=r=>r?.version===1&&Number.isInteger(r.completed)&&r.completed>=0&&r.completed<=8&&(r.hero===null||M.order.includes(r.hero));
 function campaign(){let best={version:1,completed:0,hero:null};for(const store of [localStorage,sessionStorage]){let r=null;try{r=read(CAMPAIGN,store);}catch{}if(validCampaign(r)&&r.completed>=best.completed)best={...r};}return best;}
 function writeCampaign(r){const v=JSON.stringify(r);try{localStorage.setItem(CAMPAIGN,v);}catch{}try{sessionStorage.setItem(CAMPAIGN,v);}catch{}}
 // Etapas completadas en orden: la campaña principal más las de esta aventura que siguen sin huecos (partidas jugadas antes de la integración).
 function completed(){const c=campaign();let n=c.completed;if(n>=4){const own=load().completed;while(n<8&&own.includes(n+1))n++;}return n;}
 function sync(){if(free)return;const c=campaign(),n=completed();if(n>c.completed)writeCampaign({version:1,completed:n,hero:c.hero||load().hero});}
 // Protagonista sugerido: el de la URL, el último usado en estas etapas o el de la campaña principal.
 M.campaignHero=()=>{const q=params.get('hero');if(M.order.includes(q))return q;const own=load().hero;if(own)return own;const c=campaign();return M.order.includes(c.hero)?c.hero:null;};
 M.aventura={key:KEY,free,load,completed,
  done:n=>load().completed.includes(n),
  complete(n,hero){if(free)return true;const r=load();if(!r.completed.includes(n))r.completed.push(n);r.completed.sort();if(M.order.includes(hero))r.hero=hero;try{localStorage.setItem(KEY,JSON.stringify(r));}catch{}
   const c=campaign();if(c.completed>=n-1&&n>c.completed)writeCampaign({version:1,completed:n,hero:M.order.includes(hero)?hero:c.hero});else if(c.completed>=n&&M.order.includes(hero))writeCampaign({...c,hero});if(amigos&&X)pintar();return true;},
  href:(page,hero)=>{const q=[];if(M.order.includes(hero))q.push('hero='+encodeURIComponent(hero));if(free)q.push('libre=1');return page+(q.length?'?'+q.join('&'):'');}};
 // Aviso de bloqueo: se ofrece la etapa que corresponde jugar y la revisión libre.
 const ROOT=['','../index.html','../etapa2.html','../etapa3.html','../etapa4.html','etapa5.html','etapa6.html','etapa7.html','etapa8.html'];
 const WHY={2:'Completa la etapa 1, en la montaña, para continuar hacia Parral.',3:'Completa la etapa 2, en Parral, para subir al scooter.',4:'Completa la etapa 3, en Buenos Aires, para llegar a los arcades de Don Mario.',5:'Completa la etapa 4, en los arcades de Don Mario, para volver a La Balsa.',6:'Completa la etapa 5, en La Balsa, para bajar a Parral.',7:'Completa la etapa 6, el reparto en Parral, para llegar a la plaza.',8:'Completa la etapa 7, el torneo de la plaza, para entrar a la bodega.'};
 function gate(n=stage,obligada=true){const done=completed(),next=Math.min(n-1,done+1),hero=M.campaignHero();document.getElementById('aventura-gate')?.remove();
  const box=document.createElement('section');box.id='aventura-gate';box.className='capa aventura-gate';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','aventura-gate-title');
  const card=document.createElement('div');card.className='panel';const eye=document.createElement('span');eye.className='eyebrow';eye.textContent='LA LEYENDA DEL MAGDALENO · CAMPAÑA';
  const h=document.createElement('h2');h.id='aventura-gate-title';h.textContent='ETAPA '+n+' BLOQUEADA';const p=document.createElement('p');p.textContent=(WHY[n]||'Completa la etapa '+(n-1)+' para continuar.')+(done<n-2?' Te faltan etapas anteriores.':'');
  const go=document.createElement('a');go.className='primary';go.href=ROOT[next]+(M.order.includes(hero)?'?hero='+encodeURIComponent(hero):'');go.textContent=(done?'SEGUIR EN':'JUGAR')+' LA ETAPA '+next+' →';
  const acciones=document.createElement('div');acciones.className='acciones';acciones.append(go);const cerrar=()=>{box.remove();document.querySelector('main')?.removeAttribute('inert');document.querySelector('.campaign-nav a[data-stage="'+n+'"]')?.focus();};
  if(obligada){const review=document.createElement('a');review.className='text-button';review.href=location.pathname.split('/').pop()+'?libre=1';review.textContent='Revisar esta etapa sin registrar progreso';acciones.append(review);}
  else{const volver=document.createElement('button');volver.type='button';volver.className='text-button';volver.textContent='Volver al menú';volver.onclick=cerrar;acciones.append(volver);box.addEventListener('keydown',e=>{e.stopPropagation();if(e.code==='Escape')cerrar();});}
  card.append(eye,h,p,acciones);box.append(card);document.body.append(box);document.querySelector('main')?.setAttribute('inert','');go.focus({preventScroll:true});}
 // El mismo menú de ocho etapas de las portadas 1 a 4, con sus medallas. Una etapa bloqueada explica qué falta.
 const X=window.MagdalenoExtras,amigos=stage&&document.querySelector('.portada .amigos');
 // En la revisión libre la etapa abierta no se marca como bloqueada, aunque la campaña no haya llegado a ella.
 function pintar(){sync();X.pintarEtapas(completed(),n=>M.aventura.href(ROOT[n],M.campaignHero()),free?stage:0);X.reflejar();}
 if(amigos&&X){X.menuEtapas(amigos).addEventListener('click',e=>{const a=e.target.closest('a[aria-disabled=true]');if(a){e.preventDefault();gate(Number(a.dataset.stage),false);}});pintar();addEventListener('pageshow',pintar);addEventListener('storage',pintar);}
 // La marca vuelve al menú de la campaña; con la partida corriendo, primero la deja en pausa.
 document.querySelector('.cabecera .marca')?.addEventListener('click',e=>{const pausa=document.getElementById('pause'),charla=document.getElementById('dialog');if(pausa&&!pausa.disabled){e.preventDefault();pausa.click();}else if(charla&&!charla.hidden){e.preventDefault();document.getElementById('next').focus();}});
 sync();document.documentElement.dataset.campaignReady='true';
 if(stage&&!free&&!qa&&completed()<stage-1){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>gate());else gate();}
})();

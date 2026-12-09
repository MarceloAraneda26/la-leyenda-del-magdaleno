/* Campaña integrada 1 → 8 en local: partidas antiguas que terminaban en la etapa 4, bloqueos de las etapas 5 a 8,
 * avance en orden, migración de partidas de los prototipos, revisión libre (?libre=1) y enlaces sin destino.
 * Sirve contra el servidor local y contra el paquete publicado (tools/build-web.cjs); el índice de prototipo/ solo existe en local.
 * Uso: node tools/aventura-campaign-check.cjs   (servidor local en MAGDALENO_BASE_URL o http://127.0.0.1:4173/). */
const assert=require('node:assert/strict');const {chromium}=require('./browser.cjs');
const B=(process.env.MAGDALENO_BASE_URL||'http://127.0.0.1:4173/').replace(/\/?$/,'/');
const CAMP='magdaleno_campaign_v1',AV='magdaleno_aventura_v1';
(async()=>{const browser=await chromium.launch();const errors=[],checks=[];const ok=(name,cond)=>{assert(cond,name);checks.push(name);};
 const fresh=async()=>{const c=await browser.newContext({viewport:{width:1100,height:760}});const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/favicon/.test(m.text()))errors.push(m.text());});await p.goto(B+'index.html?qa=1');return{c,p};};
 const store=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)||'null'),k);
 const gate=p=>p.locator('#aventura-gate').isVisible();
 try{
  const hub=(await (await browser.newContext()).request.get(B+'prototipo/index.html')).status()===200;
  // 1. Partida antigua que terminó la etapa 4.
  {const {c,p}=await fresh();await p.evaluate(k=>{localStorage.clear();localStorage.setItem(k,JSON.stringify({version:1,completed:4,hero:'tobi'}));},CAMP);
   await p.reload();await p.waitForFunction(()=>window.Magdaleno?.state==='title');
   const nav=await p.evaluate(()=>[...document.querySelectorAll('.campaign-nav a')].map(a=>({n:a.dataset.stage,t:a.textContent,href:a.getAttribute('href')})));
   ok('El menú muestra las ocho etapas',nav.length===8);ok('La etapa 5 queda disponible tras la 4',/JUGAR/.test(nav[4].t)&&/prototipo\/etapa5\.html\?hero=tobi/.test(nav[4].href));ok('La etapa 6 sigue bloqueada',/BLOQUEADA/.test(nav[5].t));
   ok('El progreso antiguo se conserva',(await store(p,CAMP)).completed===4);
   ok('Estado 4/8',/4\/8/.test(await p.textContent('[data-campaign-status]')));
   // Enlace directo a una etapa todavía bloqueada.
   await p.goto(B+'prototipo/etapa6.html');await p.waitForSelector('#aventura-gate');ok('La etapa 6 muestra el aviso de bloqueo',await gate(p));
   ok('El aviso lleva a la etapa 5 con el protagonista',/etapa5\.html\?hero=tobi$/.test(await p.getAttribute('#aventura-gate a.primary','href')));
   ok('El aviso ofrece la revisión libre',/etapa6\.html\?libre=1$/.test(await p.getAttribute('#aventura-gate a.text-button','href')));
   // Etapa 5 disponible, con el protagonista de la campaña.
   await p.goto(B+'prototipo/etapa5.html');await p.waitForFunction(()=>!document.getElementById('start').disabled);ok('La etapa 5 abre sin aviso',!await gate(p));
   ok('La etapa 5 propone a Tobi',await p.getAttribute('.hero[data-hero=tobi]','aria-pressed')==='true');
   // Avance en orden: cada etapa terminada abre la siguiente y suma a la campaña principal.
   for(const n of [5,6,7,8]){await p.goto(B+`prototipo/etapa${n}.html`);await p.waitForLoadState('load');ok(`La etapa ${n} abre sin aviso`,!await gate(p));
    await p.evaluate(n=>Magdaleno.aventura.complete(n,'tobi'),n);ok(`La campaña registra la etapa ${n}`,(await store(p,CAMP)).completed===n);}
   ok('Repetir una etapa no duplica el registro',await p.evaluate(()=>{Magdaleno.aventura.complete(6,'tobi');const r=JSON.parse(localStorage.getItem('magdaleno_aventura_v1'));return r.completed.join()==='5,6,7,8'&&JSON.parse(localStorage.getItem('magdaleno_campaign_v1')).completed===8;}));
   await p.goto(B+'index.html?qa=1');await p.waitForFunction(()=>window.Magdaleno?.state==='title');ok('El menú marca la campaña completa',/OCHO ETAPAS/.test(await p.textContent('[data-campaign-status]')));
   ok('Las ocho etapas quedan con ✓',await p.evaluate(()=>[...document.querySelectorAll('.campaign-nav a')].every(a=>a.textContent.includes('✓'))));
   // El final de la etapa 4 apunta a la etapa 5 con el protagonista.
   await p.goto(B+'etapa4.html?qa=1');await p.waitForFunction(()=>window.Etapa4?.loaded);ok('La etapa 4 enlaza la etapa 5',await p.evaluate(()=>Magdaleno.campaign.href(5,'pallo'))==='prototipo/etapa5.html?hero=pallo'&&/prototipo\/etapa5\.html/.test(await p.getAttribute('#e4-formula','href')));
   await c.close();}
  // 2. Partida nueva: la etapa 5 está bloqueada y no se registra nada por abrir la página.
  {const {c,p}=await fresh();await p.evaluate(()=>localStorage.clear());await p.goto(B+'prototipo/etapa5.html');await p.waitForSelector('#aventura-gate');ok('Sin la etapa 4, la 5 está bloqueada',await gate(p));
   ok('El aviso de una partida nueva lleva a la etapa 1',/\.\.\/index\.html/.test(await p.getAttribute('#aventura-gate a.primary','href')));ok('Abrir una etapa bloqueada no guarda progreso',await store(p,CAMP)===null);
   // El aviso cabe en un teléfono.
   await p.setViewportSize({width:320,height:740});const fit=await p.locator('#aventura-gate a.primary').evaluate(el=>{const r=el.getBoundingClientRect();return r.height>=44&&r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;});ok('El aviso cabe en 320 × 740',fit);await c.close();}
  // 3. Revisión libre: abre cualquier etapa y no registra progreso.
  {const {c,p}=await fresh();await p.evaluate(()=>localStorage.clear());await p.goto(B+'prototipo/etapa8.html?libre=1');await p.waitForLoadState('load');ok('?libre=1 abre la etapa 8 sin aviso',!await gate(p));
   await p.evaluate(()=>Magdaleno.aventura.complete(8,'pulga'));ok('?libre=1 no guarda progreso',await store(p,CAMP)===null&&await store(p,AV)===null);
   ok('Los enlaces internos conservan la revisión libre',await p.evaluate(()=>Magdaleno.aventura.href('etapa8.html','pulga'))==='etapa8.html?hero=pulga&libre=1');
   if(hub){await p.goto(B+'prototipo/index.html');const hubs=await p.evaluate(()=>[...document.querySelectorAll('a.play')].map(a=>a.getAttribute('href')));ok('El índice de prototipos abre en revisión libre',hubs.length===4&&hubs.every(h=>/\?libre=1$/.test(h)));}await c.close();}
  // 4. Migración: partidas de prototipos jugadas antes de la integración (etapas 5 y 6 ya terminadas).
  {const {c,p}=await fresh();await p.evaluate(([a,b])=>{localStorage.clear();localStorage.setItem(a,JSON.stringify({version:1,completed:4,hero:'ruzio'}));localStorage.setItem(b,JSON.stringify({version:1,completed:[5,6],hero:'ruzio'}));},[CAMP,AV]);
   await p.goto(B+'prototipo/etapa7.html');await p.waitForLoadState('load');ok('Con 5 y 6 terminadas en los prototipos, la 7 abre',!await gate(p));ok('La campaña principal se pone al día',(await store(p,CAMP)).completed===6);
   // Datos inválidos: se ignoran sin romper la página.
   await p.evaluate(([a,b])=>{sessionStorage.clear();localStorage.setItem(a,'{malo');localStorage.setItem(b,JSON.stringify({version:1,completed:['x',99]}));},[CAMP,AV]);await p.goto(B+'prototipo/etapa6.html');await p.waitForSelector('#aventura-gate');ok('Datos inválidos: se trata como partida nueva',await gate(p));await c.close();}
  // 5. Ningún enlace sin destino en los menús y finales.
  {const {c,p}=await fresh();const pages=['index.html','etapa2.html','etapa3.html','etapa4.html',...(hub?['prototipo/index.html']:[]),'prototipo/etapa5.html','prototipo/etapa6.html','prototipo/etapa7.html','prototipo/etapa8.html'];const seen=new Set(),bad=[];
   for(const pg of pages){await p.goto(B+pg+(pg.includes('prototipo/etapa')?'?libre=1':''));await p.waitForLoadState('load');await p.waitForTimeout(300);
    const links=await p.evaluate(()=>[...document.querySelectorAll('a[href]')].map(a=>a.href).filter(h=>h.startsWith(location.origin)));for(const h of links){const u=h.split('#')[0].split('?')[0];if(seen.has(u))continue;if(!hub&&/\/prototipo\/(index|etapa9)\.html$/.test(u))continue;/* Enlaces solo locales: ocultos en el sitio publicado (aventura-produccion-check). */seen.add(u);const r=await p.request.get(u);if(r.status()!==200)bad.push(pg+' → '+u+' ('+r.status()+')');}}
   ok('Sin enlaces rotos ('+seen.size+' destinos revisados)',bad.length===0||console.log(bad));await c.close();}
  // 6. Fuera del servidor local (como en el sitio publicado) la campaña tiene las ocho etapas, pero nunca la etapa secreta.
  {const b2=await chromium.launch({args:['--host-resolver-rules=MAP publicado.test 127.0.0.1']});const c=await b2.newContext();const p=await c.newPage();const port=new URL(B).port;const P='http://publicado.test:'+port+'/';
   await p.goto(P+'index.html?qa=1');await p.evaluate(()=>{localStorage.clear();localStorage.setItem('magdaleno_campaign_v1',JSON.stringify({version:1,completed:4,hero:'pulga'}));localStorage.setItem('magdaleno_secreto_v1',JSON.stringify({version:1,unlocked:true,seen:false}));});await p.reload();await p.waitForFunction(()=>window.Magdaleno?.state==='title');
   const r=await p.evaluate(()=>({nav:document.querySelectorAll('.campaign-nav a').length,status:document.querySelector('[data-campaign-status]').textContent,stage5:document.querySelector('.campaign-nav a[data-stage="5"]')?.getAttribute('href')||'',secret:document.querySelectorAll('a[data-secret]').length,last:Magdaleno.campaign.last}));
   ok('Fuera de local: ocho etapas en el menú',r.nav===8&&r.last===8);ok('Fuera de local: estado 4/8',/4\/8/.test(r.status));ok('Fuera de local: la etapa 5 queda disponible',/prototipo\/etapa5\.html\?hero=pulga/.test(r.stage5));ok('Fuera de local: sin etapa secreta aunque esté desbloqueada',r.secret===0);
   await p.goto(P+'etapa4.html?qa=1');await p.waitForFunction(()=>window.Etapa4?.loaded);ok('Fuera de local: el final de la etapa 4 sigue a la etapa 5',await p.evaluate(()=>Magdaleno.campaign.last>=5&&Magdaleno.campaign.href(5,'pulga')==='prototipo/etapa5.html?hero=pulga'));
   await b2.close();}
  ok('Sin errores en consola',errors.length===0||console.log(errors));
  console.log(JSON.stringify({status:'passed',checks:checks.length},null,1));
 }catch(e){console.error(e.message);console.log('Pasaron antes del fallo:',checks.length);process.exitCode=1;}finally{await browser.close();}
})();

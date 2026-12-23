/* Peso de las etapas 5, 7 y 8: cuánto baja la primera partida y que nada de eso falte al publicar.
 * - Etapa 5: hasta quedar nadando, con las láminas de los cinco amigos hacia los dos lados.
 * - Etapa 7: con el equipo sorteado y, en el peor caso, después de probar a los cinco protagonistas.
 * - Etapa 8: hasta quedar jugando en la bodega.
 * - Todo lo descargado está en las listas de sw.js y en el paquete de publicación, y las láminas PNG originales no se piden.
 * - Red lenta: si faltan láminas al terminar la conversación, la partida espera; nunca parte con luchadores sin su lámina.
 *   En la espera se puede volver al menú, y si se cambió de aplicación o se giró el teléfono, la pelea parte en pausa.
 * - Una descarga que falla una vez se repite sola, en las tres etapas.
 * - Sin conexión después de una visita al menú: se puede elegir a otro amigo y jugar las tres etapas.
 * Uso: node tools/peso-check.cjs */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('./browser.cjs'),prime=require('./campaign-fixture.cjs'),aventura=require('./aventura-archivos.cjs');
const root=path.resolve(__dirname,'..'),base=process.env.MAGDALENO_TEST_URL||'http://127.0.0.1:4173',KB=1024;
// Topes con holgura sobre lo medido el 22-12-2026.
const MAX={etapa5:.5*KB*KB,archivos5:32,etapa7:2*KB*KB,etapa7Cinco:2.7*KB*KB,etapa8:.9*KB*KB,archivos7:52,archivos8:44};
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8'),lista=new Set([...sw.matchAll(/'\.\/([^']+)'/g)].map(m=>m[1])),paquete=new Set(aventura());
const phone={viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1};
(async()=>{const browser=await chromium.launch({headless:true,channel:'chrome'}),errors=[],result={};
 const abrir=async()=>{const context=await browser.newContext(phone),page=await context.newPage(),files=new Map(),jobs=[];await prime(page,8);page.on('pageerror',e=>errors.push(e.message));
  // Los espejos de nado se arman en memoria (blob:): no son descargas.
  page.on('response',r=>{if(r.url().startsWith('blob:'))return;const f=new URL(r.url()).pathname.slice(1);if(r.status()>=400)errors.push(r.status()+' '+f);else if(!r.fromServiceWorker())jobs.push(r.body().then(b=>files.set(f,b.length)).catch(()=>{}));});
  return{context,page,files,total:async()=>{await Promise.all(jobs);return[...files.values()].reduce((a,b)=>a+b,0);}};};
 const listo=page=>page.waitForFunction(()=>!document.getElementById('start').disabled,null,{timeout:60000});
 const modo=(page,n)=>page.evaluate(n=>window['etapa'+n+'QA'].snapshot().mode,n);
 const jugar=async(page,n)=>{await page.locator('#start').click();await page.evaluate(n=>{const q=window['etapa'+n+'QA'];for(let i=0;i<60&&q.snapshot().mode==='dialog';i++)q.advance();},n);await page.waitForFunction(n=>window['etapa'+n+'QA'].snapshot().mode==='play',n,{timeout:60000});};
 // Los tres que pelean tienen sus láminas de combate, marcha y remate (no el cuerpo articulado de respaldo).
 const equipo=page=>page.evaluate(()=>{const s=etapa7QA.state(),ids=[s.hero,...s.supportIds],c=document.createElement('canvas');c.width=c.height=400;const g=c.getContext('2d',{willReadFrequently:true}),a={vx:0,vy:0,hurt:0,attackAge:-1,ultAge:-1,special:0,walkPhase:0};
  const pinta=(id,x)=>{g.clearRect(0,0,400,400);g.save();g.translate(200,300);const ok=Etapa7Sprites.draw(g,id,1,0,160,{...a,...x});g.restore();const d=g.getImageData(0,0,400,400).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return ok&&n>3000?c.toDataURL():'';};
  return ids.map(id=>{const v=[pinta(id,{}),pinta(id,{vx:99}),pinta(id,{ultAge:.05})];return{id,ok:v.every(Boolean)&&new Set(v).size===3};});});
 // Los cinco nadadores se dibujan con su lámina, y el lado izquierdo es el espejo del derecho.
 const nado=page=>page.evaluate(()=>['marcelo','ruzio','pulga','tobi','pallo'].map(id=>{const lado=dir=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d',{willReadFrequently:true});g.scale(2,2);if(!MagdalenoSwim.draw(g,id,32,32,0,dir,100))return null;return g.getImageData(0,0,128,128).data;},a=lado(1),b=lado(-1);if(!a||!b)return{id,ok:false};let n=0,mal=0;for(let y=0;y<128;y++)for(let x=0;x<128;x++){const i=(y*128+x)*4,j=(y*128+127-x)*4;if(a[i+3])n++;for(let q=0;q<4;q++)if(a[i+q]!==b[j+q])mal++;}return{id,ok:n>500&&!mal,n,mal};}));
 const publicado=(files,n)=>{for(const f of files.keys()){assert(lista.has(f),`Etapa ${n}: ${f} no está en sw.js (node tools/aventura-sw.cjs).`);assert(!f.startsWith('prototipo/')||paquete.has(f),`Etapa ${n}: ${f} no entra al paquete.`);
  assert(!/(laminas|sprites)\/.*_(derecha|izquierda)/.test(f),`Etapa ${n}: se descarga el PNG original ${f}.`);}};
 try{
  {const{context,page,files,total}=await abrir();await page.goto(base+'/prototipo/etapa5.html?qa=1');await listo(page);await jugar(page,5);const n5=await nado(page);assert(n5.every(t=>t.ok),'Falta una lámina de nado: '+JSON.stringify(n5));await page.waitForTimeout(400);const bytes=await total();
   publicado(files,5);assert(bytes<=MAX.etapa5,`La etapa 5 baja ${(bytes/KB/KB).toFixed(2)} MB.`);assert(files.size<=MAX.archivos5,'La etapa 5 pide '+files.size+' archivos.');result.etapa5={mb:+(bytes/KB/KB).toFixed(2),archivos:files.size};await context.close();}
  {const{context,page,files,total}=await abrir();await page.goto(base+'/prototipo/etapa7.html?qa=1');await listo(page);await jugar(page,7);
   const team=await equipo(page);assert(team.every(t=>t.ok),'Falta una lámina de un luchador: '+JSON.stringify(team));await page.waitForTimeout(400);const bytes=await total(),n=files.size;
   const combate=[...files.keys()].filter(f=>f.includes('combate-assets-v1/laminas/')).map(f=>path.basename(f,'.webp')).sort();assert.deepEqual(combate,team.map(t=>t.id).sort(),'Se bajan láminas de combate de quien no pelea.');
   publicado(files,7);assert(bytes<=MAX.etapa7,`La etapa 7 baja ${(bytes/KB/KB).toFixed(2)} MB en la primera partida.`);assert(n<=MAX.archivos7,'La etapa 7 pide '+n+' archivos.');
   for(const id of ['marcelo','ruzio','pulga','tobi','pallo']){await page.evaluate(id=>{etapa7QA.pause();document.getElementById('menu').click();document.querySelector(`[data-hero="${id}"]`).click();},id);await jugar(page,7);assert((await equipo(page)).every(t=>t.ok),'Al cambiar a '+id+' falta una lámina.');}
   const cinco=await total();publicado(files,7);assert(cinco<=MAX.etapa7Cinco,`La etapa 7 completa baja ${(cinco/KB/KB).toFixed(2)} MB.`);result.etapa7={mb:+(bytes/KB/KB).toFixed(2),archivos:n,conLosCincoMB:+(cinco/KB/KB).toFixed(2)};await context.close();}
  {const{context,page,files,total}=await abrir();await page.goto(base+'/prototipo/etapa8.html?qa=1');await listo(page);await jugar(page,8);await page.waitForTimeout(400);const bytes=await total();
   publicado(files,8);assert(bytes<=MAX.etapa8,`La etapa 8 baja ${(bytes/KB/KB).toFixed(2)} MB.`);assert(files.size<=MAX.archivos8,'La etapa 8 pide '+files.size+' archivos.');result.etapa8={mb:+(bytes/KB/KB).toFixed(2),archivos:files.size};await context.close();}
  // Red lenta: las láminas del equipo quedan retenidas hasta que se sueltan.
  {const{context,page}=await abrir();let soltar;const puerta=new Promise(r=>{soltar=r;});await page.route(/laminas\/(marcelo|ruzio|pulga|tobi|pallo)[^/]*\.webp$/,async r=>{await puerta;await r.continue().catch(()=>{});});
   await page.goto(base+'/prototipo/etapa7.html?qa=1');await listo(page);await page.locator('#start').click();assert.equal(await modo(page,7),'dialog','La conversación debe partir sin esperar las láminas.');
   await page.evaluate(()=>{for(let i=0;i<60&&etapa7QA.snapshot().mode==='dialog';i++)etapa7QA.advance();});await page.waitForTimeout(500);
   const espera=await page.evaluate(()=>({mode:etapa7QA.snapshot().mode,time:etapa7QA.state().time,aviso:document.getElementById('wait').hidden?'':document.getElementById('wait-line').textContent}));
   assert.equal(espera.mode,'loading','La partida empezó sin las láminas.');assert(espera.aviso,'La espera no avisa nada.');assert.equal(espera.time,0,'La pelea avanza mientras se espera.');
   // Volver al menú corta la espera, y al entrar de nuevo se espera otra vez.
   const esperar=async()=>{await page.evaluate(()=>{for(let i=0;i<60&&etapa7QA.snapshot().mode==='dialog';i++)etapa7QA.advance();});await page.waitForTimeout(700);assert(await page.locator('#wait-menu').isVisible(),'La espera no ofrece volver al menú.');};
   await page.waitForTimeout(300);await page.locator('#wait-menu').tap();assert.equal(await modo(page,7),'title','No se puede volver al menú durante la espera.');assert(await page.locator('#wait').isHidden());await page.locator('#start').click();await esperar();
   soltar();await page.waitForFunction(()=>etapa7QA.snapshot().mode==='play',null,{timeout:30000});assert((await equipo(page)).every(t=>t.ok),'Con red lenta falta una lámina.');result.redLenta=espera.aviso;await context.close();}
  // Cambiar de aplicación o girar durante la espera: la pelea parte en pausa, sin avanzar.
  for(const [caso,corte]of [['otra aplicación',p=>p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));dispatchEvent(new Event('blur'));delete document.hidden;})],['giro',p=>p.setViewportSize({width:844,height:390})]]){
   const{context,page}=await abrir();let soltar;const puerta=new Promise(r=>{soltar=r;});await page.route(/laminas\/(marcelo|ruzio|pulga|tobi|pallo)[^/]*\.webp$/,async r=>{await puerta;await r.continue().catch(()=>{});});
   await page.goto(base+'/prototipo/etapa7.html?qa=1');await listo(page);await page.locator('#start').click();await page.evaluate(()=>{for(let i=0;i<60&&etapa7QA.snapshot().mode==='dialog';i++)etapa7QA.advance();});assert.equal(await modo(page,7),'loading');
   await corte(page);await page.waitForTimeout(200);soltar();await page.waitForFunction(()=>etapa7QA.snapshot().mode!=='loading',null,{timeout:30000});await page.waitForTimeout(500);const q=await page.evaluate(()=>({mode:etapa7QA.snapshot().mode,time:etapa7QA.state().time,pausa:!document.getElementById('paused').hidden}));
   assert.deepEqual(q,{mode:'paused',time:0,pausa:true},'Espera con '+caso+': '+JSON.stringify(q));await page.locator('#resume').click();assert.equal(await modo(page,7),'play');await context.close();}
  result.esperaPausada=true;
  // Una lámina que falla una vez se vuelve a pedir sola.
  {const context=await browser.newContext(phone),page=await context.newPage();await prime(page,8);const caidas=new Set();await page.route(/laminas\/nado_.*\.webp$/,r=>{const u=r.request().url();if(caidas.has(u))return r.continue();caidas.add(u);return r.abort();});
   await page.goto(base+'/prototipo/etapa5.html?qa=1');await listo(page);assert.equal(caidas.size,5);assert((await nado(page)).every(t=>t.ok),'Una descarga caída deja a un nadador sin lámina.');await context.close();}
  {const context=await browser.newContext(phone),page=await context.newPage();await prime(page,8);const caidas=new Set();await page.route(/combate-assets-v1\/laminas\/.*\.webp$/,r=>{const u=r.request().url();if(caidas.has(u))return r.continue();caidas.add(u);return r.abort();});
   await page.goto(base+'/prototipo/etapa7.html?qa=1');await listo(page);await jugar(page,7);assert(caidas.size>=3);assert((await equipo(page)).every(t=>t.ok),'Una descarga caída deja a un luchador sin lámina.');await context.close();}
  {const context=await browser.newContext(phone),page=await context.newPage();await prime(page,8);let caidas=0;await page.route(/assets\/.*emo\.webp$|rivales?\/emo[^/]*\.webp$|emo[^/]*\.webp$/,r=>caidas++?r.continue():r.abort());
   await page.goto(base+'/prototipo/etapa8.html?qa=1');await listo(page);assert(caidas>=2,'No se probó el reintento de la etapa 8.');await jugar(page,8);result.reintento=true;await context.close();}
  // Sin conexión: el menú guarda las etapas en segundo plano; después se juega con otro amigo sin red.
  {const{context,page}=await abrir();await page.goto(base+'/index.html');await page.evaluate(()=>navigator.serviceWorker.ready);
   // Se consulta con evaluate, que sí espera la promesa (waitForFunction la daría por cierta).
   for(const fin=Date.now()+60000;;){if(await page.evaluate(async()=>{let t=0;for(const k of await caches.keys())t+=(await (await caches.open(k)).keys()).filter(r=>r.url.includes('/prototipo/')).length;return t;})>=paquete.size)break;assert(Date.now()<fin,'El menú no terminó de guardar las etapas 5 a 8.');await page.waitForTimeout(200);}
   await page.reload();await page.waitForFunction(()=>!!navigator.serviceWorker.controller);await context.setOffline(true);
   await page.goto(base+'/prototipo/etapa7.html?qa=1');await listo(page);await page.locator('[data-hero="pallo"]').click();await jugar(page,7);assert((await equipo(page)).every(t=>t.ok),'Sin conexión falta una lámina.');
   await page.goto(base+'/prototipo/etapa8.html?qa=1');await listo(page);await jugar(page,8);
   await page.goto(base+'/prototipo/etapa5.html?qa=1');await listo(page);await page.locator('[data-hero="tobi"]').click();await jugar(page,5);assert((await nado(page)).every(t=>t.ok),'Sin conexión falta una lámina de nado.');result.sinConexion=true;await context.close();}
  assert.deepEqual(errors,[]);console.log(JSON.stringify(result));
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});

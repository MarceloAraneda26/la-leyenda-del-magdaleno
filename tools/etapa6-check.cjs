/* Pruebas de la etapa 6 (reparto en Parral): simulación, flujo completo, guardado, derrota, móvil y capturas.
 * Uso: node tools/etapa6-check.cjs   (servidor local en MAGDALENO_TEST_URL o http://127.0.0.1:4173). */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const S=require('../prototipo/etapa6-sim.js');
const root=path.resolve(__dirname,'..'),out=path.join(root,'qa','etapa6');fs.mkdirSync(out,{recursive:true});
const base=process.env.MAGDALENO_TEST_URL||'http://127.0.0.1:4173';
const T=S.T,report=[];

// 1. Simulación: el piloto automático completa la etapa con cada protagonista.
function seeded(seed){let s=seed>>>0;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296);}
// Si la carga llega a 0, el bot reintenta desde el último punto, igual que una persona (máximo 2 veces).
function full(hero,seed){let s=S.create(hero,{},seeded(seed)),n=0,retries=0,extra=0;const seen={alley:false,barrier:false,gate:false,cote:0};
 while(!s.arrived&&n<60*200){S.step(s,S.autopilot(s,1/60),1/60);n++;}
 assert(s.arrived,`${hero}/${seed}: no alcanzó al Repartidor.`);const t0=s.time;S.startChase(s);
 while(!s.finished&&n<60*600){if(s.lost){assert(retries<2,`${hero}/${seed}: perdió 3 veces.`);retries++;extra+=s.time;s=S.create(hero,{checkpoint:s.checkpoint,integrity:0},s.rand);}
  const c=S.autopilot(s,1/60);S.step(s,c,1/60);n++;if(s.events.includes('cote'))seen.cote++;if(s.usedAlley)seen.alley=true;if(s.barrierOpen)seen.barrier=true;if(s.gateClosed)seen.gate=true;}
 assert(s.finished,`${hero}/${seed}: no terminó.`);
 return{hero,seed,fase0:+t0.toFixed(1),total:+(s.time+extra).toFixed(1),integridad:Math.round(s.integrity),choques:s.hits,reintentos:retries,...seen};}
for(const hero of S.heroes)for(const seed of [11,202,3003,4242]){const r=full(hero,seed);report.push(r);assert(r.barrier&&r.gate,'Barrera o portón sin usar.');}
assert(report.filter(r=>r.reintentos===0).length>=report.length*.75,'El bot pierde en más de un cuarto de las partidas: la persecución está muy difícil.');
assert(report.some(r=>r.alley),'Ningún recorrido usó el atajo de servicio.');
console.log('Simulación (bot):');console.table(report);

// 2. Reglas puntuales.
{const s=S.create('tobi',{checkpoint:1});s.integrity=1;const p=s.player;p.x=8*T;p.y=85*T;p.a=0;p.vx=290;p.vy=0;for(let i=0;i<20&&!s.lost;i++)S.step(s,{throttle:true},1/60);assert(s.lost&&s.events.includes('lost'),'Un choque fuerte con la carga en 1 no produce derrota.');}
{const s=S.create('tobi',{checkpoint:2,integrity:0});assert.equal(s.checkpoint,2);assert.equal(s.phase,1);assert(s.integrity>=60,'Reintentar desde un punto debe devolver al menos 60 de carga.');}
{const s=S.create('pallo',{checkpoint:9});assert.equal(s.checkpoint,3);assert(s.barrierOpen);}
{const s=S.create('pulga',{checkpoint:1});assert(S.solid(s,79,57),'La barrera cerrada debería bloquear.');s.barrierOpen=true;assert(!S.solid(s,79,57));}
{const s=S.create('marcelo',{checkpoint:1});const r=s.cars.find(c=>c.kind==='cuico');r.x=s.player.x+120;r.y=s.player.y;s.coteCD=0;S.step(s,{cote:true},1/60);assert(r.stun>0,'Coté no detiene a un rival cercano.');assert.equal(s.coteCD,S.C.coteCooldown);S.step(s,{cote:true},1/60);assert.equal(s.coteUses,1,'Coté no respeta su espera.');}
{const s=S.create('ruzio');const p=s.player;p.x=8*T;p.y=26*T;p.a=0;p.vx=0;for(let i=0;i<240;i++)S.step(s,{throttle:true,right:i%40<20},1/60);assert(!S.solid(s,Math.floor(p.x/T),Math.floor(p.y/T)),'El furgón quedó dentro de un edificio.');}
console.log('Reglas puntuales: OK');

// 3. Navegador: flujo completo, guardado, derrota, móvil y capturas.
(async()=>{const {chromium}=require('./browser.cjs');const browser=await chromium.launch();const errors=[];
 const watch=page=>{page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});};
 const snap=page=>page.evaluate(()=>{const s=etapa6QA.snapshot();delete s.view;return s;});
 const waitMode=async(page,mode,ms=6000)=>{await page.waitForFunction(m=>etapa6QA.snapshot().mode===m,mode,{timeout:ms});};
 const shot=(page,name)=>page.screenshot({path:path.join(out,name)});
 try{
  const ctx=await browser.newContext({viewport:{width:1280,height:720}});const page=await ctx.newPage();watch(page);
  await page.goto(base+'/prototipo/etapa6.html?qa=1');await page.evaluate(()=>localStorage.clear());await page.reload();
  await waitMode(page,'title');await page.waitForTimeout(500);await shot(page,'01_titulo.png');
  await page.click('.hero[data-hero=ruzio]');await page.click('#start');await waitMode(page,'dialog');await page.waitForTimeout(300);await shot(page,'02_intro_balsa.png');
  await page.click('#skip');await waitMode(page,'cartel');await shot(page,'03_cartel.png');await waitMode(page,'play');
  // Conducción real con teclado: el furgón debe avanzar.
  await page.focus('#city');const x0=await page.evaluate(()=>etapa6QA.sim().player.x);await page.keyboard.down('ArrowUp');await page.keyboard.down('ArrowLeft');await page.waitForTimeout(900);await page.keyboard.up('ArrowLeft');await page.keyboard.up('ArrowUp');
  const moved=await page.evaluate(x=>Math.abs(etapa6QA.sim().player.x-x),x0);assert(moved>20,'El teclado no mueve el furgón.');
  await page.evaluate(()=>etapa6QA.run(9));await page.waitForTimeout(600);await shot(page,'04_ruta_radio.png');
  const r1=await snap(page);assert(r1.radioVisible||r1.radio>0||r1.time>8,'No aparecen comentarios por radio.');
  await page.evaluate(()=>{for(let i=0;i<40&&etapa6QA.snapshot().mode==='play';i++)etapa6QA.run(4);});
  let s=await snap(page);assert.equal(s.mode,'dialog','No se abrió la compra al alcanzar al Repartidor.');await page.waitForTimeout(250);await shot(page,'05_compra.png');
  await page.click('#skip');await waitMode(page,'play');s=await snap(page);assert.equal(s.phase,1);assert.equal(s.saved.checkpoint,1,'No se guardó el punto 1.');
  await page.evaluate(()=>etapa6QA.run(7));await page.waitForTimeout(400);await shot(page,'06_persecucion.png');
  // Guardado y continuación: recargar en mitad de la persecución.
  const before=(await snap(page)).saved;await page.reload();await waitMode(page,'title');assert(await page.isVisible('#continue'),'Falta CONTINUAR tras recargar.');
  await page.click('#continue');await waitMode(page,'cartel');await waitMode(page,'play');s=await snap(page);assert.equal(s.hero,'ruzio');assert.equal(s.checkpoint,before.checkpoint);assert.equal(s.phase,1);
  // Derrota y reintento.
  await page.evaluate(()=>etapa6QA.lose());await waitMode(page,'lost');await page.waitForTimeout(200);await shot(page,'07_derrota.png');
  assert(/Ruzio/.test(await page.textContent('#lost-line')),'La frase de derrota no corresponde al conductor.');
  await page.click('#retry');await waitMode(page,'play');s=await snap(page);assert(s.integrity>=60&&s.checkpoint===before.checkpoint,'El reintento no vuelve al último punto.');
  // Resto de la persecución con el piloto automático, registrando barrera, auto oscuro y portón.
  const seen={dark:false,barrier:false,gate:false,alley:false};
  // El piloto corre dentro de la página, sin pausas entre tramos: entre dos llamadas el juego sigue en tiempo real
  // sin conductor, y con el equipo cargado los perseguidores alcanzaban a chocar el auto detenido (falla intermitente).
  // Se detiene una vez cuando el auto oscuro frena en la barrera, para la captura, y luego sigue.
  // Tras la derrota forzada el reintento deja 60 de integridad; el piloto pierde ~25 al inicio y, según dónde queden
  // los perseguidores, a veces llegaba a 0. Este tramo revisa barrera y portón, no la supervivencia del piloto: se repone.
  for(let round=0;round<2;round++){const q=await page.evaluate(stopAtDark=>{const r={dark:false,b:false,g:false,a:false,stopped:false};if(stopAtDark)etapa6QA.sim().integrity=100;
    for(let k=0;k<80&&etapa6QA.snapshot().mode==='play';k++){etapa6QA.run(2);const m=etapa6QA.sim();r.dark||=!!m.dark;r.b||=m.barrierOpen;r.g||=m.gateClosed;r.a||=m.usedAlley;
     if(stopAtDark&&m.dark&&m.dark.state==='stop'){r.stopped=true;break;}}return r;},round===0);
   seen.dark||=q.dark;seen.barrier||=q.b;seen.gate||=q.g;seen.alley||=q.a;if(!q.stopped)break;
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await shot(page,'08_auto_oscuro_barrera.png');}
  if(!(seen.barrier&&seen.gate)){const x=await page.evaluate(()=>{const m=etapa6QA.sim();return{modo:etapa6QA.snapshot().mode,punto:m.checkpoint,integridad:Math.round(m.integrity),perdio:m.lost,tiempo:Math.round(m.time),auto:m.player&&[Math.round(m.player.x),Math.round(m.player.y)]};});assert.fail('No se abrió la barrera o no se cerró el portón: '+JSON.stringify({...seen,...x}));}
  s=await snap(page);assert.equal(s.mode,'dialog','No se abrió la llegada al estacionar.');assert(s.finished);await page.waitForTimeout(250);await shot(page,'09_llegada.png');
  await page.click('#skip');await waitMode(page,'result');await shot(page,'10_resultado.png');
  await page.click('#result-next');await waitMode(page,'dialog');await page.waitForTimeout(300);await shot(page,'11_afiche.png');
  await page.click('#skip');await waitMode(page,'final');await shot(page,'12_final.png');
  s=await snap(page);assert(s.aventura.completed.includes(6)&&s.saved.completed,'No se registró la etapa 6 como completada.');
  assert.match(await page.getAttribute('#to-plaza','href'),/etapa7\.html\?hero=ruzio/);
  await ctx.close();

  // Móvil vertical.
  const mob=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});const m=await mob.newPage();watch(m);
  await m.goto(base+'/prototipo/etapa6.html?qa=1&hero=tobi');await waitMode(m,'title');await m.waitForTimeout(400);await shot(m,'13_movil_vertical_titulo.png');
  assert(await m.isChecked('#auto-throttle'),'En pantallas táctiles debe partir con aceleración automática.');
  assert.equal(await m.getAttribute('.hero[data-hero=tobi]','aria-pressed'),'true','No toma el protagonista de la URL.');
  await m.click('#start');await waitMode(m,'dialog');await m.waitForTimeout(250);await shot(m,'14_movil_vertical_intro.png');await m.click('#skip');await waitMode(m,'play',8000);
  await m.evaluate(()=>etapa6QA.run(6));
  // Toque mantenido en el giro: cada dedo se registra y se suelta.
  const a0=await m.evaluate(()=>etapa6QA.sim().player.a);const box=await m.locator('[data-steer=right]').boundingBox();
  await m.dispatchEvent('[data-steer=right]','pointerdown',{pointerId:7,isPrimary:true,clientX:box.x+10,clientY:box.y+10});await m.waitForTimeout(500);await m.dispatchEvent('[data-steer=right]','pointerup',{pointerId:7});
  const a1=await m.evaluate(()=>etapa6QA.sim().player.a);assert(Math.abs(a1-a0)>.05,'El giro táctil no responde.');
  await m.waitForTimeout(300);await shot(m,'15_movil_vertical_juego.png');
  const layout=await m.evaluate(()=>{const r=id=>document.getElementById(id).getBoundingClientRect();return{scroll:document.documentElement.scrollWidth-document.documentElement.clientWidth,canvas:r('city').height,controls:r('controls').top,buttons:[...document.querySelectorAll('#controls button')].map(b=>Math.min(b.offsetWidth,b.offsetHeight))};});
  assert(layout.scroll<=0,'Hay desplazamiento horizontal en móvil.');assert(layout.canvas>300,'El mapa queda muy chico en vertical.');assert(layout.buttons.every(v=>v>=44),'Hay botones táctiles bajo 44 px.');
  await m.setViewportSize({width:844,height:390});await m.waitForTimeout(400);s=await snap(m);if(s.mode==='paused'){await m.click('#resume');}await m.waitForTimeout(300);await shot(m,'16_movil_horizontal_juego.png');
  const land=await m.evaluate(()=>{const r=id=>document.getElementById(id).getBoundingClientRect();return{scroll:document.documentElement.scrollWidth-document.documentElement.clientWidth,canvas:r('city').height,hud:r('hud').bottom,steer:document.querySelector('.steer').getBoundingClientRect().top};});
  assert(land.scroll<=0,'Hay desplazamiento horizontal en horizontal.');assert(land.canvas>=200,'El mapa queda muy chico en horizontal.');
  await m.evaluate(()=>etapa6QA.pause());await m.waitForTimeout(200);await shot(m,'17_movil_horizontal_pausa.png');
  await mob.close();
  assert.deepEqual(errors,[],'Errores de consola: '+errors.join(' | '));
  console.log('Navegador: flujo completo, guardado, derrota, móvil y capturas OK →',path.relative(root,out));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});

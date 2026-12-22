/* Pruebas de la etapa 8 (fórmula del caos): bodega, retos del enmascarado, epílogo, guardado, móvil y capturas.
 * Uso: node tools/etapa8-check.cjs   (servidor local en MAGDALENO_TEST_URL o http://127.0.0.1:4173). */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const S=require('../prototipo/etapa8-sim.js'),R=require('../prototipo/etapa8-retos.js');
const root=path.resolve(__dirname,'..'),out=path.join(root,'qa','etapa8');fs.mkdirSync(out,{recursive:true});
const base=process.env.MAGDALENO_TEST_URL||'http://127.0.0.1:4173';

// 1. Bodega: el piloto automático termina con cada protagonista (reintenta desde el punto de regreso, máximo 2 veces).
const report=[];
for(const hero of S.heroes){let s=S.create(hero),n=0,retries=0,extra=0;
 while(!s.finished&&n<60*400){if(s.lost){assert(retries<2,hero+': perdió 3 veces en la bodega.');retries++;extra+=s.time;const snap=s.snapshot;s=S.create(hero,{snapshot:snap});}
  S.step(s,S.autopilot(s,1/60,{phase:retries}),1/60);n++;}
 assert(s.finished,hero+': no llegó a la sala del fondo.');assert(s.keys.azul&&s.keys.roja&&s.keys.tiempo,hero+': terminó sin las tres llaves.');
 report.push({hero,tiempo:+(s.time+extra).toFixed(1),animo:Math.round(s.hp),mareados:s.stats.mareados,punteria:Math.round(s.stats.aciertos/Math.max(1,s.stats.disparos)*100)+'%',reintentos:retries});}
console.log('Bodega (bot, puntería perfecta; no mide la dificultad para una persona):');console.table(report);

// 2. Reglas puntuales de la bodega.
{const s=S.create('marcelo');assert(S.isDoor(S.tileAt(16,16))&&S.solid(s,16,16),'La puerta azul debe empezar cerrada.');s.player.x=15.4;s.player.y=16.5;s.player.a=0;for(let i=0;i<60;i++)S.step(s,{forward:1},1/60);assert(s.player.x<16,'Se cruzó la puerta azul sin llave.');assert(s.events.length>=0);}
{const s=S.create('ruzio');s.ammo=0;S.step(s,{fire:true},1/60);assert(s.events.includes('vacio'),'Sin fórmula no avisa el depósito vacío.');for(let i=0;i<60*4;i++)S.step(s,{},1/60);assert(s.ammo>0&&s.ammo<=50,'La fórmula no se recupera sola hasta la mitad.');}
{const s=S.create('pallo',{snapshot:{checkpoint:2}});assert.equal(s.checkpoint,2);assert(s.hp===100&&s.ammo>=70,'El punto de regreso debe devolver ánimo y fórmula.');assert(s.keys.azul&&s.keys.roja,'El punto 2 debe conservar las llaves.');}
{const s=S.create('tobi');s.coteCD=0;const f=s.foes[0];f.x=s.player.x+2;f.y=s.player.y;s.player.a=0;S.step(s,{cote:true},1/60);assert(s.events.includes('cote'),'Coté no responde.');S.step(s,{cote:true},1/60);assert(!s.events.includes('cote'),'Coté no respeta su espera.');}
console.log('Reglas de la bodega: OK');

// 3. Retos: cada uno se gana jugando bien, se pierde jugando mal y se puede repetir.
for(const id of R.ORDER){for(const how of ['auto','wrong','none']){const c=R.create(id,{seed:7});let n=0;while(c.state==='play'&&n<60*90){R.step(c,how==='auto'?R.auto(c):how==='wrong'?R.wrong(c):{},1/60);n++;}
  assert.equal(c.state,how==='auto'?'win':'fail',`${id}/${how}: terminó en ${c.state}.`);
  if(c.state==='fail'){const f=R.failReason(c);assert(f.why&&f.tip,id+': el fallo no explica el motivo ni da un consejo.');}}
 assert(R.INFO[id].name&&R.INFO[id].how,id+': falta nombre o explicación.');
 const st=R.INFO[id].steps;assert(st&&st.meta&&st.touch&&st.keys&&st.ojo,id+': falta la tarjeta «Cómo se juega» (meta, control táctil, teclado y trampa).');}
console.log('Retos (ganar, fallar y no jugar): OK');

// 4. Textos: el nombre del enmascarado no aparece antes de la revelación; el elixir es ficticio.
{const D=require('vm').runInNewContext(fs.readFileSync(path.join(root,'prototipo','etapa8-data.js'),'utf8')+';window.Etapa8Data',{window:{}});
 const before=JSON.stringify([D.prologo,D.radio,D.jefe,D.provoca,D.retos,D.victoria,D.epilogo,D.prueba,D.llega,D.ayudas]);assert(!/negroni/i.test(before),'El nombre del enmascarado aparece antes de la revelación.');
 assert(/negroni/i.test(JSON.stringify(D.revelacion)),'La revelación no nombra a Negroni.');
 const visible=['etapa8.html','etapa8-retos.js','etapa8-draw.js','etapa8-sim.js'].map(f=>fs.readFileSync(path.join(root,'prototipo',f),'utf8')).join('\n');assert(!/negroni/i.test(visible),'Un archivo de la bodega o de los retos nombra al enmascarado.');
 assert(/ficticia|no es enjuague/i.test(fs.readFileSync(path.join(root,'prototipo','etapa8.js'),'utf8')),'Falta aclarar que la esencia es ficticia.');
 assert(!/2014/.test(JSON.stringify(D)),'Hay rayas largas en los textos.');}
console.log('Textos: OK');

// 5. Navegador.
(async()=>{const {chromium}=require('./browser.cjs');const browser=await chromium.launch();const errors=[];
 const watch=page=>{page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});};
 const shot=(page,name)=>page.screenshot({path:path.join(out,name)});
 const snap=page=>page.evaluate(()=>etapa8QA.snapshot());const mode=async page=>(await snap(page)).mode;
 const waitMode=(page,m,ms=10000)=>page.waitForFunction(m=>etapa8QA.snapshot().mode===m,m,{timeout:ms});
 const dialogText=page=>page.evaluate(()=>document.getElementById('dialog').innerText);
 try{
  const ctx=await browser.newContext({viewport:{width:1280,height:720}});const page=await ctx.newPage();watch(page);
  await page.goto(base+'/prototipo/etapa8.html?qa=1');await page.evaluate(()=>localStorage.clear());await page.reload();await waitMode(page,'title');await page.waitForTimeout(400);await shot(page,'01_titulo.png');
  await page.click('.hero[data-hero=pulga]');await page.click('#start');await waitMode(page,'dialog');for(let i=0;i<5;i++)await page.click('#next');await page.waitForTimeout(250);await shot(page,'02_prologo_mezcla_fallida.png');
  let seen='';for(let i=0;i<20&&await mode(page)==='dialog';i++){seen+=await dialogText(page);await page.click('#next');}assert(!/negroni/i.test(seen),'El prólogo nombra al enmascarado.');
  await waitMode(page,'play');await page.waitForTimeout(400);await shot(page,'03_bodega.png');
  // Teclado real: avanzar y disparar.
  await page.focus('#game');const p0=await page.evaluate(()=>{const p=etapa8QA.sim().player;return[p.x,p.y];});await page.keyboard.down('KeyW');await page.keyboard.down('Space');await page.waitForTimeout(700);await page.keyboard.up('Space');await page.keyboard.up('KeyW');
  let s=await snap(page);const p1=await page.evaluate(()=>{const p=etapa8QA.sim().player;return[p.x,p.y];});assert(Math.hypot(p1[0]-p0[0],p1[1]-p0[1])>.3,'El teclado no mueve al protagonista.');assert(s.stats.disparos>0,'La barra espaciadora no dispara.');
  await shot(page,'04_disparo.png');
  for(let i=0;i<40&&(s=await snap(page)).checkpoint<1;i++)await page.evaluate(()=>etapa8QA.runA(1));assert(s.checkpoint>=1,'No llegó al primer punto de regreso.');await page.waitForTimeout(300);await shot(page,'05_salon_escenario.png');
  // Guardado y continuación.
  await page.reload();await waitMode(page,'title');assert(await page.isVisible('#continue'),'Falta CONTINUAR tras recargar.');await page.click('#continue');await waitMode(page,'play');s=await snap(page);assert(s.hero==='pulga'&&s.checkpoint>=1&&s.keys.azul,'No se recuperó la partida guardada.');
  // Derrota y reintento.
  await page.evaluate(()=>etapa8QA.lose());await waitMode(page,'lost');await shot(page,'06_sin_animo.png');await page.click('#retry');await waitMode(page,'play');s=await snap(page);assert(s.hp===100&&s.checkpoint>=1,'El reintento no vuelve al punto con ánimo completo.');
  // Pausa.
  await page.keyboard.press('Escape');await waitMode(page,'paused');await page.click('#resume');await waitMode(page,'play');
  for(let i=0;i<60&&await mode(page)==='play';i++)await page.evaluate(()=>etapa8QA.runA(2));s=await snap(page);assert.equal(s.part,'B','La bodega no termina en la sala del fondo.');
  await page.waitForTimeout(250);await shot(page,'07_enmascarado.png');
  // Campeonato: cada reto, con un fallo y reintento en el segundo.
  for(let r=0;r<5;r++){
   for(let i=0;i<20&&await mode(page)==='dialog';i++){seen+=await dialogText(page);await page.click('#next');}
   // Antes de cada reto: tarjeta «Cómo se juega» con demostración; espera a que el jugador esté listo.
   await waitMode(page,'howto');const hw=await page.evaluate(()=>({meta:document.getElementById('howto-meta').textContent,ojo:document.getElementById('howto-ojo').textContent,ctl:document.getElementById('howto-ctl').textContent,demo:document.getElementById('demo').getBoundingClientRect().width}));
   assert(hw.meta&&hw.ojo&&hw.ctl&&hw.demo>100,'La tarjeta «Cómo se juega» está incompleta en '+R.ORDER[r]);await page.waitForTimeout(r===2?1800:300);assert.equal(await mode(page),'howto','La tarjeta «Cómo se juega» no espera al jugador.');
   if(r===2)await shot(page,'08_como_se_juega_africano.png');await page.click('#reto-listo');
   await waitMode(page,'reto');s=await snap(page);assert.equal(s.reto.id,R.ORDER[r],'Orden de retos incorrecto.');
   const kind=R.INFO[R.ORDER[r]].kind;assert(await page.isVisible(`.reto-pad[data-kind=${kind}]`),'No se ve el control del reto '+R.ORDER[r]);
   await page.waitForTimeout(1500);await shot(page,`08_reto_${r+1}_${R.ORDER[r]}.png`);
   if(r===1){await page.evaluate(()=>etapa8QA.runB(40,'wrong'));await waitMode(page,'reto-fallo');assert(/errores|Acertaste/.test(await page.textContent('#fallo-why')),'El fallo no dice por qué se perdió.');await shot(page,'09_reto_fallido.png');await page.click('#reto-retry');await waitMode(page,'reto');s=await snap(page);assert.equal(s.reto.id,R.ORDER[1],'Reintentar no repite el mismo reto.');}
   await page.evaluate(()=>etapa8QA.runB(90,'auto'));await waitMode(page,'dialog');}
  assert(!/negroni/i.test(seen),'Se nombra al enmascarado antes del epílogo.');
  // Epílogo: el nombre aparece solo después del rostro.
  for(let i=0;i<60;i++){const m=await mode(page);if(m==='final')break;if(m==='dialog'){const t=await dialogText(page);if(/negroni/i.test(t)){assert(/LA JUNTA COMPLETA/.test(t),'Negroni aparece antes de la revelación.');if(!fs.existsSync(path.join(out,'12_negroni.png')))await shot(page,'12_negroni.png');}
     if(/ENTRADA/.test(t)&&!fs.existsSync(path.join(out,'11_llega.png')))await shot(page,'11_llega.png');if(/MEZCLA/.test(t)&&!fs.existsSync(path.join(out,'10_epilogo_mesa.png'))){await page.waitForTimeout(200);await shot(page,'10_epilogo_mesa.png');}await page.click('#next');}
   else if(m==='scene'){await page.waitForTimeout(1200);const n=(await snap(page));if(!fs.existsSync(path.join(out,'13_revelacion.png'))&&i>8)await shot(page,'13_revelacion.png');await page.evaluate(()=>etapa8QA.endScene());}
   else await page.waitForTimeout(400);}
  await waitMode(page,'final');await shot(page,'14_final.png');s=await snap(page);assert(s.saved.completed,'La etapa no queda completada.');assert(s.aventura.completed.includes(8),'El progreso de la aventura no registra la etapa 8.');
  assert(!await page.isVisible('#continue'),'CONTINUAR no debería mostrarse con la etapa terminada.');
  await ctx.close();

  // Móvil: sin desborde horizontal y con los controles a la vista.
  const sizes=[[320,740],[390,844],[412,915],[844,390],[1440,900]];const mobile=[];
  for(const [w,h] of sizes){const c=await browser.newContext({viewport:{width:w,height:h},hasTouch:w<900,isMobile:w<900,deviceScaleFactor:w<900?2:1});const pg=await c.newPage();watch(pg);
   await pg.goto(base+'/prototipo/etapa8.html?qa=1');await pg.evaluate(()=>localStorage.clear());await pg.reload();await waitMode(pg,'title');
   const t=await pg.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}));assert(t.sw<=t.cw,`${w}x${h}: desborde horizontal en el título.`);
   await pg.click('.hero[data-hero=marcelo]');await pg.click('#start');await waitMode(pg,'dialog');await pg.click('#skip');await waitMode(pg,'play');
   const m=await pg.evaluate(()=>{const r=id=>document.getElementById(id).getBoundingClientRect();const inView=b=>b.width>0&&b.left>=0&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1&&b.top>=0;
    return{sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,stick:inView(r('stick')),fire:inView(r('fire')),cote:inView(r('cote')),ability:inView(r('ability')),canvas:r('game').height,fireSize:Math.min(r('fire').width,r('fire').height)};});
   assert(m.sw<=m.cw,`${w}x${h}: desborde horizontal en la bodega.`);assert(m.stick===(w<900)&&m.fire&&m.cote&&m.ability,`${w}x${h}: un control queda fuera de la pantalla o la palanca se ve en computador.`);assert(m.fireSize>=44,`${w}x${h}: el botón de disparo es muy chico.`);assert(m.canvas>=150,`${w}x${h}: la vista es muy baja.`);
   // La palanca táctil mueve al protagonista.
   if(w<900){const b=await pg.locator('#stick').boundingBox();const x0=await pg.evaluate(()=>etapa8QA.sim().player.x+etapa8QA.sim().player.y);
    await pg.evaluate(({x,y})=>{const st=document.getElementById('stick');const ev=(t,yy)=>st.dispatchEvent(new PointerEvent(t,{pointerId:7,clientX:x,clientY:yy,bubbles:true,pointerType:'touch'}));ev('pointerdown',y);ev('pointermove',y-40);},{x:b.x+b.width/2,y:b.y+b.height/2});
    await pg.waitForTimeout(600);const x1=await pg.evaluate(()=>etapa8QA.sim().player.x+etapa8QA.sim().player.y);await pg.evaluate(()=>document.getElementById('stick').dispatchEvent(new PointerEvent('pointerup',{pointerId:7,bubbles:true})));assert(Math.abs(x1-x0)>.2,`${w}x${h}: la palanca no mueve al protagonista.`);}
   await pg.waitForTimeout(300);await shot(pg,`m_${w}x${h}_bodega.png`);
   // Un reto en móvil.
   await pg.evaluate(()=>{for(let i=0;i<80&&etapa8QA.snapshot().mode==='play';i++)etapa8QA.runA(2);});
   for(let i=0;i<20&&await mode(pg)!=='reto';i++){const md=await mode(pg);if(md==='dialog')await pg.click('#skip');else if(md==='howto'){const b=await pg.locator('#reto-listo').boundingBox();assert(b&&b.y+b.height<=h+1&&b.height>=44,`${w}x${h}: el botón para empezar el reto queda fuera o es chico.`);await shot(pg,`m_${w}x${h}_como_se_juega.png`);await pg.click('#reto-listo');}else await pg.waitForTimeout(400);}
   await waitMode(pg,'reto').catch(async e=>{throw new Error(w+'x'+h+' modo '+JSON.stringify(await snap(pg)));});await pg.waitForTimeout(1500);const rr=await pg.evaluate(()=>{const b=document.getElementById('tap').getBoundingClientRect();return{ok:b.bottom<=innerHeight+1&&b.width>0,sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth};});
   assert(rr.ok&&rr.sw<=rr.cw,`${w}x${h}: el control del reto queda fuera o hay desborde.`);await shot(pg,`m_${w}x${h}_reto.png`);
   mobile.push({tamaño:w+'x'+h,...m});await c.close();}
  console.log('Móvil:');console.table(mobile);
  assert.deepEqual(errors,[],'Errores en consola: '+errors.join(' | '));
  console.log('Navegador: OK. Capturas en qa/etapa8/.');
 }catch(e){console.error(e);process.exitCode=1;}finally{await browser.close();}
})();

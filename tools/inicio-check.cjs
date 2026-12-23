/* Primer contacto con cada etapa: pregunta de sonido, instrucciones según el equipo, botón para saltar conversaciones,
 * sonido de la etapa 5, textos de 12 px como mínimo y comienzo tranquilo de la bodega (etapa 8). */
const assert=require('node:assert/strict'),{chromium}=require('./browser.cjs'),prime=require('./campaign-fixture.cjs'),S=require('../prototipo/etapa8-sim.js');
const B=(process.env.MAGDALENO_TEST_URL||'http://127.0.0.1:4173').replace(/\/$/,'')+'/',P=n=>n===1?'index.html':n<5?`etapa${n}.html`:`prototipo/etapa${n}.html`;
const PC={viewport:{width:1366,height:768}},H={viewport:{width:667,height:375},isMobile:true,hasTouch:true},V={viewport:{width:390,height:844},isMobile:true,hasTouch:true};
const SKIP='#skip,#story-skip,#dialogue-skip,#e4-skip-dialog';
// ---- Bodega: calma, rival de práctica y distancia (sin navegador)
for(const hero of ['marcelo','ruzio','pulga','tobi','pallo']){
 const s=S.create(hero);let first=0,near=99;for(let i=0;i<60*120&&!s.lost;i++){S.step(s,{},1/60);if(!first&&s.events.includes('hurt'))first=s.time;near=Math.min(near,...s.foes.map(f=>Math.hypot(f.x-s.player.x,f.y-s.player.y)));}
 assert(first>S.C.calma,`${hero}: golpean a los ${first.toFixed(1)} s, antes de terminar la calma`);assert(s.time>20,`${hero}: quieto pierde a los ${s.time.toFixed(1)} s`);assert(near>1,`${hero}: un rival queda a ${near.toFixed(2)} casillas y tapa la vista`);
 const front=S.create(hero);for(let i=0;i<60*8;i++)S.step(front,{},1/60);const f=[...front.foes].sort((a,b)=>Math.hypot(a.x-front.player.x,a.y-front.player.y)-Math.hypot(b.x-front.player.x,b.y-front.player.y))[0],p=front.player,d=Math.atan2(f.y-p.y,f.x-p.x)-p.a;
 assert(Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))<.5,`${hero}: el rival de práctica no queda a la vista`);
}
(async()=>{const browser=await chromium.launch({args:['--mute-audio']});let n=0;
 const page=async(vp,fn)=>{const c=await browser.newContext(vp),p=await c.newPage(),errors=[];p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));await prime(p,7,{pregunta:true});try{await fn(p);}finally{await c.close();}assert.deepEqual(errors,[]);n++;};
 const visible=(p,s)=>p.locator(s).first().isVisible();
 const small=p=>p.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>2&&r.height>2&&getComputedStyle(e).visibility!=='hidden'&&[...e.childNodes].some(k=>k.nodeType===3&&k.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<12&&parseFloat(getComputedStyle(e).fontSize)>0;}).map(e=>e.textContent.trim().slice(0,30)));
 const begin={1:()=>__magdaleno.start('marcelo'),4:()=>{__e4.setHero('marcelo');__e4.begin(1);}};
 const jobs=[];
 for(let k=1;k<=8;k++){
  // La pregunta aparece una vez, guarda la respuesta y no vuelve.
  jobs.push(()=>page(k<5?H:V,async p=>{await p.goto(B+P(k));const q=p.locator('.sonido-pregunta');await q.waitFor();assert.match(await q.innerText(),/Dónde vas a jugar/);const tel=q.locator('[data-valor=telefono]');assert.equal(await tel.evaluate(b=>b===document.activeElement),true,`Etapa ${k}: no destaca lo que detecta`);assert((await tel.boundingBox()).height>=44);await tel.tap();assert.equal(await p.evaluate(()=>localStorage.getItem('magdaleno_equipo_v1')),'telefono');const box=await q.locator('.si').boundingBox();assert(box.height>=44,`Etapa ${k}: botón de sonido chico`);
   const yes=k%2===1;await q.locator(yes?'.si':'.no').tap();assert.equal(await p.evaluate(()=>localStorage.getItem('magdaleno_sound_v1')),yes?'on':'off',`Etapa ${k}: no guarda la respuesta`);assert.equal(await p.evaluate(()=>document.querySelector('main')?.inert),false);
   await p.reload();await p.waitForLoadState('load');assert.equal(await q.count(),0,`Etapa ${k}: vuelve a preguntar`);}));
  for(const [vp,name] of [[PC,'computador'],[H,'celular horizontal'],...(k===1||k>4?[[V,'celular vertical']]:[])])jobs.push(()=>page(vp,async p=>{
   await p.goto(B+P(k)+'?qa=1&libre=1');if(k>4)await p.waitForFunction(()=>!document.getElementById('start').disabled);else await p.waitForFunction(k=>k===1?window.__magdaleno&&!document.getElementById('start-button').disabled:k===4?window.Etapa4?.loaded:Magdaleno.story,k);
   assert.deepEqual(await small(p),[],`Etapa ${k}, ${name}: textos de menos de 12 px en el inicio`);
   if(k>4){assert.equal(await visible(p,'.solo-teclas'),vp===PC,`Etapa ${k}, ${name}: instrucciones de teclado`);assert.equal(await visible(p,'.solo-tactil'),vp!==PC,`Etapa ${k}, ${name}: instrucciones táctiles`);await p.locator('#start').click();}
   else if(k===1||k===4)await p.evaluate(begin[k]);
   else await p.evaluate(()=>{window.fin=0;const script=Magdaleno.stories.parral('marcelo');Magdaleno.story.open({script,onDone:()=>fin++});});
   const skip=p.locator(SKIP).first();await skip.waitFor();const b=await skip.boundingBox();assert(b.height>=44&&b.x>=0&&b.x+b.width<=vp.viewport.width+1,`Etapa ${k}, ${name}: «Saltar conversación» fuera o chico ${JSON.stringify(b)}`);
   // Con el teclado, Enter sobre «Saltar» también salta (y no avanza solo una línea).
   if(vp===PC){await skip.focus();await p.keyboard.press('Enter');}else await skip.tap();
   await skip.waitFor({state:'hidden'});if(k===2||k===3)assert.equal(await p.evaluate(()=>fin),1,`Etapa ${k}: al saltar no sigue la etapa`);
   if(k>4){await p.waitForFunction(()=>!document.getElementById('controls').hidden);assert.equal(await visible(p,'#controls .dpad, #controls .steer, #controls .stick'),vp!==PC,`Etapa ${k}, ${name}: cruceta o palanca`);
    if(vp===PC){const c=await p.locator('#water,#city,#game').first().boundingBox();assert(c.y+c.height>=766,`Etapa ${k}: el juego no llega al borde inferior`);}
    assert.deepEqual(await small(p),[],`Etapa ${k}, ${name}: textos chicos en juego`);}
  }));
 }
 // Si la persona elige otro equipo que el detectado, mandan los controles que eligió; y se puede volver atrás desde la portada.
 const CTRL={1:'.touch-controls',2:'#runner-touch',3:'#scooter-touch',4:'.e4-touch'};
 for(let k=1;k<=8;k++)for(const [vp,elige] of [[PC,'telefono'],[H,'computador']])jobs.push(()=>page(vp,async p=>{
  const url=B+P(k)+(k>4?'?libre=1':''),q=p.locator('.sonido-pregunta'),modo=()=>p.evaluate(()=>({movil:matchMedia('(pointer:coarse)').matches,tactil:matchMedia('(pointer:coarse), (any-pointer:coarse) and (max-width:900px)').matches}));
  await p.goto(url);await q.locator('[data-valor='+elige+']').click();await q.locator('.no').click();await p.waitForFunction(e=>window.MagdalenoEquipo?.actual===e&&!document.querySelector('.sonido-pregunta')&&document.querySelector('.equipo-cambiar'),elige);
  const tel=elige==='telefono';assert.deepEqual(await modo(),{movil:tel,tactil:tel},`Etapa ${k}: no respeta ${elige}`);
  const b=p.locator('.equipo-cambiar');assert.match(await b.innerText(),tel?/teléfono/i:/computador/i);const r=await b.boundingBox();assert(r.height>=44&&r.y+r.height<=vp.viewport.height+1&&r.x+r.width<=vp.viewport.width+1,`Etapa ${k}, ${elige}: botón de cambiar fuera o chico ${JSON.stringify(r)}`);
  assert.equal(await b.evaluate(e=>{const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return t===e;}),true,`Etapa ${k}, ${elige}: el botón de cambiar queda tapado`);
  if(k>4){assert.equal(await visible(p,'.solo-tactil'),tel,`Etapa ${k}: instrucciones de ${elige}`);await p.waitForFunction(()=>!document.getElementById('start').disabled);await p.locator('#start').click();await p.locator('#skip').click();await p.waitForFunction(()=>!document.getElementById('controls').hidden);assert.equal(await visible(p,'#controls .dpad, #controls .steer, #controls .stick'),tel,`Etapa ${k}: controles de ${elige}`);return;}
  // Etapas 1 a 4: la regla de estilos que muestra los botones táctiles también cambia.
  assert.equal(await p.evaluate(s=>{const e=document.querySelector(s);e.hidden=false;for(const o of document.querySelectorAll('.overlay,.runner-menu'))o.hidden=true;document.documentElement.dataset.gameState='play';return getComputedStyle(e).display!=='none';},CTRL[k]),tel,`Etapa ${k}: controles de ${elige}`);
 }));
 for(const k of [1,3,6])jobs.push(()=>page(H,async p=>{await p.goto(B+P(k)+(k>4?'?libre=1':''));const q=p.locator('.sonido-pregunta');await q.locator('[data-valor=telefono]').tap();await q.locator('.no').tap();const b=p.locator('.equipo-cambiar');await b.tap();await q.locator('[data-valor=computador]').tap();await p.waitForFunction(()=>window.MagdalenoEquipo?.actual==='computador'&&document.querySelector('.equipo-cambiar'));assert.equal(await q.count(),0);await b.tap();await q.locator('[data-valor=telefono]').tap();await p.waitForFunction(()=>window.MagdalenoEquipo?.actual==='telefono');}));
 // Etapa 5 con sonido: suena al nadar y se apaga con M.
 jobs.push(()=>page(PC,async p=>{await p.addInitScript(()=>{window.notas=0;for(const k of ['OscillatorNode','AudioBufferSourceNode']){const f=window[k].prototype.start;window[k].prototype.start=function(...a){window.notas++;return f.apply(this,a);};}localStorage.setItem('magdaleno_sound_v1','on');});
  await p.goto(B+P(5)+'?qa=1&libre=1');await p.locator('#start').click();await p.locator('#skip').click();await p.waitForTimeout(300);const a=await p.evaluate(()=>notas);await p.keyboard.down('ArrowRight');await p.waitForTimeout(2000);await p.keyboard.up('ArrowRight');assert(await p.evaluate(()=>notas)>a+4,'La etapa 5 no suena al nadar');
  await p.keyboard.press('KeyM');await p.waitForTimeout(400);const z=await p.evaluate(()=>notas);await p.waitForTimeout(900);assert.equal(await p.evaluate(()=>notas),z,'La etapa 5 sigue sonando en silencio');assert.equal(await p.locator('#sound').getAttribute('aria-pressed'),'false');}));
 const fails=[];await Promise.all([0,1,2,3].map(async()=>{while(jobs.length){try{await jobs.shift()();}catch(e){fails.push(String(e.message).slice(0,400));}}}));
 await browser.close();if(fails.length){console.error(fails.join('\n'));process.exitCode=1;}else console.log(`Inicio: sonido, instrucciones, saltar, textos y calma de la bodega correctos (${n} escenarios).`);
})().catch(e=>{console.error(e);process.exitCode=1;});

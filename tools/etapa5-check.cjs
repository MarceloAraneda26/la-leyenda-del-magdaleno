/* Pruebas del prototipo acuático: físicas, entrada móvil, flujo y guardado aislado. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const S=require('../prototipo/etapa5-sim.js');
const {chromium}=require('./browser.cjs');
const base=process.env.MAGDALENO_TEST_URL||'http://127.0.0.1:4189';
const root=path.resolve(__dirname,'..'),out=path.join(root,'qa','etapa5');fs.mkdirSync(out,{recursive:true});
function simulate(s,input,n=180){for(let i=0;i<n;i++)S.step(s,input,1/60);return s;}
const wall=S.create();wall.x=480;wall.y=360;simulate(wall,{right:true});assert(wall.x<S.C.rocks[0].x+S.C.rocks[0].w/2&&!S.blocked(wall.x,wall.y),'El nadador atravesó una roca.');
const impulse=S.create();S.step(impulse,{boost:true},1/60);simulate(impulse,{},20);assert(impulse.x>150,'El impulso no funciona sin mantener una dirección.');
const straight=simulate(S.create(),{right:true},50),diagonal=simulate(S.create(),{right:true,down:true},50);assert(diagonal.x<straight.x,'La diagonal acelera más que el movimiento recto.');
const current=S.create();current.x=950;current.y=395;simulate(current,{},30);assert(current.x<950,'La corriente no empuja.');
const calm=S.create();calm.x=950;calm.y=395;S.step(calm,{cote:true},1/60);simulate(calm,{},30);assert(Math.abs(calm.x-950)<1,'Coté no calma la corriente.');assert(calm.coteCD>0);
const checkpoint=S.create();checkpoint.x=1500;S.step(checkpoint,{},1/60);assert.equal(checkpoint.checkpoint,1);checkpoint.hp=1;S.respawn(checkpoint);assert.equal(checkpoint.x,S.C.checkpoints[0].x);assert.equal(checkpoint.hp,3);
const final=S.create();final.x=S.C.exit.x;final.y=S.C.exit.y;S.step(final,{},1/60);assert(!final.finished,'Se puede salir sin ingrediente.');final.x=S.C.ingredient.x;final.y=S.C.ingredient.y;S.step(final,{},1/60);assert(final.hasIngredient);final.x=S.C.exit.x;final.y=S.C.exit.y;S.step(final,{},1/60);assert(final.finished);
assert.equal(S.create('pulga',{checkpoint:50}).checkpoint,2);assert.equal(S.create('pulga',{checkpoint:'bad'}).checkpoint,0);
// Recorrer el nivel sin teletransporte comprueba que los pasajes permiten llegar al objetivo.
const route=[[400,220],[800,220],[925,220],[950,410],[1250,410],[1460,220],[1610,220],[2040,220],[2230,220],[2300,430],[2610,440],[2840,220],[3000,220],[3410,220],[3500,410],[3870,410],[4050,387],[4220,155]];
for(const hero of ['marcelo','ruzio','pulga','tobi','pallo']){
 const s=S.create(hero);
 for(const [x,y] of route){let frames=0;while(Math.hypot(s.x-x,s.y-y)>22&&frames++<2400){const dx=x-s.x,dy=y-s.y;S.step(s,{right:dx>12,left:dx<-12,down:dy>12,up:dy<-12,cote:s.coteCD<=0},1/60);if(s.finished)break;}assert(frames<2400,`${hero} se atasca antes de (${x},${y}).`);}
 assert(s.finished&&s.hasIngredient,`${hero} no completa la ruta.`);
}
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});const errors=[],results=[];
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  const touch=await context.newCDPSession(page);
  async function touchStart(selector,id=1){const b=await page.locator(selector).boundingBox();await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2,id}]});}
  async function touchEnd(cancel=false){await touch.send('Input.dispatchTouchEvent',{type:cancel?'touchCancel':'touchEnd',touchPoints:[]});}
  await page.goto(base+'/prototipo/etapa5.html?qa=1');await page.waitForFunction(()=>!document.getElementById('start').disabled);
  assert.equal(await page.locator('.hero').count(),5);assert.equal(await page.locator('.hero[data-hero="cote"]').count(),0);
  await page.screenshot({path:path.join(out,'01_entrada_vertical.png')});
  await page.evaluate(()=>localStorage.setItem('campaign_integrity_test','intact'));
  await page.locator('.hero[data-hero="ruzio"]').click();await page.locator('#start').click();
  for(let i=0;i<3;i++)await page.locator('#next').click();
  await page.waitForFunction(()=>window.etapa5QA.snapshot().mode==='play');await page.waitForTimeout(100);
  const start=await page.evaluate(()=>window.etapa5QA.snapshot().sim.x);
  await touchStart('[data-direction="right"]');
  await page.waitForTimeout(400);
  await touchEnd();
  assert((await page.evaluate(()=>window.etapa5QA.snapshot().sim.x))>start+20,'No avanza al mantener el control táctil.');
  assert.equal(await page.evaluate(()=>window.etapa5QA.snapshot().held),0);
  await touchStart('[data-direction="down"]');
  await touchEnd(true);
  assert.equal(await page.evaluate(()=>window.etapa5QA.snapshot().held),0,'Un pointercancel dejó el control pulsado.');
  await touchStart('#cote');await touchEnd();await page.waitForTimeout(80);
  assert((await page.evaluate(()=>window.etapa5QA.snapshot().sim.calm))>0,'No se activa Coté desde el control táctil.');
  await page.screenshot({path:path.join(out,'02_nado_vertical.png')});
  for(const size of [{width:320,height:740},{width:844,height:390},{width:1280,height:800}]){
    await page.setViewportSize(size);await page.waitForTimeout(150);
    if((await page.evaluate(()=>window.etapa5QA.snapshot().mode))==='paused')await page.locator('#resume').click();
    await page.waitForTimeout(150);
    const layout=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+1,canvas:document.querySelector('canvas').getBoundingClientRect().toJSON(),controls:[...document.querySelectorAll('#controls button')].map(b=>({w:b.getBoundingClientRect().width,h:b.getBoundingClientRect().height}))}));
    assert(!layout.overflow,'Hay desborde horizontal en '+size.width);assert(layout.canvas.height>130,'El escenario queda demasiado bajo.');assert(layout.controls.every(b=>b.w>=44&&b.h>=44),'Hay controles menores a 44 px.');results.push({viewport:size,layout});
    if(size.width===844)await page.screenshot({path:path.join(out,'03_nado_horizontal.png')});
  }
  await page.locator('#pause').click();const beforePause=await page.evaluate(()=>window.etapa5QA.snapshot().sim.time);await page.waitForTimeout(200);assert.equal(await page.evaluate(()=>window.etapa5QA.snapshot().sim.time),beforePause,'La simulación avanza en pausa.');await page.locator('#resume').click();
  await page.locator('#water').focus();await page.keyboard.down('ArrowRight');await page.waitForTimeout(100);await page.keyboard.up('ArrowRight');
  await page.evaluate(()=>window.etapa5QA.setPosition(1505,220));await page.waitForFunction(()=>window.etapa5QA.snapshot().sim.checkpoint===1);
  await page.reload();await page.waitForFunction(()=>!document.getElementById('start').disabled);await page.locator('#continue').click();
  assert.equal(await page.evaluate(()=>window.etapa5QA.snapshot().hero),'ruzio');assert.equal(await page.evaluate(()=>window.etapa5QA.snapshot().sim.checkpoint),1);
  await page.setViewportSize({width:390,height:844});await page.waitForTimeout(150);if((await page.evaluate(()=>window.etapa5QA.snapshot().mode))==='paused')await page.locator('#resume').click();
  await page.evaluate(()=>window.etapa5QA.setPosition(2510,420));await page.waitForTimeout(700);await page.screenshot({path:path.join(out,'05_sector_con_rival.png')});
  await page.evaluate(()=>window.etapa5QA.setPosition(4050,387));await page.waitForFunction(()=>window.etapa5QA.snapshot().sim.hasIngredient);
  await page.evaluate(()=>window.etapa5QA.setPosition(4220,155));await page.waitForFunction(()=>window.etapa5QA.snapshot().mode==='dialog');
  while(await page.evaluate(()=>window.etapa5QA.snapshot().mode)==='dialog')await page.locator('#next').click();await page.waitForFunction(()=>window.etapa5QA.snapshot().mode==='end');
  assert.equal(await page.evaluate(()=>localStorage.getItem('campaign_integrity_test')),'intact');
  const storageKeys=await page.evaluate(()=>Object.keys(localStorage));assert.deepEqual(storageKeys.sort(),['campaign_integrity_test','magdaleno_aventura_v1','magdaleno_etapa5_prototipo_v1'].sort(),'La prueba escribió en otro guardado.');
  await page.screenshot({path:path.join(out,'04_ingrediente.png')});
  assert.deepEqual(errors,[],'Errores del navegador');
  fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify({ok:true,physics:'colisiones, diagonal, corriente, ayuda, checkpoint, ingrediente y salida',results,errors},null,2));
  console.log('Etapa 5: físicas, controles táctiles, pausa, guardado y cierre correctos. Capturas: qa/etapa5');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

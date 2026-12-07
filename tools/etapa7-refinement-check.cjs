/* Regresiones de la revisión del 17/11: guardado, marcha, cámara y cierre móvil. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const S=require('../prototipo/etapa7-sim.js'),{chromium}=require('./browser.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'qa','correcciones-noviembre');fs.mkdirSync(out,{recursive:true});
const base=process.env.MAGDALENO_TEST_URL||'http://127.0.0.1:4189',KEY='magdaleno_etapa7_prototipo_v1';
const totals={kos:18,time:95,playerHits:70,allyHits:42,remates:2,cote:1};
const resumed=S.create('pulga',{schema:3,wave:4,supportIds:['marcelo','tobi'],totals});
for(const key of ['kos','time','playerHits','allyHits'])assert.equal(resumed[key],totals[key]);
assert.equal(resumed.partialStats,false);assert.equal(S.create('pulga',{schema:2,wave:4}).kos,18);assert(S.create('pulga',{schema:2,wave:4}).partialStats);
const motion=S.create('marcelo',{supportIds:['ruzio','pulga']});S.step(motion,{},1/60);assert(motion.allies.every(a=>Math.hypot(a.vx,a.vy)>30&&a.walkPhase>0),'La marcha no recibe el desplazamiento real.');
motion.allies[0].rest=2;S.step(motion,{},1/60);assert.equal(motion.allies[0].vx,0);assert.equal(motion.allies[0].vy,0);S.step(motion,{},0);assert(motion.allies.every(a=>Number.isFinite(a.vx)));
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
(async()=>{const browser=await chromium.launch({headless:true,channel:'chrome'}),errors=[],measurements=[];
 try{const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1}),page=await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  await page.goto(base+'/prototipo/etapa7.html?qa=1');await page.waitForFunction(()=>!document.getElementById('start').disabled);
  await page.locator('[data-hero="pallo"]').click();await page.locator('#start').click();for(let i=0;i<20&&await page.evaluate(()=>etapa7QA.snapshot().mode==='dialog');i++)await page.locator('#next').click();
  const sprites=await page.evaluate(()=>{const make=()=>{const c=document.createElement('canvas');c.width=1000;c.height=760;return c;},c=make(),g=c.getContext('2d');g.fillStyle='#c8c1ad';g.fillRect(0,0,c.width,c.height);
   const actor={x:0,y:0,face:1,vx:100,vy:0,walkPhase:0,attackAge:-1,ultAge:-1,special:0,hurt:0};
   for(let row=0;row<4;row++)for(const [i,id]of Etapa7Sim.heroes.entries()){g.save();g.translate(65+i*195,160+row*185);Etapa7Sprites.draw(g,id,1,0,130,{...actor,walkPhase:row*Math.PI/2});g.restore();g.fillStyle='#284039';g.font='bold 12px monospace';g.fillText(id+' · paso '+(row+1),38+i*195,180+row*185);}
   const single=(phase,cast=false)=>{const x=document.createElement('canvas');x.width=256;x.height=256;const g=x.getContext('2d');g.translate(55,205);Etapa7Sprites.draw(g,'pallo',1,0,140,{...actor,walkPhase:phase,ultAge:cast?phase:-1});return x.toDataURL();};
   const cast=document.createElement('canvas');cast.width=800;cast.height=250;const cg=cast.getContext('2d');cg.fillStyle='#c8c1ad';cg.fillRect(0,0,800,250);[.05,.23,.46,.8].forEach((t,i)=>{cg.save();cg.translate(55+i*200,205);Etapa7Sprites.draw(cg,'pallo',1,7,140,{...actor,vx:0,ultAge:t});cg.restore();cg.fillStyle='#284039';cg.font='bold 13px monospace';cg.fillText('Curación · '+t+' s',20+i*200,235);});
   return{walk:c.toDataURL(),cast:cast.toDataURL(),walkFrames:[0,1,2,3].map(i=>single(i*Math.PI/2)),castFrames:[.05,.23,.46,.8].map(t=>single(t,true))};});
  for(const [name,data]of [['01_marcha',sprites.walk],['02_curacion_pallo',sprites.cast]])fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(data.split(',')[1],'base64'));
  assert(new Set(sprites.walkFrames.map(hash)).size>=3,'La marcha mantiene la misma imagen.');assert(new Set(sprites.castFrames.map(hash)).size>=3,'Pallo no cambia de gesto.');
  // Activar una ayuda y un remate reales antes del punto de control.
  await page.evaluate(()=>{const s=etapa7QA.state();s.wave=3;s.phase='fight';s.spawned=7;s.coteCD=0;s.player.energy=100;s.enemies=[[-90,0],[90,0],[0,110]].map(([x,y],i)=>({id:i+100,type:'metalero',x:s.player.x+x,y:s.player.y+y,vx:0,vy:0,r:18,guard:100,maxGuard:100,face:1,age:1,attackAge:-1,cooldown:99,stun:0,vulnerable:0,hit:0,pushT:0,combo:0}));});
  await page.waitForFunction(()=>etapa7QA.state().coteCD>10);await page.locator('#ultimate').dispatchEvent('pointerdown');await page.waitForFunction(()=>etapa7QA.state().player.ultAge>=0);
  await page.evaluate(()=>{const s=etapa7QA.state();s.kos=18;s.time=95;s.playerHits=70;s.allyHits=42;s.enemies=[];});await page.waitForFunction(()=>etapa7QA.state().wave===4);await page.locator('#pause').click();
  const saved=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),KEY);assert.equal(saved.schema,3);assert.equal(saved.wave,4);assert.equal(saved.totals.kos,18);assert.equal(saved.totals.playerHits,70);assert.equal(saved.totals.remates,1);assert.equal(saved.totals.cote,1);
  await page.reload();await page.waitForFunction(()=>!document.getElementById('start').disabled);await page.locator('#continue').click();await page.locator('#pause').click();
  const after=await page.evaluate(()=>etapa7QA.snapshot().sim);assert.equal(after.kos,18);assert.equal(after.playerHits,70);assert.equal(after.allyHits,42);assert(after.time>=saved.totals.time&&after.time<saved.totals.time+.5);assert.deepEqual(after.supportIds,saved.supportIds);
  await page.evaluate(()=>{const s=etapa7QA.state();s.kos=21;s.time=140;s.playerHits=90;});await page.locator('#restart').click();await page.locator('#pause').click();
  const retried=await page.evaluate(()=>etapa7QA.state());assert.equal(retried.kos,18);assert.equal(retried.playerHits,70);assert(retried.time<96,'Reintentar duplica resultados del intento fallido.');
  for(const viewport of [{width:844,height:390},{width:390,height:844},{width:320,height:740}]){await page.setViewportSize(viewport);await page.locator('#resume').click();await page.waitForTimeout(100);await page.locator('#pause').click();
   const m=await page.evaluate(()=>{const v=etapa7QA.snapshot().view;return{heroPixels:116*v.zoom*v.cssScale,overflow:document.documentElement.scrollWidth>innerWidth+1};});assert(m.heroPixels>=81.9);assert(!m.overflow);measurements.push({viewport,...m});
   // Retirar solo el panel de pausa para la captura, sin avanzar la simulación.
   await page.locator('#paused').evaluate(el=>el.style.visibility='hidden');await page.screenshot({path:path.join(out,'03_plaza_'+viewport.width+'.png')});await page.locator('#paused').evaluate(el=>el.style.visibility='');}
  await page.locator('#resume').click();await page.evaluate(()=>{const s=etapa7QA.state();s.wave=5;s.phase='fight';s.spawned=9;s.kos=35;s.time=160;s.enemies=[];});await page.waitForFunction(()=>etapa7QA.snapshot().mode==='dialog');
  const allowed=await page.evaluate(()=>['Animador','Coté',Magdaleno.heroes[etapa7QA.state().hero].name,...etapa7QA.state().supportIds.map(id=>Magdaleno.heroes[id].name)]),speakers=[];
  const talk=async()=>{while(await page.evaluate(()=>etapa7QA.snapshot().mode)==='dialog'){speakers.push((await page.locator('#speaker').textContent()).split(' · ')[0]);await page.locator('#next').click();}};await talk();
  // Tras la quinta oleada viene el Campeón; al sacarlo llega el cierre.
  await page.waitForFunction(()=>etapa7QA.state().boss);await page.evaluate(()=>{const s=etapa7QA.state();s.phase='fight';s.boss='done';s.bossOut=2;s.enemies=[];});await page.waitForFunction(()=>etapa7QA.snapshot().mode==='dialog');await talk();assert(speakers.every(s=>allowed.includes(s)),'Interviene un amigo que no está en el equipo.');
  await page.locator('#show-results').click();await page.waitForTimeout(600);const summary=await page.locator('#stats').textContent();assert(summary.includes('REMATES1')&&summary.includes('AYUDAS DE COTÉ1'),'Los usos previos no llegan al resumen.');assert(await page.locator('#toast').isHidden(),'Un aviso de combate tapa el cierre.');
  const end=await page.evaluate(()=>{const card=document.getElementById('end-card'),last=card.querySelector('a'),r=last.getBoundingClientRect();return{bottom:r.bottom,viewport:innerHeight,scroll:card.scrollHeight-card.clientHeight};});assert(end.bottom<=end.viewport+1&&end.scroll<=1,'El cierre no cabe completo en 320 × 740: '+JSON.stringify(end));await page.screenshot({path:path.join(out,'04_resultados_320.png')});
  const swim=await context.newPage();await swim.goto(base+'/prototipo/etapa5.html?qa=1');await swim.waitForFunction(()=>!document.getElementById('start').disabled);await swim.locator('#start').click();for(let i=0;i<4;i++){if(await swim.locator('#next').isVisible())await swim.locator('#next').click();}
  await swim.setViewportSize({width:844,height:390});await swim.waitForTimeout(200);if(await swim.locator('#resume').isVisible())await swim.locator('#resume').click();await swim.waitForTimeout(200);await swim.screenshot({path:path.join(out,'05_balsa_horizontal.png')});
  const swimmer=await swim.evaluate(()=>{const c=document.getElementById('water'),h=c.getBoundingClientRect().height,v=etapa5QA.snapshot().view;return{canvasHeight:h,lengthPixels:80*v.zoom*h/540,overflow:document.documentElement.scrollWidth>innerWidth+1};});assert(!swimmer.overflow&&swimmer.lengthPixels>=69.9);
  const legacy=await context.newPage();await legacy.goto(base+'/prototipo/etapa7.html?qa=1');await legacy.evaluate(key=>localStorage.setItem(key,JSON.stringify({schema:2,hero:'pulga',wave:4,supportIds:['marcelo','tobi']})),KEY);await legacy.reload();await legacy.waitForFunction(()=>!document.getElementById('start').disabled);await legacy.locator('#continue').click();assert(await legacy.evaluate(()=>etapa7QA.state().partialStats&&etapa7QA.state().kos===18),'Se inventan totales de una partida antigua.');
  assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify({ok:true,saved,resumed:{kos:after.kos,time:after.time,playerHits:after.playerHits},retried:{kos:retried.kos,time:retried.time},measurements,end,speakers,swimmer,errors},null,2));console.log('Correcciones: acumulados, reintentos, migración, marcha, curación, cámara y cierre móvil correctos.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

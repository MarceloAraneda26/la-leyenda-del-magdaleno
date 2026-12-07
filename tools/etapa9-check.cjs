/* Pruebas de la etapa 9 (videoclip secreto): guion (poses alternadas 'a|b' incluidas), desbloqueo al terminar la etapa 8, menú de campaña,
 * reproductor (reloj del audio, pausa, final), secreto sin desbloquear y celular en horizontal.
 * Uso: node tools/etapa9-check.cjs   (servidor local en MAGDALENO_TEST_URL o http://127.0.0.1:4173). */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),proto=path.join(root,'prototipo'),out=path.join(root,'qa','etapa9','check');fs.mkdirSync(out,{recursive:true});
const base=process.env.MAGDALENO_TEST_URL||'http://127.0.0.1:4173';
const KEY='magdaleno_secreto_v1';

// 1. Guion: tomas seguidas sin huecos, escenarios y modelos que existen, roles para cada cuadro congelado.
global.window={};require(path.join(proto,'etapa9-guion.js'));const G=window.Etapa9Guion;
const scenes=fs.readFileSync(path.join(proto,'etapa9-escenas.js'),'utf8');
{let prev=0;for(const s of G.tomas){assert(Math.abs(s.t-prev)<1e-9,`Hueco o cruce en la toma que parte en ${s.t}.`);assert(s.fin>s.t,`Toma vacía en ${s.t}.`);prev=s.fin;
  if(s.escena)assert(scenes.includes(`E9.${s.escena}={`),`No existe el escenario ${s.escena}.`);else assert(['nombres','continuara','creditos'].includes(s.tipo),`Toma sin escenario ni tipo en ${s.t}.`);
  for(const [id,look,pose0,,,,,extra] of s.cast||[])for(const pose of [pose0,extra&&extra.anda,extra&&extra.luego].filter(Boolean).join('|').split('|')){const poses=/^baile/.test(pose)?[0,1,2,3].map(i=>'baile_'+i):/^caminar(_izquierda)?$/.test(pose)?[0,1,2,3].map(i=>pose+'_'+i):pose==='adios'?[0,1,2].map(i=>'adios_'+i):[pose];
   for(const p of poses)assert(fs.existsSync(path.join(proto,'etapa9-assets-v1','sprites',id,look,p+'.png')),`Falta el modelo ${id}/${look}/${p}.`);}
  for(const f of s.congela||[]){assert(G.roles[f.quien],`Sin rol para ${f.quien}.`);assert((s.cast||[]).some(c=>c[0]===f.quien),`${f.quien} no está en la toma de su cuadro congelado.`);assert(f.t>=s.t&&f.t+.9<=s.fin,`El cuadro congelado de ${f.quien} se sale de su toma.`);}}
 assert.equal(prev,G.duracion,'La última toma no termina con la duración del videoclip.');
 assert(fs.statSync(path.join(proto,G.audio)).size>100000,'Falta la pista de audio.');}
console.log(`Guion: ${G.tomas.length} tomas, ${G.duracion} s, modelos y escenarios OK`);

// 2. Textos previos al desbloqueo: ni la página bloqueada, ni el menú, ni la pista nombran al enmascarado.
{const html=fs.readFileSync(path.join(proto,'etapa9.html'),'utf8');assert(!/negroni/i.test(html),'etapa9.html nombra al enmascarado.');
 const camp=fs.readFileSync(path.join(root,'src','campaign.js'),'utf8');assert(!/negroni/i.test(camp),'El menú de campaña nombra al enmascarado.');
 assert(/HAY UNA PISTA MÁS/.test(fs.readFileSync(path.join(proto,'etapa8.html'),'utf8')),'Falta la pista en la tarjeta final de la etapa 8.');}
console.log('Secreto en los textos: OK');

(async()=>{const {chromium}=require('./browser.cjs');const browser=await chromium.launch({headless:true,channel:'chrome',args:['--autoplay-policy=no-user-gesture-required']});const errors=[];
 const page=async(ctx)=>{const p=await ctx.newPage();p.on('pageerror',e=>errors.push(p.url()+': '+e.message));p.on('console',m=>{if(m.type()==='error')errors.push(p.url()+': '+m.text());});return p;};
 const secret=p=>p.evaluate(k=>localStorage.getItem(k),KEY);
 try{
  // 3. Sin desbloqueo: el menú no muestra nada y la página es neutra.
  let ctx=await browser.newContext({viewport:{width:1100,height:760}});let p=await page(ctx);
  await p.goto(base+'/index.html');await p.waitForSelector('.campaign-nav a[data-stage]');assert.equal(await p.locator('.campaign-nav a[data-secret]').count(),0,'El menú muestra la etapa secreta sin desbloquear.');
  await p.goto(base+'/prototipo/etapa9.html');await p.waitForTimeout(600);assert(await p.locator('#bloqueo').isVisible(),'Sin desbloqueo no aparece la pantalla neutra.');
  const lockedText=await p.evaluate(()=>document.body.innerText+' '+document.title);assert(!/negroni|objetivo|secreta|videoclip/i.test(lockedText),'La pantalla bloqueada adelanta algo: '+lockedText);
  assert(!(await p.locator('.clip-controls').isVisible()),'Los controles se ven sin desbloquear.');await p.screenshot({path:path.join(out,'01_bloqueada.png')});
  // 4. Revisión libre de la etapa 8: no desbloquea.
  await p.goto(base+'/prototipo/etapa8.html?libre=1&qa=1');await p.waitForFunction(()=>window.etapa8QA&&!document.getElementById('start').disabled,null,{timeout:30000});
  await p.evaluate(()=>etapa8QA.finalCard());assert.equal(await secret(p),null,'La revisión libre de la etapa 8 desbloqueó el secreto.');assert(!(await p.locator('#pista').isVisible()),'La pista se ve en revisión libre.');
  // 5. Terminar la etapa 8 desbloquea, muestra la pista y el menú suma la etapa secreta.
  await p.goto(base+'/prototipo/etapa8.html?qa=1');await p.waitForFunction(()=>window.etapa8QA&&!document.getElementById('start').disabled,null,{timeout:30000});
  await p.evaluate(()=>etapa8QA.finalCard());assert.deepEqual(JSON.parse(await secret(p)),{version:1,unlocked:true,seen:false},'El final de la etapa 8 no escribió el registro secreto.');
  assert(await p.locator('#pista').isVisible(),'No aparece «Hay una pista más…».');assert.match(await p.locator('#pista').getAttribute('href'),/etapa9\.html$/);await p.screenshot({path:path.join(out,'02_pista_etapa8.png')});
  await p.goto(base+'/index.html');await p.waitForSelector('.campaign-nav a[data-secret]');
  assert.equal(await p.locator('.campaign-nav a[data-stage]').count(),8,'El menú perdió alguna de las ocho etapas.');
  assert.match(await p.locator('.campaign-nav a[data-secret]').getAttribute('href'),/prototipo\/etapa9\.html$/);
  assert(!/negroni/i.test(await p.locator('.campaign-nav').innerText()),'El menú nombra al enmascarado.');await p.locator('.campaign-nav').screenshot({path:path.join(out,'03_menu.png')});
  // 6. Reproductor: el reloj sigue al audio, la pausa lo detiene y al terminar marca el registro como visto.
  await p.goto(base+'/prototipo/etapa9.html');await p.waitForFunction(()=>window.__listo,null,{timeout:30000});assert(await p.locator('#inicio').isVisible(),'No aparece la tarjeta de inicio.');
  await p.click('#play-start');await p.waitForTimeout(2000);const t1=await p.evaluate(()=>document.getElementById('avance').value);assert(t1>1&&t1<4,`El reloj no avanza con el audio (${t1}).`);
  await p.click('#toggle');await p.waitForTimeout(150);const t2=await p.evaluate(()=>document.getElementById('avance').value);await p.waitForTimeout(700);assert(Math.abs(await p.evaluate(()=>document.getElementById('avance').value)-t2)<.01,'La pausa no detiene el reloj.');
  await p.goto(base+'/prototipo/etapa9.html?qa=1');await p.waitForFunction(()=>window.__listo,null,{timeout:30000});await p.evaluate(()=>{const d=Etapa9Guion.duracion;etapa9QA.seek(d-1.4);etapa9QA.play();});await p.waitForTimeout(2600);
  assert(await p.locator('#fin').isVisible(),'Al terminar no aparece «Volver a ver».');assert.equal(JSON.parse(await secret(p)).seen,false,'La revisión con ?qa marcó el registro como visto.');
  // Visto hasta el final con el registro desbloqueado (se adelanta con la flecha derecha): queda seen:true.
  await p.goto(base+'/prototipo/etapa9.html');await p.waitForFunction(()=>window.__listo,null,{timeout:30000});await p.click('#play-start');await p.waitForTimeout(300);
  for(let i=0;i<49;i++)await p.keyboard.press('ArrowRight');await p.waitForSelector('#fin:not([hidden])',{timeout:15000});
  assert.equal(JSON.parse(await secret(p)).seen,true,'Al terminar de verlo no quedó marcado como visto.');await p.screenshot({path:path.join(out,'05_fin.png')});
  await ctx.close();
  // 7. ?t solo vale en revisión.
  ctx=await browser.newContext({viewport:{width:1100,height:760}});p=await page(ctx);await p.goto(base+'/index.html');await p.evaluate(k=>localStorage.setItem(k,JSON.stringify({version:1,unlocked:true,seen:false})),KEY);
  await p.goto(base+'/prototipo/etapa9.html?t=240');await p.waitForFunction(()=>window.__listo,null,{timeout:30000});
  // ?t solo vale en revisión: sin ?libre ni ?qa debe partir desde el comienzo.
  assert.equal(await p.evaluate(()=>document.getElementById('avance').value),0,'?t se aplicó fuera de la revisión.');await ctx.close();
  // 8. Celular en horizontal: el video cabe, sin desplazamiento, con los controles a la vista.
  ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2});p=await page(ctx);
  await p.goto(base+'/prototipo/etapa9.html?libre=1&t=82');await p.waitForFunction(()=>window.__listo,null,{timeout:30000});await p.tap('#play-start');await p.waitForTimeout(1200);
  const m=await p.evaluate(()=>{const c=document.getElementById('clip').getBoundingClientRect(),n=document.querySelector('.clip-controls').getBoundingClientRect();return{c:c.height,nb:n.bottom,h:innerHeight,scroll:document.documentElement.scrollHeight>innerHeight+1};});
  assert(!m.scroll&&m.nb<=m.h+1&&m.c>=240,'En celular horizontal el video no cabe bien: '+JSON.stringify(m));await p.screenshot({path:path.join(out,'04_celular.png')});await ctx.close();
 }finally{await browser.close();}
 assert.deepEqual(errors,[],'Errores de página:\n'+errors.join('\n'));
 console.log('Desbloqueo, menú, reproductor, secreto y celular: OK');console.log('Capturas en '+path.relative(root,out));
})().catch(e=>{console.error(e);process.exitCode=1;});

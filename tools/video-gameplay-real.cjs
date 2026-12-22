/* Pilotos de gameplay fieles al tiempo real, con audio e interfaz móvil.
 * node tools/video-gameplay-real.cjs --stage 7 --seconds 75
 * Opciones: --stage 3|7|8 --seconds 75 --hero marcelo --viewport 844x390 --fps 30
 * --intro conserva las conversaciones iniciales; sin él la muestra empieza en la acción.
 * --out carpeta --name archivo (sin extensión). Nunca publica ni sobrescribe videos.
 * Estas muestras automáticas no se presentan como una partida humana o campaña continua. */
'use strict';
const {chromium}=require('./browser.cjs'),primeCampaign=require('./campaign-fixture.cjs');
const {audioTap,capture,run}=require('./gameplay-capture.cjs');
const fs=require('node:fs'),path=require('node:path');
const argv=process.argv.slice(2),arg=(name,fallback)=>{const i=argv.indexOf('--'+name);return i<0?fallback:argv[i+1];};
const stage=Number(arg('stage',7)),seconds=Number(arg('seconds',75)),fps=Number(arg('fps',30)),hero=arg('hero','marcelo');
const viewport=arg('viewport','844x390').split('x').map(Number),intro=argv.includes('--intro');
const base=(process.env.MAGDALENO_TEST_URL||'http://127.0.0.1:4173').replace(/\/$/,'');
const day=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Santiago'});
const out=path.resolve(arg('out',path.join(__dirname,'../qa/gameplay-mejorado-'+day))),name=arg('name',`piloto_etapa${stage}`),file=path.join(out,name+'.mp4');
if(!['127.0.0.1','localhost','[::1]'].includes(new URL(base).hostname))throw new Error('La grabación solo admite el servidor local.');
if(![3,7,8].includes(stage)||!(seconds>=3&&seconds<=900)||![24,30,60].includes(fps)||viewport.length!==2||viewport.some(n=>!Number.isInteger(n)||n<300||n>1920)||!['marcelo','ruzio','pulga','tobi','pallo'].includes(hero)||!/^[-\w]+$/.test(name))throw new Error('Opciones de grabación inválidas.');
if(stage===3&&viewport[0]<=viewport[1])throw new Error('La etapa de scooter requiere un encuadre horizontal.');

// Conduce por los mismos métodos de entrada y bucles normales que usa el juego.
// El controlador decide acciones; nunca adelanta la simulación ni cambia estadísticas.
function installDriver({stage}){
 const down=new Set(),fire=(type,code)=>document.body.dispatchEvent(new KeyboardEvent(type,{code,key:code,bubbles:true,cancelable:true}));
 const press=want=>{for(const code of new Set([...down,...Object.keys(want)])){
  if(want[code]&&!down.has(code)){fire('keydown',code);down.add(code);}else if(!want[code]&&down.has(code)){fire('keyup',code);down.delete(code);}
 }};
 let reader=null,rescueAt=0,lastRescue=null,endedAt=0,failedAt=0;
 const report=window.__gameplayPilot={changes:[],dialogues:[],errors:[],started:performance.now(),stop:null};
 function reading(text){return Math.max(3,(text.trim().split(/\s+/).filter(Boolean).length/190)*60+.9)*1000;}
 function state(){
  if(stage===3){const s=Scooter.session;return{mode:Magdaleno.story.active?'dialog':Scooter.state,distance:s?.distance,health:s?.health,rideTime:s?.rideTime,rescued:[...(s?.rescued||[])],seed:s?.seed,done:Scooter.state==='ending'};}
  if(stage===7){const s=etapa7QA.snapshot();return{mode:s.mode,wave:s.sim.wave,time:s.sim.time,hp:s.sim.player.hp,done:s.mode==='end',supportIds:s.sim.supportIds};}
  const s=etapa8QA.snapshot();return{mode:s.mode,part:s.part,retoIndex:s.retoIndex,hp:s.hp,done:s.mode==='final'};
 }
 let previousMode='';
 const timer=setInterval(()=>{try{
  const s=state(),now=performance.now();report.current=s;
  // Etapa 3: línea de tiempo de la distancia para ubicar rescates y la bajada al armar una selección de jugadas.
  if(stage===3&&now-(report.lastSample||0)>=250){report.lastSample=now;report.marks??={rescueAt:Scooter.rescueAt,downhillAt:Scooter.downhillAt,length:Scooter.length};
   (report.timeline??=[]).push({at:+((now-report.started)/1000).toFixed(2),mode:s.mode,distance:Math.round(s.distance||0),waiting:Scooter.session?.waiting??null,rescued:s.rescued.length,speed:Math.round(Scooter.session?.speed||0),health:s.health});}
  if(s.mode!==previousMode){report.changes.push({at:(now-report.started)/1000,...s});previousMode=s.mode;}
  if(['failed','lost','reto-fallo'].includes(s.mode)){press({});failedAt=failedAt||now;report.failure={at:(failedAt-report.started)/1000,mode:s.mode};if(now-failedAt>3000)report.stopRequested=true;return;}
  if(s.mode==='dialog'){
   press({});
   const text=document.getElementById(stage===3?'story-line':'line')?.textContent||'',speaker=document.getElementById(stage===3?'story-speaker':'speaker')?.textContent||'',key=speaker+'\n'+text;
   if(reader?.key!==key){reader={key,until:now+reading(text)};report.dialogues.push({at:(now-report.started)/1000,speaker,text,readingSeconds:reading(text)/1000});}
   if(now>=reader.until){if(report.stopAfterLine){report.stopRequested=true;return;}if(stage===3)Magdaleno.story.next();else window[`etapa${stage}QA`].advance();reader=null;}
   return;
  }reader=null;
  if(stage===3&&s.mode==='play'){
   const S=Scooter,q=S.session;
   if(q.waiting!==null){if(lastRescue!==q.waiting){lastRescue=q.waiting;rescueAt=now;}if(now-rescueAt>1500)S.rescue();return;}
   const next=q.obstacles.find(o=>!o.checked&&o.at+S.kinds[o.kind].span>q.distance);
   if(next&&next.at-q.distance<130){
    const blocked=q.obstacles.filter(o=>!o.checked&&o.at===next.at).map(o=>o.lane);
    const safe=[-1,0,1].filter(l=>!blocked.includes(l)).sort((a,b)=>Math.abs(a-q.targetLane)-Math.abs(b-q.targetLane))[0];
    if(safe!==undefined&&safe!==q.targetLane)S.shift(safe<q.targetLane?-1:1);
   }
   return;
  }
  if(stage===7&&s.mode==='play'){
   const sim=etapa7QA.state(),p=sim.player,targets=sim.enemies.filter(e=>e.age>.7).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));
   if(!targets.length){press({});return;}
   const e=targets[0],dx=e.x-p.x,dy=e.y-p.y;let ux=dx-(dx>=0?55:-55),uy=dy;
   const fx=560-p.x,fy=390-p.y,d=Math.hypot(fx,fy),n=Math.hypot(ux,uy)||1;
   if(d<210&&(fx*ux+fy*uy)/n>0&&(fx*ux+fy*uy)/n<n&&Math.abs(fx*uy-fy*ux)/n<110){const sign=(ux*fy-uy*fx)>0?-1:1;ux=-fy/(d||1)*sign*120;uy=fx/(d||1)*sign*120;}
   press({ArrowLeft:ux<-12,ArrowRight:ux>12,ArrowUp:uy<-12,ArrowDown:uy>12,KeyZ:Math.abs(dy)<47&&Math.hypot(dx,dy)<113,KeyV:p.energy>=100&&targets.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<170)});
   return;
  }
  press({});
  if(stage===3&&s.mode==='vendor')document.getElementById('scooter-trade').click();
  if(s.done){endedAt=endedAt||now;if(stage===7&&now-endedAt>4000){const b=document.getElementById('show-results');if(b&&!b.hidden)b.click();}if(now-endedAt>9000)report.finished=true;}
 }catch(e){report.errors.push(String(e));clearInterval(timer);}},1000/30);
 report.stop=()=>{clearInterval(timer);press({});if(stage===8)etapa8QA.demo(false);return{...report,stop:undefined};};
}

(async()=>{
 fs.mkdirSync(out,{recursive:true});if(fs.existsSync(file))throw new Error('Ya existe '+file+'. Elige otro nombre.');
 const browser=await chromium.launch({headless:true,channel:'chrome',args:['--autoplay-policy=no-user-gesture-required']});
 let recording=null,report=null;
 try{
  const context=await browser.newContext({viewport:{width:viewport[0],height:viewport[1]},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  await context.addInitScript(audioTap);await context.addInitScript(()=>{localStorage.setItem('magdaleno_sound_v1','on');localStorage.setItem('magdaleno_equipo_v1','computador');});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  if(stage===3)await primeCampaign(page,2);
  await page.goto(base+(stage===3?`/etapa3.html?qa=1&hero=${hero}`:`/prototipo/etapa${stage}.html?qa=1&libre=1&hero=${hero}`));
  await page.waitForFunction(n=>n===3?window.Scooter?.loaded:window[`etapa${n}QA`]?.snapshot().mode==='title',stage);
  const soundButton=page.locator(stage===3?'#sound-button':'#sound');
  // Un gesto inicializa el grafo de audio sin cambiar la preferencia activada arriba.
  await soundButton.dispatchEvent('pointerdown');
  await page.locator(`[data-hero="${hero}"]`).first().click();
  if(stage===3)await page.locator('#scooter-start').click();else await page.locator('#start').click();
  if(!intro&&stage!==3){for(let i=0;i<80;i++){
   const mode=await page.evaluate(n=>window[`etapa${n}QA`].snapshot().mode,stage);
   if(mode==='play')break;
   if(mode==='dialog')await page.locator('#next').click();else await page.waitForTimeout(50);
  }}
  if(stage===8)await page.evaluate(()=>etapa8QA.demo(true));
  await page.locator('canvas').first().focus();
  await page.evaluate(stage=>{const l=document.createElement('div');l.textContent=`ETAPA ${stage} · DEMO AUTOMÁTICA · VELOCIDAD REAL`;
   Object.assign(l.style,{position:'fixed',bottom:'4px',left:'50%',transform:'translateX(-50%)',zIndex:'100',pointerEvents:'none',font:'bold 9px system-ui',letterSpacing:'.4px',color:'#e9e9cf',background:'#0c242be6',padding:'4px 7px',borderRadius:'4px',whiteSpace:'nowrap'});document.body.append(l);},stage);
  await page.screenshot({path:path.join(out,name+'.inicio.png')});
  recording=await capture(page,{file,fps});
  await page.evaluate(installDriver,{stage});
  const began=Date.now();console.log(`Etapa ${stage}: grabando hasta ${seconds} segundos a velocidad real con sonido.`);
  while(true){
   await page.waitForTimeout(500);
   const status=await page.evaluate(()=>({finished:__gameplayPilot.finished,stopRequested:__gameplayPilot.stopRequested,mode:__gameplayPilot.current?.mode,errors:__gameplayPilot.errors}));
   if(status.errors.length)throw new Error(status.errors.join('\n'));
   if(status.finished||status.stopRequested)break;
   if(Date.now()-began>=seconds*1000){
    // Si el límite cae dentro de una intervención, terminar su tiempo de lectura antes del corte.
    if(status.mode==='dialog'&&Date.now()-began<(seconds+30)*1000)await page.evaluate(()=>__gameplayPilot.stopAfterLine=true);
    else break;
   }
  }
  report=await page.evaluate(()=>__gameplayPilot.stop());
  const media=await recording.stop();recording=null;
  // Extraer la evidencia del video terminado evita detener la composición durante la grabación.
  await run('ffmpeg',['-y','-hide_banner','-loglevel','error','-ss',String(Math.min(30,media.duration/2)),'-i',file,'-frames:v','1',path.join(out,name+'.accion.png')]);
  const result={stage,hero,viewport:{width:viewport[0],height:viewport[1]},date:new Date().toISOString(),kind:'Muestra automática local a velocidad real; no es una campaña continua ni una partida humana.',includesInitialDialogue:intro,
   cutAtTimeLimit:!report.finished&&!report.failure,completedStage:!!report.finished&&!report.failure,game:report,media,errors};
  fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(result,null,2));
  if(errors.length)throw new Error('Errores en la página: '+errors.join('\n'));
  console.log(JSON.stringify({file,seconds:media.duration,sourceFps:media.sourceFps,audioMeanDb:media.audioMeanDb,warnings:media.warnings,ending:report.current}));
 }finally{
  if(recording)await recording.stop().catch(e=>console.error('No se pudo terminar la captura:',e.message));
  await browser.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1;});

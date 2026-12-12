/* Etapa 8: cada reto del enmascarado se completa solo con toques de pantalla, en celular vertical y horizontal.
 * Usa toques reales del navegador (CDP Input.dispatchTouchEvent), que respetan lo que tapa a cada control y los pointer-events del CSS.
 * Cada reto se juega con sus controles de abajo y, si tiene zona grande, tocando o deslizando sobre la pantalla del reto.
 * Antes de tocar comprueba que el control se vea, mida al menos 44 px y que el dedo caiga sobre él.
 * Uso: node tools/etapa8-tactil-check.cjs [reto]   (servidor local en MAGDALENO_TEST_URL o http://127.0.0.1:4173). */
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('./browser.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'qa','etapa8','tactil');fs.mkdirSync(out,{recursive:true});
const base=(process.env.MAGDALENO_TEST_URL||'http://127.0.0.1:4173')+'/prototipo/etapa8.html?libre=1&qa=1';
const ORDER=['alseco','decabeza','africano','brindis','ultima'];
const VIEWS=[{w:393,h:852,tag:'vertical'},{w:844,h:390,tag:'horizontal'}];
// Formas de jugar cada reto con el dedo. En horizontal, «De cabeza» se juega solo tocando la pantalla (la cruceta se oculta para no tapar la sala).
const WAYS={alseco:['controles','pantalla'],decabeza:['controles','pantalla'],africano:['controles','pantalla'],brindis:['controles'],ultima:['controles']};
const only=process.argv[2];

// Estado del reto en curso, leído desde la página (solo existe con ?qa=1).
const READ=()=>{const c=etapa8QA.retoVivo(),R=window.Etapa8Retos;if(!c)return{mode:etapa8QA.snapshot().mode};const o={mode:etapa8QA.snapshot().mode,id:c.id,phase:c.phase,state:c.state,t:c.t};
 if(c.id==='alseco')o.notes=c.notes.map((n,i)=>({i,at:n.at,trap:!!n.trap,judged:n.judged}));
 if(c.id==='decabeza'){const p=c.prompts[c.i];o.i=c.i;o.pt=c.pt;o.spin=!!p?.spin;o.want=p?R.answer(p):null;}
 if(c.id==='africano'){o.z=c.z;o.x=c.x;o.progress=c.progress;}
 if(c.id==='brindis'){o.sub=c.sub;o.wait=c.wait;o.round=c.round;o.done=c.input.length;o.want=c.seq[c.input.length];}
 if(c.id==='ultima'){const p=c.prompts[c.i];o.i=c.i;o.pt=c.pt;o.sub=c.sub;o.kind=p?.kind;o.want=p?(c.sub?p.who2:p.who):null;}
 return o;};
// Rectángulo de un control y qué elemento recibe el dedo en un punto (por defecto, su centro).
const PROBE=([sel,fx,fy])=>{const el=document.querySelector(sel);if(!el)return{missing:true};const r=el.getBoundingClientRect(),x=r.left+r.width*(fx??.5),y=r.top+r.height*(fy??.5),hit=document.elementFromPoint(x,y);
 return{x,y,left:r.left,top:r.top,width:r.width,height:r.height,visible:r.width>0&&r.height>0&&r.bottom<=innerHeight+1&&r.top>=0,covered:!(hit&&(hit===el||el.contains(hit))),hit:hit?(hit.id||hit.className||hit.tagName):'',pe:getComputedStyle(el).pointerEvents};};

(async()=>{const browser=await chromium.launch(),report=[],problems=[];
 for(const v of VIEWS)for(const id of ORDER)for(const way of WAYS[id]){if(only&&only!==id)continue;if(id==='decabeza'&&way==='controles'&&v.tag==='horizontal')continue;const i=ORDER.indexOf(id);
  const ctx=await browser.newContext({viewport:{width:v.w,height:v.h},hasTouch:true,isMobile:true,deviceScaleFactor:2}),page=await ctx.newPage(),cdp=await ctx.newCDPSession(page),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto(base,{waitUntil:'domcontentloaded'});await page.evaluate(i=>{localStorage.clear();localStorage.setItem('magdaleno_etapa8_v1',JSON.stringify({schema:1,hero:'pulga',part:'B',snapshot:null,reto:i,round:0,completed:false,extra:{retoTime:0,retoFails:0,retos:i}}));},i);
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.etapa8QA&&!document.getElementById('start').disabled,null,{timeout:60000});await page.tap('#continue');
  for(let k=0;k<60;k++){const m=await page.evaluate(()=>etapa8QA.snapshot().mode);if(m==='reto')break;if(m==='dialog')await page.tap('#skip');else if(m==='howto')await page.tap('#reto-listo');else await page.waitForTimeout(120);}
  const label=`${v.tag} ${id} (${way})`,seen=new Set();let taps=0;
  const probe=(sel,fx,fy)=>page.evaluate(PROBE,[sel,fx,fy]);
  const check=(name,t,min=44)=>{if(seen.has(name))return;seen.add(name);if(t.missing){problems.push(`${label}: no existe ${name}`);return;}
   if(!t.visible)problems.push(`${label}: ${name} queda fuera de la pantalla`);if(t.covered||t.pe==='none')problems.push(`${label}: ${name} no recibe el dedo (lo tapa «${t.hit}», pointer-events: ${t.pe})`);
   if(Math.min(t.width,t.height)<min)problems.push(`${label}: ${name} mide ${Math.round(t.width)}x${Math.round(t.height)} px (mínimo ${min})`);};
  const touch=async(x,y)=>{taps++;await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});};
  const tapEl=async sel=>{const t=await probe(sel);check(sel,t);if(!t.missing)await touch(t.x,t.y);};
  // Punto de la pantalla del reto (fracciones del lienzo); el lienzo debe recibir el dedo ahí.
  const tapStage=async(fx,fy,name)=>{const t=await probe('#game',fx,fy);check('pantalla '+name,{...t,width:999,height:999});if(!t.missing)await touch(t.x,t.y);};
  let tappedNote=-1,answered=-1,picked='',drag=null,lastShot=0,shots=0;const t0=Date.now();let st;
  while(Date.now()-t0<75000){st=await page.evaluate(READ);if(st.mode!=='reto'||st.state!=='play')break;
   if(st.phase==='play'&&Date.now()-lastShot>2500&&shots<2){lastShot=Date.now();shots++;await page.screenshot({path:path.join(out,`${v.tag}_${i+1}_${id}_${way}_${shots}.png`)});}
   if(st.phase!=='play'){await page.waitForTimeout(10);continue;}
   if(id==='alseco'){const n=st.notes.find(n=>!n.judged&&!n.trap);if(n&&n.i!==tappedNote&&n.at-st.t<.035){tappedNote=n.i;if(way==='controles')await tapEl('#tap');else await tapStage(.55,.65,'(toque)');}}
   if(id==='decabeza'&&st.i!==answered&&st.pt>(st.spin?.95:.5)){answered=st.i;if(way==='controles')await tapEl(`[data-dir=${st.want}]`);
    else{const cx=v.w<520?.42:.45,[dx,dy]={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[st.want],r=await probe('#game'),k=Math.min(r.width,r.height)*.3;await tapStage(cx+dx*k/r.width,.5+dy*k/r.height,'(lado '+st.want+')');}}
   if(id==='africano'){let x,y;if(way==='controles'){const s=await probe('#slider');if(!drag)check('#slider',s);x=s.left+st.z*s.width;y=s.y;}
    else{const r=await probe('#game',.5,.6);if(!drag)check('pantalla (deslizar)',{...r,width:999,height:999});x=r.left+r.width*(.08+.62*st.z);y=r.y;}
    if(!drag){drag=true;await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:2}]});}else await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y,id:2}]});}
   if(id==='brindis'&&st.sub==='input'&&st.wait>.3){const key=st.round+':'+st.done;if(key!==picked){picked=key;await tapEl(`.friends [data-pick=${st.want}]`);}}
   if(id==='ultima'&&st.kind!=='trampa'&&st.pt>.4){const key=st.i+':'+st.sub;if(key!==picked){picked=key;await tapEl(`.friends [data-pick=${st.want}]`);}}
   await page.waitForTimeout(8);}
  if(drag)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await page.waitForTimeout(300);const m=await page.evaluate(()=>etapa8QA.snapshot().mode),won=st.state==='win'||m==='dialog';
  report.push({vista:`${v.tag} ${v.w}x${v.h}`,reto:id,forma:way,resultado:won?'ganado':'perdido ('+(st.state||m)+')',toques:taps||'arrastre',segundos:+((Date.now()-t0)/1000).toFixed(1)});
  if(!won){problems.push(`${label}: no se completó con toques (${m}).`);await page.screenshot({path:path.join(out,`${v.tag}_${i+1}_${id}_${way}_fallo.png`)});}
  if(errors.length)problems.push(`${label}: errores de consola: ${errors.join(' | ')}`);
  await ctx.close();}
 await browser.close();console.table(report);
 if(problems.length){console.error('Problemas táctiles:\n- '+[...new Set(problems)].join('\n- '));process.exit(1);}
 console.log('Táctil: los cinco retos se completan con toques en vertical y horizontal. Capturas en '+path.relative(root,out));})().catch(e=>{console.error(e);process.exit(1);});

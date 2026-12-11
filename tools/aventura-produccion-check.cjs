/* Etapas 5 a 9 en el sitio publicado: arma el paquete limpio, lo sirve como si fuera un dominio externo
 * (magdaleno.test apunta a 127.0.0.1 solo dentro de este Chrome de prueba) y revisa que:
 * - el paquete lleve las etapas 5 a 8, la 9 solo si src/data.js la publica, y nada del material de revisión;
 * - sw.js tenga exactamente las listas de tools/aventura-archivos.cjs (AVENTURA y ETAPA9);
 * - el menú muestre las ocho etapas, y la secreta solo si la etapa 9 está publicada y desbloqueada;
 * - cada etapa 5 a 8 cargue sin errores ni archivos faltantes, en escritorio y en celular;
 * - el final de la etapa 8 muestre la pista a la etapa 9 solo si está publicada, nunca el menú local, y siempre el videoclip en Drive.
 * Mientras la etapa 9 no esté publicada, una segunda pasada arma un paquete simulado con ella
 * (MAGDALENO_ETAPA9=simular) y revisa el desbloqueo, la pista, el bloqueo y la carga del videoclip.
 * Uso: node tools/aventura-produccion-check.cjs. No publica nada: el servidor escucha solo en 127.0.0.1. */
const {chromium}=require('./browser.cjs'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),{execFileSync}=require('child_process');
const aventura=require('./aventura-archivos.cjs');
const root=path.resolve(__dirname,'..'),PORT=4191,HOST='magdaleno.test',BASE=`http://${HOST}:${PORT}/`;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp','.json':'application/json','.webmanifest':'application/manifest+json','.m4a':'audio/mp4','.mp4':'video/mp4','.wav':'audio/wav'};
// Los archivos de la etapa 9 viven en prototipo/ sin seguimiento hasta publicarla: en un clon limpio no están.
const HAS9=fs.existsSync(path.join(root,'prototipo','etapa9-guion.js'));
const SECRETO=JSON.stringify({version:1,unlocked:true,seen:false});

function build(dist,simular){fs.rmSync(dist,{recursive:true,force:true});execFileSync(process.execPath,[path.join(__dirname,'build-web.cjs'),dist],{stdio:'ignore',env:{...process.env,MAGDALENO_ETAPA9:simular?'simular':''}});}

async function revisar(dist,con9,completo){
 const errors=[],checks={con9};
 // Paquete
 const list=aventura(),list9=HAS9?aventura.etapa9Files():[],want=[...list,...(con9?list9:[])],protoFiles=[];
 (function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);e.isDirectory()?walk(p):protoFiles.push(path.relative(dist,p).split(path.sep).join('/'));}})(path.join(dist,'prototipo'));
 assert.deepEqual(protoFiles.sort(),[...new Set(want)].sort(),'prototipo/ del paquete no calza con la lista');
 assert(!protoFiles.some(f=>/index\.html$|movimientos|ETAPA_|\.md$|\.zip$|respaldo|realistas|originales|laminas-revis/.test(f)),'El paquete lleva archivos que no se publican');
 if(!con9)assert(!protoFiles.some(f=>/etapa9/.test(f)),'La etapa 9 entra al paquete sin estar publicada');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8'),swList=name=>JSON.parse(sw.match(new RegExp('const '+name+'=(\\[[^\\]]*\\])'))[1].replace(/'/g,'"'));
 assert.deepEqual(swList('AVENTURA'),list.map(f=>'./'+f),'sw.js AVENTURA desactualizado: vuelve a generarlo con tools/aventura-archivos.cjs');
 assert.deepEqual(swList('ETAPA9'),(aventura.etapa9Publica()?list9:[]).map(f=>'./'+f),'sw.js ETAPA9 desactualizado: vuelve a generarlo con tools/aventura-archivos.cjs 9');
 checks.paquete={archivos:want.length,mb:+(want.reduce((s,f)=>s+fs.statSync(path.join(dist,f)).size,0)/1048576).toFixed(1)};

 const server=http.createServer((req,res)=>{const p=decodeURIComponent(new URL(req.url,'http://x').pathname);const file=path.resolve(dist,'.'+(p.endsWith('/')?p+'index.html':p));
  if(!file.startsWith(dist)){res.writeHead(403).end();return;}fs.readFile(file,(e,d)=>{if(e){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(d);});});
 await new Promise(r=>server.listen(PORT,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true,channel:'chrome',args:['--mute-audio','--autoplay-policy=no-user-gesture-required',`--host-resolver-rules=MAP ${HOST} 127.0.0.1`,`--unsafely-treat-insecure-origin-as-secure=http://${HOST}:${PORT}`]});
 const open=async(url,opts={},secreto=false)=>{const ctx=await browser.newContext({viewport:{width:1280,height:720},...opts}),page=await ctx.newPage(),bad=[];
  if(secreto)await ctx.addInitScript(v=>{try{localStorage.setItem('magdaleno_secreto_v1',v);}catch{}},SECRETO);
  page.on('pageerror',e=>bad.push('error: '+e.message));page.on('console',m=>{if(m.type()==='error'&&!/status of 404/.test(m.text()))bad.push('consola: '+m.text());});
  page.on('response',r=>{if(r.status()>=400&&!(!con9&&r.url().endsWith('/prototipo/etapa9.html')))bad.push(r.status()+' '+r.url());});page.on('requestfailed',r=>bad.push('falla '+r.url()));
  await page.goto(url);return{ctx,page,bad};};
 try{
  // Menú principal: ocho etapas; la secreta solo si la etapa 9 está publicada (el registro de desbloqueo existe).
  {const{ctx,page,bad}=await open(BASE,{},true);
   await page.waitForFunction(()=>window.Magdaleno?.campaign);await page.waitForTimeout(400);
   const m=await page.evaluate(()=>({last:Magdaleno.campaign.last,stages:[...document.querySelectorAll('.campaign-nav a[data-stage]')].map(a=>a.getAttribute('href')),secret:[...document.querySelectorAll('a[data-secret]')].map(a=>a.getAttribute('href'))}));
   assert.equal(m.last,8);assert.equal(m.stages.length,8);
   for(const n of[5,6,7,8])assert(m.stages[n-1].includes('prototipo/etapa'+n+'.html'),'Enlace a la etapa '+n);
   if(con9)assert.deepEqual(m.secret,['prototipo/etapa9.html'],'Falta la etapa secreta en el menú');else assert.equal(m.secret.length,0,'La etapa secreta aparece sin estar publicada');
   const r9=await page.evaluate(()=>fetch('prototipo/etapa9.html').then(r=>r.status));assert.equal(r9,con9?200:404,'etapa9.html en el paquete');
   errors.push(...bad);checks.menu=m;await ctx.close();}
  // Cada etapa 5 a 8, en escritorio y en celular horizontal.
  if(completo){const QA={5:'etapa5QA',6:'etapa6QA',7:'etapa7QA',8:'etapa8QA'};checks.etapas={};
   for(const n of[5,6,7,8])for(const[label,opts]of[['escritorio',{}],['celular',{viewport:{width:844,height:390},isMobile:true,hasTouch:true}]]){
    const{ctx,page,bad}=await open(BASE+'prototipo/etapa'+n+'.html?qa=1',opts);
    await page.waitForFunction(q=>!!window[q],QA[n],{timeout:20000});await page.waitForLoadState('networkidle');
    const info=await page.evaluate(()=>({title:document.title,chapter:document.querySelector('.chapter')?.textContent||'',chapterHref:document.querySelector('.chapter')?.getAttribute('href'),overflowX:document.documentElement.scrollWidth>innerWidth+1,local:/local|prueba/i.test(document.title+' '+(document.querySelector('.chapter')?.textContent||''))}));
    assert(!info.local,'Texto de prueba local en la etapa '+n+': '+info.title+' / '+info.chapter);assert.equal(info.chapterHref,'../index.html');assert(!info.overflowX,'Desborde horizontal en la etapa '+n+' '+label);
    errors.push(...bad.map(b=>'etapa '+n+' '+label+': '+b));checks.etapas[n+' '+label]=info.title;await ctx.close();}}
  // Final de la etapa 8: pista a la etapa 9 solo si está publicada; nunca el menú local; siempre el videoclip en Drive (pestaña aparte).
  {const{ctx,page,bad}=await open(BASE+'prototipo/etapa8.html?qa=1');await page.waitForFunction(()=>!!window.etapa8QA);
   await page.evaluate(()=>{etapa8QA.select('marcelo');etapa8QA.finalCard();});
   /* Se mira si el botón se ve de verdad (estilo calculado), no solo el atributo hidden. */
   const f=await page.evaluate(()=>{const oculto=id=>getComputedStyle(document.getElementById(id)).display==='none';return{pista:oculto('pista'),locales:oculto('locales'),final:!document.getElementById('final').hidden,secreto:JSON.parse(localStorage.getItem('magdaleno_secreto_v1')||'null')?.unlocked===true,video:(v=>({oculto:oculto('videoclip'),href:v.href,target:v.target,rel:v.rel}))(document.getElementById('videoclip'))};});
   assert(f.final,'No se mostró el final');assert(f.secreto,'El final de la etapa 8 no guardó el desbloqueo');assert.equal(f.pista,!con9,con9?'Falta la pista de la etapa 9':'Se ve la pista de la etapa 9');assert(f.locales,'Se ve el botón de etapas locales');assert(!f.video.oculto,'Falta el botón del videoclip');assert(/^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view$/.test(f.video.href),'Enlace del videoclip inesperado: '+f.video.href);assert.equal(f.video.target,'_blank');assert(/noopener/.test(f.video.rel),'El videoclip debe abrir con noopener');
   errors.push(...bad.map(b=>'final 8: '+b));checks.final8=f;await ctx.close();}
  if(con9){
   // Sin desbloqueo: aviso de bloqueo y nada más.
   {const{ctx,page,bad}=await open(BASE+'prototipo/etapa9.html');await page.waitForTimeout(800);
    const lock=await page.evaluate(()=>!document.getElementById('bloqueo').hidden);assert(lock,'La etapa 9 abre sin el desbloqueo');errors.push(...bad.map(b=>'etapa 9 bloqueada: '+b));await ctx.close();}
   // Desbloqueada: carga modelos y canción y se reproduce, en escritorio y celular horizontal.
   checks.etapa9={};
   for(const[label,opts]of[['escritorio',{}],['celular',{viewport:{width:844,height:390},isMobile:true,hasTouch:true}]]){
    const{ctx,page,bad}=await open(BASE+'prototipo/etapa9.html',opts,true);
    await page.waitForFunction(()=>window.__listo===true,null,{timeout:60000});
    const s=await page.evaluate(()=>({lock:!document.getElementById('bloqueo').hidden,start:!document.getElementById('inicio').hidden,overflowX:document.documentElement.scrollWidth>innerWidth+1,overflowY:document.documentElement.scrollHeight>innerHeight+1}));
    assert(!s.lock,'La etapa 9 sigue bloqueada con el desbloqueo');assert(s.start,'No aparece el botón para reproducir');assert(!s.overflowX&&!s.overflowY,'La etapa 9 no cabe en '+label);
    await page.click('#play-start');await page.waitForTimeout(2500);
    const t=await page.evaluate(()=>({tiempo:+(document.getElementById('avance')?.value||0)}));
    assert(t.tiempo>1,'El videoclip no avanza al reproducir ('+label+')');
    errors.push(...bad.map(b=>'etapa 9 '+label+': '+b));checks.etapa9[label]={...s,...t};await ctx.close();}
   // Modelos: los mismos que pide el montaje.
   {const{ctx,page,bad}=await open(BASE+'prototipo/etapa9.html?qa=1',{},true);await page.waitForFunction(()=>window.etapa9QA,null,{timeout:60000});
    const st=await page.evaluate(()=>etapa9QA.state());assert.equal(st.sprites,list9.filter(f=>f.includes('/sprites/')).length,'Modelos cargados');assert(st.audioOk,'La canción no cargó');
    errors.push(...bad.map(b=>'etapa 9 qa: '+b));checks.etapa9.modelos=st.sprites;await ctx.close();}
  }
 }finally{await browser.close();server.close();}
 assert.deepEqual(errors,[]);
 return checks;
}

(async()=>{
 const publicada=aventura.etapa9Publica(),result={status:'passed',etapa9Publicada:publicada};
 const dist=path.resolve(root,'..','magdaleno_dist_prueba');build(dist,false);
 result.publicado=await revisar(dist,publicada,true);
 if(!publicada&&!HAS9)result.simulacionEtapa9='omitida: los archivos de la etapa 9 no están en este clon (prototipo/ sin seguimiento)';
 if(!publicada&&HAS9){const sim=path.resolve(root,'..','magdaleno_dist_prueba_etapa9');build(sim,true);result.simulacionEtapa9=await revisar(sim,true,false);fs.rmSync(sim,{recursive:true,force:true});}
 console.log(JSON.stringify(result,null,1));
})().catch(e=>{console.error(e);process.exitCode=1;});

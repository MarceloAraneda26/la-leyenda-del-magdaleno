/* Etapas 5 a 8 en el sitio publicado: arma el paquete limpio, lo sirve como si fuera un dominio externo
 * (magdaleno.test apunta a 127.0.0.1 solo dentro de este Chrome de prueba) y revisa que:
 * - el paquete lleve las etapas 5 a 8 y nada de la etapa 9 ni del material de revisión;
 * - sw.js guarde sin conexión exactamente la lista de tools/aventura-archivos.cjs;
 * - el menú muestre las ocho etapas y nunca la secreta, aunque el registro de desbloqueo exista;
 * - cada etapa 5 a 8 cargue sin errores ni archivos faltantes, en escritorio y en celular;
 * - el final de la etapa 8 no muestre la pista de la etapa 9 ni el menú local.
 * Uso: node tools/aventura-produccion-check.cjs. No publica nada: el servidor escucha solo en 127.0.0.1. */
const {chromium}=require('./browser.cjs'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),{execFileSync}=require('child_process');
const aventuraFiles=require('./aventura-archivos.cjs');
const root=path.resolve(__dirname,'..'),dist=path.resolve(root,'..','magdaleno_dist_prueba'),PORT=4191,HOST='magdaleno.test',BASE=`http://${HOST}:${PORT}/`;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp','.json':'application/json','.webmanifest':'application/manifest+json','.m4a':'audio/mp4','.mp4':'video/mp4','.wav':'audio/wav'};

(async()=>{
 fs.rmSync(dist,{recursive:true,force:true});execFileSync(process.execPath,[path.join(__dirname,'build-web.cjs'),dist],{stdio:'ignore'});
 const errors=[],checks={};
 // Paquete
 const list=aventuraFiles(),protoFiles=[];(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);e.isDirectory()?walk(p):protoFiles.push(path.relative(dist,p).split(path.sep).join('/'));}})(path.join(dist,'prototipo'));
 assert.deepEqual(protoFiles.sort(),[...list].sort(),'prototipo/ del paquete no calza con la lista');
 assert(!protoFiles.some(f=>/etapa9|index\.html$|movimientos|ETAPA_|\.md$|\.zip$/.test(f)),'El paquete lleva archivos que no se publican');
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8'),swList=JSON.parse(sw.match(/const AVENTURA=(\[[^\]]*\])/)[1].replace(/'/g,'"'));
 assert.deepEqual(swList,list.map(f=>'./'+f),'sw.js AVENTURA desactualizado: vuelve a generarlo desde tools/aventura-archivos.cjs');
 checks.paquete={archivos:list.length,mb:+(list.reduce((s,f)=>s+fs.statSync(path.join(dist,f)).size,0)/1048576).toFixed(1)};

 const server=http.createServer((req,res)=>{const p=decodeURIComponent(new URL(req.url,'http://x').pathname);const file=path.resolve(dist,'.'+(p.endsWith('/')?p+'index.html':p));
  if(!file.startsWith(dist)){res.writeHead(403).end();return;}fs.readFile(file,(e,d)=>{if(e){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(d);});});
 await new Promise(r=>server.listen(PORT,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true,channel:'chrome',args:['--mute-audio',`--host-resolver-rules=MAP ${HOST} 127.0.0.1`,`--unsafely-treat-insecure-origin-as-secure=http://${HOST}:${PORT}`]});
 const open=async(url,opts={})=>{const ctx=await browser.newContext({viewport:{width:1280,height:720},...opts}),page=await ctx.newPage(),bad=[];
  page.on('pageerror',e=>bad.push('error: '+e.message));page.on('console',m=>{if(m.type()==='error'&&!/status of 404/.test(m.text()))bad.push('consola: '+m.text());});
  page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/prototipo/etapa9.html'))bad.push(r.status()+' '+r.url());});page.on('requestfailed',r=>bad.push('falla '+r.url()));
  await page.goto(url);return{ctx,page,bad};};
 try{
  // Menú principal: ocho etapas y sin etapa secreta.
  {const{ctx,page,bad}=await open(BASE);await page.evaluate(()=>localStorage.setItem('magdaleno_secreto_v1',JSON.stringify({version:1,unlocked:true,seen:false})));await page.reload();
   await page.waitForFunction(()=>window.Magdaleno?.campaign);await page.waitForTimeout(400);
   const m=await page.evaluate(()=>({last:Magdaleno.campaign.last,stages:[...document.querySelectorAll('.campaign-nav a[data-stage]')].map(a=>a.getAttribute('href')),secret:document.querySelectorAll('a[data-secret]').length}));
   assert.equal(m.last,8);assert.equal(m.stages.length,8);assert.equal(m.secret,0,'La etapa secreta aparece en el sitio publicado');
   for(const n of[5,6,7,8])assert(m.stages[n-1].includes('prototipo/etapa'+n+'.html'),'Enlace a la etapa '+n);
   const r9=await page.evaluate(()=>fetch('prototipo/etapa9.html').then(r=>r.status));assert.equal(r9,404,'etapa9.html no debe existir en el paquete');
   errors.push(...bad);checks.menu=m;await ctx.close();}
  // Cada etapa, en escritorio y en celular horizontal, con su modo de demostración unos segundos.
  const QA={5:'etapa5QA',6:'etapa6QA',7:'etapa7QA',8:'etapa8QA'};checks.etapas={};
  for(const n of[5,6,7,8])for(const[label,opts]of[['escritorio',{}],['celular',{viewport:{width:844,height:390},isMobile:true,hasTouch:true}]]){
   const{ctx,page,bad}=await open(BASE+'prototipo/etapa'+n+'.html?qa=1',opts);
   await page.waitForFunction(q=>!!window[q],QA[n],{timeout:20000});await page.waitForLoadState('networkidle');
   const info=await page.evaluate(()=>({title:document.title,chapter:document.querySelector('.chapter')?.textContent||'',chapterHref:document.querySelector('.chapter')?.getAttribute('href'),overflowX:document.documentElement.scrollWidth>innerWidth+1,local:/local|prueba/i.test(document.title+' '+(document.querySelector('.chapter')?.textContent||''))}));
   assert(!info.local,'Texto de prueba local en la etapa '+n+': '+info.title+' / '+info.chapter);assert.equal(info.chapterHref,'../index.html');assert(!info.overflowX,'Desborde horizontal en la etapa '+n+' '+label);
   errors.push(...bad.map(b=>'etapa '+n+' '+label+': '+b));checks.etapas[n+' '+label]=info.title;await ctx.close();}
  // Final de la etapa 8 fuera de local: sin pista ni menú local.
  {const{ctx,page,bad}=await open(BASE+'prototipo/etapa8.html?qa=1');await page.waitForFunction(()=>!!window.etapa8QA);
   await page.evaluate(()=>{etapa8QA.select('marcelo');etapa8QA.finalCard();});
   const f=await page.evaluate(()=>({pista:document.getElementById('pista').hidden,locales:document.getElementById('locales').hidden,final:!document.getElementById('final').hidden}));
   assert(f.final,'No se mostró el final');assert(f.pista,'Se ve la pista de la etapa 9');assert(f.locales,'Se ve el botón de etapas locales');errors.push(...bad.map(b=>'final 8: '+b));checks.final8=f;await ctx.close();}
 }finally{await browser.close();server.close();}
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({status:'passed',checks,errors},null,1));
})().catch(e=>{console.error(e);process.exitCode=1;});

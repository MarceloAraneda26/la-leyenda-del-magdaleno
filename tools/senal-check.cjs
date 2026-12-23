/* Señal débil: con el juego ya guardado, las etapas abren aunque la red casi no responda, sin mezclar publicaciones.
 * Un servidor propio entrega la publicación A o la B (mismo número de versión, archivos distintos) y simula red muda, cortada o con demoras.
 * Uso: node tools/senal-check.cjs [caso] (MAGDALENO_MOTOR=webkit para el motor de Safari; ahí no se puede detener el service worker) */
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('./browser.cjs'),{marca,lista,huella}=require('./edicion.cjs'),root=path.resolve(__dirname,'..'),webkit=process.env.MAGDALENO_MOTOR==='webkit';
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp','.webmanifest':'application/manifest+json'};
const lista0=lista(fs.readFileSync(path.join(root,'sw.js'),'utf8')),E1=['index.html','#start-button'],E3=['etapa3.html','#scooter-start'],E7=['prototipo/etapa7.html','#start'],espera=ms=>new Promise(f=>setTimeout(f,ms));
async function sitio(){const pedidos=[],abiertas=new Set(),s={pedidos,modo:'bien',edicion:'A',cache:'no-store',demora:()=>0};
 // Cada archivo de código dice de qué publicación es; las páginas y sw.js llevan la marca del paquete.
 const contenido=(nombre,ed)=>{const b=fs.readFileSync(path.join(root,nombre));if(nombre==='sw.js')return marca(nombre,b.toString(),ed,huellas(ed))+`\nconst abrir=caches.open.bind(caches);let roto=false;caches.open=n=>roto?Promise.reject(new Error('sin almacenamiento')):abrir(n);self.addEventListener('message',e=>{if(e.data==='romper')roto=true;});`;
  if(nombre.endsWith('.html'))return marca(nombre,b.toString(),ed);if(nombre.endsWith('.js'))return b+`\n;(window.__ed=window.__ed||{})[${JSON.stringify(nombre)}]='${ed}';`;return b;};
 const listas={},huellas=ed=>listas[ed]||=Object.fromEntries(lista(fs.readFileSync(path.join(root,'sw.js'),'utf8')).map(f=>[f,huella(Buffer.from(contenido(f,ed)))]));
 const servidor=http.createServer(async(q,r)=>{const nombre=new URL(q.url,'http://x').pathname.slice(1)||'index.html',file=path.resolve(root,nombre),ed=s.atrasado?.(nombre)?'A':s.edicion;pedidos.push(nombre);if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){r.writeHead(404).end();return;}
  const ms=s.demora(nombre);if(s.modo==='muda'||ms===Infinity)return;if(ms)await espera(ms);
  const bytes=Buffer.from(contenido(nombre,ed)),cabecera={'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':nombre==='sw.js'?'no-store':s.cache};
  if(s.modo==='cortada'){r.writeHead(200,{...cabecera,'Content-Length':bytes.length});r.write(bytes.subarray(0,Math.min(200,bytes.length>>1)));return;}r.writeHead(200,cabecera).end(bytes);});
 servidor.on('connection',c=>{abiertas.add(c);c.on('close',()=>abiertas.delete(c));});await new Promise(f=>servidor.listen(0,'127.0.0.1',f));
 s.base='http://127.0.0.1:'+servidor.address().port+'/';s.pon=o=>{Object.assign(s,{demora:()=>0,atrasado:null},o);pedidos.length=0;for(const c of abiertas)c.destroy();};s.cierra=()=>{for(const c of abiertas)c.destroy();servidor.close();};return s;}
(async()=>{const browser=await chromium.launch({headless:true,channel:'chrome'}),result={};
 const solo=process.argv[2],caso=async(nombre,fn,cache='no-store')=>{if(solo&&solo!==nombre)return;const s=await sitio();s.cache=cache;const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),p=await c.newPage(),errores=[];p.on('pageerror',e=>errores.push(e.message));
  const guardado=async ed=>{for(const fin=Date.now()+25000;;){if(await p.evaluate(async ([ed,archivos])=>{const k=(await caches.keys()).filter(k=>k.startsWith('magdaleno-mobile-'));if(k.length!==1||!k[0].endsWith('-'+ed)||navigator.serviceWorker.controller?.state!=='activated')return false;const o=new Set((await(await caches.open(k[0])).keys()).map(r=>new URL(r.url).pathname.slice(1)));return archivos.every(f=>o.has(f));},[ed,lista0]).catch(()=>false))return;assert(Date.now()<fin,nombre+': el juego no terminó de guardarse.');await espera(150);}};
  const lista=async(q,tope)=>p.waitForFunction(q=>{const x=document.querySelector(q);return x&&!x.disabled;},q,{timeout:tope}),abre=async([u,q],tope=12000)=>{const t=Date.now();await p.goto(s.base+u,{timeout:tope,waitUntil:'commit'});await lista(q,tope);return Date.now()-t;};
  // Una página y todos sus archivos deben ser de la misma publicación.
  const entera=async(ed,cuando)=>{const v=await p.evaluate(()=>({pagina:document.documentElement.dataset.edicion,archivos:Object.entries(window.__ed||{})}));assert(v.archivos.length>5);assert.equal(v.pagina,ed,cuando);assert.deepEqual(v.archivos.filter(([,e])=>e!==ed),[],cuando+': archivos de otra publicación');};
  try{await p.addInitScript(()=>{localStorage.setItem('magdaleno_equipo_v1','telefono');localStorage.setItem('magdaleno_sound_v1','off');localStorage.setItem('magdaleno_campaign_v1',JSON.stringify({version:1,completed:8,hero:'marcelo'}));});
   await p.goto(s.base);await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>0));await guardado('A');result[nombre]=await fn({s,p,c,abre,lista,entera,guardado})||'bien';assert.deepEqual(errores,[],nombre+': '+errores);}catch(e){e.message=nombre+': '+e.message;throw e;}finally{s.cierra();await c.close();}};
 const sinSw=n=>n==='sw.js'?Infinity:0; // La publicación nueva está en la red, pero el service worker nuevo todavía no se instala.
 const casos=[
  ()=>caso('muda',async({s,abre,entera})=>{s.pon({modo:'muda'});const t=[];for(const x of [E1,E3,E7])t.push(await abre(x));await entera('A','red muda');assert(Math.max(...t)<8000,'tarda '+t);return t;}),
  ()=>caso('cortada',async({s,abre})=>{s.pon({modo:'cortada'});const t=[];for(const x of [E1,E7])t.push(await abre(x));assert(Math.max(...t)<8000,'tarda '+t);
   s.pon({modo:'bien'});t.push(await abre(E7));assert(s.pedidos.includes('prototipo/etapa7.html')&&s.pedidos.includes('prototipo/etapa7.js'),'al volver la señal no se usa la red');return t;}),
  ()=>caso('archivoLento',async({s,abre,entera})=>{s.pon({demora:n=>/etapa7-(sim|draw)\.js|\.webp$/.test(n)?15000:sinSw(n)});const t=await abre(E7);await entera('A','misma publicación con archivos lentos');assert(t<8000,'tarda '+t);return t;}),
  ()=>caso('publicada',async({s,abre,entera})=>{s.pon({edicion:'B',demora:sinSw});await abre(E1);await entera('B','publicación nueva');
   s.pon({edicion:'B',demora:n=>/src\/game\.js|campana\.js/.test(n)?4200:sinSw(n)});await abre(E1);await entera('B','publicación nueva con un archivo lento');await abre(E7);await entera('B','etapa 7 nueva con un archivo lento');
   s.pon({edicion:'B',modo:'muda'});await abre(E7);await entera('A','publicación anterior, sin red');}),
  ()=>caso('abandonada',async({s,p,lista,entera})=>{s.pon({edicion:'B',demora:n=>n.endsWith('etapa6.html')?Infinity:n.endsWith('etapa7.html')?2300:/etapa7\.js|\.webp$/.test(n)?1200:sinSw(n)});
   await p.evaluate(()=>{location.href='prototipo/etapa6.html';});await espera(300);await p.goto(s.base+E7[0],{waitUntil:'commit'});await lista(E7[1],15000);await entera('B','después de abandonar otra página');assert(s.pedidos.some(n=>n.endsWith('.webp')),'las láminas no salieron de la red');}),
  ()=>caso('atrasados',async({s,p,abre,entera})=>{
   // Un archivo atrasado de las etapas 5 a 8 no se guarda; uno esencial impide instalar hasta que llegue bien.
   const instala=()=>p.evaluate(async()=>{const r=await navigator.serviceWorker.ready;await r.update().catch(()=>{});}),cache=()=>p.evaluate(async()=>{const o=[];for(const k of (await caches.keys()).filter(k=>k.endsWith('-B'))){const c=await caches.open(k);for(const r of await c.keys())o.push(new URL(r.url).pathname.slice(1));}return o;});
   s.pon({edicion:'B',atrasado:n=>n==='src/game.js'});await instala();await espera(2500);assert.deepEqual(await cache(),[],'se instaló con un archivo esencial de otra publicación');
   s.pon({edicion:'B',atrasado:n=>/etapa7(-sim\.js|\.html)$/.test(n)});await instala();for(const fin=Date.now()+15000;!(await cache()).includes('prototipo/etapa8.js');){assert(Date.now()<fin,'no se instaló al llegar bien');await espera(150);}await espera(1500);
   const k=await cache();assert(!k.includes('prototipo/etapa7.html')&&!k.includes('prototipo/etapa7-sim.js')&&k.includes('prototipo/etapa7.js'),'se guardó un archivo atrasado');
   s.pon({edicion:'B'});await abre(E7);await entera('B','después de una instalación con atrasos');await espera(1200);s.pon({edicion:'B',modo:'muda'});await abre(E7);await entera('B','sin red, después de rellenar lo que faltaba');}),
  ()=>caso('sinAlmacenamiento',async({s,p,abre,entera})=>{await p.evaluate(()=>navigator.serviceWorker.controller.postMessage('romper'));await espera(300);s.pon({});await abre(E3);await entera('A','con el almacenamiento roto');}),
  ()=>caso('cacheHTTP',async({s,p,abre,guardado,entera})=>{await abre(E7);s.pon({edicion:'B'});await p.evaluate(async()=>{(await navigator.serviceWorker.ready).update();});await guardado('B');
   const viejos=await p.evaluate(async()=>{const o=await caches.open((await caches.keys())[0]),mal=[];for(const k of await o.keys())if(/\.(js|html)(\?|$)/.test(k.url)&&!/B(';|">|" )/.test(await(await o.match(k)).text()))mal.push(k.url);return mal;});assert.deepEqual(viejos,[],'quedaron guardados archivos de la publicación anterior');
   s.pon({edicion:'B',modo:'muda'});await abre(E7);await entera('B','copia nueva, sin red');},'public,max-age=600'),
 ];
 if(!webkit)casos.push(()=>caso('reinicio',async({s,p,c,abre})=>{const cdp=await c.newCDPSession(p);await cdp.send('ServiceWorker.enable');const pide=()=>p.evaluate(async()=>{const t=performance.now(),x=await(await fetch('etapa7-sim.js')).text();return{ed:/='(\w)';$/.exec(x)[1],ms:Math.round(performance.now()-t)};});
   s.pon({edicion:'B',demora:sinSw});await abre(E7);await cdp.send('ServiceWorker.stopAllWorkers');s.demora=n=>n.endsWith('etapa7-sim.js')?4000:sinSw(n);const nueva=await pide();assert.equal(nueva.ed,'B','tras reiniciarse mezcla publicaciones');
   s.pon({modo:'muda',edicion:'B'});await abre(E7);await cdp.send('ServiceWorker.stopAllWorkers');const vieja=await pide();assert(vieja.ed==='A'&&vieja.ms<2000,'tras reiniciarse olvida que la página salió de la copia: '+JSON.stringify(vieja));return[nueva.ms,vieja.ms];}));
 try{await Promise.all([0,1,2,3].map(async()=>{while(casos.length)await casos.shift()();}));console.log(JSON.stringify(result));}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});

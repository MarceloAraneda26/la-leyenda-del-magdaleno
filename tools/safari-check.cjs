/* Diferencias de Safari (iPhone y iPad) que Chrome no muestra. Se imitan en Chrome; no reemplaza probar en un equipo real.
 * - Lectura: selección de texto con prefijo, flechas que no salen como emoji y etiquetas de la app instalada.
 * - Sin «filter» en el lienzo: las caras grises del brindis siguen grises y la conversación de la plaza se dibuja sin errores.
 * - Sonido detenido por el sistema («interrupted»): vuelve al tocar la pantalla en las ocho etapas.
 * - Etapas sin desplazamiento de página, flechas visibles y centradas, e indicación de instalar para iPhone.
 * Uso: node tools/safari-check.cjs (con MAGDALENO_MOTOR=webkit corre en el motor de Safari; el de Windows no tiene sonido y esa parte se omite) */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('./browser.cjs'),prime=require('./campaign-fixture.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'qa','safari'),base=process.env.MAGDALENO_TEST_URL||'http://127.0.0.1:4173';fs.mkdirSync(out,{recursive:true});
const lee=f=>fs.readFileSync(path.join(root,f),'utf8'),PAG=n=>n===1?'index.html':n<5?`etapa${n}.html`:`prototipo/etapa${n}.html`;
const PARTIR=[,'#start-button','#runner-start','#scooter-start','#e4-start','#start','#start','#start','#start'];
// 1. Lectura.
for(const f of ['styles.css','mobile.css','menu.css','story.css','etapa2.css','etapa3.css','etapa4.css','prototipo/etapa5.css','prototipo/etapa6.css','prototipo/etapa7.css','prototipo/etapa8.css'])for(const [,regla]of lee(f).matchAll(/\{([^{}]*)\}/g))
 if(/(^|;)\s*user-select:none/.test(regla))assert(/-webkit-user-select:none/.test(regla),f+': user-select sin -webkit-, Safari lo ignora: '+regla.slice(0,80));
for(const f of [...[1,2,3,4,5,6,7,8].map(PAG),'movil.html','prototipo/etapa5.js','prototipo/etapa8-retos.js','src/etapa4-draw.js']){const s=lee(f).replace(/\/\/ .*$/gm,'');assert(!/[◀▶♥](?!\uFE0E|\\uFE0E)/.test(s),f+': ◀, ▶ o ♥ sin U+FE0E sale como emoji en el iPhone.');}
assert(!/black-translucent/.test(lee('index.html')),'black-translucent deja una franja vacía en la app instalada.');
(async()=>{const browser=await chromium.launch({headless:true,channel:'chrome'}),errors=[],result={};
 const abrir=async(n,{w=390,h=844,sonido=false,densidad=1}={})=>{const context=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:densidad,isMobile:true,hasTouch:true,serviceWorkers:'block'}),page=await context.newPage();await prime(page,8);
  page.on('pageerror',e=>errors.push(`Etapa ${n}: ${e.message}`));page.on('console',m=>{if(m.type()==='error')errors.push(`Etapa ${n}: ${m.text()}`);});
  await page.addInitScript(sonido=>{delete CanvasRenderingContext2D.prototype.filter;Object.defineProperty(Navigator.prototype,'standalone',{configurable:true,get:()=>false});if(!navigator.maxTouchPoints)Object.defineProperty(Navigator.prototype,'maxTouchPoints',{configurable:true,get:()=>5});if(sonido)localStorage.setItem('magdaleno_sound_v1','on');
   // El sistema detiene el sonido cuando la prueba lo pide; resume() lo devuelve.
   window.__audio={corte:false,llamadas:0};if(!window.AudioContext)return;const P=BaseAudioContext.prototype,estado=Object.getOwnPropertyDescriptor(P,'state').get,resume=AudioContext.prototype.resume;
   Object.defineProperty(P,'state',{configurable:true,get(){return __audio.corte?'interrupted':estado.call(this);}});AudioContext.prototype.resume=function(){if(__audio.corte){__audio.llamadas++;__audio.corte=false;}return resume.call(this);};},sonido);
  await page.goto(`${base}/${PAG(n)}?qa=1`);await page.waitForFunction(s=>{const b=document.querySelector(s);return b&&!b.disabled;},PARTIR[n],{timeout:60000});return{context,page};};
 try{
  const etapa=async n=>{const{context,page}=await abrir(n,{sonido:true});
   // 2. La página no se desplaza ni rebota.
   const fijo=await page.evaluate(()=>({html:getComputedStyle(document.documentElement).overflowY,body:getComputedStyle(document.body).overflowY,sobra:document.documentElement.scrollHeight-innerHeight}));
   // El overflow de body pasa a la página solo si html no define el suyo.
   assert((fijo.html==='hidden'||fijo.html==='visible'&&fijo.body==='hidden')&&fijo.sobra<=1,`Etapa ${n}: la página se puede desplazar en Safari: ${JSON.stringify(fijo)}`);
   // 3. Sonido interrumpido: el siguiente toque lo retoma.
   await page.locator(PARTIR[n]).tap();await page.waitForTimeout(400);
   if(await page.evaluate(()=>!!window.AudioContext)){await page.evaluate(()=>{__audio.corte=true;__audio.llamadas=0;});await page.evaluate(()=>document.body.dispatchEvent(new MouseEvent('click',{bubbles:true})));
   assert(await page.evaluate(()=>__audio.llamadas)>0,`Etapa ${n}: el sonido no vuelve al tocar tras una llamada.`);
   await page.evaluate(()=>{__audio.corte=true;__audio.llamadas=0;document.dispatchEvent(new Event('visibilitychange'));});assert(await page.evaluate(()=>__audio.llamadas)>0,`Etapa ${n}: el sonido no vuelve al regresar a la página.`);}else result.sonido='omitido: el motor no tiene AudioContext';
   // 4. Flechas dibujadas: con tamaño, centradas en su botón y sin tapar el toque.
   const flechas=await page.evaluate(()=>[...document.querySelectorAll('svg.flecha')].map(s=>{for(let e=s;e;e=e.parentElement){e.hidden=false;if(getComputedStyle(e).display==='none')e.style.setProperty('display','block','important');}const a=s.getBoundingClientRect(),p=s.firstElementChild.getBoundingClientRect(),b=s.parentElement.getBoundingClientRect(),c=getComputedStyle(s);return{w:a.width,figura:Math.min(p.width,p.height)/parseFloat(getComputedStyle(s.parentElement).fontSize),dx:Math.abs(a.x+a.width/2-b.x-b.width/2),dy:Math.abs(a.y+a.height/2-b.y-b.height/2),toque:c.pointerEvents,relleno:c.fill};}));
   assert.equal(flechas.length,n===3?0:2,`Etapa ${n}: faltan flechas.`);
   for(const f of flechas)assert(f.w>=12&&f.w<=34&&f.figura>=.65&&f.dx<=2&&f.dy<=4&&f.toque==='none'&&f.relleno!=='none',`Etapa ${n}: flecha mal dibujada ${JSON.stringify(f)}`);
   await context.close();return flechas.length;};
  for(const lote of [[1,2,3,4],[5,6,7,8]])for(const [i,f]of(await Promise.all(lote.map(etapa))).entries())result['etapa'+lote[i]]=f+' flechas';
  // 5. Caras del brindis: la que no cuenta va en gris y la verdadera a color.
  {const{context,page}=await abrir(8);const c=await page.evaluate(()=>{const mide=gray=>{const c=document.createElement('canvas');c.width=c.height=120;const g=c.getContext('2d',{willReadFrequently:true});Etapa8Retos.face(g,'cote',60,60,120,{bg:'#000',gray});const d=g.getImageData(0,0,120,120).data;let s=0,n=0;for(let i=0;i<d.length;i+=4){const a=Math.max(d[i],d[i+1],d[i+2]),b=Math.min(d[i],d[i+1],d[i+2]);if(a>12){n++;s+=a-b;}}return{n,color:s/n};};return{gris:mide(true),color:mide(false)};});
   assert(c.gris.n>800&&c.gris.color<4&&c.color.color>25,'Las caras que no cuentan no se distinguen sin «filter»: '+JSON.stringify(c));result.brindis=c;await context.close();}
  // 6. Conversación de la plaza, con el fondo desenfocado a mano.
  for(const v of [{w:844,h:390},{w:390,h:844,densidad:3}]){const{context,page}=await abrir(7,v);assert.equal(await page.evaluate(()=>'filter' in CanvasRenderingContext2D.prototype),false);await page.locator('#start').tap();await page.waitForTimeout(500);await page.locator('#next').tap();await page.waitForTimeout(300);await page.locator('#next').tap();await page.waitForTimeout(1500);
   // Cuánto se agranda el lienzo chico, en píxeles reales: con más de 6 la plaza queda en bloques y los rivales pierden la cara.
   const aumento=await page.evaluate(()=>new Promise(fin=>{const P=CanvasRenderingContext2D.prototype,dibuja=P.drawImage;let max=0;P.drawImage=function(...a){if(a.length===5&&a[0] instanceof HTMLCanvasElement&&!a[0].isConnected&&this.canvas.matches('.cine-canvas'))max=Math.max(max,a[3]*this.getTransform().a/a[0].width);return dibuja.apply(this,a);};setTimeout(()=>{P.drawImage=dibuja;fin(max);},400);}));
   assert(aumento>1.5&&aumento<=6,`Plaza ${v.w}x${v.h}: el desenfoque agranda ${aumento.toFixed(1)} veces.`);(result.desenfoque||=[]).push(+aumento.toFixed(1));
   assert(await page.evaluate(()=>{const c=document.querySelector('.cine-canvas'),d=c.getContext('2d').getImageData(0,Math.round(c.height*.3),c.width,1).data;return new Set(Array.from({length:c.width},(_,i)=>d[i*4]>>4)).size>3;}),'El fondo de la plaza no se dibuja.');await page.screenshot({path:path.join(out,`plaza-${v.w}.png`)});await context.close();}
  // 7. Instalar en iPhone.
  {const{context,page}=await abrir(1,{w:320,h:568});await page.locator('#install-button').tap();const t=await page.locator('#loading-message').innerText();assert(/Compartir/.test(t)&&/cero/.test(t),'INSTALAR no da la indicación de iPhone: '+t);
   assert(await page.evaluate(()=>{const r=document.getElementById('loading-message').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.top>=48&&r.bottom<=innerHeight&&document.documentElement.scrollWidth<=innerWidth+1;}),'La indicación de instalar no queda a la vista.');await page.screenshot({path:path.join(out,'instalar.png')});await context.close();}
  assert.deepEqual(errors,[]);console.log(JSON.stringify(result));
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});

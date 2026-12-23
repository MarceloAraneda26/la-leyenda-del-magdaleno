/* Corre las pruebas con WebKit, el motor de Safari, donde piden Chrome. Lo activa tools/browser.cjs con MAGDALENO_MOTOR=webkit.
 * Requiere el WebKit de Playwright instalado (npx playwright install webkit). No reemplaza probar en un iPhone.
 * Límites de la versión para Windows: no tiene AudioContext, maxTouchPoints es 0, dibuja por software y cada conexión rechazada
 * demora 2 s. Tampoco están las funciones propias de Chrome: los toques de CDP se imitan con eventos de puntero.
 * No pasan por eso, y no por el juego: inicio-check y aventura-produccion-check (audio), mobile-assets-check (achica distinto),
 * story-check (Safari no recorre botones con Tab), menus-check (borde con el mouse encima), vertical-etapa1-check (pantalla completa),
 * campaign-check (lee la página anterior) y las que cortan la red con setOffline; para eso está senal-check. */
const guion=equipo=>{try{if(!localStorage.getItem('magdaleno_equipo_v1'))localStorage.setItem('magdaleno_equipo_v1',equipo);}catch{}
 const E=Element.prototype,cap=E.setPointerCapture,suelta=E.releasePointerCapture,tiene=E.hasPointerCapture,imitados=new Set(),activos=new Map();
 E.setPointerCapture=function(i){if(!imitados.has(i))return cap.call(this,i);};E.releasePointerCapture=function(i){if(!imitados.has(i))return suelta.call(this,i);};E.hasPointerCapture=function(i){return imitados.has(i)||tiene.call(this,i);};
 const envia=(tipo,destino,p,id)=>destino.dispatchEvent(new PointerEvent(tipo,{bubbles:true,cancelable:true,composed:true,pointerId:id,pointerType:'touch',isPrimary:activos.size<=1,clientX:p.x,clientY:p.y,button:tipo==='pointermove'?-1:0,buttons:/up|cancel/.test(tipo)?0:1}));
 window.__toque=(tipo,puntos)=>{const vistos=new Set();
  for(const p of puntos){const id=1000+(p.id||0),a=activos.get(id);vistos.add(id);imitados.add(id);
   if(!a){const destino=document.elementFromPoint(p.x,p.y);if(!destino)continue;activos.set(id,{destino,p});envia('pointerdown',destino,p,id);}else if(a.p.x!==p.x||a.p.y!==p.y){a.p=p;envia('pointermove',a.destino,p,id);}}
  for(const [id,a] of [...activos])if(!vistos.has(id)){activos.delete(id);envia(tipo==='touchCancel'?'pointercancel':'pointerup',a.destino,a.p,id);
   const boton=a.destino.closest('button,a');if(tipo!=='touchCancel'&&boton&&document.elementFromPoint(a.p.x,a.p.y)?.closest('button,a')===boton)boton.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,composed:true,detail:1,clientX:a.p.x,clientY:a.p.y}));}};};
module.exports=pw=>{
 const adapta=async(c,o)=>{await c.addInitScript(guion,o.hasTouch?'telefono':'computador');
  // Los nombres *.test que Chrome resuelve con un argumento se atienden desde el servidor local.
  await c.route(u=>u.hostname.endsWith('.test'),async r=>{const u=new URL(r.request().url());u.hostname='127.0.0.1';try{await r.fulfill({response:await r.fetch({url:u.href})});}catch{await r.abort().catch(()=>{});}});
  c.newCDPSession=async page=>({send:async(m,a={})=>m==='Input.dispatchTouchEvent'?page.evaluate(([t,p])=>__toque(t,p),[a.type,a.touchPoints||[]]):{},detach:async()=>{},on(){}});return c;};
 return{...pw,devices:pw.devices,webkit:pw.webkit,chromium:{launch:async()=>{const b=await pw.webkit.launch(),nuevo=b.newContext.bind(b);b.newContext=async(o={})=>adapta(await nuevo(o),o);
  b.newPage=async(o={})=>{const c=await b.newContext(o),p=await c.newPage(),cierra=p.close.bind(p);p.close=async()=>{await cierra();await c.close();};return p;};return b;}}};};

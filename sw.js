/* Solo recursos del juego. Los vídeos del tráiler no se precargan. */
const VERSION='0.12.3';
// Marca de la publicación: la pone tools/build-web.cjs (tools/edicion.cjs). Vacía en local.
const EDICION='';
// Huella de cada archivo, también del paquete: solo se guarda lo que coincide. Justo después de publicar, los servidores intermedios
// de GitHub Pages pueden entregar por unos minutos un archivo de la publicación anterior.
const HUELLAS={};
const CACHE='magdaleno-mobile-'+VERSION+(EDICION&&'-'+EDICION);
const FILES=['./','./index.html','./styles.css','./mobile.css','./menu.css','./story.css','./src/story-data.js','./src/story.js','./src/cinematica.js','./src/sonido.js','./src/equipo.js','./src/extras.js','./src/mando.js','./src/fachadas.js','./src/lanzar.js','./src/distancia.js','./src/campaign.js','./manifest.webmanifest','./src/data.js','./assets/bounds.js','./src/secundarios.js','./assets/secundarios/vecino.png','./assets/secundarios/califa.png','./assets/secundarios/mario.png','./assets/secundarios/repartidor.png','./assets/secundarios/elegante.png','./assets/secundarios/enmascarado.png','./assets/secundarios/invitado.png','./src/core.js','./src/render.js','./src/enemies.js','./src/visuals.js','./src/powers.js','./src/melee.js','./src/game.js','./src/chapter.js','./src/soundtrack.js','./src/mobile.js','./assets/marcelo.png','./assets/ruzio.png','./assets/pulga.png','./assets/tobi.png','./assets/pallo.png','./assets/carabinero.webp','./assets/matahombres.webp','./assets/icon-192.png','./assets/icon-512.png','./movil.html','./etapa2.html','./etapa2.css','./src/runner-data.js','./src/runner-render.js','./src/runner.js','./assets/cote.png'];
FILES.push('./etapa4.html','./etapa4.css','./src/etapa4-data.js','./src/etapa4-draw.js','./assets/escolares/marcelo.png','./assets/escolares/ruzio.png','./assets/escolares/pulga.png','./assets/escolares/tobi.png','./assets/escolares/pallo.png','./assets/escolares/cote.png','./src/etapa4.js');
FILES.push('./trailer.html','./etapa3.html','./etapa3.css','./src/scooter-data.js','./src/scooter-assists.js','./src/scooter-render.js','./src/scooter.js');
// Etapas 5 a 8 (lista de tools/aventura-archivos.cjs): se guardan en segundo plano después de instalar, para no demorar la primera carga.
const AVENTURA=['./prototipo/aventura-audio.js','./prototipo/campana.js','./prototipo/combate-assets-v1/laminas/marcelo.webp','./prototipo/combate-assets-v1/laminas/pallo.webp','./prototipo/combate-assets-v1/laminas/pulga.webp','./prototipo/combate-assets-v1/laminas/ruzio.webp','./prototipo/combate-assets-v1/laminas/tobi.webp','./prototipo/combate-assets-v1/manifest.js','./prototipo/escenas-final.js','./prototipo/escenas.js','./prototipo/etapa5-draw.js','./prototipo/etapa5-sim.js','./prototipo/etapa5.css','./prototipo/etapa5.html','./prototipo/etapa5.js','./prototipo/etapa6-data.js','./prototipo/etapa6-draw.js','./prototipo/etapa6-sim.js','./prototipo/etapa6.css','./prototipo/etapa6.html','./prototipo/etapa6.js','./prototipo/etapa7-audio.js','./prototipo/etapa7-bridge.js','./prototipo/etapa7-draw.js','./prototipo/etapa7-fight.js','./prototipo/etapa7-scenery.js','./prototipo/etapa7-sim.js','./prototipo/etapa7-sprites.js','./prototipo/etapa7.css','./prototipo/etapa7.html','./prototipo/etapa7.js','./prototipo/etapa8-data.js','./prototipo/etapa8-draw.js','./prototipo/etapa8-retos.js','./prototipo/etapa8-sim.js','./prototipo/etapa8.css','./prototipo/etapa8.html','./prototipo/etapa8.js','./prototipo/movimiento-v2/laminas/cote.webp','./prototipo/movimiento-v2/laminas/cuico.webp','./prototipo/movimiento-v2/laminas/emo.webp','./prototipo/movimiento-v2/laminas/flaite.webp','./prototipo/movimiento-v2/laminas/marcelo.webp','./prototipo/movimiento-v2/laminas/marcelo_poder.webp','./prototipo/movimiento-v2/laminas/metalero.webp','./prototipo/movimiento-v2/laminas/nado_marcelo.webp','./prototipo/movimiento-v2/laminas/nado_pallo.webp','./prototipo/movimiento-v2/laminas/nado_pulga.webp','./prototipo/movimiento-v2/laminas/nado_ruzio.webp','./prototipo/movimiento-v2/laminas/nado_tobi.webp','./prototipo/movimiento-v2/laminas/otaku.webp','./prototipo/movimiento-v2/laminas/pallo.webp','./prototipo/movimiento-v2/laminas/pallo_curacion.webp','./prototipo/movimiento-v2/laminas/pokemon.webp','./prototipo/movimiento-v2/laminas/pulga.webp','./prototipo/movimiento-v2/laminas/pulga_poder.webp','./prototipo/movimiento-v2/laminas/ruzio.webp','./prototipo/movimiento-v2/laminas/ruzio_poder.webp','./prototipo/movimiento-v2/laminas/tobi.webp','./prototipo/movimiento-v2/laminas/tobi_poder.webp','./prototipo/movimiento-v2/manifest.js','./prototipo/movimiento-v2/swim.js'];
// Etapa 9 (tools/aventura-sw.cjs): vacía hasta que src/data.js la publique; entonces se guarda al verla, sin precarga.
const ETAPA9=[];
async function trae(url,modo){
  const r=await fetch(new Request(url,{cache:modo})),huella=HUELLAS[new URL(url,self.registration.scope).pathname.slice(new URL(self.registration.scope).pathname.length)||'index.html'];if(!r.ok)throw new Error('No llegó '+url);
  // Se lee completo siempre: una descarga a medio leer ocupa una conexión y las demás no podrían partir.
  const bytes=await r.clone().arrayBuffer();if(huella){const h=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));if(![...h].map(b=>b.toString(16).padStart(2,'0')).join('').startsWith(huella))throw new Error('Llegó otra publicación de '+url);}
  return r;
}
// Lo esencial se guarda completo o no se instala, y el navegador lo reintenta en otra visita. Las etapas 5 a 8 van después, de a un archivo.
async function instala(){
  const llegan=await Promise.all(FILES.map(async url=>[url,await trae(url,'reload')])),cache=await caches.open(CACHE);await Promise.all(llegan.map(([url,r])=>cache.put(url,r)));
  Promise.allSettled(AVENTURA.map(async url=>cache.put(url,await trae(url,'no-cache'))));return self.skipWaiting();
}
self.addEventListener('install',event=>{event.waitUntil(instala());});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('magdaleno-mobile-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));});
// Primero la red, para ver siempre lo último publicado. Con señal débil no se espera sin límite: si la descarga completa no llega en
// ESPERA, se usa la copia guardada. Para no mezclar publicaciones, cada página recuerda de dónde salió y sus archivos la siguen:
// - «copia»: salió de lo guardado, y sus archivos también.
// - «misma»: vino de la red y es de esta publicación; si un archivo demora, él y los siguientes salen de la copia.
// - «otra», o desconocida: solo la red; la copia queda para cuando la red falla.
// La copia se guarda completa al instalar y después solo se rellena lo que falte. Si el almacenamiento falla, el juego sigue con la red.
const ESPERA=3000,NOTA='__pagina/',paginas=new Map();
const esMisma=html=>{if(EDICION)return html.includes('data-edicion="'+EDICION+'"');const m=/\?v=(\d[\d.]*)/.exec(html);return!m||m[1]===VERSION;};
// Devuelve null si la red falla o, cuando hay copia, si demora más de ESPERA.
function hasta(red,limite){let reloj;return Promise.race([red.catch(()=>null),...(limite?[new Promise(fin=>{reloj=setTimeout(fin,ESPERA,null);})]:[])]).finally(()=>clearTimeout(reloj));}
const rellena=(event,cache)=>{if(cache)event.waitUntil(trae(event.request.url,'no-cache').then(r=>cache.put(event.request.url,r)).catch(()=>{}));};
// El navegador puede detener y volver a partir este archivo en medio de una partida: el origen de cada página se guarda también en la caché.
async function anota(cache,id,modo){if(!cache)return;await cache.put(NOTA+id,new Response(modo));
  for(const k of await cache.keys()){const viejo=k.url.split('/__pagina/')[1];if(viejo&&viejo!==id&&!await self.clients.get(viejo))await cache.delete(k);}}
async function origen(cache,id){if(!id)return null;if(!paginas.has(id)){const r=cache&&await cache.match(NOTA+id).catch(()=>null);paginas.set(id,{modo:r?await r.text():'',lenta:false});}return paginas.get(id);}
async function responder(event){
  const pedido=event.request,cache=await caches.open(CACHE).catch(()=>null),copia=cache&&await cache.match(pedido,{ignoreSearch:true}).catch(()=>null);
  const otroRecurso=async()=>copia||await caches.match(pedido,{ignoreSearch:true}).catch(()=>null);
  if(pedido.mode==='navigate'){
    const llega=await hasta(fetch(pedido).then(async r=>({r,misma:r.ok&&esMisma(await r.clone().text())})),!!copia),id=event.resultingClientId,modo=!llega?'copia':llega.misma?'misma':'otra';
    if(id){paginas.set(id,{modo,lenta:false});event.waitUntil(anota(cache,id,modo).catch(()=>{}));}
    if(!llega)return await otroRecurso()||await caches.match('./index.html').catch(()=>null)||Response.error();
    if(llega.misma&&!copia)rellena(event,cache);return llega.r;
  }
  const v=new URL(pedido.url).searchParams.get('v'),p=await origen(cache,event.clientId),propia=!!copia&&(p?.modo==='copia'||p?.modo==='misma')&&(!v||v===VERSION)&&!pedido.headers.has('range');
  if(propia&&(p.modo==='copia'||p.lenta))return copia;
  const r=await hasta(fetch(pedido).then(async r=>{if(propia&&r.ok)await r.clone().arrayBuffer();return r;}),propia);
  if(r){if(r.ok&&!copia&&p?.modo==='misma')rellena(event,cache);return r;}
  if(propia)p.lenta=true;return await otroRecurso()||Response.error();
}
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==self.location.origin||![...FILES,...AVENTURA,...ETAPA9].some(file=>new URL(file,self.registration.scope).pathname===url.pathname))return;
  event.respondWith(responder(event));
});

/* Un mismo estilo de menús en las ocho etapas: portada, cabecera y pausa con los mismos estilos calculados, el menú de ocho
 * etapas, nada fuera de la pantalla, tapado ni encimado, y contraste de los textos medido sobre la imagen real.
 * Uso: node tools/menus-check.cjs [etapa]   (servidor local en MAGDALENO_TEST_URL o http://127.0.0.1:4173). */
const assert=require('node:assert/strict');
const {chromium}=require('./browser.cjs'),prime=require('./campaign-fixture.cjs');
const base=(process.env.MAGDALENO_TEST_URL||'http://127.0.0.1:4173').replace(/\/$/,'')+'/';
const PAGINAS=['','index.html','etapa2.html','etapa3.html','etapa4.html','prototipo/etapa5.html','prototipo/etapa6.html','prototipo/etapa7.html','prototipo/etapa8.html'];
const TACTIL=[[320,568],[568,320],[390,844],[844,390],[768,1024]],COMPUTADOR=[[1366,768],[1920,1080]];
// En todas, comenzar se ve sin deslizar.
const SIN_DESLIZAR=[...TACTIL,...COMPUTADOR].map(([w,h])=>`${w}x${h}`);
const COMENZAR=['','#start-button','#runner-start','#scooter-start','#e4-start','#start','#start','#start','#start'];
const PAUSAR=['','#pause-button','#runner-pause','#scooter-pause','#e4-pause-button','#pause','#pause','#pause','#pause'];
const PANEL=['','#pause-screen','#runner-modal','#scooter-modal','#e4-pause','#paused','#paused','#paused','#paused'];

// Se ejecuta en la página. Lo que cambia por etapa a propósito (el acento) se reemplaza por una marca antes de comparar.
function medir(capa){
 const acento=getComputedStyle(document.documentElement).getPropertyValue('--acento').trim(),tinta=document.createElement('i');tinta.style.color=acento;document.body.append(tinta);const rgb=getComputedStyle(tinta).color;tinta.remove();
 const P=['color','backgroundColor','backgroundImage','fontFamily','fontWeight','fontSize','lineHeight','letterSpacing','textTransform','borderTopWidth','borderBottomWidth','borderTopColor','borderBottomColor','borderTopLeftRadius','boxShadow','paddingLeft','paddingTop','minHeight'];
 const estilo=s=>{const e=typeof s==='string'?document.querySelector(s):s;if(!e||!e.checkVisibility())return null;const c=getComputedStyle(e);return Object.fromEntries(P.map(p=>[p,c[p].replaceAll(rgb,'ACENTO')]));};
 const c=document.querySelector(capa),ver=e=>e.checkVisibility({visibilityProperty:true})&&e.getClientRects().length>0,nombre=e=>e.id||e.dataset.stage&&'etapa '+e.dataset.stage||e.textContent.trim().slice(0,24);
 const scroll=c.scrollTop;c.scrollTop=0;const caja=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,r:r.right,b:r.bottom,w:r.width,h:r.height};};
 const controles=[...document.querySelectorAll('.cabecera a,.cabecera button'),...c.querySelectorAll('a,button,label.option')].filter(ver);
 const fallos=[],cajas=controles.map(e=>[nombre(e),caja(e)]);
 for(const [i,[n,a]]of cajas.entries()){if(a.h<43.5||a.w<43.5)fallos.push(`${n} mide ${a.w.toFixed(0)}x${a.h.toFixed(0)}`);if(a.x<-.5||a.r>innerWidth+.5)fallos.push(`${n} se sale por el costado`);
  for(const [m,b]of cajas.slice(i+1))if(Math.min(a.r,b.r)-Math.max(a.x,b.x)>1&&Math.min(a.b,b.b)-Math.max(a.y,b.y)>1&&!(m==='x'))fallos.push(`${n} se encima con ${m}`);}
 // Se llega a cada control deslizando el panel, y nada lo tapa.
 for(const e of controles){e.scrollIntoView({block:'nearest'});const r=caja(e),q=document.elementFromPoint((r.x+r.r)/2,(r.y+r.b)/2);if(r.y<-.5||r.b>innerHeight+.5)fallos.push(nombre(e)+' no se alcanza');if(!q||!(e.contains(q)||q.contains(e)&&q!==c))fallos.push(nombre(e)+' está tapado por '+(q?.id||q?.className||q?.tagName));}
 c.scrollTop=0;
 // Todo texto visible a 12 px o más y sin cortes. Lo recortado queda solo para los lectores de pantalla.
 const textos=[];for(const zona of [document.querySelector('.cabecera'),c]){const w=document.createTreeWalker(zona,NodeFilter.SHOW_TEXT);while(w.nextNode()){const e=w.currentNode.parentElement;if(!w.currentNode.textContent.trim()||!ver(e)||e.closest('.sr-only'))continue;if(getComputedStyle(e).clipPath==='inset(50%)')continue;const f=parseFloat(getComputedStyle(e).fontSize);const g=document.createRange();g.selectNodeContents(w.currentNode);const r=g.getBoundingClientRect();if(f<12)fallos.push(`«${w.currentNode.textContent.trim().slice(0,20)}» a ${f} px`);if(r.right>innerWidth+.5||r.x<-.5)fallos.push(`«${w.currentNode.textContent.trim().slice(0,20)}» cortado`);textos.push({t:w.currentNode.textContent.trim().slice(0,24),x:r.x,y:r.y,w:r.width,h:r.height,color:getComputedStyle(e).color,grande:f>=24||f>=18.66&&+getComputedStyle(e).fontWeight>=700});}}
 const panel=c.querySelector('.panel'),primario=[...c.querySelectorAll('.primary')].find(ver),orden=['.eyebrow','h1','.frase','.campaign-nav','.amigos','.acciones','.enlaces','.ayuda'].map(s=>c.querySelector(s));
 const r={acento,fallos,textos,desborde:document.documentElement.scrollWidth-innerWidth,panel:caja(panel),primario:caja(primario),texto:primario.textContent.trim(),titulo:c.querySelector('h1,h2').innerText,foco:document.activeElement===primario,
  estilos:{panel:estilo(panel),capa:estilo(c),primario:estilo(primario),cabecera:estilo('.cabecera'),marca:estilo('.marca>b'),etapa:estilo('.marca-texto strong'),lugar:estilo('.marca-texto'),sonido:estilo('#sound-button,#sound'),marcoSonido:(({backgroundColor,borderTopColor,borderTopLeftRadius,top})=>({backgroundColor,borderTopColor,borderTopLeftRadius,top}))(getComputedStyle(document.querySelector('#sound-button,#sound'),'::before')),antetitulo:estilo(c.querySelector('.eyebrow')),titulo:estilo(c.querySelector('h1,h2')),texto:estilo([...c.querySelectorAll('.text-button')].find(ver))},
  altoCabecera:document.querySelector('.cabecera').getBoundingClientRect().height,cabecera:document.querySelector('.marca').innerText.replace(/\s+/g,' '),botones:[...document.querySelectorAll('.cabecera button')].filter(ver).map(b=>b.textContent),secundarios:[...c.querySelectorAll('.secondary,.text-button')].filter(ver).map(b=>b.textContent.trim())};
 if(capa==='.portada'){r.ordenados=orden.every(Boolean)&&orden.every((e,i)=>!i||orden[i-1].compareDocumentPosition(e)&4);r.nav=[...c.querySelectorAll('.campaign-nav a')].map(a=>({n:a.dataset.stage,t:a.textContent,actual:a.getAttribute('aria-current'),medalla:a.dataset.medalla||''}));r.lineas=c.querySelector('h1').getClientRects().length&&c.querySelector('h1 em')?1:0;
  Object.assign(r.estilos,{etapaNav:estilo(c.querySelector('.campaign-nav a:not([aria-current])')),amigo:estilo(c.querySelector('.amigos button[aria-pressed=false]')),amigoElegido:estilo(c.querySelector('.amigos button[aria-pressed=true]')),ayuda:estilo(c.querySelector('.ayuda'))});r.amigos=[...c.querySelectorAll('.amigos button')].map(b=>b.textContent.trim()+(b.querySelector('img')?.naturalWidth>0?'':' sin figura'));}
 c.scrollTop=scroll;return r;}

// Contraste sobre lo que de verdad queda detrás: captura sin letras y peor punto de cada texto.
async function contraste(page,lienzo,textos,alto){
 const estilo=await page.addStyleTag({content:'.cabecera *,.capa *{color:transparent!important}.cabecera b{border-color:transparent!important}.campaign-nav a::before,.campaign-nav a::after{opacity:0}'});
 const foto=(await page.screenshot({animations:'disabled'})).toString('base64');await estilo.evaluate(e=>e.remove());
 return lienzo.evaluate(async([foto,textos,alto])=>{const i=new Image;i.src='data:image/png;base64,'+foto;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);
  const L=(r,g,b)=>{const f=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4;return .2126*f(r)+.7152*f(g)+.0722*f(b);},malos=[];let peor=99;
  for(const t of textos){if(t.y<0||t.y+t.h>alto||t.w<2)continue;const d=g.getImageData(Math.max(0,t.x)|0,t.y|0,Math.max(1,t.w|0),Math.max(1,t.h|0)).data,m=t.color.match(/[\d.]+/g).map(Number);if(m.length>3&&m[3]===0)continue;const l=L(m[0],m[1],m[2]),v=[];for(let k=0;k<d.length;k+=16){const b=L(d[k],d[k+1],d[k+2]);v.push((Math.max(l,b)+.05)/(Math.min(l,b)+.05));}v.sort((a,b)=>a-b);const q=v[Math.floor(v.length*.02)];peor=Math.min(peor,q);if(q<4.5)malos.push(`«${t.t}» ${q.toFixed(2)}:1`);}
  return{malos,peor:+peor.toFixed(2)};},[foto,textos,alto]);}

(async()=>{
 const solo=Number(process.argv[2])||0,etapas=solo?[...new Set([1,solo])]:[1,2,3,4,5,6,7,8],browser=await chromium.launch({headless:true,channel:'chrome',args:['--mute-audio']}),errores=[],datos={},tabla=[];
 try{
  const lienzo=await browser.newPage();
  const etapa=async n=>{datos[n]={};
   for(const [tipo,medidas]of [['táctil',TACTIL],['computador',COMPUTADOR]]){
    const tactil=tipo==='táctil',c=await browser.newContext({viewport:{width:medidas[0][0],height:medidas[0][1]},...(tactil?{isMobile:true,hasTouch:true}:{})}),p=await c.newPage();p.setDefaultTimeout(25000);p.on('pageerror',e=>errores.push(`etapa ${n}: ${e.message}`));
    await prime(p,8);await p.addInitScript(()=>localStorage.setItem('magdaleno_medallas_v1',JSON.stringify({1:{medalla:'oro',tiempo:300},5:{medalla:'plata',tiempo:200}})));
    await p.goto(base+PAGINAS[n]+'?qa=1');await p.waitForFunction(s=>{const b=document.querySelector(s);return b&&!b.disabled&&document.documentElement.dataset.campaignReady;},COMENZAR[n]);
    const recorrer=async(capa,pausa)=>{for(const [w,h]of medidas){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(150);
     const id=`${w}x${h}`,m=await p.evaluate(medir,capa),en=`etapa ${n} ${pausa?'pausa':'portada'} ${id}`;if(m.fallos.length)errores.push(en+': '+m.fallos.join('; '));if(m.desborde>0)errores.push(`${en}: desborda ${m.desborde} px`);
     if(pausa?m.primario.b>h||m.panel.b>h+.5||m.panel.y<0:SIN_DESLIZAR.includes(id)&&m.primario.b>h)errores.push(`${en}: ${m.texto} no se ve sin deslizar`);
     if(['390x844','1366x768'].includes(id)){const k=await contraste(p,lienzo,m.textos,h);m.contraste=k.peor;if(k.malos.length)errores.push(`${en}: contraste ${k.malos.join('; ')}`);}
     datos[n][(pausa?'pausa ':'')+id]=m;}};
    await recorrer('.portada',false);
    // Pausa desde el botón de la cabecera, con la partida real en marcha.
    await p.setViewportSize({width:medidas.at(-1)[0],height:medidas.at(-1)[1]});if(n===4)await p.evaluate(()=>{__e4.begin(4);__e4.step(3);});else await p.locator(COMENZAR[n]).click();
    for(let i=0;i<60&&!await p.locator(PAUSAR[n]).isVisible();i++){for(const s of ['#story-skip','#dialogue-skip','#skip','#dialogue-next','#next'])if(await p.locator(s).isVisible()){await p.locator(s).click({timeout:1500}).catch(()=>{});break;}await p.waitForTimeout(100);}
    await p.locator(PAUSAR[n]).click();await p.locator(PANEL[n]).waitFor();
    await recorrer(PANEL[n],true);await c.close();}
   console.log('etapa',n,'medida');};
  const cola=[...etapas];await Promise.all([0,1].map(async()=>{while(cola.length)await etapa(cola.shift());}));

  // Las ocho contra la primera: mismos estilos calculados en cada pantalla.
  const ids=[...TACTIL,...COMPUTADOR].map(([w,h])=>`${w}x${h}`);
  for(const id of ids)for(const clave of [id,'pausa '+id]){const ref=datos[1][clave];for(const n of etapas){const m=datos[n][clave];
   for(const k in ref.estilos)if(m.estilos[k]||k!=='etapa'&&k!=='lugar')for(const p in ref.estilos[k]||{})if(m.estilos[k]?.[p]!==ref.estilos[k][p])errores.push(`etapa ${n} ${clave}: ${k}.${p} es ${m.estilos[k]?.[p]} y en la etapa 1 ${ref.estilos[k][p]}`);
   if(m.altoCabecera!==ref.altoCabecera)errores.push(`etapa ${n} ${clave}: la cabecera mide ${m.altoCabecera}`);if(Math.abs(m.panel.w-ref.panel.w)>1)errores.push(`etapa ${n} ${clave}: el panel mide ${m.panel.w} de ancho y en la etapa 1 ${ref.panel.w}`);
   if(clave===id){if(!m.ordenados)errores.push(`etapa ${n} ${id}: la portada no sigue el orden acordado`);if(!m.lineas)errores.push(`etapa ${n}: título sin sus dos partes`);
    assert.deepEqual(m.nav.map(a=>a.n),['1','2','3','4','5','6','7','8'],`etapa ${n}: menú de ocho etapas`);assert.equal(m.nav.find(a=>a.actual)?.n,String(n));assert.equal(m.nav[0].medalla,'oro');assert.equal(m.nav[4].medalla,'plata');assert.deepEqual(m.amigos,ref.amigos,`etapa ${n}: figuras de los amigos`);
    assert(m.cabecera.startsWith('M ETAPA '+n+' ')||id==='320x568'&&m.cabecera==='M'&&m.botones.includes('INSTALAR'),`etapa ${n}: cabecera «${m.cabecera}»`);assert(m.botones.some(b=>/^SONIDO: (SÍ|NO)$/.test(b))&&!m.botones.includes('PAUSA'),`etapa ${n}: botones ${m.botones}`);assert(/→$/.test(m.texto),`etapa ${n}: ${m.texto}`);}
   else{assert.equal(m.titulo,'PAUSA',`etapa ${n}`);assert.equal(m.texto,'SEGUIR',`etapa ${n}`);assert(m.foco,`etapa ${n}: SEGUIR sin el foco`);assert(m.secundarios.includes('Volver al menú')&&m.secundarios.every(t=>['VOLVER AL ÚLTIMO PUNTO','Volver al menú'].includes(t)),`etapa ${n}: ${m.secundarios}`);}}}
  assert.equal(new Set(etapas.map(n=>datos[n]['390x844'].acento)).size,etapas.length,'Dos etapas comparten el color de acento.');
  for(const n of etapas)tabla.push({etapa:n,acento:datos[n]['390x844'].acento,...Object.fromEntries(['390x844','844x390','1366x768'].map(id=>['botón '+id,Math.round(datos[n][id].primario.b)])),'contraste teléfono':datos[n]['390x844'].contraste,'contraste computador':datos[n]['1366x768'].contraste,'contraste pausa':datos[n]['pausa 390x844'].contraste});

  // Campaña sin empezar: las etapas que faltan aparecen bloqueadas, sin más pistas, y explican qué falta.
  {const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),p=await c.newPage();await require('./sin-pregunta.cjs')(p);await p.goto(base);await p.locator('.campaign-nav a').nth(7).waitFor();
   const nav=await p.locator('.campaign-nav a').evaluateAll(l=>l.map(a=>[a.querySelector('[data-estado]')?.dataset.estado,a.getAttribute('aria-disabled')]));assert.equal(nav.length,8);assert(nav.slice(1).every(([e,d])=>e==='bloqueada'&&d==='true'),JSON.stringify(nav));
   await p.locator('.campaign-nav a[data-stage="6"]').tap({force:true});assert.match(await p.locator('.campaign-gate').innerText(),/ETAPA 6/);await c.close();}
  // Etapas 5 a 8 en revisión libre con una sola etapa hecha: la que está abierta no figura bloqueada, y cada aviso dice qué falta.
  {const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),p=await c.newPage();await prime(p,1);await p.goto(base+PAGINAS[5]+'?libre=1');await p.locator('.campaign-nav a').nth(7).waitFor();
   const nav=await p.locator('.campaign-nav [data-estado]').evaluateAll(l=>l.map(e=>e.dataset.estado));assert.deepEqual(nav,['lista','jugar','bloqueada','bloqueada','jugar','bloqueada','bloqueada','bloqueada']);
   for(const n of [3,4,6,7,8]){await p.locator(`.campaign-nav a[data-stage="${n}"]`).tap({force:true});const t=await p.locator('.aventura-gate').innerText();assert.match(t,new RegExp(`ETAPA ${n} BLOQUEADA[\\s\\S]*Completa la etapa ${n-1}`));assert(!/undefined/.test(t),t);await p.locator('.aventura-gate button').tap();}await c.close();}
 }finally{await browser.close();}
 console.table(tabla);if(errores.length){console.error([...new Set(errores)].slice(0,60).join('\n'));process.exit(1);}
 console.log(JSON.stringify({ok:true,etapas:etapas.length,pantallas:TACTIL.length+COMPUTADOR.length}));
})().catch(e=>{console.error(e);process.exit(1);});

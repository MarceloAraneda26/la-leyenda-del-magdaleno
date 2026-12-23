/* Etapa 1 con el teléfono en vertical: botones debajo del escenario, cámara, tiempo de reacción, jefes, giro, pausa, derrota, cierre, conversaciones y cabecera. */
const assert=require('node:assert/strict'),{chromium}=require('./browser.cjs'),prime=require('./campaign-fixture.cjs');
const B=(process.env.MAGDALENO_TEST_URL||process.env.MAGDALENO_BASE_URL||'http://127.0.0.1:4173').replace(/\/$/,'')+'/';
const VERTICAL=[[320,568],[360,640],[390,620],[390,844],[430,932],[768,1024]],HORIZONTAL=[[568,320],[844,390]];
(async()=>{
 const browser=await chromium.launch({args:['--mute-audio']}),reaccion={};
 const abrir=async(vp,fn,query='?qa=1')=>{const c=await browser.newContext(vp),p=await c.newPage(),errors=[];p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));await prime(p,1);
  // La pantalla completa y el giro forzado se anotan en vez de ejecutarse.
  await p.addInitScript(()=>{window.giros=[];Element.prototype.requestFullscreen=async()=>{window.giros.push('completa');};if(screen.orientation)screen.orientation.lock=async v=>{window.giros.push(v);};});
  try{await p.goto(B+'index.html'+query);await p.waitForFunction(()=>window.Magdaleno?.state==='title');await fn(p,c);}finally{await c.close();}assert.deepEqual(errors,[]);};
 const tel=([width,height])=>({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1}),estado=p=>p.evaluate(()=>Magdaleno.state);
 // Todo lo visible queda dentro de la pantalla, con textos de 12 px o más y botones de 44 px o más.
 const revisar=async(p,donde)=>{const r=await p.evaluate(()=>{const ver=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>2&&r.height>2&&s.visibility!=='hidden'&&!e.closest('[hidden]');},malos=[],texto=e=>(e.id||e.dataset.key||e.textContent.trim().slice(0,30));
   const portada=!document.getElementById('title-screen').hidden;
   for(const e of document.querySelectorAll('body *')){if(!ver(e))continue;const r=e.getBoundingClientRect(),propio=[...e.childNodes].some(k=>k.nodeType===3&&k.textContent.trim());
    const letra=parseFloat(getComputedStyle(e).fontSize);if(propio&&letra>0&&letra<12)malos.push('texto chico: '+texto(e));
    if(e.id!=='game'&&!e.closest('.sr-only')&&(r.left<-1||r.right>innerWidth+1))malos.push('fuera por el lado: '+texto(e));
    if(e.matches('button,a.primary')){if(r.width<44||r.height<44)malos.push(`botón chico: ${texto(e)} ${r.width|0}x${r.height|0}`);if(!portada&&(r.top<-1||r.bottom>innerHeight+1))malos.push('botón fuera: '+texto(e));}}
   return{malos,sx:document.documentElement.scrollWidth-innerWidth,sy:document.documentElement.scrollHeight-innerHeight};});
  assert.deepEqual(r.malos,[],donde);assert(r.sx<=0&&r.sy<=0,`${donde}: se desplaza ${r.sx},${r.sy}`);};
 // Ventana visible medida en el lienzo de verdad y comparada con la que usan los rivales para disparar.
 const ventana=p=>p.evaluate(()=>{const M=Magdaleno,c=document.getElementById('game').getBoundingClientRect(),s=document.querySelector('.game-frame').getBoundingClientRect(),k=c.width/M.W,pl=M.session.player,b=M.session.boss;
  return{izq:M.cam+(s.left-c.left)/k,der:M.cam+(s.right-c.left)/k,sube:(s.top-c.top)/k,baja:(s.bottom-c.top)/k,k,declarada:M.viewWindow(),x:pl.x,alto:c.height/c.width,jefe:b&&{x:b.x,activo:b.active}};});
 const libre=(p,lado)=>p.evaluate(lado=>{const M=Magdaleno,a=__magdaleno;M.session.enemies=[];M.session.hazards=[];a.teleport(100*45);M.clearInput();M.session.player.hp=100;a.key(lado>0?'ArrowRight':'ArrowLeft',true);a.step(150);const w=M.viewWindow(),x=M.session.player.x,v=Math.abs(M.session.player.vx);M.clearInput();return{d:lado>0?w[1]-x:x-w[0],v};},lado);

 const cola=[...VERTICAL,...HORIZONTAL],tamano=size=>abrir(tel(size),async p=>{const [w,h]=size,n=w+'x'+h,v=h>w;
  if(v){
   await revisar(p,n+' portada');await p.locator('#start-button').tap();await p.waitForTimeout(300);
   assert.equal(await estado(p),'dialogue',n+': comienza en vertical');assert(await p.locator('#rotate-screen').isHidden());await revisar(p,n+' conversación');
   assert(await p.locator('#dialogue-next').isVisible()&&await p.locator('#dialogue-skip').isVisible());await p.locator('#dialogue-skip').tap();await p.waitForTimeout(400);
   assert.equal(await estado(p),'play',n+': la partida corre en vertical');assert(await p.locator('#touch-onboarding').isVisible(),n+': ayuda táctil');await revisar(p,n+' ayuda');await p.locator('#touch-onboarding-dismiss').tap();
  }else await p.evaluate(()=>{__magdaleno.start('marcelo');__magdaleno.dismiss();});
  await p.evaluate(()=>__magdaleno.setManual());
  if(!v){const a=await libre(p,1),b=await libre(p,-1);reaccion[n]=resumen(a,b);return;}
  // Distribución: el escenario ocupa el ancho y los botones van debajo, sin tocarse entre ellos.
  await p.evaluate(()=>{const r=Magdaleno.session.rescues[0];__magdaleno.teleport(r.x-40);__magdaleno.step(40);});await revisar(p,n+' juego');
  const d=await p.evaluate(()=>{const q=e=>{const r=e.getBoundingClientRect();return{k:e.dataset.key||e.id||e.className,x:r.x,y:r.y,r:r.right,b:r.bottom,w:r.width};};return{escena:q(document.querySelector('.game-frame')),estado:q(document.querySelector('.mobile-status')),botones:[...document.querySelectorAll('.touch-controls button')].filter(b=>!b.hidden).map(q),aviso:q(document.getElementById('mobile-callout'))};});
  assert(Math.abs(d.escena.w-w)<1,n+': escena a todo el ancho');assert(d.estado.b<=d.escena.y+1,n+': el estado no tapa la escena');assert.equal(d.botones.length,8,n+': ocho botones');
  const cierra=await ventana(p),suelo=d.escena.b-(cierra.baja-452)*cierra.k;
  for(const b of d.botones)assert(b.y>=(b.k==='KeyE'?suelo:d.escena.b)-1,`${n}: ${b.k} tapa la escena`);
  for(const a of d.botones)for(const b of d.botones)if(a!==b)assert(a.r<=b.x+.5||b.r<=a.x+.5||a.b<=b.y+.5||b.b<=a.y+.5,`${n}: ${a.k} y ${b.k} se tocan`);
  assert(Math.abs(cierra.alto-540/960)<.01,n+': no se deforma');assert(cierra.baja>=539&&cierra.sube<=70,`${n}: se ve de los saltos altos al suelo ${JSON.stringify(cierra)}`);
  // La cámara acompaña en las tres zonas: el protagonista entero a la vista, espacio al frente y ventana declarada igual a la real.
  for(let z=0;z<3;z++)for(const lado of [1,-1])for(let x=2;x<130;x+=31){await p.evaluate(([z,x,lado])=>{const M=Magdaleno;if(M.session.zone!==z)M.loadZone(z);M.session.enemies=[];M.session.hazards=[];__magdaleno.teleport(x*45);M.session.player.face=lado;__magdaleno.step(150);},[z,x,lado]);
   const q=await ventana(p),cols=await p.evaluate(()=>Magdaleno.session.cols*45);assert(q.x-q.izq>=40&&q.der-q.x>=40,`${n}: protagonista cortado en ${z}:${x}`);assert(q.izq>=-1&&q.der<=cols+1,`${n}: se ve fuera del nivel en ${z}:${x}`);
   assert(Math.abs(q.izq-q.declarada[0])<2&&Math.abs(q.der-q.declarada[1])<2,`${n}: la ventana declarada no es la que se ve`);
   const frente=lado>0?q.der-q.x:q.x-q.izq,tope=lado>0?cols-q.x:q.x;assert(frente>=Math.min(380,tope-1),`${n}: solo ${frente|0} px al frente en ${z}:${x}`);}
  // Al cambiar de dirección el frente se abre pronto.
  const vuelta=await p.evaluate(()=>{const M=Magdaleno;M.loadZone(0);M.session.enemies=[];__magdaleno.teleport(100*45);M.session.player.face=1;__magdaleno.step(150);M.session.player.face=-1;let i=0;while(i<200&&M.session.player.x-M.viewWindow()[0]<300){__magdaleno.step();i++;}return i/60;});assert(vuelta<.45,`${n}: tarda ${vuelta} s en mirar atrás`);
  const a=await libre(p,1),b=await libre(p,-1);reaccion[n]={...resumen(a,b),'girar (s)':+vuelta.toFixed(2)};
  // Un tirador fuera de la ventana no dispara; dentro, sí.
  const tiros=await p.evaluate(()=>{const M=Magdaleno,probar=dx=>{M.loadZone(0);const s=M.session;s.enemies=[];s.hazards=[];__magdaleno.teleport(100*45);__magdaleno.step(150);const e=M.makeEnemy('phone','x',100,10);e.x=e.home=100*45+dx;e.cd=.3;s.enemies.push(e);let hubo=0;for(let i=0;i<60;i++){M.session.player.inv=1;__magdaleno.step();hubo=Math.max(hubo,s.shots.length);}return hubo;};return[probar(330),probar(470)];});assert(tiros[0]>0&&tiros[1]===0,`${n}: tiradores ${tiros}`);
  // Los dos jefes: ambos a la vista mientras están a menos de 470 px, y el protagonista siempre.
  for(const [zona,col] of [[1,110],[2,121]]){await p.evaluate(([z,col])=>{const M=Magdaleno;M.progress.friends=[...M.order];M.progress.fichas=[...M.order];M.progress.rescued=M.order.filter(i=>i!==M.progress.hero);M.loadZone(z);M.setState('play');M.session.enemies=[];M.session.hazards=[];__magdaleno.teleport((col-4)*45);__magdaleno.step(5);__magdaleno.key('KeyE',true);__magdaleno.step();M.clearInput();__magdaleno.dismiss();},[zona,col]);assert(await p.evaluate(()=>Magdaleno.session.boss.active),n+': comienza el jefe '+zona);
   for(const dx of [90,-90,250,-250,380,-380,470,-470,900,-900]){const q=await p.evaluate(dx=>{const M=Magdaleno,s=M.session,b=s.boss;b.x=M.clamp(dx>0?b.right-60:b.left+60,b.left,b.right);for(let i=0;i<120;i++){s.player.x=M.clamp(b.x-dx,b.left+30,b.right-30);s.player.y=450;s.player.inv=1;b.st='idle';b.tm=9;s.shots=[];__magdaleno.step();}return b.x-s.player.x;},dx),r=await ventana(p);
    assert(r.x-r.izq>=35&&r.der-r.x>=35,`${n}: protagonista cortado con el jefe a ${q|0}`);if(Math.abs(q)<=470)assert(r.jefe.x-r.izq>=60&&r.der-r.jefe.x>=60,`${n}: jefe ${zona} cortado a ${q|0}`);}
   assert(await p.locator('#mobile-boss').isVisible());await revisar(p,n+' jefe '+zona);}
  // Final: el grupo y el Matahombres caben en el cuadro.
  await p.evaluate(()=>{Magdaleno.session.player.ult=0;Magdaleno.hitBoss(9999);__magdaleno.step(2);});assert.equal(await estado(p),'dialogue');
  const fin=await ventana(p);assert(fin.izq<=fin.jefe.x-395&&fin.der>=fin.jefe.x+55,`${n}: la escena final no cabe ${JSON.stringify(fin)}`);
  await p.evaluate(()=>__magdaleno.dismiss());assert.equal(await estado(p),'ending');await p.waitForTimeout(100);await revisar(p,n+' cierre');assert(await p.locator('.extras-medalla').isVisible());const sigue=await p.locator('#ending-continue').boundingBox();assert(sigue.y>=0&&sigue.y+sigue.height<=h);
 });
 await Promise.all([0,1].map(async()=>{while(cola.length)await tamano(cola.shift());}));

 // Giro a mitad de partida, pantalla completa y pausa.
 await abrir(tel([390,844]),async p=>{
  await p.locator('#start-button').tap();await p.locator('#dialogue-skip').tap();await p.evaluate(()=>{__magdaleno.setManual();Magdaleno.session.enemies=[];__magdaleno.teleport(60*45);Magdaleno.session.player.hp=64;Magdaleno.session.player.energy=70;__magdaleno.step(20);});
  const foto=()=>p.evaluate(()=>{const s=Magdaleno.session,q=s.player;return[s.zone,q.x,q.y,q.hp,Math.round(q.energy),Magdaleno.progress.elapsed];}),antes=await foto(),lienzo=()=>p.evaluate(()=>{const c=document.getElementById('game').getBoundingClientRect();return[c.x,c.width];});
  await p.locator('#fullscreen-button').tap();assert.deepEqual(await p.evaluate(()=>giros),['completa'],'En vertical no se fuerza el giro');
  for(const [w,h] of [[844,390],[390,844]]){await p.setViewportSize({width:w,height:h});await p.waitForFunction(v=>document.documentElement.dataset.vertical===v,String(h>w));await p.waitForTimeout(150);
   assert.equal(await estado(p),'paused','Girar deja en pausa');assert.deepEqual(await foto(),antes,'Girar conserva la partida');assert.equal(await p.locator('#rotate-screen').isVisible(),h>w,'El consejo de girar solo sale en vertical');if(h>w)await revisar(p,'pausa');
   await p.locator('#resume-button').tap();assert.equal(await estado(p),'play','Un toque reanuda');await p.waitForTimeout(80);if(w>h){assert.deepEqual(await lienzo(),[0,844],'En horizontal el lienzo vuelve a su ancho');await p.evaluate(()=>{giros.length=0;});await p.locator('#fullscreen-button').tap();assert.deepEqual(await p.evaluate(()=>giros),['completa','landscape']);}}
  // Correr agachado bajo el andamio con los dos botones de la mano izquierda.
  const cdp=await p.context().newCDPSession(p),punto=async(k,id)=>{const r=await p.locator(`[data-key=${k}]`).boundingBox();return{x:r.x+r.width/2,y:r.y+r.height/2,id};};
  await p.evaluate(()=>{__magdaleno.teleport(59*45);__magdaleno.step();});await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[await punto('ArrowDown',0),await punto('ArrowRight',1)]});await p.evaluate(()=>__magdaleno.step(150));await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});assert(await p.evaluate(()=>Magdaleno.session.player.x>64*45),'Pasa agachado con dos dedos');
 });
 // Tres derrotas: la oferta de ayuda también cabe en el teléfono más chico.
 await abrir(tel([320,568]),async p=>{await p.evaluate(()=>{__magdaleno.start('tobi');__magdaleno.dismiss();__magdaleno.setManual();for(let i=0;i<3;i++){Magdaleno.session.player.inv=0;Magdaleno.hurtPlayer(9999,0);}});const q=p.locator('.sonido-pregunta');await q.waitFor();await revisar(p,'ayuda tras tres derrotas');await q.locator('.no').tap();assert.equal(await estado(p),'play');const v=await ventana(p);assert(v.x-v.izq>40&&v.der-v.x>300,'Tras caer, la cámara vuelve con el protagonista');},'?qa=1&ayuda=1');
 // Conversaciones en vertical. Se anota lo último que dibujó la cinemática y se mide, píxel por píxel, cuánto de cada cara queda
 // dentro del cuadro y sin nada encima; también qué textos se salen y qué retratos aparecen.
 const espiar=p=>p.addInitScript(()=>{const P=CanvasRenderingContext2D.prototype,cine=c=>c.canvas.classList?.contains('cine-canvas'),{drawImage,clearRect,fillText}=P;let imgs=[],textos=[];
  P.clearRect=function(...a){if(cine(this)){window.cuadro={imgs,textos};imgs=[];textos=[];}return clearRect.apply(this,a);};
  P.drawImage=function(...a){if(cine(this))imgs.push({img:a[0],a:a.slice(1),m:this.getTransform(),alfa:this.globalAlpha});return drawImage.apply(this,a);};
  P.fillText=function(t,x,y){if(cine(this)){const m=this.getTransform();textos.push({t,der:(x+this.measureText(t).width)*m.a+m.e,px:parseFloat(this.font.match(/([\d.]+)px/)[1])*m.a});}return fillText.apply(this,arguments);};
  window.caras=()=>{const M=Magdaleno,c=document.querySelector('.cine-canvas'),q=window.cuadro,lienzo=()=>{const k=document.createElement('canvas');k.width=c.width;k.height=c.height;return k.getContext('2d',{willReadFrequently:true});},quien=i=>Object.keys(M.images).find(id=>M.images[id]===i),r={vistas:{},retratos:0,textos:q.textos.filter(t=>t.der>c.width||t.px<11.9*c.width/c.clientWidth).map(t=>t.t)};
   q.imgs.forEach((d,n)=>{const id=quien(d.img);if(!id){if(d.alfa>.1)r.retratos++;return;}const b=M.bounds[id],k=d.a[2]/d.img.width,g=lienzo();g.setTransform(d.m);g.save();g.beginPath();g.rect(d.a[0]+b.x*k,d.a[1]+b.y*k,b.w*k,b.h*.27*k);g.clip();drawImage.call(g,d.img,...d.a);g.restore();const cuenta=()=>{const z=g.getImageData(0,0,c.width,c.height).data;let s=0;for(let i=3;i<z.length;i+=4)if(z[i]>128)s++;return s;};
    // El total sale del mismo dibujo en un lienzo aparte, porque una parte puede quedar fuera del cuadro.
    const e=document.createElement('canvas');e.width=d.img.width;e.height=Math.ceil(b.y+b.h*.27);const h=e.getContext('2d');drawImage.call(h,d.img,0,0);const z=h.getImageData(0,0,e.width,e.height).data;let total=0;for(let i=3;i<z.length;i+=4)if(z[i]>128)total++;
    g.globalCompositeOperation='destination-out';for(const o of q.imgs.slice(n+1)){g.setTransform(o.m);drawImage.call(g,o.img,...o.a);}r.vistas[id]=+(cuenta()/(total*(k*d.m.a)**2)).toFixed(2);});return r;};});
 const quieta=p=>p.waitForTimeout(1000);
 await Promise.all([[320,568],[390,844],[430,932]].map(async size=>{const c=await browser.newContext(tel(size)),p=await c.newPage(),n=size.join('x');await prime(p,8);await espiar(p);await p.goto(B+'index.html?qa=1');await p.waitForFunction(()=>window.Magdaleno?.state==='title');
  for(const hero of ['marcelo','ruzio','pulga','tobi','pallo']){await p.evaluate(h=>{__magdaleno.start(h);__magdaleno.dismiss();},hero);
   // Antes y a mitad de la pelea el Matahombres va con tres o cuatro: su cuerpo no tapa ninguna cara.
   for(const charla of ['shop','shopMid']){await p.evaluate(k=>Magdaleno.dialogue(Magdaleno.dialogues[k]),charla);await quieta(p);const r=await p.evaluate(()=>caras());assert('matahombres' in r.vistas);for(const [id,v] of Object.entries(r.vistas))assert(v>=.55,`${n}, ${charla} con ${hero}: la cara de ${id} se ve solo en ${v}`);await p.evaluate(()=>__magdaleno.dismiss());}
   await p.evaluate(()=>Magdaleno.dialogue(Magdaleno.dialogues.ending));await quieta(p);
   const r=await p.evaluate(()=>caras());assert.equal(Object.keys(r.vistas).length,6,n+': los cinco y el Matahombres');for(const [id,v] of Object.entries(r.vistas))assert(v>=.55,`${n} con ${hero}: la cara de ${id} se ve solo en ${v}`);assert.deepEqual(r.textos,[],n+': textos cortados');
   // Quien habla queda a la vista en todas las líneas.
   if(hero==='ruzio')for(;;){const l=await p.evaluate(()=>{const M=Magdaleno,d=M.dialog;M.nextDialogue();if(M.state!=='dialogue')return null;const id=d.lines[d.index][0];return id==='hero'?M.session.hero:id;});if(!l)break;await quieta(p);const q=await p.evaluate(()=>caras());if(l in q.vistas)assert(q.vistas[l]>=.7,`${n}: habla ${l} y su cara se ve en ${q.vistas[l]}`);}
   else await p.evaluate(()=>__magdaleno.dismiss());}
  // Quien no tiene cuerpo sale con su retrato solo mientras habla, sin tapar al grupo, y el lugar largo cabe en la barra.
  for(const [etapa,guion] of [[2,'parral'],[3,'califa']]){await p.goto(B+`etapa${etapa}.html?qa=1`);await p.waitForFunction(n=>n===2?window.Parral?.loaded:window.Scooter?.loaded,etapa);await p.evaluate(g=>{const M=Magdaleno;M.story.open({script:M.stories[g]('marcelo',['ruzio','pulga'])});},guion);
   for(;;){await quieta(p);const l=await p.evaluate(()=>({id:Magdaleno.story.script.lines[Magdaleno.story.index].who,...caras()})),d=`${n} etapa ${etapa}, habla ${l.id}`;assert.equal(l.retratos,l.id==='camanchaca'?1:0,d+': retratos');assert.deepEqual(l.textos,[],d+': textos');
    if(l.retratos)for(const [id,v] of Object.entries(l.vistas))assert(v>=.55,`${d}: tapa a ${id} (${v})`);else assert(l.vistas[l.id]>=.6,`${d} y se ve en ${l.vistas[l.id]}`);
    if(!await p.evaluate(()=>{Magdaleno.story.next();return Magdaleno.story.active;}))break;}}
  await c.close();}));

 // Cabecera en horizontal: el estado no se mete bajo los botones, con todo al máximo.
 for(const size of [[533,300],[568,320],[640,360],[667,375],[736,414],[844,390]])await abrir(tel(size),async p=>{const r=await p.evaluate(()=>{__magdaleno.start('marcelo');__magdaleno.dismiss();Magdaleno.session.player.energy=100;Magdaleno.session.score=12500;Magdaleno.render();
  const caja=e=>{const t=document.createRange();t.selectNodeContents(e);return Math.max(e.getBoundingClientRect().right,t.getBoundingClientRect().right);};
  return{pantalla:!document.getElementById('fullscreen-button').hidden,estado:Math.max(...[...document.querySelectorAll('.mobile-status>*')].filter(e=>e.offsetWidth).map(caja)),botones:Math.min(...[...document.querySelectorAll('.cabecera-botones button')].filter(e=>e.offsetWidth).map(e=>e.getBoundingClientRect().left))};});
  assert(r.pantalla,'El botón de pantalla completa está a la vista');assert(r.estado+4<=r.botones,`${size.join('x')}: el estado llega a ${r.estado} y los botones parten en ${r.botones}`);});

 // La marca no saca de la conversación, los avisos no nombran teclas y el cierre deja el foco en su botón.
 await abrir(tel([390,844]),async p=>{await p.locator('#start-button').tap();await p.locator('.brand').tap();await p.waitForTimeout(300);assert.equal(await estado(p),'dialogue','La marca no cierra la conversación');assert.equal(await p.evaluate(()=>document.activeElement.id),'dialogue-next');
  await p.locator('#dialogue-skip').tap();await p.evaluate(()=>{__magdaleno.setManual();const r=Magdaleno.session.rescues[0];Magdaleno.session.enemies=[];__magdaleno.teleport(r.x-40);__magdaleno.step(2);__magdaleno.key('KeyE',true);__magdaleno.step();Magdaleno.clearInput();__magdaleno.dismiss();__magdaleno.step(2);});
  assert.equal(await p.locator('#mobile-notice').textContent(),'DESPEJA LOS ENEMIGOS Y ROMPE EL NUDO CON TU ARMA');
  await p.evaluate(()=>Magdaleno.finish());await p.waitForFunction(()=>document.activeElement.id==='ending-continue');});
 // En computador nada cambia: sin modo vertical, aunque la ventana sea más alta que ancha.
 for(const [width,height] of [[1366,768],[700,800]])await abrir({viewport:{width,height}},async p=>{await p.evaluate(()=>{__magdaleno.start('marcelo');__magdaleno.dismiss();__magdaleno.setManual();__magdaleno.step(5);});const r=await p.evaluate(()=>({v:document.documentElement.dataset.vertical,ancho:document.getElementById('game').style.width,min:Magdaleno.textMin||0,lead:Magdaleno.camLead,movil:Magdaleno.mobileUI}));assert.deepEqual(r,{v:'false',ancho:'',min:0,lead:width>900?350:330,movil:width<=900});});
 // Tiempo de reacción: en vertical, comparable al de horizontal (lo que queda libre entre los pulgares).
 function resumen(a,b){const d=Math.min(a.d,b.d);return{'px al frente':Math.round(d),'corriendo a un rival quieto (s)':+(d/285).toFixed(2),'corriendo contra un aviso (s)':+(d/475).toFixed(2),'quieto ante un aviso (s)':+(d/190).toFixed(2)};}
 const h=Math.min(...HORIZONTAL.map(s=>reaccion[s.join('x')]['px al frente']));for(const s of VERTICAL){const v=reaccion[s.join('x')]['px al frente'];assert(v>=h*.95,`${s.join('x')}: ${v} px al frente y en horizontal ${h}`);}
 await browser.close();console.table(Object.fromEntries([...VERTICAL,...HORIZONTAL].map(s=>[s.join('x'),reaccion[s.join('x')]])));console.log('Etapa 1 en vertical: botones, cámara, reacción, jefes, giro, pausa, derrota, cierre, conversaciones y cabecera correctos.');
})().catch(e=>{console.error(e);process.exit(1);});

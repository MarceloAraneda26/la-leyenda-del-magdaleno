/* Etapa 4 con el teléfono en vertical: portada, las seis partes, botones, giro a mitad de partida y tiempo de reacción frente al horizontal. Uso: node tools/vertical-etapa4-check.cjs [carpeta de capturas] */
const {chromium}=require('./browser.cjs'),unlock=require('./campaign-fixture.cjs'),assert=require('assert/strict'),fs=require('fs');
const B=process.env.MAGDALENO_BASE_URL||'http://127.0.0.1:4173/',out=process.argv[2];if(out)fs.mkdirSync(out,{recursive:true});
const SIZES=[[320,568],[360,640],[390,844],[430,932]];
(async()=>{const b=await chromium.launch({headless:true,channel:'chrome'}),errors=[],r={};try{
 const abrir=async(w,h,tactil=true)=>{const c=await b.newContext({viewport:{width:w,height:h},...(tactil?{isMobile:true,hasTouch:true,deviceScaleFactor:2}:{})}),p=await c.newPage();p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(String(e)));await unlock(p,4);await p.goto(B+'etapa4.html?qa=1');await p.waitForFunction(()=>window.Etapa4?.loaded);
  await p.evaluate(()=>{window.fin=()=>{while(__e4.dialog())__e4.next();};
   // Observador: por cada rival anota desde cuándo se ve, cuánto se vio venir cada ataque y si alguien ataca fuera de cuadro.
   window.observar=()=>{const a=__e4,s=a.st,vistos=new Map(),ataques=[],o={fuera:0,paso(f){const antes=new Map(s.enemies.map(e=>[e,[e.wind,e.windT]]));a.step(1,false);if(a.mode()!=='street')return;const pl=s.p,[lo,hi]=a.visible(),ve=e=>e.x>=lo&&e.x<=hi;
     for(const e of s.enemies){if(e.flee)continue;if(ve(e)){if(!vistos.has(e))vistos.set(e,f);}else vistos.delete(e);const [w,wt]=antes.get(e)||[0,0],visto=vistos.has(e)?(f-vistos.get(e))/60:0;if((e.wind>0||e.windT>0)&&!ve(e))o.fuera++;
      if(w>0&&e.wind<=0&&e.strike>0)ataques.push(['golpe',visto]);
      // Al chisme se le suma lo que demora en llegar.
      if(wt>0&&e.windT<=0&&e.throwT>0)ataques.push(['chisme',visto+Math.max(0,Math.abs(e.x-pl.x)-46)/240]);}
     for(const q of s.shots)if((pl.x-q.x)*q.vx>0&&(q.x<lo||q.x>hi))o.fuera++;},
    resumen(){const de=t=>ataques.filter(q=>q[0]===t).map(q=>q[1]);return{fuera:o.fuera,golpes:de('golpe').length,minGolpe:+Math.min(...de('golpe')).toFixed(2),chismes:de('chisme').length,minChisme:+Math.min(...de('chisme')).toFixed(2)};}};return o;};
   // Jugador simple y sin azar: avanza, golpea de cerca y salta los chismes, hasta llegar a los arcades.
   window.recorrer=()=>{const a=__e4,huella=[];let f=0,deaths=0,last=0;a.begin(4);const o=observar();
    while(a.mode()==='street'&&f++<60*240){const s=a.st,pl=s.p;if(s.dead&&!last)deaths++;last=s.dead;const near=s.enemies.filter(e=>!e.flee).sort((x,y)=>Math.abs(x.x-pl.x)-Math.abs(y.x-pl.x))[0];let der=true,izq=false;if(near){const dx=near.x-pl.x;der=dx>40;izq=dx<-40;a.key('KeyZ',Math.abs(dx)<70&&f%10<5);}else a.key('KeyZ',false);
     a.key('Space',s.shots.some(q=>Math.abs(q.x-pl.x)<120&&Math.sign(pl.x-q.x)===Math.sign(q.vx))&&pl.on);a.key('ArrowRight',der);a.key('ArrowLeft',izq);o.paso(f);if(f%60===0)huella.push([Math.round(pl.x),Math.round(pl.hp),s.enemies.length]);}
    ['KeyZ','Space','ArrowRight','ArrowLeft'].forEach(k=>a.key(k,false));return{modo:a.mode(),f,deaths,...o.resumen(),huella};};
   // Las nueve peleas sin defenderse y sin ayudas del equipo, al centro y contra cada orilla, para que todos alcancen a atacar.
   window.aguantar=()=>{const a=__e4,partes=[];fin();for(const lado of [0,-1,1])for(let n=0;n<9;n++){a.begin(4);const s=a.st;s.waves.forEach((w,i)=>{if(i<n)w.spawned=w.done=true;});s.p.x=s.waves[n].at;s.p.hp=1e9;const o=observar();
     for(let f=0;f<480;f++){s.helpT=9;s.p.energy=0;a.key('ArrowLeft',lado<0);a.key('ArrowRight',lado>0);o.paso(f);}a.key('ArrowLeft',false);a.key('ArrowRight',false);partes.push(o.resumen());}
    const min=k=>Math.min(...partes.map(q=>q[k]).filter(Number.isFinite)),suma=k=>partes.reduce((v,q)=>v+q[k],0);return{fuera:suma('fuera'),golpes:suma('golpes'),minGolpe:min('minGolpe'),chismes:suma('chismes'),minChisme:min('minChisme')};};});return p;};
 const medir=p=>p.evaluate(()=>{const q=s=>[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect(),t=document.createRange();t.selectNodeContents(e);const u=t.getBoundingClientRect();return{id:e.dataset.key||e.id,x:r.x,y:r.y,r:r.right,b:r.bottom,cabe:u.left>=r.left-.5&&u.right<=r.right+.5,px:Math.min(...[e,...e.querySelectorAll('*')].map(n=>parseFloat(getComputedStyle(n).fontSize)))};});
  return{estado:__e4.M.state,pausa:!document.getElementById('e4-pause').hidden,girar:!!document.getElementById('e4-rotate').getClientRects().length,lienzo:q('#game')[0],botones:q('.e4-touch button'),aviso:q('#e4-caption')[0],ancho:document.documentElement.scrollWidth,vista:__e4.vista()};});
 const pisa=(a,c)=>a.x<c.r-.5&&a.r>c.x+.5&&a.y<c.b-.5&&a.b>c.y+.5;
 for(const [w,h] of SIZES){const id=`${w}x${h}`,p=await abrir(w,h),foto=n=>out&&p.screenshot({path:`${out}/${id}_${n}.png`});
  // La portada se ve, se desplaza y deja comenzar.
  assert.equal((await medir(p)).girar,false,id+': aviso de girar');await foto('portada');
  const visto=await p.evaluate(()=>{const m=document.getElementById('e4-title'),en=e=>{e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect(),q=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return q===e||e.contains(q);};return{comenzar:en(document.getElementById('e4-start')),ultimo:en(document.querySelector('[data-part="6"]')),ancho:m.scrollWidth<=m.clientWidth};});assert.deepEqual(visto,{comenzar:true,ultimo:true,ancho:true},id+': portada');
  const revisar=async(n,teclas)=>{await p.waitForTimeout(120);await p.evaluate(()=>__e4.render());const m=await medir(p);await foto(n);const t=id+' '+n+': ';
   assert.equal(m.estado,'play',t+'se juega');assert(!m.pausa&&!m.girar,t+'sin bloqueo');assert(m.lienzo.x===0&&m.lienzo.r===w&&m.ancho<=w,t+'todo el ancho');assert(m.vista.vertical,t+'vertical');
   assert.deepEqual(m.botones.map(c=>c.id).sort(),[...teclas].sort(),t+'botones');
   for(const c of m.botones){assert(c.r-c.x>=44&&c.b-c.y>=44&&c.x>=0&&c.r<=w&&c.b<=h&&c.cabe&&c.px>=12,t+JSON.stringify(c));assert(c.y>=m.lienzo.b,t+c.id+' tapa la escena');if(m.aviso)assert(!pisa(c,m.aviso),t+c.id+' tapa el aviso');for(const d of m.botones)if(c.id<d.id)assert(!pisa(c,d),t+c.id+' pisa a '+d.id);}
   // El aviso va en la franja bajo la escena o, en un teléfono alto, en el cielo: bajo el marcador (72 px) y por encima de los techos (y = 60 en el mundo).
   if(m.aviso){const cielo=m.aviso.y>=m.lienzo.y+72&&m.aviso.b<=m.lienzo.y+(60-m.vista.techo)*m.vista.s;assert((m.aviso.y>=m.lienzo.b||n!=='huincha'&&n!=='pong'&&cielo)&&m.aviso.x>=0&&m.aviso.r<=w&&m.aviso.px>=12,t+'aviso '+JSON.stringify(m.aviso));}
   // La escena llega cerca de los botones: solo queda la franja del aviso.
   const vacio=Math.min(...m.botones.map(c=>c.y))-m.lienzo.b;assert(vacio<=(n==='huincha'?w<360?137:105:80),t+'vacío de '+vacio+' px sobre los botones');(r.vacio||={})[id+' '+n]=Math.round(vacio);return m;};
  // Continuar y volver al menú varias veces no repite a los amigos de la portada.
  await p.evaluate(()=>{__e4.begin(4);__e4.step(5);window.M=__e4.M;});for(let i=0;i<3;i++){await p.evaluate(()=>{M.pause();document.getElementById('e4-menu').click();});assert.deepEqual(await p.evaluate(()=>[document.querySelectorAll('#e4-heroes button').length,document.querySelectorAll('#e4-heroes [aria-pressed=true]').length]),[5,1],id+': amigos repetidos en la portada');await p.evaluate(()=>{document.getElementById('e4-continue').click();__e4.step(2);});assert.equal((await medir(p)).estado,'play',id+': continuar');}
  await p.evaluate(()=>{__e4.begin(2);__e4.step(5);});await revisar('huincha',['ArrowLeft','ArrowRight']);
  // Con cada recuerdo en pantalla: cabe el cuadro completo y ni el comentario más largo toca los botones ni SEGUIR.
  for(const hero of ['pallo','pulga'])for(let i=0;i<7;i++){await p.evaluate(([hero,i])=>{const a=__e4;if(!i){a.setHero(hero);a.begin(2);}a.key('ArrowRight',true);for(let n=0;n<900&&!a.hu.focus;n++)a.step(1,false);a.key('ArrowRight',false);for(let n=0;n<4000&&!a.hu.ready;n++)a.step(1,false);a.render();},[hero,i]);
   const m=await medir(p),s=await p.locator('#e4-hu-next').boundingBox(),v=m.vista,f=await p.evaluate(()=>__e4.hu.focus.x);assert(f-268>=v.x-1&&f+268<=v.x+v.w+1,id+': recuerdo cortado '+JSON.stringify([f,v.x,v.w]));
   const seg={x:s.x,y:s.y,r:s.x+s.width,b:s.y+s.height};assert(m.aviso.b<=Math.min(seg.y,...m.botones.map(c=>c.y)),id+': comentario sobre los botones '+hero+i);assert(m.botones.every(c=>!pisa(c,seg))&&seg.r<=w&&s.height>=44,id+': SEGUIR');if(!i)await foto('recuerdo_'+hero);
   await p.locator('#e4-hu-next').tap();await p.evaluate(()=>__e4.step(2));}
  await p.evaluate(()=>{__e4.setHero('marcelo');__e4.begin(4);__e4.step(5);});await revisar('calle',['ArrowDown','ArrowLeft','ArrowRight','KeyV','KeyX','KeyZ','Space']);
  await p.evaluate(()=>{const a=__e4,s=a.st;s.waves.forEach((q,i)=>{if(i<8)q.spawned=q.done=true;});s.p.x=6360;a.step(1);s.p.hp=1e4;a.step(200);});await revisar('pelea',['ArrowDown','ArrowLeft','ArrowRight','KeyV','KeyX','KeyZ','Space']);
  // Botones con el dedo de verdad: caminar y agacharse.
  const cdp=await p.context().newCDPSession(p),toca=async k=>{const q=await p.locator(`.e4-touch [data-key=${k}]:visible`).boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:q.x+q.width/2,y:q.y+q.height/2,id:1}]});},suelta=()=>cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await p.evaluate(()=>{__e4.begin(4);__e4.step(5);});await toca('ArrowRight');const paso=await p.evaluate(()=>{const x=__e4.st.p.x;__e4.step(30);return __e4.st.p.x-x;});await suelta();assert(paso>80,id+': caminar '+paso);await toca('ArrowDown');assert(await p.evaluate(()=>{__e4.step(12);return __e4.st.p.crouch;}),id+': agacharse');await suelta();
  // PONG: campo completo a la vista y las paletas lejos de los botones.
  await p.evaluate(()=>{__e4.begin(5);fin();__e4.step(90);});const pm=await revisar('pong',['ArrowUp','ArrowDown']),campo=await p.evaluate(()=>__e4.campo),v=pm.vista;assert(campo.x>=v.x&&campo.x+campo.w<=v.x+v.w&&campo.y>=v.techo&&campo.y+campo.h<=v.piso,id+': campo del PONG');assert(14*1.45*v.s>=10,id+': pelota');
  await toca('ArrowUp');assert(await p.evaluate(()=>{const y=__e4.pg.py;__e4.step(10);return __e4.pg.py<y-20;}),id+': subir en el PONG');await suelta();
  // Conversación: el cuadro cabe y sus botones se alcanzan.
  await p.evaluate(()=>{__e4.begin(1);});await p.waitForTimeout(300);for(const s of ['#e4-next','#e4-skip-dialog']){const q=await p.locator(s).boundingBox();assert(q.x>=0&&q.x+q.width<=w&&q.y>=40&&q.y+q.height<=h&&q.height>=44,id+': '+s);}await foto('conversacion');await p.evaluate(()=>fin());
  // Pausa, créditos y cierre con medalla.
  await p.evaluate(()=>{__e4.begin(4);__e4.step(5);});await p.locator('#e4-pause-button').tap();assert((await medir(p)).pausa,id);await foto('pausa');await p.locator('#e4-resume').tap();assert.equal((await medir(p)).estado,'play',id);
  await p.evaluate(()=>{__e4.begin(6);});await p.waitForFunction(()=>__e4.cs.sub==='share');await p.evaluate(()=>__e4.step(330));assert.equal(await p.evaluate(()=>__e4.cs.sub),'credits');await p.evaluate(()=>__e4.step(500));await foto('creditos');await p.locator('#e4-skip').tap();await p.evaluate(()=>__e4.step(2));await foto('cierre');
  const cierre=await p.evaluate(()=>{const c=document.querySelector('#e4-end>div'),r=c.getBoundingClientRect(),a=document.getElementById('e4-again');a.scrollIntoView();const q=a.getBoundingClientRect();return{medalla:!!c.querySelector('.extras-medalla'),x:r.x,r:r.right,b:r.bottom,volver:q.bottom<=innerHeight&&q.height>=44};});assert(cierre.medalla&&cierre.x>=0&&cierre.r<=w&&cierre.b<=h&&cierre.volver,id+': cierre '+JSON.stringify(cierre));await p.context().close();}
 // Girar a mitad de la calle y del PONG: pausa, misma partida, y sigue con un toque.
 {const p=await abrir(390,844),gira=async(w,h)=>{await p.setViewportSize({width:w,height:h});await p.waitForTimeout(250);};
  await p.evaluate(()=>{const a=__e4;a.begin(4);a.key('ArrowRight',true);a.step(150);a.key('ArrowRight',false);a.step(60);});const foto=()=>p.evaluate(()=>{const s=__e4.st;return JSON.stringify([s.p.x,s.p.hp,s.ammo,s.enemies.map(e=>[e.x,e.hp])]);}),antes=await foto();
  await gira(844,390);let m=await medir(p);assert(m.pausa&&!m.vista.vertical,'pausa al girar');assert.equal(await foto(),antes);assert.deepEqual(await p.evaluate(()=>[game.width,game.height]),[960,540]);await p.evaluate(()=>__e4.step(30));assert.equal(await foto(),antes,'en pausa no avanza');await p.locator('#e4-resume').tap();assert.equal((await medir(p)).estado,'play');
  await gira(390,844);m=await medir(p);assert(m.pausa&&m.vista.vertical);assert.equal(await foto(),antes);await p.locator('#e4-resume').tap();assert.equal((await medir(p)).estado,'play','en vertical también se reanuda');
  await p.evaluate(()=>{const a=__e4;a.begin(5);fin();a.key('ArrowDown',true);a.step(100);a.key('ArrowDown',false);a.pg.me=2;});const rel=()=>p.evaluate(()=>{const {pg,campo:F}=__e4,b=pg.ball;return[(pg.py-F.y)/F.h,(pg.my-F.y)/F.h,(b.x-F.x)/F.w,(b.y-F.y)/F.h,b.vx/F.w,b.vy/F.h,pg.me].map(v=>+v.toFixed(4));}),r0=await rel();
  await gira(844,390);assert.deepEqual(await rel(),r0,'el PONG conserva la jugada');await gira(390,844);assert.deepEqual(await rel(),r0);await p.locator('#e4-resume').tap();assert.equal((await medir(p)).estado,'play');
  // El partido se puede ganar en vertical.
  r.pong=await p.evaluate(()=>{const a=__e4;a.begin(5);fin();let f=0;while(f++<18000&&!a.dialog()){const g=a.pg,t=g.ball?g.ball.y:g.my;a.key('ArrowUp',t<g.py-8);a.key('ArrowDown',t>g.py+8);a.step(1,false);}a.key('ArrowUp',false);a.key('ArrowDown',false);return{yo:a.pg.me,el:a.pg.him,segundos:Math.round(f/60)};});assert.equal(r.pong.yo,5);await p.context().close();}
 // La calle completa: misma partida cuadro a cuadro en vertical y horizontal, sin ataques desde fuera de cuadro.
 const calle={};for(const [n,w,h] of [['vertical_320x568',320,568],['vertical_390x844',390,844],['horizontal_844x390',844,390]]){const p=await abrir(w,h);calle[n]={recorrido:await p.evaluate(()=>recorrer()),quieto:await p.evaluate(()=>aguantar())};await p.context().close();}
 const {recorrido:base,quieto:ref}=calle.horizontal_844x390;assert.equal(base.modo,'pong');for(const n of ['vertical_320x568','vertical_390x844']){const {recorrido:c,quieto:q}=calle[n];assert.equal(c.fuera+q.fuera,0,n+': ataques desde fuera de lo visible');assert.deepEqual([c.f,c.deaths,c.huella],[base.f,base.deaths,base.huella],n+': la simulación cambió');assert.deepEqual([q.golpes,q.chismes],[ref.golpes,ref.chismes],n);
  assert(q.golpes>50&&q.minGolpe>=1&&q.chismes>20&&q.minChisme>=.9*ref.minChisme,n+': poca reacción '+JSON.stringify([q,ref]));}
 for(const [n,c] of Object.entries(calle)){delete c.recorrido.huella;r[n]=c;}
 // Un computador con la ventana angosta sigue igual que siempre.
 {const p=await abrir(700,900,false);assert.deepEqual(await p.evaluate(()=>{__e4.begin(4);__e4.step(2);__e4.render();return[__e4.vista().vertical,game.width,game.height,__e4.M.state];}),[false,960,540,'play']);await p.context().close();}
 assert.deepEqual(errors,[]);console.log(JSON.stringify(r,null,1));console.log('Etapa 4 en vertical: correcta en '+SIZES.length+' tamaños.');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});

/* Etapa 1: lanzar el arma (tiros, latas, daño, guardado) y agacharse (esquivar, pasadas bajas, botones del celular). */
const assert=require('node:assert/strict'),{chromium}=require('./browser.cjs');
const B=(process.env.MAGDALENO_TEST_URL||'http://127.0.0.1:4173').replace(/\/$/,'')+'/?qa=1';
(async()=>{const browser=await chromium.launch({args:['--mute-audio']}),errors=[];
 const abrir=async o=>{const c=await browser.newContext(o),p=await c.newPage();p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));await p.goto(B);await p.waitForFunction(()=>window.Magdaleno?.state==='title');
  await p.evaluate(()=>{const a=__magdaleno,M=a.M;a.setManual();window.tecla=(k,n=1)=>{a.key(k,true);a.step(n);a.key(k,false);};
   window.nueva=(hero,zone=0)=>{M.clearInput();a.start(hero);a.dismiss();if(zone)M.loadZone(zone,3);M.setState('play');const s=M.session;s.enemies=[];s.hazards=[];s.cans=[];M.progress.flags.tutorial_tiro=M.progress.flags.tutorial_agacharse=true;return s;};});return p;};
 const pc=await abrir({viewport:{width:1366,height:768}});
 const tiros=await pc.evaluate(()=>{const a=__magdaleno,M=a.M,out=[];for(const hero of M.order)for(const dir of [1,-1]){
   const s=nueva(hero);a.teleport(48*45);s.player.face=dir;const e=M.makeEnemy('folder','t',(s.player.x+dir*260)/45-.5),atras=M.makeEnemy('folder','u',(s.player.x-dir*260)/45-.5);e.cd=atras.cd=99;s.enemies.push(e,atras);const inicio=M.ammo();tecla('KeyX');a.step(50);
   const r={hero,dir,inicio,queda:M.ammo(),golpe:e.max-e.hp,atras:atras.max-atras.hp,energia:s.player.energy};
   for(let i=0;i<4;i++){s.player.inv=9;tecla('KeyX');a.step(60);}r.vacio=M.ammo();r.aviso=M.notice?.text||'';r.volando=s.thrown.length;out.push(r);}return out;});
 for(const r of tiros){const id=r.hero+' '+r.dir;assert.equal(r.inicio,3,id);assert.equal(r.queda,2,id+': gasta un tiro');assert.equal(r.golpe,20,id+': daño');assert.equal(r.atras,0,id+': golpea atrás');assert.equal(r.vacio,0,id);assert.match(r.aviso,/SIN TIROS/,id);assert.equal(r.volando,0,id);}
 const reglas=await pc.evaluate(()=>{const a=__magdaleno,M=a.M,r={};let s=nueva('marcelo');a.teleport(48*45);
  for(let i=0;i<4;i++)s.cans.push({id:'z'+i,x:s.player.x,y:445});a.step(2);r.max=M.ammo();r.latas=M.progress.canCount;
  tecla('KeyX');a.step(60);M.saveCheckpoint(12,false);const guardado=M.readSave();r.guardado=guardado.ammo;for(let i=0;i<4;i++){tecla('KeyX');a.step(60);}r.gastado=M.ammo();M.respawn();r.vuelve=M.ammo();
  M.progress.ammo=0;M.saveCheckpoint(12,false);M.respawn();r.minimo=M.ammo();
  const o=M.readSave();r.malos=[undefined,-4,99,'x',1.5,null].map(v=>{M.progress.ammo=v;return M.ammo();});
  // El arma choca con los muros y no se mantiene lanzando sola.
  s=nueva('marcelo');a.teleport(56.5*45);s.player.face=1;M.progress.ammo=5;a.key('ArrowDown',true);a.step(8);a.key('KeyX',true);a.step(120);a.key('KeyX',false);a.key('ArrowDown',false);r.mantener=5-M.ammo();
  // Jefe: mismo daño y la conversación de mitad de pelea no se rompe.
  s=nueva('ruzio',1);a.teleport(104*45);s.boss.active=true;s.boss.x=108*45;s.boss.tm=99;s.player.face=1;M.progress.ammo=5;const hp=s.boss.hp;tecla('KeyX');a.step(40);r.jefe=hp-s.boss.hp;s.boss.hp=s.boss.max/2+5;tecla('KeyX');a.step(60);r.mitad=M.state;a.dismiss();r.sigue=M.state;return r;});
 assert.equal(reglas.max,5);assert.equal(reglas.latas,4);assert.equal(reglas.guardado,4);assert.equal(reglas.gastado,0);assert.equal(reglas.vuelve,4);assert.equal(reglas.minimo,3);assert.deepEqual(reglas.malos,[3,0,5,3,3,3]);assert.equal(reglas.mantener,1);assert.equal(reglas.jefe,20);assert.equal(reglas.mitad,'dialogue');assert.equal(reglas.sigue,'play');
 const agacha=await pc.evaluate(()=>{const a=__magdaleno,M=a.M,out={esquiva:[],pasadas:[]};
  for(const type of ['phone','bill','mail'])for(const dir of [1,-1])for(const bajo of [false,true]){const s=nueva('pallo');a.teleport(48*45);const e=M.makeEnemy(type,'d',(s.player.x+dir*230)/45-.5);e.cd=.3;s.enemies.push(e);a.key('ArrowDown',bajo);let menor=100;for(let i=0;i<130;i++){a.step();menor=Math.min(menor,s.player.hp);}a.key('ArrowDown',false);out.esquiva.push({type,dir,bajo,dano:100-menor});}
  for(const hero of M.order)for(let zone=0;zone<3;zone++)for(const dir of [1,-1]){const s=nueva(hero,zone),q=s.pasada,p=s.player,ini=dir>0?(q.first-1)*45:(q.last+2)*45,fuera=()=>dir>0?p.x>(q.last+1)*45+17:p.x<q.first*45-17,k=dir>0?'ArrowRight':'ArrowLeft',r={hero,zone,dir};
   a.teleport(ini);a.key(k,true);a.step(90);r.dePie=fuera();
   a.key('ArrowDown',true);for(let i=0;i<60;i++)a.step();r.dentro=p.x>q.first*45&&p.x<(q.last+1)*45;a.key('ArrowDown',false);a.step(2);r.sigueBajo=p.h;p.energy=100;tecla('KeyV');r.definitiva=p.ult;
   for(let i=0;i<200&&!fuera();i++)a.step();a.key(k,false);a.step(20);r.cruza=fuera();r.alto=p.h;r.vida=p.hp;
   a.teleport(ini-dir*50);a.key(k,true);tecla('Space',16);for(let i=0;i<150&&!fuera();i++)a.step();a.key(k,false);r.salta=fuera();out.pasadas.push(r);}
  const s=nueva('tobi');a.teleport(31*45+22,360);a.key('ArrowDown',true);a.step(6);out.enPlataforma=s.player.y===360&&s.player.h===44;tecla('Space');a.step(40);a.key('ArrowDown',false);a.step(2);out.baja=s.player.y>400&&s.player.h===80;return out;});
 for(const r of agacha.esquiva)assert(r.bajo?r.dano===0:r.dano>0,'Esquivar: '+JSON.stringify(r));
 for(const r of agacha.pasadas){const id=JSON.stringify(r);assert.equal(r.dePie,false,'De pie no debe pasar '+id);assert(r.dentro&&r.cruza&&r.salta,id);assert.equal(r.sigueBajo,44,id);assert.equal(r.definitiva,0,id);assert.equal(r.alto,80,id);assert.equal(r.vida,100,id);}
 assert(agacha.enPlataforma&&agacha.baja,'Bajar de una plataforma');
 // Dibujo y golpe comparten la mano también agachado.
 const mano=await pc.evaluate(()=>{const a=__magdaleno,M=a.M,out=[];for(const hero of M.order)for(const dir of [1,-1]){const s=nueva(hero),p=s.player;a.teleport(48*45);p.face=dir;a.key('ArrowDown',true);a.step(20);tecla('KeyZ',8);M.render();const real=M.rigOut[hero].front,g=M.meleeGeometry(hero,p,M.melee.duration-p.attack);out.push(Math.hypot(real.x+M.cam-g.grip.x,real.y-g.grip.y));a.key('ArrowDown',false);}return out;});
 assert(Math.max(...mano)<1.6,'Mano y golpe separados: '+mano.map(v=>v.toFixed(1)));
 for(const [w,h] of [[568,320],[667,375],[844,390]]){const p=await abrir({viewport:{width:w,height:h},isMobile:true,hasTouch:true});await p.evaluate(()=>{nueva('pulga');__magdaleno.teleport(48*45);__magdaleno.step(2);});
  const cajas=await p.evaluate(()=>[...document.querySelectorAll('.touch-controls button')].filter(b=>b.offsetWidth).map(b=>{const r=b.getBoundingClientRect(),s=b.querySelector('small'),t=s&&(()=>{const q=document.createRange();q.selectNodeContents(s);return q.getBoundingClientRect();})();return {k:b.dataset.key,x:r.x,y:r.y,r:r.right,b:r.bottom,cabe:!t||t.left>=r.left&&t.right<=r.right};}));
  assert.deepEqual(cajas.map(c=>c.k).sort(),['ArrowDown','ArrowLeft','ArrowRight','KeyV','KeyX','KeyZ','Space'],`${w}x${h}: botones`);
  for(const c of cajas){assert(c.r-c.x>=44&&c.b-c.y>=44&&c.x>=0&&c.r<=w&&c.b<=h&&c.cabe,`${w}x${h}: ${JSON.stringify(c)}`);for(const d of cajas)if(c.k<d.k)assert(!(c.x<d.r&&c.r>d.x&&c.y<d.b&&c.b>d.y),`${w}x${h}: ${c.k} pisa a ${d.k}`);}
  const cdp=await p.context().newCDPSession(p),toca=async k=>{const r=await p.locator(`[data-key=${k}]`).boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:1}]});await p.evaluate(()=>__magdaleno.step(12));},suelta=()=>cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await toca('ArrowDown');assert.deepEqual(await p.evaluate(()=>[Magdaleno.session.player.h,Magdaleno.session.player.onGround]),[44,true],'Agacharse al tacto no debe saltar');await suelta();await p.evaluate(()=>__magdaleno.step(12));assert.equal(await p.evaluate(()=>Magdaleno.session.player.h),80);
  await toca('KeyX');await suelta();assert.equal(await p.evaluate(()=>Magdaleno.ammo()),2);assert.equal(await p.locator('#touch-ammo').innerText(),'2/5');if(w===568)await p.screenshot({path:process.env.CAPTURA||'qa/distancia_568.png'});await p.context().close();}
 await browser.close();assert.deepEqual(errors,[]);console.log('Etapa 1: lanzamiento con tiros y agacharse correctos en los cinco amigos, tres zonas y tres tamaños de celular.');
})().catch(e=>{console.error(e);process.exit(1);});

/* Etapa 4: lanzar el arma (tiros, latas, daño, guardado) y agacharse (chismes, botones del celular). Uso: node tools/etapa4-distancia-check.cjs */
const {chromium}=require('./browser.cjs'),unlock=require('./campaign-fixture.cjs'),assert=require('assert/strict'),fs=require('fs'),path=require('path');
const B=process.env.MAGDALENO_BASE_URL||'http://127.0.0.1:4173/',out=path.join(__dirname,'../qa/etapa4');fs.mkdirSync(out,{recursive:true});
const HEROES=['marcelo','ruzio','pulga','tobi','pallo'];
(async()=>{const b=await chromium.launch({headless:true,channel:'chrome'}),errors=[];try{
 const abrir=async o=>{const c=await b.newContext(o),p=await c.newPage();p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(String(e)));await unlock(p,3);await p.goto(B+'etapa4.html?qa=1');await p.waitForFunction(()=>window.Etapa4?.loaded);
  await p.evaluate(()=>{const a=__e4;window.tecla=(k,n=1)=>{a.key(k,true);a.step(n);a.key(k,false);};
   window.nueva=(hero,tramo=0)=>{document.getElementById('e4-again').click();a.setHero(hero);a.begin(4);const s=a.st;s.waves.forEach(w=>{w.spawned=w.done=true;});s.helpT=1e9;s.p.x=1000;s.cans=[];s.p.energy=0;a.step(1);return s;};
   window.rival=(kind,dx,extra={})=>{const s=a.st,e={kind,wave:{},x:s.p.x+dx,y:s.p.y,hp:9,cd:99,wind:0,strike:0,windT:0,throwT:0,stun:0,hurt:0,face:-Math.sign(dx),flee:false,t:0,say:'',sayT:0,...extra};s.enemies.push(e);return e;};});return p;};
 const pc=await abrir({viewport:{width:1366,height:768}});
 const tiros=await pc.evaluate(H=>{const a=__e4,out=[];for(const hero of H)for(const dir of [1,-1])for(const bajo of [false,true]){const s=nueva(hero),r={hero,dir,bajo,inicio:s.ammo};s.p.face=dir;const e=rival('sapa',dir*260),atras=rival('sapa',-dir*260);if(bajo){a.key('ArrowDown',true);a.step(10);}
   tecla('KeyX');r.queda=s.ammo;a.step(45);r.golpe=9-e.hp;r.atras=9-atras.hp;r.energia=s.p.energy;e.hp=2;tecla('KeyX');a.step(45);r.seVa=e.flee;
   s.enemies=[];tecla('KeyX');a.step(60);tecla('KeyX');r.aviso=document.getElementById('e4-caption').textContent;a.step(60);r.vacio=s.ammo;r.volando=s.thrown.length;a.key('ArrowDown',false);out.push(r);}return out;},HEROES);
 for(const r of tiros){const id=JSON.stringify(r);assert.equal(r.inicio,3,id);assert.equal(r.queda,2,id);assert.equal(r.golpe,2,id);assert.equal(r.atras,0,id);assert(r.energia<3,id);assert.equal(r.seVa,true,id);assert.equal(r.vacio,0,id);assert.equal(r.volando,0,id);assert.match(r.aviso,/SIN TIROS/,id);}
 const reglas=await pc.evaluate(()=>{const a=__e4,r={};let s=nueva('marcelo');
  // Las latas suman hasta cinco; con la bolsa llena quedan en el suelo.
  for(let i=0;i<4;i++)s.cans.push({x:s.p.x});a.step(2);r.max=s.ammo;r.sobran=s.cans.length;s.cans=[];
  // Mantener la tecla no dispara solo y el alcance no pasa de media pantalla.
  a.key('KeyX',true);a.step(120);a.key('KeyX',false);r.mantener=5-s.ammo;const lejos=rival('sapa',620,{stun:9});s.p.face=1;tecla('KeyX');a.step(60);r.lejos=9-lejos.hp;
  // Guardado al cambiar de tramo, al volver tras caer y con valores inválidos.
  s=nueva('tobi');s.ammo=5;s.p.x=2499;a.key('ArrowRight',true);a.step(10);a.key('ArrowRight',false);r.guardado=a.readSave();a.resumeSave();r.retoma=[a.st.tramo,a.st.ammo];
  a.st.ammo=0;a.st.p.hp=0;a.st.dead=.0001;a.step(130);r.vuelve=[a.st.ammo,a.st.p.hp,a.st.cans.length];
  const o=JSON.parse(localStorage.getItem('magdaleno_etapa4_v1'));r.malos=[undefined,-4,99,'x',1.5,null].map(v=>{localStorage.setItem('magdaleno_etapa4_v1',JSON.stringify({...o,ammo:v}));return a.resumeSave()?a.st.ammo:null;});return r;});
 assert.equal(reglas.max,5);assert.equal(reglas.sobran,2);assert.equal(reglas.mantener,1);assert.equal(reglas.lejos,0);assert.equal(reglas.guardado.ammo,5);assert.equal(reglas.guardado.tramo,1);assert.deepEqual(reglas.retoma,[1,5]);assert.deepEqual(reglas.vuelve,[3,100,8]);assert.deepEqual(reglas.malos,[3,3,5,3,3,3]);
 const agacha=await pc.evaluate(H=>{const a=__e4,out={esquiva:[],mano:[]};
  for(const hero of H)for(const dir of [1,-1])for(const bajo of [false,true]){const s=nueva(hero);rival('sapa',dir*300,{cd:.1});a.key('ArrowDown',bajo);let menor=100;for(let i=0;i<150;i++){a.step(1);menor=Math.min(menor,s.p.hp);}a.key('ArrowDown',false);out.esquiva.push({hero,dir,bajo,dano:100-menor});}
  // Agachado se camina lento, el pastero igual pega, y se puede saltar o usar la definitiva desde ahí.
  let s=nueva('pallo');a.key('ArrowDown',true);a.key('ArrowRight',true);const x=s.p.x;a.step(60);out.avance=Math.round(s.p.x-x);a.key('ArrowRight',false);rival('pastero',60,{cd:0});a.step(60);out.pastero=100-s.p.hp;s.enemies=[];tecla('Space',2);out.salta=!s.p.on&&!s.p.crouch;a.step(90);out.otraVez=s.p.crouch;s.p.energy=100;tecla('KeyV');out.definitiva=s.p.ult>0&&!s.p.crouch;a.key('ArrowDown',false);
  // El golpe agachado sale de la mano dibujada.
  for(const hero of H)for(const dir of [1,-1]){const s=nueva(hero);s.p.face=dir;const e=rival('pastero',dir*60);a.key('ArrowDown',true);a.step(12);tecla('KeyZ',1);a.step(20);out.mano.push(9-e.hp);a.key('ArrowDown',false);}return out;},HEROES);
 for(const r of agacha.esquiva)assert(r.bajo?r.dano===0:r.dano>0,'Esquivar: '+JSON.stringify(r));
 assert(agacha.avance>100&&agacha.avance<160,'avance '+agacha.avance);assert.equal(agacha.pastero,14);assert(agacha.salta&&agacha.otraVez&&agacha.definitiva,JSON.stringify(agacha));assert(agacha.mano.every(n=>n===1),'golpe agachado '+agacha.mano);
 for(const [w,h] of [[568,320],[667,375],[844,390]]){const p=await abrir({viewport:{width:w,height:h},isMobile:true,hasTouch:true}),id=`${w}x${h}`;
  const ver=()=>p.evaluate(()=>[...document.querySelectorAll('.e4-touch button')].filter(b=>b.offsetWidth).map(b=>{const r=b.getBoundingClientRect(),q=document.createRange();q.selectNodeContents(b);const t=q.getBoundingClientRect();return{k:b.dataset.key,x:r.x,y:r.y,r:r.right,b:r.bottom,cabe:t.left>=r.left-.5&&t.right<=r.right+.5&&t.top>=r.top-.5&&t.bottom<=r.bottom+.5};}));
  await p.evaluate(()=>__e4.begin(2));assert.deepEqual((await ver()).map(c=>c.k),['ArrowLeft','ArrowRight'],id+': recuerdos');
  await p.evaluate(()=>nueva('pulga'));const cajas=await ver();assert.deepEqual(cajas.map(c=>c.k).sort(),['ArrowDown','ArrowLeft','ArrowRight','KeyV','KeyX','KeyZ','Space'],id+': botones');
  for(const c of cajas){assert(c.r-c.x>=44&&c.b-c.y>=44&&c.x>=0&&c.r<=w&&c.b<=h&&c.cabe,id+': '+JSON.stringify(c));for(const d of cajas)if(c.k<d.k)assert(!(c.x<d.r&&c.r>d.x&&c.y<d.b&&c.b>d.y),`${id}: ${c.k} pisa a ${d.k}`);}
  const cdp=await p.context().newCDPSession(p),toca=async k=>{const r=await p.locator(`.e4-touch [data-key=${k}]:visible`).boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:1}]});await p.evaluate(()=>__e4.step(12));},suelta=()=>cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await toca('ArrowDown');assert.deepEqual(await p.evaluate(()=>[__e4.st.p.crouch,__e4.st.p.on]),[true,true],id);await suelta();await p.evaluate(()=>__e4.step(12));assert.equal(await p.evaluate(()=>__e4.st.p.crouch),false,id);
  await toca('KeyX');await suelta();await p.evaluate(()=>__e4.step(2));assert.equal(await p.evaluate(()=>__e4.st.ammo),2,id);assert.equal(await p.locator('#e4-ammo').innerText(),'2/5');
  await p.evaluate(()=>{const a=__e4;a.begin(5);while(a.dialog())a.next();a.step(2);});assert.deepEqual((await ver()).map(c=>c.k),['ArrowUp','ArrowDown'],id+': PONG');await p.context().close();}
 assert.deepEqual(errors,[]);console.log('Etapa 4: lanzamiento con tiros y agacharse correctos en los cinco amigos y tres tamaños de celular.');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});

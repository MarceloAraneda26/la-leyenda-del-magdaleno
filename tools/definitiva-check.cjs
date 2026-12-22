/* Etapa 1: la definitiva se ve completa antes de la conversación que provoca (rescate, mitad y final de cada jefe). Uso: node tools/definitiva-check.cjs [carpeta de capturas] */
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),{chromium}=require('./browser.cjs');
const B=(process.env.MAGDALENO_TEST_URL||'http://127.0.0.1:4173').replace(/\/$/,'')+'/?qa=1',out=process.argv[2];
(async()=>{const browser=await chromium.launch({args:['--mute-audio']}),errors=[];try{
 const p=await(await browser.newContext({viewport:{width:1366,height:768}})).newPage();p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));await p.goto(B);await p.waitForFunction(()=>window.Magdaleno?.state==='title');
 const r=await p.evaluate(()=>{const a=__magdaleno,M=a.M,res=[];a.setManual();
  const src=document.getElementById('game'),hoja=document.createElement('canvas');hoja.width=6*320;hoja.height=5*180;const o=hoja.getContext('2d');
  // Lanza la definitiva y anota cuánto se vio antes de la conversación.
  const poder=(hero,caso,fila=-1)=>{const s=M.session,pl=s.player,def=M.powers[hero];pl.energy=100;pl.hurt=pl.inv=0;a.key('KeyV',true);a.step(1);a.key('KeyV',false);const x={hero,caso,lanza:pl.ult>0,impacto:0,efecto:0,charla:0},fases=new Set();let n=0,col=0;
   while(M.state==='play'&&n++<360){if(pl.ultUsed&&!x.impacto)x.impacto=n;const e=s.effects.some(f=>!['spark','ring'].includes(f.kind));if(e)x.efecto++;if(pl.ult>0)fases.add(M.powerPose(hero,def.duration-pl.ult).phase);
    if(fila>=0&&col<6&&n>=[6,Math.round(def.impact*60*.6),Math.round(def.impact*60)+6,Math.round(def.impact*60)+16,Math.round(def.duration*60)-4,Math.round(def.duration*60)+6][col]){M.render();o.drawImage(src,col*320,fila*180,320,180);col++;}
    a.step(1);}
   x.charla=n;x.estado=M.state;x.fases=[...fases];x.min=Math.round(def.duration*60);return x;};
  const nueva=(hero,zone)=>{M.clearInput();a.start(hero);a.dismiss();if(zone)M.loadZone(zone,3);M.setState('play');const s=M.session;s.enemies=[];s.hazards=[];s.cans=[];return s;};
  M.order.forEach((hero,fila)=>{
   for(const guardia of [false,true]){const s=nueva(hero,0),q=s.rescues[0];q.started=true;a.teleport(q.x-70);s.player.face=1;q.hp=20;
    if(guardia){const e=M.makeEnemy('folder','guardia',(q.x+10)/45-.5);e.hp=5;e.cd=99;s.enemies.push(e);q.guards=['guardia'];if(hero==='ruzio')q.hp=0;}
    const x=poder(hero,guardia?'rescate con guardia':'rescate',guardia?-1:fila);x.amigo=M.dialog?.lines[0][0]===q.hero;a.dismiss();x.sigue=M.state;x.done=q.done;x.veces=s.friends.filter(id=>id===q.hero).length;res.push(x);}
   for(const zone of [1,2])for(const caso of ['mitad','final']){const s=nueva(hero,zone),b=s.boss;s.rescues.forEach(q=>q.done=true);a.teleport(b.x-110);b.active=true;b.st='idle';b.tm=99;s.player.face=1;b.hp=caso==='mitad'?b.max/2+20:20;b.midSeen=caso==='final';
    const x=poder(hero,caso+' '+b.id);x.ok=caso==='mitad'?b.midSeen&&!b.dead:b.dead;x.lineas=M.dialog?.lines.length;a.dismiss();x.sigue=M.state;res.push(x);}
  });return{res,hoja:hoja.toDataURL()};});
 if(out){fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'definitiva_rescate.png'),Buffer.from(r.hoja.split(',')[1],'base64'));}
 for(const x of r.res){const id=JSON.stringify(x);assert(x.lanza&&x.impacto,id);assert.equal(x.estado,'dialogue',id);assert(x.charla>=x.min,'La conversación corta el poder: '+id);assert(x.efecto>=25,'El efecto no se alcanza a ver: '+id);assert(x.charla-x.min<=45,'La conversación tarda demasiado: '+id);
  for(const f of ['preparación','acción','impacto','recuperación'])assert(x.fases.includes(f),f+' '+id);
  if(x.caso.startsWith('rescate')){assert(x.amigo&&x.done&&x.sigue==='play',id);assert.equal(x.veces,1,id);}else{assert(x.ok&&x.lineas>0,id);assert.equal(x.sigue,x.caso==='final matahombres'?'ending':'play',id);}}
 assert.deepEqual(errors,[]);console.log(`Definitiva completa antes de cada conversación: ${r.res.length} casos correctos.`);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});

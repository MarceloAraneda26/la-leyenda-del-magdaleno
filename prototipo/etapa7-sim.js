/* Royal Rumble: combo desarmado, dos amigos al azar y cinco oleadas. */
(() => {
 'use strict';
 const X=typeof window!=='undefined'&&window.MagdalenoExtras,dano=n=>X?X.dano(n):n;
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),heroes=['marcelo','ruzio','pulga','tobi','pallo'];
 const C={width:1120,height:820,cx:560,cy:402,rx:440,ry:300,fountain:{x:560,y:390,r:67},radius:18,
  waves:[5,6,7,8,9],spawnGap:3.2,maxActive:6,
  // Cada oleada llega en grupos de una misma tribu (Coté los anuncia antes de entrar por su portón).
  waveTribes:[['flaite'],['cuico'],['emo','otaku'],['pokemon','metalero'],['flaite','cuico','metalero']],groupGap:9.2,groupStep:1.3,callLead:1.6,
  markEvery:13,markTime:7,markBonus:1.6,gates:[{x:120,y:402},{x:560,y:102},{x:1000,y:402},{x:560,y:702}],
  moves:[{kind:'jab',name:'Puño',duration:.34,impact:.12,damage:10,range:80,depth:43,push:180,brokenPush:420},
   {kind:'cross',name:'Puño cruzado',duration:.41,impact:.17,damage:14,range:87,depth:45,push:240,brokenPush:550},
   {kind:'kick',name:'Patada',duration:.55,impact:.25,damage:21,range:112,depth:47,push:365,brokenPush:920}],
  powers:{marcelo:{duration:.9,impact:.43,range:170,push:580},ruzio:{duration:1,impact:.56,range:180,push:780},pulga:{duration:1.2,impact:.88,range:170,push:780},tobi:{duration:1.4,impact:.87,range:200,push:850},pallo:{duration:.95,impact:.46,range:155,push:470}},
  rivals:{metalero:{name:'Metalero',guard:68,speed:79,damage:14,wind:.54,recovery:.72,build:1.12},pokemon:{name:'Pokemón',guard:43,speed:112,damage:10,wind:.36,recovery:.56,build:.92},cuico:{name:'Cuico',guard:52,speed:93,damage:12,wind:.43,recovery:.64,build:1},emo:{name:'Emo',guard:44,speed:109,damage:11,wind:.38,recovery:.58,build:.91},otaku:{name:'Otaku',guard:51,speed:102,damage:12,wind:.46,recovery:.62,build:.97},flaite:{name:'Flaite',guard:48,speed:116,damage:11,wind:.39,recovery:.58,build:1.02}},
  // Chapuzón: un rival empujado fuerte contra la pileta se va al agua.
  splash:{speed:240,margin:10},
  // El Campeón: aparece al despejar la quinta oleada. Embiste en línea recta y, si choca con la pileta o la orilla, queda aturdido.
  boss:{name:'El Campeón',type:'metalero',guard:220,speed:84,damage:12,wind:.6,recovery:.8,build:1.38,scale:1.38,r:24,pushTaken:.35,
   charge:{every:4.2,first:2.2,wind:.9,aim:.55,speed:560,time:1.45,hit:18,knock:430,stun:2.4,dazed:3.4},
   // Segunda vuelta: entra enojado, embiste más seguido y trae dos flaites de refuerzo (no cuentan para los 35).
   rage:{every:3.1,wind:.78,speed:650,dazed:2.8,back:2.6,helpers:2}}};
 const tribes=Object.keys(C.rivals),ellipse=(x,y)=>Math.hypot((x-C.cx)/C.rx,(y-C.cy)/C.ry);
 function constrain(e,edge=true){const f=C.fountain,dx=e.x-f.x,dy=e.y-f.y,d=Math.hypot(dx,dy),r=f.r+(e.r||18);if(d<r){e.x=f.x+(d?dx/d:1)*r;e.y=f.y+(d?dy/d:0)*r;}const q=ellipse(e.x,e.y);if(edge&&q>.96){e.x=C.cx+(e.x-C.cx)/q*.96;e.y=C.cy+(e.y-C.cy)/q*.96;}}
 function bossStep(s,e,dt){const B=e.rage?{...C.boss.charge,...C.boss.rage}:C.boss.charge,p=s.player,ch=e.charge;e.chargeCD=Math.max(0,e.chargeCD-dt);
  if(ch.state==='wind'){ch.t+=dt;e.vx*=.8;e.vy*=.8;if(ch.t<B.wind*B.aim){const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1;ch.dx=dx/d;ch.dy=dy/d;if(Math.abs(dx)>4)e.face=dx>0?1:-1;}
   if(ch.t>=B.wind){ch.state='run';ch.t=0;ch.hits=[];s.events.push('embestida');}return true;}
  if(ch.state==='run'){ch.t+=dt;e.vx=ch.dx*B.speed;e.vy=ch.dy*B.speed;
   for(const a of [p,...s.allies.filter(q=>q.rest<=0)])if(!ch.hits.includes(a.id)&&a.inv<=0&&Math.hypot(a.x-e.x,a.y-e.y)<e.r+a.r+16){ch.hits.push(a.id);a.hp=Math.max(0,a.hp-(a===p?dano(B.hit):B.hit*.7));a.inv=a===p?.9:.8;a.hurt=.35;a.vx+=ch.dx*B.knock;a.vy+=ch.dy*B.knock;a.attackAge=-1;if(a!==p&&a.hp<=0){a.rest=4;s.events.push('ally-rest');}s.events.push('hurt');if(a===p)s.events.push('embestida-golpe');}
   const nx=e.x+e.vx*dt,ny=e.y+e.vy*dt,f=C.fountain,wall=Math.hypot(nx-f.x,ny-f.y)<f.r+e.r+2?'pileta':ellipse(nx,ny)>.95?'orilla':'';
   if(wall){ch.state='idle';ch.wall=wall;e.vx=-ch.dx*140;e.vy=-ch.dy*140;e.stun=B.stun;e.guard=0;e.vulnerable=B.dazed;e.dazed=B.dazed;e.attackAge=-1;e.chargeCD=B.every;s.bossCrashes=(s.bossCrashes||0)+1;s.fx.push({kind:'crash',x:e.x+ch.dx*e.r,y:e.y+ch.dy*e.r,life:.5,max:.5});s.events.push('choque');}
   else if(ch.t>=B.time){ch.state='idle';e.chargeCD=B.every*.7;e.vx*=.3;e.vy*=.3;}
   return true;}
  if(e.chargeCD<=0&&e.stun<=0&&e.attackAge<0){ch.state='wind';ch.t=0;s.events.push('embestida-aviso');return true;}
  return false;}
 function bossEnter(s,gate,rage){const g=C.gates[gate],B=C.boss,inX=(C.cx-g.x)*.07,inY=(C.cy-g.y)*.1;
  s.enemies.push({id:++s.serial,type:B.type,boss:true,rage,x:g.x+inX,y:g.y+inY,vx:0,vy:0,r:B.r,guard:B.guard,maxGuard:B.guard,face:g.x<C.cx?1:-1,age:0,attackAge:-1,cooldown:1,stun:0,vulnerable:0,dazed:0,hit:0,pushT:0,gate,combo:0,chargeCD:rage?1.6:B.charge.first,charge:{state:'idle',t:0,dx:0,dy:1,hits:[]}});
  if(rage)for(let i=0;i<B.rage.helpers;i++){const h=C.gates[(gate+1+i*2)%4],id=++s.serial,def=C.rivals.flaite;s.enemies.push({id,type:'flaite',extra:true,x:h.x,y:h.y,vx:0,vy:0,r:18,guard:def.guard,maxGuard:def.guard,face:h.x<C.cx?1:-1,age:0,attackAge:-1,cooldown:.8,stun:0,vulnerable:0,hit:0,pushT:0,gate:(gate+1+i*2)%4,combo:id%2});}}
 function startBoss(s){if(s.boss==='fight'||s.finished)return s;s.boss='fight';s.phase='fight';s.waveTime=0;s.spawned=C.waves[s.wave-1];s.called=(s.plan||[]).length;s.call=null;s.bossOut=0;s.bossLives=2;s.bossReturn=0;bossEnter(s,1,false);s.events.push('campeon');return s;}
 function selectSupports(hero,saved,rng=Math.random){
  if(Array.isArray(saved)&&saved.length===2&&new Set(saved).size===2&&saved.every(id=>heroes.includes(id)&&id!==hero))return [...saved];
  const pool=heroes.filter(id=>id!==hero);for(let i=pool.length-1;i>0;i--){const j=Math.floor(clamp(rng(),0,.999999)*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}return pool.slice(0,2);
 }
 function actor(id,x,y,ally=false){return{id,x,y,vx:0,vy:0,walkPhase:0,face:1,hp:ally?75:100,energy:40,r:18,attackAge:-1,attackCD:0,attackHits:[],move:0,chain:0,chainWindow:0,ultAge:-1,inv:0,hurt:0,rest:0,special:0,powerCD:7,ally};}
 function create(hero='marcelo',saved,rng=Math.random){const s=build(hero,saved,rng);if(saved?.boss===true&&s.wave===C.waves.length){s.boss='intro';s.phase='boss-intro';s.bossWait=1.2;s.spawned=C.waves[s.wave-1];s.called=s.plan.length;s.kos=Math.max(s.kos,C.waves.reduce((a,b)=>a+b,0));}return s;}
 function build(hero,saved,rng){
  if(!heroes.includes(hero))hero='marcelo';const wave=Number.isInteger(saved?.wave)?clamp(saved.wave,1,C.waves.length):1,supportIds=selectSupports(hero,saved?.supportIds,rng);
  const total=saved?.totals||{},number=(key,max=1e6)=>clamp(Number.isFinite(total[key])?total[key]:0,0,max);
  const earlier=C.waves.slice(0,wave-1).reduce((a,b)=>a+b,0);
  return{hero,wave,supportIds,time:number('time',86400),waveTime:0,phase:'warmup',nextWave:2,spawned:0,kos:saved&&!saved.totals?earlier:number('kos',35),events:[],finished:false,lost:false,player:actor(hero,560,585),allies:supportIds.map((id,i)=>({...actor(id,435+i*250,588,true),powerCD:7+i*4})),enemies:[],departed:[],fx:[],coteCD:6,help:0,markCD:8,call:null,called:0,escape:null,plan:plan(wave),serial:0,allyHits:number('allyHits'),playerHits:number('playerHits'),partialStats:!!total.partial||!!(saved?.schema&&saved.schema<3),boss:null,bossWait:0,splashes:number('splashes',99)};
 }
 // Grupos de la oleada: tamaño 3 o 2, tribu según la oleada y un portón distinto por grupo.
 function plan(wave){const n=C.waves[wave-1],kinds=C.waveTribes[wave-1]||tribes,out=[];let left=n,i=0,from=0;while(left>0){const size=left===4?2:Math.min(3,left);out.push({type:kinds[i%kinds.length],gate:(wave+i*3)%4,n:size,from,at:i*C.groupGap});from+=size;left-=size;i++;}return out;}
 function groupOf(s,index){const p=s.plan||(s.plan=plan(s.wave));return p.find(q=>index>=q.from&&index<q.from+q.n)||p[p.length-1];}
 function spawn(s){const q=groupOf(s,s.spawned),gate=q.gate,g=C.gates[gate],id=++s.serial,type=q.type,def=C.rivals[type],maxGuard=def.guard+(s.wave-1)*4;
  s.enemies.push({id,type,x:g.x,y:g.y,vx:0,vy:0,r:18,guard:maxGuard,maxGuard,face:g.x<C.cx?1:-1,age:0,attackAge:-1,cooldown:.65,stun:0,vulnerable:0,hit:0,pushT:0,gate,combo:id%2});s.spawned++;s.events.push('entry');}
 function pushEnemy(e,dx,dy,power,face=1){e.byPlayer=false;if(e.boss){if(e.charge.state==='run')return;if(!(e.dazed>0)){const d=Math.hypot(dx,dy)||1,k=power*C.boss.pushTaken;e.vx=(dx||face*.1)/d*k;e.vy=dy/d*k;e.hit=.24;return;}e.charge.state='idle';}const d=Math.hypot(dx,dy)||1;e.vx=(dx||face*.1)/d*power;e.vy=dy/d*power;e.pushT=.8;e.stun=Math.max(e.stun,.18);e.attackAge=-1;e.hit=.24;}
 function strike(s,a){const move=C.moves[a.move],targets=s.enemies.filter(e=>e.age>.7&&Math.abs(e.y-a.y)<move.depth&&(e.x-a.x)*a.face>=-16&&Math.hypot(e.x-a.x,e.y-a.y)<move.range).sort((a1,b)=>Math.hypot(a1.x-a.x,a1.y-a.y)-Math.hypot(b.x-a.x,b.y-a.y)).slice(0,a.move===2?2:1);
  for(const e of targets){if(a.attackHits.includes(e.id))continue;a.attackHits.push(e.id);const factor=(a.ally?.65:1)*(e.marked>0?C.markBonus:1)*(e.boss&&!(e.dazed>0)?.6:1),before=e.guard;e.guard=Math.max(0,e.guard-move.damage*factor);const broken=e.guard===0;if(broken){if(e.boss&&!(e.dazed>0)){if(before>0){e.vulnerable=1.2;e.stun=Math.max(e.stun,.5);}}else{e.vulnerable=2.6;e.stun=Math.max(e.stun,a.ally?.48:.7);}}
   pushEnemy(e,e.x-a.x,e.y-a.y,(broken?move.brokenPush:move.push)*(a.ally?.67:1),a.face);e.byPlayer=!a.ally;s.player.energy=clamp(s.player.energy+(a.ally?2.4:8),0,100);s[a.ally?'allyHits':'playerHits']++;s.fx.push({kind:move.kind,x:e.x,y:e.y,life:.20,max:.20,ally:a.ally});s.events.push(a.ally?'ally-hit':'hit');if(broken&&before>0)s.events.push('guard-break');}
 }
 function ultimate(s){const p=s.player,def=C.powers[s.hero];for(const e of s.enemies){const dx=e.x-p.x,dy=e.y-p.y;if(Math.hypot(dx,dy)>def.range||(s.hero==='ruzio'&&dx*p.face< -35))continue;e.guard=Math.max(0,e.guard-40);if(e.guard===0)e.vulnerable=3;e.stun=s.hero==='marcelo'?1.5:.9;pushEnemy(e,dx,dy,def.push,p.face);e.byPlayer=true;}if(s.hero==='pallo')p.hp=clamp(p.hp+25,0,100);s.fx.push({kind:'power',hero:s.hero,x:p.x,y:p.y,life:.55,max:.55,r:def.range});s.events.push('power');}
 function steer(a,x,y,speed,dt){let dx=x-a.x,dy=y-a.y,d=Math.hypot(dx,dy);if(d<13)return;
  let ux=dx/d,uy=dy/d,fx=C.fountain.x-a.x,fy=C.fountain.y-a.y,fd=Math.hypot(fx,fy),projection=(fx*ux+fy*uy),cross=Math.abs(fx*uy-fy*ux);
  if(fd<200&&projection>0&&projection<d&&cross<103){const turn=(ux*fy-uy*fx)>0?-1:1;ux=-fy/(fd||1)*turn;uy=fx/(fd||1)*turn;}
  a.x+=ux*speed*dt;a.y+=uy*speed*dt;if(Math.abs(ux)>.15)a.face=ux>0?1:-1;
 }
 function combat(s,a,attack,dt){
  if(attack&&a.attackCD<=0&&a.ultAge<0&&a.attackAge<0){const targets=s.enemies.filter(e=>e.age>.7&&Math.abs(e.y-a.y)<46&&Math.hypot(e.x-a.x,e.y-a.y)<115).sort((q,b)=>Math.abs(q.x-a.x)-Math.abs(b.x-a.x));if(targets[0]&&Math.abs(targets[0].x-a.x)>7)a.face=targets[0].x>a.x?1:-1;a.move=a.chain;a.chain=(a.chain+1)%C.moves.length;a.attackAge=0;a.attackCD=C.moves[a.move].duration+.035;a.attackHits=[];a.chainWindow=1.05;s.events.push(a.ally?'ally-swing':'swing');}
  if(a.attackAge>=0){const prev=a.attackAge;a.attackAge+=dt;const move=C.moves[a.move];if(prev<move.impact&&a.attackAge>=move.impact)strike(s,a);if(a.attackAge>=move.duration)a.attackAge=-1;}
 }
 function updateAlly(s,a,index,dt){
  const oldX=a.x,oldY=a.y;a.vx=a.vy=0;
  for(const k of ['attackCD','inv','hurt','chainWindow','powerCD','special'])a[k]=Math.max(0,a[k]-dt);if(a.chainWindow<=0&&a.attackAge<0)a.chain=0;
  if(a.rest>0){a.rest=Math.max(0,a.rest-dt);a.attackAge=-1;if(a.rest===0)a.hp=55;return;}
  const p=s.player,targets=s.enemies.filter(e=>e.age>.7&&Math.hypot(e.x-p.x,e.y-p.y)<390).sort((b,c)=>Math.hypot(b.x-a.x,b.y-a.y)-Math.hypot(c.x-a.x,c.y-a.y)),e=targets[0];
  if(e){const dx=e.x-a.x,dy=e.y-a.y;steer(a,e.x-(dx>=0?55:-55),e.y,138*(a.attackAge>=0?.4:1),dt);combat(s,a,Math.abs(dy)<43&&Math.hypot(dx,dy)<98,dt);}
  else{steer(a,p.x+(index?-90:90),p.y+55,145,dt);combat(s,a,false,dt);}
  constrain(a);
  if(dt>0){a.vx=(a.x-oldX)/dt;a.vy=(a.y-oldY)/dt;}a.walkPhase+=Math.hypot(a.x-oldX,a.y-oldY)*.075;
  if(a.powerCD<=0&&((e&&Math.hypot(e.x-a.x,e.y-a.y)<135)||(a.id==='pallo'&&p.hp<85))){
   a.powerCD=a.id==='pallo'?22:18;a.special=.7;
   if(a.id==='pallo'){p.hp=clamp(p.hp+12,0,100);a.hp=clamp(a.hp+15,0,75);s.events.push('ally-heal');}
   else for(const rival of s.enemies)if(Math.hypot(rival.x-a.x,rival.y-a.y)<(a.id==='tobi'?145:115)){rival.guard=Math.max(0,rival.guard-10);if(rival.guard===0)rival.vulnerable=Math.max(rival.vulnerable,1.8);rival.stun=Math.max(rival.stun,a.id==='marcelo'?1.1:.5);pushEnemy(rival,rival.x-a.x,rival.y-a.y,a.id==='tobi'?540:a.id==='pulga'?470:360,a.face);}
   s.fx.push({kind:'support',hero:a.id,x:a.x,y:a.y,life:.45,max:.45,r:100});s.events.push('ally-special');
  }
 }
 function step(s,input,dt){
  s.events=[];if(s.finished||s.lost)return s;dt=clamp(dt,0,1/30);s.time+=dt;const p=s.player;
  for(const k of ['attackCD','inv','hurt','chainWindow'])p[k]=Math.max(0,p[k]-dt);if(p.chainWindow<=0&&p.attackAge<0)p.chain=0;
  s.coteCD=Math.max(0,s.coteCD-dt);s.help=Math.max(0,s.help-dt);p.energy=clamp(p.energy+dt*1.2,0,100);
  for(const f of s.fx)f.life-=dt;s.fx=s.fx.filter(f=>f.life>0);for(const e of s.departed)e.life-=dt;s.departed=s.departed.filter(e=>e.life>0);
  let ix=(input.right?1:0)-(input.left?1:0),iy=(input.down?1:0)-(input.up?1:0),n=Math.hypot(ix,iy);if(n>1){ix/=n;iy/=n;}if(ix)p.face=ix>0?1:-1;
  const slow=p.ultAge>=0?.3:p.attackAge>=0?.68:1,smooth=1-Math.exp(-dt*13),oldX=p.x,oldY=p.y;p.vx+=(ix*205*slow-p.vx)*smooth;p.vy+=(iy*205*slow-p.vy)*smooth;p.x+=p.vx*dt;p.y+=p.vy*dt;constrain(p);p.walkPhase+=Math.hypot(p.x-oldX,p.y-oldY)*.075;
  if(input.ultimate&&p.energy>=100&&p.ultAge<0&&p.attackAge<0){p.energy=0;p.ultAge=0;p.inv=C.powers[s.hero].duration+.1;s.events.push('power-start');}
  combat(s,p,!!input.attack,dt);
  if(p.ultAge>=0){const prev=p.ultAge;p.ultAge+=dt;const def=C.powers[s.hero];if(prev<def.impact&&p.ultAge>=def.impact)ultimate(s);if(p.ultAge>=def.duration)p.ultAge=-1;}
  s.allies.forEach((a,i)=>updateAlly(s,a,i,dt));
  {const groups=s.plan||(s.plan=plan(s.wave)),clock=s.phase==='warmup'?-s.nextWave:s.waveTime,next=groups[s.called];if(next&&clock>=next.at-C.callLead&&(s.phase==='fight'||s.nextWave<=C.callLead)){s.call={...next,wave:s.wave,index:s.called,time:s.time};s.called++;s.events.push('call');}}
  if(s.phase==='boss-intro'){s.bossWait-=dt;if(s.bossWait<=0)startBoss(s);}
  if(s.phase==='warmup'){s.nextWave-=dt;if(s.nextWave<=0){s.phase='fight';s.waveTime=0;s.events.push('wave-start');}}
  if(s.phase==='fight'){
   s.waveTime+=dt;if(s.bossReturn>0){s.bossReturn-=dt;if(s.bossReturn<=0){bossEnter(s,s.bossGate??1,true);s.events.push('campeon-enojado');}}const q=groupOf(s,s.spawned),due=(q.at||.9)+(s.spawned-q.from)*C.groupStep;if(s.spawned<C.waves[s.wave-1]&&s.waveTime>=due&&s.enemies.length<C.maxActive)spawn(s);
   const actors=[p,...s.allies.filter(a=>a.rest<=0)];
   for(const e of s.enemies){const def=e.boss?C.boss:C.rivals[e.type],oldX=e.x,oldY=e.y;e.age+=dt;for(const k of ['cooldown','stun','vulnerable','hit','pushT','dazed'])if(e[k]!==undefined)e[k]=Math.max(0,e[k]-dt);if(e.guard===0&&e.vulnerable<=0)e.guard=e.maxGuard*.6;
    const target=[...actors].sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)*(a===p?.86:1)-Math.hypot(b.x-e.x,b.y-e.y)*(b===p?.86:1))[0],dx=target.x-e.x,dy=target.y-e.y,dist=Math.hypot(dx,dy);if(Math.abs(dx)>4)e.face=dx>0?1:-1;
    if(e.age>.7&&e.stun<=0&&!(e.boss&&bossStep(s,e,dt))){
     if(e.attackAge>=0){const prev=e.attackAge;e.attackAge+=dt;if(prev<def.wind&&e.attackAge>=def.wind&&dist<84&&target.inv<=0){target.hp=Math.max(0,target.hp-(target===p?dano(def.damage+(s.wave>=4?2:0)):def.damage+(s.wave>=4?2:0)));target.inv=target===p?.64:.8;target.hurt=.28;if(target!==p&&target.hp<=0){target.rest=4;target.attackAge=-1;s.events.push('ally-rest');}s.events.push('hurt');}if(e.attackAge>def.wind+.30){e.attackAge=-1;e.cooldown=def.recovery;e.combo=(e.combo+1)%3;}}
     else if(dist<71&&e.cooldown<=0)e.attackAge=0;
     else if(dist>56){const flank=e.id%3===0&&dist>125?55:0;steer(e,target.x+(e.face>0?-flank:flank),target.y+flank*.5,def.speed*(1+(s.wave-1)*.035),dt);}
    }
    e.x+=e.vx*dt;e.y+=e.vy*dt;if(!(e.boss&&e.charge.state==='run')){e.vx*=Math.exp(-dt*5.5);e.vy*=Math.exp(-dt*5.5);}
    {const f=C.fountain;if(e.pushT>0&&e.byPlayer&&(!e.boss||e.dazed>0)&&Math.hypot(e.vx,e.vy)>C.splash.speed&&Math.hypot(e.x-f.x,e.y-f.y)<f.r+e.r+C.splash.margin)e.splash=true;}
    constrain(e,e.pushT<=0||(!!e.boss&&!(e.dazed>0)));
    const travelled=Math.hypot(e.x-oldX,e.y-oldY);e.moving=dt>0&&travelled/dt>25&&e.stun<=0&&e.pushT<=0&&e.attackAge<0;e.walkPhase=(e.walkPhase||0)+(e.moving?travelled*.075:0);
   }
   for(let i=0;i<s.enemies.length;i++)for(let j=i+1;j<s.enemies.length;j++){const a=s.enemies[i],b=s.enemies[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<38&&d>.1){const k=(38-d)*.5;a.x-=dx/d*k;a.y-=dy/d*k;b.x+=dx/d*k;b.y+=dy/d*k;}}
   const expelled=s.enemies.filter(e=>e.splash||(e.pushT>0&&ellipse(e.x,e.y)>1.02&&(!e.boss||e.dazed>0)));for(const e of expelled){s.departed.push({...e,life:1,water:!!e.splash});p.energy=clamp(p.energy+7,0,100);
    if(e.splash){s.splashes++;const f=C.fountain,d=Math.hypot(e.x-f.x,e.y-f.y)||1;s.fx.push({kind:'splash',x:f.x+(e.x-f.x)/d*f.r*.7,y:f.y+(e.y-f.y)/d*f.r*.7,life:.9,max:.9});s.events.push('agua');}
    if(e.boss){s.bossLives--;if(s.bossLives>0){s.bossReturn=C.boss.rage.back;s.bossGate=(e.splash?1:ellipse(e.x,e.y)>0&&Math.abs(e.x-C.cx)/C.rx>Math.abs(e.y-C.cy)/C.ry?(e.x<C.cx?0:2):(e.y<C.cy?1:3));p.hp=clamp(p.hp+15,0,100);s.events.push('campeon-vuelve');}else{s.boss='done';s.bossWater=!!e.splash;s.events.push('campeon-fuera');}}else if(e.extra){s.extraKos=(s.extraKos||0)+1;s.events.push('out');}else{s.kos++;s.events.push('out');}}s.enemies=s.enemies.filter(e=>!expelled.includes(e));
   // Coté, desde la orilla: marca al rival más peligroso (recibe más daño) y, si te rodean, los distrae y te indica la salida.
   for(const e of s.enemies)if(e.marked>0)e.marked=Math.max(0,e.marked-dt);s.markCD=Math.max(0,s.markCD-dt);
   if(s.markCD<=0&&!s.enemies.some(e=>e.marked>0)){const ready=s.enemies.filter(e=>e.age>.7&&Math.hypot(e.x-p.x,e.y-p.y)<300),behind=ready.find(e=>e.attackAge>=0&&(e.x-p.x)*p.face<0),pick=behind||ready.sort((a,b)=>b.guard*C.rivals[b.type].damage-a.guard*C.rivals[a.type].damage)[0];if(pick){pick.marked=C.markTime;s.markCD=C.markEvery;s.mark={type:pick.type,behind:!!behind,time:s.time};s.events.push('mark');}}
   if(s.coteCD<=0&&s.enemies.filter(e=>Math.hypot(e.x-p.x,e.y-p.y)<145).length>=3){s.coteCD=24;s.help=1.5;let cx=0,cy=0,n=0;for(const e of s.enemies)if(Math.hypot(e.x-p.x,e.y-p.y)<180){e.stun=1.5;e.attackAge=-1;cx+=e.x-p.x;cy+=e.y-p.y;n++;}const d=Math.hypot(cx,cy)||1;s.escape={x:n?-cx/d:(p.x<C.cx?1:-1),y:n?-cy/d:0};p.hp=clamp(p.hp+5,0,100);s.events.push('cote');}
   if(s.spawned===C.waves[s.wave-1]&&s.enemies.length===0){if(s.wave===C.waves.length){if(s.boss==='done'){s.bossOut+=dt;if(s.bossOut>=1.3){s.finished=true;s.events.push('finish');}}else if(!s.boss){s.boss='intro';s.phase='boss-intro';s.bossWait=1.6;p.hp=clamp(p.hp+20,0,100);for(const a of s.allies){a.hp=clamp(a.hp+25,0,75);a.rest=0;}s.events.push('campeon-intro');}}else{s.wave++;s.phase='warmup';s.spawned=0;s.nextWave=4;s.plan=plan(s.wave);s.called=0;s.call=null;p.hp=clamp(p.hp+8,0,100);for(const a of s.allies){a.hp=clamp(a.hp+18,0,75);a.rest=0;}s.events.push('checkpoint');}}
  }
  if(p.hp<=0&&!s.finished){s.lost=true;s.events.push('lost');}return s;
 }
 const api={C,heroes,create,step,startBoss,constrain,ellipse,clamp,selectSupports,plan};if(typeof module!=='undefined'&&module.exports)module.exports=api;else window.Etapa7Sim=api;
})();

/* Etapa 8 · Fórmula del caos. Parte A: recorrido en primera persona por la bodega, sin dibujo ni DOM.
 * Coordenadas en baldosas. El dispensador lanza la fórmula fallida: llena el mareo de los rivales hasta que se sientan.
 * Nadie sale herido: los rivales mareados se sientan con estrellas y dejan de pelear. */
(() => {
 'use strict';
 const X=typeof window!=='undefined'&&window.MagdalenoExtras;
 const W=28,H=22,heroes=['marcelo','ruzio','pulga','tobi','pallo'];
 const clamp=(n,a,b)=>n<a?a:n>b?b:n,ang=a=>{while(a>Math.PI)a-=Math.PI*2;while(a<-Math.PI)a+=Math.PI*2;return a;};
 const rng=seed=>{let s=(seed>>>0)||1;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296);};
 // Paredes: # ladrillo, = cajas, % metal, & afiche, v cortina. Puertas: | común, 1 azul, 2 roja, 3 sala del fondo.
 const grid=[];for(let y=0;y<H;y++)grid.push(Array(W).fill('#'));
 const room=(x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)grid[y][x]='.';};
 room(1,13,10,20);room(1,1,10,10);room(17,12,26,20);room(17,1,26,8);room(12,1,15,8);
 grid[11][5]='.';grid[12][5]='|';for(let x=11;x<=15;x++)grid[16][x]='.';grid[16][16]='1';grid[9][21]='.';grid[10][21]='2';grid[11][21]='.';grid[4][16]='3';
 for(const [x,y] of [[3,3],[7,3],[3,7],[7,7]])grid[y][x]='%';
 for(const [x,y] of [[7,18],[7,19],[2,14],[19,14],[24,15],[19,18],[24,18]])grid[y][x]='=';
 // Material de los muros según el sector.
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(grid[y][x]!=='#')continue;
  if(x>=11&&x<=16&&y<=9)grid[y][x]='v';else if(x>=16&&y<=10)grid[y][x]='%';else if((x*7+y*3)%9===0)grid[y][x]='&';}
 const ROOMS=[{id:'patio',name:'PATIO DE CARGA',x0:1,y0:11,x1:15,y1:20},{id:'emo',name:'SALA DE LAS COLUMNAS',x0:1,y0:1,x1:10,y1:10},{id:'metal',name:'SALÓN DEL ESCENARIO',x0:17,y0:11,x1:26,y1:20},{id:'tiempo',name:'CÁMARA DEL TIEMPO',x0:17,y0:1,x1:26,y1:9},{id:'jefe',name:'SALA DEL FONDO',x0:12,y0:1,x1:15,y1:8}];
 const ITEMS=[['f',9,13],['h',9,19],['k',9,2],['h',2,9],['f',9,9],['f',5,1],['q',25,13],['h',18,20],['f',26,19],['f',17,12],['t',21,2],['h',25,7],['f',18,2],['f',13,18]];
 const FOES=[['pokemon',6,14],['flaite',9,15],['flaite',4,13],['emo',2,5],['emo',9,6],['pokemon',5,4],['otaku',5,8],['flaite',8,1],['metalero',21,13],['metalero',22,19],['otaku',25,17],['flaite',20,17],['pokemon',23,16],['emo',26,20],['cuico',21,15],['cuico',18,5],['cuico',25,2],['otaku',23,6],['metalero',24,4],['emo',19,2]];
 const KINDS={flaite:{speed:2.5,max:100,range:1.5,windup:.45,dmg:9,cool:1.3},pokemon:{speed:2,max:100,range:1.5,windup:.55,dmg:8,cool:1.4},emo:{speed:2.05,max:90,range:1.5,windup:.6,dmg:8,cool:1.5},
  otaku:{speed:1.85,max:110,range:1.55,windup:1.25,dmg:14,cool:2},cuico:{speed:1.5,max:100,range:6,windup:.75,dmg:7,cool:2.1,ranged:true},metalero:{speed:1.25,max:200,range:1.75,windup:.95,dmg:16,cool:2.2}};
 const C={W,H,grid,ROOMS,KINDS,keep:1.3,calma:4,practica:25,shot:{cost:2,rate:.15,speed:9,range:8,mareo:22,refill:1.6,refillDelay:1.2},hp:100,ammo:100,coteCooldown:25,abilityCooldown:20,
  abilities:{marcelo:'PULSO',ruzio:'RECARGA',pulga:'CLAVADA',tobi:'BARRIL',pallo:'CURA'},
  checkpoints:[{x:3.5,y:18.5,a:-Math.PI/2},{x:17.6,y:16.5,a:0},{x:21.5,y:8.4,a:-Math.PI/2}],start:{x:3.5,y:18.5,a:-Math.PI/2}};
 const tileAt=(x,y)=>x<0||y<0||x>=W||y>=H?'#':grid[y][x];
 const isWall=c=>c==='#'||c==='='||c==='%'||c==='&'||c==='v';
 const isDoor=c=>c==='|'||c==='1'||c==='2'||c==='3';
 function doorAt(s,x,y){return s.doors.find(d=>d.x===x&&d.y===y);}
 function solid(s,x,y){x=Math.floor(x);y=Math.floor(y);const c=tileAt(x,y);if(isWall(c))return true;if(isDoor(c)){const d=doorAt(s,x,y);return!d||d.open<.9;}return false;}
 const roomOf=(x,y)=>ROOMS.find(r=>x>=r.x0&&x<r.x1+1&&y>=r.y0&&y<r.y1+1)?.id||'pasillo';

 function create(hero='marcelo',opts={}){hero=heroes.includes(hero)?hero:'marcelo';
  const s={hero,time:0,desde:0,checkpoint:0,hp:C.hp,ammo:C.ammo,keys:{azul:false,roja:false,tiempo:false},events:[],said:{},
   player:{x:C.start.x,y:C.start.y,a:C.start.a,bob:0,moving:0,fireCD:0,flash:0,hurt:0},shots:[],cards:[],fx:[],
   doors:[],items:ITEMS.map(([k,x,y],i)=>({id:i,k,x:x+.5,y:y+.5,taken:false})),
   foes:FOES.map(([kind,x,y],i)=>({id:i,kind,x:x+.5,y:y+.5,a:0,state:'idle',t:0,mareo:0,cool:1+i%3*.4,stun:0,flinch:0,seen:false,sat:false,hide:0,off:(i%2?1:-1)})),
   coteCD:6,abilityCD:8,stats:{mareados:0,disparos:0,aciertos:0,ayudas:0,cote:0,golpes:0},finished:false,lost:false,lastLocked:{},field:null,fieldKey:'',snapshot:null};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(isDoor(grid[y][x]))s.doors.push({x,y,kind:grid[y][x],open:0,opening:false});
  s.snapshot=snap(s);if(opts.snapshot)restore(s,opts.snapshot);return s;}
 // Estado guardable en cada punto de regreso: llaves, puertas, objetos tomados y rivales ya sentados.
 function snap(s){return{checkpoint:s.checkpoint,hp:s.hp,ammo:s.ammo,keys:{...s.keys},time:s.time,stats:{...s.stats},doors:s.doors.filter(d=>d.open>=1).map(d=>[d.x,d.y]),items:s.items.filter(i=>i.taken).map(i=>i.id),sat:s.foes.filter(f=>f.sat).map(f=>f.id),said:Object.keys(s.said)};}
 function restore(s,q){const cp=clamp(Number.isInteger(q.checkpoint)?q.checkpoint:0,0,2),start=C.checkpoints[cp];s.checkpoint=cp;s.hp=C.hp;s.ammo=Math.max(70,clamp(+q.ammo||0,0,C.ammo));
  s.keys={azul:!!q.keys?.azul||cp>=1,roja:!!q.keys?.roja||cp>=2,tiempo:!!q.keys?.tiempo};s.time=Math.max(0,+q.time||0);
  for(const k of Object.keys(s.stats))s.stats[k]=Math.max(0,Math.floor(+q.stats?.[k]||0));
  const open=new Set((q.doors||[]).map(p=>p.join(',')));for(const d of s.doors)if(open.has(d.x+','+d.y)||(d.kind==='1'&&cp>=1)||(d.kind==='2'&&cp>=2)){d.open=1;}
  const taken=new Set(q.items||[]);for(const i of s.items)i.taken=taken.has(i.id)||(i.k==='k'&&s.keys.azul)||(i.k==='q'&&s.keys.roja)||(i.k==='t'&&s.keys.tiempo);
  const sat=new Set(q.sat||[]);for(const f of s.foes)if(sat.has(f.id)){f.sat=true;f.mareo=KINDS[f.kind].max;f.state='sat';}
  for(const k of q.said||[])s.said[k]=1;Object.assign(s.player,{x:start.x,y:start.y,a:start.a});s.snapshot=snap(s);}
 function setCheckpoint(s,n){if(n<=s.checkpoint)return;s.checkpoint=n;s.ammo=Math.max(s.ammo,70);s.hp=Math.min(C.hp,s.hp+25);s.snapshot=snap(s);s.events.push('checkpoint');}
 function say(s,id){if(s.said[id])return;s.said[id]=1;s.events.push('say:'+id);}

 // Movimiento con roce contra paredes, separado por eje.
 function move(s,o,dx,dy,r=.24){if(!solid(s,o.x+dx+Math.sign(dx)*r,o.y)&&!solid(s,o.x+dx+Math.sign(dx)*r,o.y+r*.9)&&!solid(s,o.x+dx+Math.sign(dx)*r,o.y-r*.9))o.x+=dx;
  if(!solid(s,o.x,o.y+dy+Math.sign(dy)*r)&&!solid(s,o.x+r*.9,o.y+dy+Math.sign(dy)*r)&&!solid(s,o.x-r*.9,o.y+dy+Math.sign(dy)*r))o.y+=dy;}
 function sight(s,ax,ay,bx,by){const d=Math.hypot(bx-ax,by-ay),n=Math.ceil(d*6);for(let i=1;i<n;i++){const t=i/n;if(solid(s,ax+(bx-ax)*t,ay+(by-ay)*t))return false;}return true;}
 // Campo de distancias hacia el jugador para que los rivales doblen esquinas.
 function field(s){const p=s.player,key=Math.floor(p.x)+','+Math.floor(p.y)+','+s.doors.map(d=>d.open>=.9?1:0).join('');if(s.fieldKey===key)return s.field;
  const f=new Int16Array(W*H).fill(999),q=[[Math.floor(p.x),Math.floor(p.y)]];f[q[0][1]*W+q[0][0]]=0;
  for(let i=0;i<q.length;i++){const [x,y]=q[i],d=f[y*W+x];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=W||yy>=H||f[yy*W+xx]<999||solid(s,xx+.5,yy+.5))continue;f[yy*W+xx]=d+1;q.push([xx,yy]);}}
  s.field=f;s.fieldKey=key;return f;}
 function towardPlayer(s,o){const f=field(s),x=Math.floor(o.x),y=Math.floor(o.y);let best=f[y*W+x],bx=x,by=y;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=W||yy>=H)continue;if(f[yy*W+xx]<best){best=f[yy*W+xx];bx=xx;by=yy;}}return{x:bx+.5,y:by+.5,d:best};}

 function hurt(s,amount,source){if(s.finished||s.lost)return;s.hp=Math.max(0,s.hp-(X?X.dano(amount):amount));s.player.hurt=.35;s.stats.golpes++;s.events.push('hurt');if(s.hp<35)say(s,'animo-bajo');if(s.hp<=0){s.lost=true;s.events.push('lost');}}
 function dizzy(s,f,amount){if(f.sat)return;const K=KINDS[f.kind];f.mareo=Math.min(K.max,f.mareo+amount);f.flinch=.18;f.seen=true;if(f.state==='windup'&&f.kind==='otaku'){f.state='chase';f.cool=1.2;s.events.push('interrumpido');}
  if(f.kind==='emo'&&f.mareo<K.max&&f.hide<=0){f.state='hide';f.t=0;f.hide=1.5;}
  if(f.mareo>=K.max){f.sat=true;f.state='sat';s.stats.mareados++;s.events.push('mareado');s.fx.push({type:'estrellas',x:f.x,y:f.y,t:0,life:1.2});}}

 // Al entrar (o reintentar) nadie ataca durante unos segundos. Al comienzo de la bodega sale primero un solo rival,
 // que pega la mitad, hasta marearlo o hasta que se acaba el tiempo de práctica. Quien recibe un disparo reacciona igual.
 const PRACTICA=2; // El flaite que se ve de frente al entrar: llega por delante, nunca por un costado.
 function practica(s){return s.checkpoint===0&&s.stats.mareados===0&&s.desde<C.practica;}
 function espera(s,f){return s.desde<C.calma||(practica(s)&&f.id!==PRACTICA);}
 function foeStep(s,f,dt){if(f.sat)return;const K=KINDS[f.kind],p=s.player,dx=p.x-f.x,dy=p.y-f.y,dist=Math.hypot(dx,dy);f.t+=dt;f.flinch=Math.max(0,f.flinch-dt);f.cool=Math.max(0,f.cool-dt);f.hide=Math.max(0,f.hide-dt);f.mareo=Math.max(0,f.mareo-dt*3);
  if(f.stun>0){f.stun-=dt;if(f.state==='windup')f.state='chase';return;}
  if(!f.seen&&dist>=C.keep&&espera(s,f))return;
  const see=dist<9&&sight(s,f.x,f.y,p.x,p.y);if(see&&!f.seen){f.seen=true;s.events.push('alerta');say(s,'rival-'+f.kind);const r=roomOf(f.x,f.y);if(!practica(s))for(const o of s.foes)if(!o.seen&&roomOf(o.x,o.y)===r)o.seen=true;}
  if(!f.seen)return;f.a=Math.atan2(dy,dx);
  if(f.state==='windup'){if(f.t>=K.windup){f.state='chase';f.cool=K.cool;
    // Los pokemones a veces amagan y no golpean.
    if(f.kind==='pokemon'&&f.id%3===0&&f.t<9&&(Math.floor(s.time*10)+f.id)%4===0){s.events.push('amago');return;}
    if(K.ranged){if(see)s.cards.push({x:f.x,y:f.y,dx:dx/dist*5,dy:dy/dist*5,life:2});s.events.push('lanza');}
    else if(dist<K.range+.35)hurt(s,practica(s)?K.dmg/2:K.dmg,f.kind);else s.events.push('falla');}return;}
  if(f.state==='hide'){const sp=K.speed*dt;move(s,f,-dx/dist*sp,-dy/dist*sp,.22);if(f.hide<=0)f.state='chase';return;}
  if(dist<K.range&&f.cool<=0&&see){f.state='windup';f.t=0;s.events.push('aviso');return;}
  f.state='chase';
  let tx,ty;if(see&&dist<6){tx=p.x;ty=p.y;
   // Flaites rodean (el de práctica viene de frente); pokemones se mueven de lado con ritmo.
   if(f.kind==='flaite'&&dist>1.6&&!practica(s)){tx+=-dy/dist*1.2*f.off;ty+=dx/dist*1.2*f.off;}
   if(f.kind==='pokemon'){const w=Math.sin(s.time*3+f.id)*.9;tx+=-dy/dist*w;ty+=dx/dist*w;}}
  else{const n=towardPlayer(s,f);if(n.d>=999)return;tx=n.x;ty=n.y;}
  if(K.ranged&&see&&dist<4.5&&dist>2.2)return; // el cuico mantiene la distancia
  const mx=tx-f.x,my=ty-f.y,ml=Math.hypot(mx,my)||1,keep=K.ranged?2.3:C.keep;
  // Muy encima no se ve nada: el rival retrocede hasta quedar a un paso.
  if(dist<C.keep-.15){const sp=K.speed*.8*dt;move(s,f,-dx/(dist||1)*sp,-dy/(dist||1)*sp,.22);return;}if(dist<keep)return;
  const sp=K.speed*dt*(f.flinch>0?.5:1);move(s,f,mx/ml*sp,my/ml*sp,.22);}

 function useAbility(s){const p=s.player,near=r=>s.foes.filter(f=>!f.sat&&Math.hypot(f.x-p.x,f.y-p.y)<r&&sight(s,p.x,p.y,f.x,f.y));
  switch(s.hero){case 'marcelo':for(const f of near(5)){dizzy(s,f,45);f.stun=Math.max(f.stun,1);}break;
   case 'ruzio':s.ammo=C.ammo;break;
   case 'pulga':for(const f of near(3.2))dizzy(s,f,85);break;
   case 'tobi':s.shots.push({x:p.x,y:p.y,dx:Math.cos(p.a)*7,dy:Math.sin(p.a)*7,life:1.4,big:true});break;
   case 'pallo':s.hp=Math.min(C.hp,s.hp+45);break;}
  s.abilityCD=C.abilityCooldown;s.stats.ayudas++;s.events.push('ayuda:'+s.hero);}

 function step(s,input={},dt=1/60){s.events=[];if(s.finished||s.lost)return s;const p=s.player;s.time+=dt;s.desde+=dt;p.fireCD=Math.max(0,p.fireCD-dt);p.flash=Math.max(0,p.flash-dt);p.hurt=Math.max(0,p.hurt-dt);s.coteCD=Math.max(0,s.coteCD-dt);s.abilityCD=Math.max(0,s.abilityCD-dt);
  p.a=ang(p.a+clamp(input.turn||0,-1,1)*2.7*dt);const fw=clamp(input.forward||0,-1,1),st=clamp(input.strafe||0,-1,1),len=Math.hypot(fw,st)>1?Math.hypot(fw,st):1,sp=3.3*dt/len;
  const ca=Math.cos(p.a),sa=Math.sin(p.a);move(s,p,(ca*fw-sa*st)*sp,(sa*fw+ca*st)*sp);p.moving=Math.hypot(fw,st);p.bob+=dt*p.moving*9;
  for(const f of s.foes){if(f.sat)continue;const dx=p.x-f.x,dy=p.y-f.y,d=Math.hypot(dx,dy);if(d<.5&&d>0){const push=(.5-d)/2;move(s,p,dx/d*push,dy/d*push);move(s,f,-dx/d*push,-dy/d*push,.22);}}
  // Dispensador: chorros de fórmula fallida.
  if(input.fire&&p.fireCD<=0){if(s.ammo>=C.shot.cost){s.ammo-=C.shot.cost;p.fireCD=C.shot.rate;p.flash=.08;const spread=(s.stats.disparos%3-1)*.025;s.shots.push({x:p.x+ca*.3,y:p.y+sa*.3,dx:Math.cos(p.a+spread)*C.shot.speed,dy:Math.sin(p.a+spread)*C.shot.speed,life:C.shot.range/C.shot.speed});s.stats.disparos++;s.events.push('disparo');if(s.ammo<20)say(s,'formula-baja');}
   else{p.fireCD=.4;s.events.push('vacio');say(s,'sin-formula');}}
  p.idle=input.fire?0:(p.idle||0)+dt;if(p.idle>C.shot.refillDelay&&s.ammo<C.ammo*.5)s.ammo=Math.min(C.ammo*.5,s.ammo+C.shot.refill*dt);
  if(input.cote&&s.coteCD<=0){s.coteCD=C.coteCooldown;s.stats.cote++;s.events.push('cote');for(const f of s.foes)if(!f.sat&&Math.hypot(f.x-p.x,f.y-p.y)<7&&sight(s,p.x,p.y,f.x,f.y)){f.stun=3;f.state='chase';}}
  if(input.ability&&s.abilityCD<=0)useAbility(s);
  for(const sh of s.shots){sh.life-=dt;const nx=sh.x+sh.dx*dt,ny=sh.y+sh.dy*dt;if(solid(s,nx,ny)){sh.life=0;s.fx.push({type:'salpica',x:sh.x,y:sh.y,t:0,life:.3});continue;}sh.x=nx;sh.y=ny;
   for(const f of s.foes){if(f.sat||Math.hypot(f.x-sh.x,f.y-sh.y)>(sh.big?.6:.42))continue;sh.life=0;s.stats.aciertos++;s.events.push('acierto');s.fx.push({type:'salpica',x:sh.x,y:sh.y,t:0,life:.35});
    if(sh.big){dizzy(s,f,999);for(const o of s.foes)if(o!==f&&Math.hypot(o.x-f.x,o.y-f.y)<1.6)dizzy(s,o,45);}else dizzy(s,f,C.shot.mareo);break;}}
  s.shots=s.shots.filter(x=>x.life>0);
  for(const c of s.cards){c.life-=dt;c.x+=c.dx*dt;c.y+=c.dy*dt;if(solid(s,c.x,c.y))c.life=0;else if(Math.hypot(c.x-p.x,c.y-p.y)<.35){c.life=0;hurt(s,KINDS.cuico.dmg,'tarjeta');}}s.cards=s.cards.filter(c=>c.life>0);
  for(const f of s.foes)foeStep(s,f,dt);
  for(const f of s.fx)f.t+=dt;s.fx=s.fx.filter(f=>f.t<f.life);
  // Puertas: se abren solas al acercarse si se tiene lo necesario.
  for(const d of s.doors){if(d.opening){d.open=Math.min(1,d.open+dt*1.8);continue;}const near=Math.hypot(d.x+.5-p.x,d.y+.5-p.y)<1.6;if(!near)continue;
   const need=d.kind==='1'?'azul':d.kind==='2'?'roja':d.kind==='3'?'tiempo':null;if(!need||s.keys[need]){d.opening=true;s.events.push('puerta');}else if((s.lastLocked[d.kind]||-9)<s.time-3){s.lastLocked[d.kind]=s.time;s.events.push('cerrada:'+need);}}
  for(const it of s.items){if(it.taken||Math.hypot(it.x-p.x,it.y-p.y)>.6)continue;
   if(it.k==='h'){if(s.hp>=C.hp)continue;s.hp=Math.min(C.hp,s.hp+30);}else if(it.k==='f'){if(s.ammo>=C.ammo)continue;s.ammo=Math.min(C.ammo,s.ammo+50);}
   else if(it.k==='k')s.keys.azul=true;else if(it.k==='q')s.keys.roja=true;else if(it.k==='t')s.keys.tiempo=true;
   it.taken=true;s.events.push('recoge:'+it.k);}
  const r=roomOf(p.x,p.y);if(r!==s.room){s.room=r;s.events.push('sala:'+r);say(s,'sala-'+r);}
  if(r==='metal')setCheckpoint(s,1);if(r==='tiempo')setCheckpoint(s,2);
  if(r==='jefe'&&!s.finished){s.finished=true;s.events.push('jefe');}
  if(s.time>3)say(s,'inicio');
  return s;}

 // Objetivo actual, para el texto en pantalla, el minimapa y el piloto automático.
 function objective(s){if(!s.keys.azul)return{id:'azul',x:9,y:2};if(s.checkpoint<1)return{id:'puerta-azul',x:18,y:16};if(!s.keys.roja)return{id:'roja',x:25,y:13};if(s.checkpoint<2)return{id:'puerta-roja',x:21,y:7};if(!s.keys.tiempo)return{id:'tiempo',x:21,y:2};return{id:'fondo',x:13,y:4};}
 // Camino por baldosas que ignora puertas que se pueden abrir.
 function path(s,tx,ty){const p=s.player,start=[Math.floor(p.x),Math.floor(p.y)],prev=new Int32Array(W*H).fill(-1),q=[start];prev[start[1]*W+start[0]]=start[1]*W+start[0];
  const pass=(x,y)=>{const c=tileAt(x,y);if(isWall(c))return false;if(isDoor(c)){const need=c==='1'?'azul':c==='2'?'roja':c==='3'?'tiempo':null;return!need||s.keys[need];}return true;};
  for(let i=0;i<q.length;i++){const [x,y]=q[i];if(x===tx&&y===ty)break;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=W||yy>=H||prev[yy*W+xx]>=0||!pass(xx,yy))continue;prev[yy*W+xx]=y*W+x;q.push([xx,yy]);}}
  if(prev[ty*W+tx]<0)return[];const out=[];let k=ty*W+tx;while(k!==start[1]*W+start[0]){out.push([k%W,(k/W)|0]);k=prev[k];}return out.reverse();}
 // Piloto automático de pruebas: avanza hacia el objetivo, apunta a quien lo ve y usa ayudas.
 function autopilot(s,dt=1/60,opts={}){const p=s.player,o=objective(s);s.bot=s.bot||{t:0,path:[],stuck:0,lx:p.x,ly:p.y};const b=s.bot;b.t-=dt;
  if(b.t<=0){b.path=path(s,o.x,o.y);b.t=.5;}
  const targets=s.foes.filter(f=>!f.sat&&f.seen&&Math.hypot(f.x-p.x,f.y-p.y)<7&&sight(s,p.x,p.y,f.x,f.y)).sort((a,b2)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b2.x-p.x,b2.y-p.y));
  const ctl={forward:0,strafe:0,turn:0,fire:false,cote:false,ability:false};
  if(targets.length&&s.ammo>=C.shot.cost){const f=targets[0],want=Math.atan2(f.y-p.y,f.x-p.x),diff=ang(want-p.a);ctl.turn=clamp(diff*4,-1,1);ctl.fire=Math.abs(diff)<.12;const d=Math.hypot(f.x-p.x,f.y-p.y);ctl.forward=d<1.6?-.6:d>4?.5:0;ctl.strafe=Math.sin(s.time*1.7+(opts.phase||0)*1.9)*.5;if(opts.phase%2&&d<2.2)ctl.forward=-1;}
  else{let wp=b.path[0];while(wp&&Math.hypot(wp[0]+.5-p.x,wp[1]+.5-p.y)<.35){b.path.shift();wp=b.path[0];}
   const t=wp?{x:wp[0]+.5,y:wp[1]+.5}:{x:o.x+.5,y:o.y+.5},want=Math.atan2(t.y-p.y,t.x-p.x),diff=ang(want-p.a);ctl.turn=clamp(diff*4,-1,1);ctl.forward=Math.abs(diff)<.7?1:.1;}
  const close=s.foes.filter(f=>!f.sat&&f.seen&&Math.hypot(f.x-p.x,f.y-p.y)<2.6).length;
  if(!opts.noCote&&close>=2)ctl.cote=true;
  if(!opts.noAbility)ctl.ability=s.hero==='pallo'?s.hp<55:s.hero==='ruzio'?s.ammo<25:close>=1;
  b.stuck=Math.hypot(p.x-b.lx,p.y-b.ly)<.002&&!targets.length?b.stuck+dt:0;b.lx=p.x;b.ly=p.y;if(b.stuck>.6){ctl.strafe=Math.sin(s.time*3)>0?1:-1;ctl.forward=-.5;}
  return ctl;}
 const api={C,W,H,grid,tileAt,isWall,isDoor,solid,create,step,snap,restore,objective,autopilot,path,sight,roomOf,heroes,clamp};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else window.Etapa8Sim=api;
})();

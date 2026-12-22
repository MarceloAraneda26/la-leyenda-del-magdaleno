/* Etapa 6 · La última entrega. Simulación de conducción cenital, sin dibujo ni DOM.
 * Fase 0: seguir al Repartidor hasta su última parada. Fase 1: proteger la Base de Uva hasta el estacionamiento.
 * El trazado es una adaptación jugable de una cuadrícula urbana; no reproduce calles reales de Parral. */
(() => {
 'use strict';
 const X=typeof window!=='undefined'&&window.MagdalenoExtras;
 const T=32,W=140,H=104,AV=[6,24,42,60,78,96],ST=[6,24,42,60,78,96,114,132];
 const BLD=0,ROAD=1,SIDE=2,PLAZA=3,LOT=4,WORKS=5,ALLEY=6,BAR=7,GATE=8,RAIL=9;
 // Vía del tren (filas 72 y 73): cruza toda la ciudad; en las calles hay pasos a nivel con barreras.
 const RAIL_Y=72,RAMP_X=51,PIT_X0=53,PIT_X1=54;
 const clamp=(n,a,b)=>n<a?a:n>b?b:n,heroes=['marcelo','ruzio','pulga','tobi','pallo'];
 const ang=a=>{while(a>Math.PI)a-=Math.PI*2;while(a<-Math.PI)a+=Math.PI*2;return a;};
 const rng=seed=>{let s=(seed>>>0)||1;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296);};
 const C={T,W,H,AV,ST,
  bay:{x0:89*T,y0:51*T,x1:93*T,y1:55*T},rail:{y:RAIL_Y,warn:3.6,speed:560,cars:9,loco:118,car:96,col:80},lot:{x0:84*T,y0:48*T,x1:94*T,y1:58*T},barrier:{x:80*T,y:58*T},
  shop:{x:8.5*T,y:90*T},bakery:{x:70*T,y:23*T},works:{x:40*T,y:80*T},
  coteCooldown:22,coteRadius:460,coteStun:2.6,tobiReady:14,palloRepair:15,
  kinds:{player:{r:13,off:12,mass:1.4,max:292,acc:275},reparto:{r:14,off:14,mass:Infinity,max:220,acc:240},
   cuico:{r:12,off:13,mass:1.1,max:286,acc:310},metal:{r:15,off:15,mass:2.4,max:248,acc:185},pokemon:{r:11,off:11,mass:1,max:272,acc:330},
   civil:{r:12,off:11,mass:1,max:170,acc:190},oscuro:{r:13,off:13,mass:Infinity,max:270,acc:320}},
  // Puntos de regreso: 0 salida desde la montaña, 1 después de la compra, 2 salida del atajo, 3 barrera abierta.
  checkpoints:[{x:131*T,y:43.5*T,a:Math.PI,phase:0},{x:8*T,y:85*T,a:-Math.PI/2,phase:1},{x:61.5*T,y:84*T,a:-Math.PI/2,phase:1},{x:79.5*T,y:63*T,a:-Math.PI/2,phase:1}]
 };
 // Mapa estático en baldosas de 32 px.
 const map=new Uint8Array(W*H),bumps=new Uint8Array(W*H),rails=new Uint8Array(W*H),ramps=new Uint8Array(W*H),pits=new Uint8Array(W*H);
 (function build(){const set=(x0,y0,x1,y1,v,g=map)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(x>=0&&y>=0&&x<W&&y<H)g[y*W+x]=v;};
  const L=ST[0],R=ST[ST.length-1]+3,Tp=AV[0],Bt=AV[AV.length-1]+3;
  for(const r of AV)set(L,r,R,r+3,ROAD);for(const c of ST)set(c,Tp,c+3,Bt,ROAD);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(map[i]!==BLD)continue;let near=false;for(let dy=-1;dy<=1&&!near;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<W&&yy<H&&map[yy*W+xx]===ROAD){near=true;break;}}if(near)map[i]=SIDE;}
  // Obras que ordenan la persecución y el atajo de servicio de Ruzio.
  for(const r of [42,60,78,96])set(46,r,55,r+3,WORKS);set(78,46,81,47,WORKS);set(78,57,81,58,BAR);
  set(46,86,59,87,ALLEY);set(57,86,57,87,1,bumps);
  // Atajo de Ruzio: rampa de tablones y zanja abierta; se cruza saltando con velocidad.
  set(RAMP_X,86,RAMP_X,87,1,ramps);set(PIT_X0,86,PIT_X1,87,1,pits);set(70,24,70,27,1,bumps);set(100,42,100,45,1,bumps);
  for(let y=RAIL_Y;y<=RAIL_Y+1;y++)for(let x=0;x<W;x++){const i=y*W+x;if(map[i]===ROAD)rails[i]=1;else map[i]=RAIL;}
  set(65,47,76,58,PLAZA);set(83,47,94,58,BLD);set(84,48,93,57,LOT);set(82,51,83,54,LOT);set(83,51,83,54,GATE);
 })();
 const tile=(tx,ty)=>tx<0||ty<0||tx>=W||ty>=H?BLD:map[ty*W+tx];
 function solid(s,tx,ty){const t=tile(tx,ty);if(s.railClosed&&rails[ty*W+tx])return true;return t===BLD||t===RAIL||t===PLAZA||t===WORKS||(t===BAR&&!s.barrierOpen)||(t===GATE&&s.gateClosed);}
 const aiOK=(s,t)=>t===ROAD||t===SIDE||(t===BAR&&s.barrierOpen);
 const gpsOK=(s,t)=>t===ROAD||t===SIDE||t===ALLEY||t===LOT||t===BAR||(t===GATE&&!s.gateClosed);

 // Campo de distancias (Dijkstra) hacia uno o más destinos; las orillas y veredas cuestan más para mantener el centro de la calzada.
 function field(s,targets,mode){const ok=mode==='gps'?gpsOK:aiOK,dist=new Float32Array(W*H).fill(1e9),heap=[];
  const push=(i,d)=>{heap.push([d,i]);let k=heap.length-1;while(k>0){const p=(k-1)>>1;if(heap[p][0]<=heap[k][0])break;[heap[p],heap[k]]=[heap[k],heap[p]];k=p;}};
  const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let k=0;for(;;){const l=k*2+1,r=l+1;let m=k;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===k)break;[heap[m],heap[k]]=[heap[k],heap[m]];k=m;}}return top;};
  for(const [tx,ty] of targets){if(tx<0||ty<0||tx>=W||ty>=H)continue;const i=ty*W+tx;dist[i]=0;push(i,0);}
  while(heap.length){const [d,i]=pop();if(d>dist[i])continue;const x=i%W,y=(i/W)|0;
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=W||yy>=H)continue;const j=yy*W+xx,t=map[j];if(!ok(s,t))continue;if(rails[j]&&s.railClosed&&mode!=='gps')continue;
    let c=t===SIDE?6:1;for(const [ex,ey] of [[1,0],[-1,0],[0,1],[0,-1]]){if(!ok(s,tile(xx+ex,yy+ey))){c+=2;break;}}
    if(d+c<dist[j]){dist[j]=d+c;push(j,d+c);}}}
  return dist;}
 // Sigue el campo unas baldosas hacia adelante y devuelve el punto al que conviene apuntar.
 function ahead(f,x,y,steps=5){let tx=Math.floor(x/T),ty=Math.floor(y/T);if(tx<0||ty<0||tx>=W||ty>=H)return null;
  for(let n=0;n<steps;n++){let best=f[ty*W+tx],bx=tx,by=ty;
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const xx=tx+dx,yy=ty+dy;if(xx<0||yy<0||xx>=W||yy>=H)continue;if(dx&&dy&&(f[ty*W+xx]>=1e9||f[yy*W+tx]>=1e9))continue;const v=f[yy*W+xx];if(v<best){best=v;bx=xx;by=yy;}}
   if(bx===tx&&by===ty)break;tx=bx;ty=by;}
  return{x:tx*T+T/2,y:ty*T+T/2};}

 // Ruta del Repartidor por el centro del carril derecho, con esquinas redondeadas.
 function lanePath(points,lane=17){const P=points.map(([x,y])=>({x:x*T,y:y*T})),out=[];
  for(let i=0;i<P.length;i++){let nx=0,ny=0;for(const j of [i-1,i]){const a=P[j],b=P[j+1];if(!a||!b)continue;const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;nx+=-dy/l;ny+=dx/l;}out.push({x:P[i].x+nx*lane,y:P[i].y+ny*lane});}
  const smooth=[out[0]];for(let i=1;i<out.length-1;i++){const a=out[i-1],b=out[i],c=out[i+1],r=46,da=Math.hypot(b.x-a.x,b.y-a.y),dc=Math.hypot(c.x-b.x,c.y-b.y),k1=Math.min(r,da/2)/da,k2=Math.min(r,dc/2)/dc;const p1={x:b.x+(a.x-b.x)*k1,y:b.y+(a.y-b.y)*k1},p2={x:b.x+(c.x-b.x)*k2,y:b.y+(c.y-b.y)*k2};for(let k=0;k<=6;k++){const t=k/6,u=1-t;smooth.push({x:u*u*p1.x+2*u*t*b.x+t*t*p2.x,y:u*u*p1.y+2*u*t*b.y+t*t*p2.y});}}smooth.push(out[out.length-1]);
  let d=0;smooth[0].d=0;for(let i=1;i<smooth.length;i++){d+=Math.hypot(smooth[i].x-smooth[i-1].x,smooth[i].y-smooth[i-1].y);smooth[i].d=d;}return smooth;}
 const ROUTE=lanePath([[124,44],[116,44],[116,26],[26,26],[26,80],[8,80],[8,88.5]]);
 const at=(path,d)=>{d=clamp(d,0,path[path.length-1].d);let i=1;while(i<path.length-1&&path[i].d<d)i++;const a=path[i-1],b=path[i],t=(d-a.d)/((b.d-a.d)||1);return{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,a:Math.atan2(b.y-a.y,b.x-a.x)};};
 const nearest=(path,x,y)=>{let best=1e9,bd=0;for(const p of path){const d=Math.hypot(p.x-x,p.y-y);if(d<best){best=d;bd=p.d;}}return bd;};
 const STOPS=[{d:nearest(ROUTE,88*T,26.5*T),id:'parada1',wait:3.2},{d:nearest(ROUTE,25.5*T,50*T),id:'parada2',wait:3.6}];
 const ROUTE_END=ROUTE[ROUTE.length-1].d;

 function vehicle(kind,x,y,a,extra={}){const K=C.kinds[kind];return{kind,x,y,a,vx:0,vy:0,r:K.r,off:K.off,mass:K.mass,max:K.max,acc:K.acc,stun:0,stuck:0,unstick:0,unstickSteer:1,hitCD:0,state:'idle',t:0,speedScale:1,surface:'road',bump:0,...extra};}
 const fwd=c=>c.vx*Math.cos(c.a)+c.vy*Math.sin(c.a);

 function create(hero='marcelo',opts={},random=Math.random){hero=heroes.includes(hero)?hero:'marcelo';const cp=clamp(Number.isInteger(opts.checkpoint)?opts.checkpoint:0,0,3),start=C.checkpoints[cp];
  const integ=Number.isFinite(opts.integrity)?clamp(opts.integrity,0,100):100;
  const s={hero,checkpoint:cp,phase:start.phase,time:0,phaseTime:0,integrity:cp===0?100:Math.max(60,integ),events:[],said:{},fx:[],obstacles:[],cars:[],
   barrierOpen:cp>=3,gateClosed:false,inLot:false,parkTime:0,finished:false,lost:false,arrived:false,coteCD:4,coteUses:0,tobiQuiet:0,hits:0,usedAlley:cp>=2,inAlley:false,
   dark:null,darkDone:cp>=3,rail:{state:cp>=3?'done':'idle',t:0,x:0,bell:0,crossed:false},railClosed:false,jumps:0,ampDropped:false,fields:{},fieldAge:{},objective:'',seed:Math.floor(random()*4294967295)>>>0,lowWarned:false,waitSaid:0};
  s.rand=rng(s.seed);s.player=vehicle('player',start.x,start.y,start.a);
  if(cp===0){s.van=vehicle('reparto',0,0,0,{d:520,wait:0,stop:0,done:false});placeVan(s);
   s.cars.push(vehicle('cuico',90*T,22.6*T,0,{state:'parked'}));s.obstacles.push({kind:'cono',x:93.6*T,y:23*T,r:7},{kind:'cono',x:95.2*T,y:23.1*T,r:7},{kind:'cono',x:86.4*T,y:23*T,r:7});
   s.cars.push(vehicle('metal',70*T,43.2*T,0,{state:'cruise'}),vehicle('pokemon',40*T,61*T,Math.PI,{state:'cruise'}));}
  else{s.van=vehicle('reparto',8.5*T,90.5*T,-Math.PI/2,{d:ROUTE_END,done:true,parked:true});
   const spawn=cp===1?[[17*T,97.3*T,Math.PI],[23*T,97.3*T,Math.PI],[29*T,98.4*T,Math.PI]]:cp===2?[[50*T,25.3*T,0],[45*T,26.2*T,0],[55*T,24.8*T,0]]:[[70*T,79.3*T,0],[65*T,79.6*T,0],[61*T,80.4*T,0]];
   ['cuico','metal','pokemon'].forEach((k,i)=>s.cars.push(vehicle(k,spawn[i][0],spawn[i][1],spawn[i][2],{state:'wait',delay:cp===1?2.6:1.6+i*.5})));}
  for(let i=0;i<(s.phase===0?7:5);i++)spawnCivil(s,true);
  s.objective=s.phase===0?'reparto':'estacionar';return s;}
 function placeVan(s){const v=s.van,p=at(ROUTE,v.d);v.x=p.x;v.y=p.y;v.a=p.a;}
 function spawnCivil(s,initial){const p=s.player;for(let n=0;n<40;n++){const r=AV[Math.floor(s.rand()*AV.length)],c=ST[Math.floor(s.rand()*ST.length)],horiz=s.rand()<.5;
   const x=horiz?(ST[0]+2+s.rand()*(ST[ST.length-1]-ST[0]))*T:(c+1.5+(s.rand()<.5?0:1))*T,y=horiz?(r+1.5+(s.rand()<.5?0:1))*T:(AV[0]+2+s.rand()*(AV[AV.length-1]-AV[0]))*T;
   if(!aiOK(s,tile(Math.floor(x/T),Math.floor(y/T))))continue;const d=Math.hypot(x-p.x,y-p.y);if(d<(initial?520:760)||d>1500)continue;
   const car=vehicle('civil',x,y,horiz?(s.rand()<.5?0:Math.PI):(s.rand()<.5?Math.PI/2:-Math.PI/2),{state:'cruise',paint:Math.floor(s.rand()*6)});s.cars.push(car);return car;}}
 function say(s,id){if(s.said[id])return;s.said[id]=1;s.events.push('say:'+id);}

 // Física arcade: inercia hacia adelante, agarre lateral y giro que depende de la velocidad.
 function drive(s,c,ctl,dt){c.jumpCD=Math.max(0,(c.jumpCD||0)-dt);
  if(c.air>0){c.air-=dt;c.x+=c.vx*dt;c.y+=c.vy*dt;if(c.air<=0){c.air=0;if(c===s.player)s.events.push('aterriza');}return;}
  c.brakeLight=!!ctl.brake;const ca=Math.cos(c.a),sa=Math.sin(c.a);let vf=c.vx*ca+c.vy*sa,vl=-c.vx*sa+c.vy*ca;
  const tx=Math.floor(c.x/T),ty=Math.floor(c.y/T),t=tile(tx,ty);c.surface=t===SIDE?'side':t===ALLEY?'alley':'road';
  const max=c.max*c.speedScale*(c.surface==='side'?.62:c.surface==='alley'?.8:1)*(c.stun>0?.3:1);
  if(ctl.throttle&&!(c.stun>0)){if(vf<max)vf+=c.acc*dt*(vf<0?2.4:1);}
  if(ctl.brake){if(vf>8)vf-=560*dt;else if(vf>-125)vf-=180*dt;}
  if(!ctl.throttle&&!ctl.brake)vf*=Math.max(0,1-.85*dt);
  if(vf>max)vf=Math.max(max,vf-420*dt);if(c.stun>0)vf*=Math.max(0,1-2.4*dt);
  if(ramps[ty*W+tx]&&c.vx>150&&c.jumpCD<=0){c.air=c.airMax=.42+Math.min(.4,vf/700);c.jumpCD=1.5;if(c===s.player){s.jumps++;s.events.push('salto');}}
  if(pits[ty*W+tx]){if(vf>70)vf=Math.max(70,vf-900*dt);if(c===s.player&&!c.inPit){c.inPit=true;s.events.push('zanja');damage(s,7,c.x,c.y,'zanja');}}else c.inPit=false;
  if(bumps[ty*W+tx]&&Math.abs(vf)>150&&c.bump<=0){vf*=.72;c.bump=.35;if(c===s.player)s.events.push('bump');}c.bump-=dt;
  vl*=Math.exp(-(c.surface==='side'?6:9)*dt);
  const sp=Math.abs(vf),turn=2.8*clamp(sp/105,0,1)*(1-.33*clamp(sp/330,0,1));c.a=ang(c.a+clamp(ctl.steer||0,-1,1)*turn*dt*(vf<0?-1:1));
  const c2=Math.cos(c.a),s2=Math.sin(c.a);c.vx=c2*vf-s2*vl;c.vy=s2*vf+c2*vl;c.x+=c.vx*dt;c.y+=c.vy*dt;}
 const circles=c=>{const ca=Math.cos(c.a),sa=Math.sin(c.a);return[[c.x+ca*c.off,c.y+sa*c.off,c.r],[c.x,c.y,c.r+1],[c.x-ca*c.off,c.y-sa*c.off,c.r]];};
 function walls(s,c){let worst=0,nx0=0,ny0=0;for(let k=0;k<3;k++){const [cx0,cy0,r]=circles(c)[k];let cx=cx0,cy=cy0;
   const x0=Math.floor((cx-r)/T),x1=Math.floor((cx+r)/T),y0=Math.floor((cy-r)/T),y1=Math.floor((cy+r)/T);
   for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){if(!solid(s,tx,ty))continue;const px=clamp(cx,tx*T,tx*T+T),py=clamp(cy,ty*T,ty*T+T);let dx=cx-px,dy=cy-py,d=Math.hypot(dx,dy);
    if(d>=r)continue;if(d<1e-3){dx=cx-(tx*T+T/2);dy=cy-(ty*T+T/2);if(Math.abs(dx)>Math.abs(dy)){dy=0;}else dx=0;d=Math.hypot(dx,dy)||1;}
    const nx=dx/d,ny=dy/d,pen=d<1e-3?r:r-d;c.x+=nx*pen;c.y+=ny*pen;cx+=nx*pen;cy+=ny*pen;const vn=c.vx*nx+c.vy*ny;
    if(vn<0){c.vx-=vn*nx*1.2;c.vy-=vn*ny*1.2;c.vx*=.9;c.vy*=.9;if(-vn>worst){worst=-vn;nx0=nx;ny0=ny;}}}}
  return{impact:worst,nx:nx0,ny:ny0};}
 function collide(s,a,b){let impact=0,hx=0,hy=0;const A=circles(a),B=circles(b);
  for(const [ax,ay,ar] of A)for(const [bx,by,br] of B){let dx=ax-bx,dy=ay-by,d=Math.hypot(dx,dy);if(d>=ar+br||d===0)continue;const nx=dx/d,ny=dy/d,pen=ar+br-d,ia=1/a.mass,ib=1/b.mass,sum=ia+ib;if(!sum)continue;
   a.x+=nx*pen*ia/sum;a.y+=ny*pen*ia/sum;b.x-=nx*pen*ib/sum;b.y-=ny*pen*ib/sum;const rv=(a.vx-(b.vx||0))*nx+(a.vy-(b.vy||0))*ny;
   if(rv<0){const j=-(1.3)*rv/sum;a.vx+=j*ia*nx;a.vy+=j*ia*ny;if(b.vx!==undefined){b.vx-=j*ib*nx;b.vy-=j*ib*ny;}if(-rv>impact){impact=-rv;hx=(ax+bx)/2;hy=(ay+by)/2;}}}
  return{impact,x:hx,y:hy};}
 function damage(s,amount,x,y,source){if(s.finished||amount<=0)return;const p=s.player;if(p.hitCD>0)return;p.hitCD=.35;if(X)amount=X.dano(amount);
  if(s.phase===1&&s.tobiQuiet>=C.tobiReady){amount*=.45;s.tobiQuiet=0;s.events.push('tobi');}s.tobiQuiet=0;
  s.integrity=Math.max(0,s.integrity-amount);s.hits++;s.events.push('hit');s.fx.push({type:'chispa',x,y,t:0,life:.45,size:amount});
  if(source==='rival')s.events.push('rival-hit');
  if(s.integrity<35&&!s.lowWarned){s.lowWarned=true;s.events.push('say:'+(s.phase===0?'ruido':'despacio'));}
  if(s.integrity<=0&&!s.lost){s.lost=true;s.events.push('lost');}}

 // Conductores automáticos: apuntan al campo de distancias, frenan antes de curvas y retroceden si se atascan.
 function steerTo(c,target,dt,speed=1){if(!target)return{throttle:false,brake:true,steer:0};const want=Math.atan2(target.y-c.y,target.x-c.x),diff=ang(want-c.a),vf=fwd(c);
  if(c.unstick>0){c.unstick-=dt;return{throttle:false,brake:true,steer:-c.unstickSteer};}
  const goal=c.max*c.speedScale*speed*(1-clamp(Math.abs(diff)/1.5,0,1)*.68);let throttle=vf<goal,brake=vf>goal+45;
  if(Math.abs(diff)>2.2&&vf<60){throttle=false;brake=true;}
  if(throttle&&Math.abs(vf)<14){c.stuck+=dt;if(c.stuck>1.1){c.unstick=.85;c.unstickSteer=Math.sign(diff)||1;c.stuck=0;}}else c.stuck=Math.max(0,c.stuck-dt*.5);
  return{throttle,brake,steer:clamp(diff*2.6,-1,1)};}
 function blocked(s,c,range=74){const ca=Math.cos(c.a),sa=Math.sin(c.a);for(const o of [s.player,s.van,...s.cars]){if(!o||o===c||o.gone)continue;const dx=o.x-c.x,dy=o.y-c.y,f=dx*ca+dy*sa,l=Math.abs(-dx*sa+dy*ca);if(f>8&&f<range&&l<24)return true;}return false;}
 function getField(s,key,targets,mode,maxAge,dt){s.fieldAge[key]=(s.fieldAge[key]??1e9)+dt;if(!s.fields[key]||s.fieldAge[key]>maxAge){s.fields[key]=field(s,targets,mode);s.fieldAge[key]=0;}return s.fields[key];}
 const tileOf=c=>[Math.floor(c.x/T),Math.floor(c.y/T)];
 // Objetivo para el GPS de Marcelo y para el piloto automático de pruebas.
 function goal(s){if(s.phase===0)return s.van.done?[Math.floor(s.van.x/T),Math.floor((s.van.y-40)/T)]:tileOf(s.van);return[90,53];}

 function civilianStep(s,c,dt){if(c.stun>0){c.stun-=dt;return drive(s,c,{brake:true},dt);}
  if(!c.target||Math.hypot(c.target[0]*T-c.x,c.target[1]*T-c.y)<3*T){const r=AV[Math.floor(s.rand()*AV.length)],k=ST[Math.floor(s.rand()*ST.length)];c.target=[k+2,r+2];c.key='i'+k+'-'+r;}
  const f=getField(s,c.key,[c.target],'ai',99,0);let t=ahead(f,c.x,c.y,4);if(t){t.x+=-Math.sin(c.a)*18;t.y+=Math.cos(c.a)*18;}
  const ctl=steerTo(c,t,dt,1);if(blocked(s,c)){ctl.throttle=false;ctl.brake=true;}drive(s,c,ctl,dt);}
 function rivalStep(s,c,dt){const p=s.player;c.t+=dt;c.hitCD=Math.max(0,c.hitCD-dt);
  if(c.state==='parked'){c.vx=c.vy=0;if(s.phase===1)c.state='chase';return;}
  if(c.state==='cruise'){c.speedScale=.62;return civilianStep(s,c,dt);}
  if(c.state==='wait'){c.delay-=dt;c.vx*=.8;c.vy*=.8;if(c.delay<=0)c.state='chase';return;}
  if(c.state==='leave'){c.speedScale=.8;const f=getField(s,'salida',[[134,98]],'ai',99,dt);return drive(s,c,steerTo(c,ahead(f,c.x,c.y,5),dt),dt);}
  if(c.stun>0){c.stun-=dt;return drive(s,c,{brake:true,steer:0},dt);}
  if(s.railClosed&&c.y>(RAIL_Y+1.2)*T&&p.y<RAIL_Y*T){c.vx*=.9;c.vy*=.9;return drive(s,c,{brake:true,steer:0},dt);}
  const dist=Math.hypot(p.x-c.x,p.y-c.y),pa=p.a,pf={x:Math.cos(pa),y:Math.sin(pa)};
  c.speedScale=dist>950?1.16:dist<240?.9:1;
  const f=s.chaseField;
  let target=ahead(f,c.x,c.y,5);if(dist<170&&c.hitCD<=0)target={x:p.x,y:p.y};
  if(c.backoff>0){c.backoff-=dt;return drive(s,c,{throttle:false,brake:fwd(c)>60,steer:0},dt);}
  // Auto elegante: se adelanta, avisa con la bocina y se cruza en la calle.
  if(c.kind==='cuico'){c.cd=(c.cd||4)-dt;const rel=(c.x-p.x)*pf.x+(c.y-p.y)*pf.y;
   if(c.state==='chase'&&c.cd<=0&&dist<260&&rel<0&&fwd(p)>120&&Math.abs(ang(c.a-pa))<.5){c.state='overtake';c.t=0;}
   if(c.state==='overtake'){c.speedScale=1.28;target={x:p.x+pf.x*170-pf.y*38,y:p.y+pf.y*170+pf.x*38};if(rel>70){c.state='honk';c.t=0;s.events.push('horn');say(s,'reservado');}else if(c.t>3.2){c.state='chase';c.cd=7;}}
   if(c.state==='honk'){c.speedScale=1.05;target={x:p.x+pf.x*200,y:p.y+pf.y*200};if(c.t>.8){c.state='block';c.t=0;c.blockA=pa+Math.PI/2;}}
   if(c.state==='block'){const diff=ang(c.blockA-c.a);drive(s,c,{brake:true,throttle:false,steer:clamp(diff*3,-1,1)},dt);c.a=ang(c.a+clamp(diff,-3*dt,3*dt));if(c.t>2.3){c.state='chase';c.cd=9;}return;}}
  // Van metalera: pesada; si frena fuerte o choca, se le cae el amplificador.
  if(c.kind==='metal'&&dist<380)say(s,'parlante');
  // Auto dosmilero: zigzaguea y a veces frena delante.
  if(c.kind==='pokemon'){if(dist<300)say(s,'siguiendo');const rel=(c.x-p.x)*pf.x+(c.y-p.y)*pf.y;c.cd=(c.cd||3)-dt;
   if(c.state==='chase'&&target){const w=Math.sin(c.t*1.9)*26;target={x:target.x-Math.sin(c.a)*w,y:target.y+Math.cos(c.a)*w};}
   if(c.state==='chase'&&c.cd<=0&&rel>40&&rel<200&&Math.abs(ang(c.a-pa))<.6){c.state='warn';c.t=0;}
   if(c.state==='warn'&&c.t>.45){c.state='check';c.t=0;}
   if(c.state==='check'){drive(s,c,{brake:true,steer:0},dt);if(c.t>.7){c.state='chase';c.cd=6;}return;}}
  const before=fwd(c);drive(s,c,steerTo(c,target,dt),dt);
  if(c.kind==='metal'&&!s.ampDropped&&before-fwd(c)>8.5&&before>160)dropAmp(s,c);}
 function dropAmp(s,c){s.ampDropped=true;c.ampGone=true;s.obstacles.push({kind:'amp',x:c.x-Math.cos(c.a)*34,y:c.y-Math.sin(c.a)*34,r:14,life:14});s.events.push('amp');say(s,'amp');}

 function step(s,input={},dt=1/60){s.events=[];if(s.finished||s.lost)return s;const p=s.player;s.time+=dt;s.phaseTime+=dt;s.coteCD=Math.max(0,s.coteCD-dt);s.tobiQuiet+=dt;p.hitCD=Math.max(0,p.hitCD-dt);
  // Ayuda de Coté: los rivales y el tránsito cercano frenan unos segundos; no detiene la persecución.
  if(input.cote&&s.coteCD<=0){s.coteCD=C.coteCooldown;s.coteUses++;s.events.push('cote');for(const c of s.cars){if(Math.hypot(c.x-p.x,c.y-p.y)<C.coteRadius){c.stun=C.coteStun;if(c.state==='block'||c.state==='overtake'||c.state==='honk'){c.state='chase';c.cd=6;}}}}
  drive(s,p,{throttle:!!input.throttle,brake:!!input.brake,steer:(input.right?1:0)-(input.left?1:0)+(input.steer||0)},dt);
  const [px,py]=tileOf(p);const inAlley=tile(px,py)===ALLEY;if(inAlley&&!s.inAlley)s.usedAlley=true;
  if(s.inAlley&&!inAlley&&s.phase===1&&px>=58&&s.checkpoint<2){s.checkpoint=2;s.integrity=Math.min(100,s.integrity+C.palloRepair);s.events.push('checkpoint','pallo');say(s,'pasamos');}
  s.inAlley=inAlley;
  // Repartidor: avanza por su ruta, espera en las paradas y no deja atrás al grupo.
  const v=s.van;if(!v.parked){const dv=Math.hypot(p.x-v.x,p.y-v.y);let speed=v.done?0:dv>1050?0:dv>640?125:200;
   if(v.wait>0){v.wait-=dt;speed=0;}else{const stop=STOPS[v.stop];if(stop&&v.d>=stop.d){v.wait=stop.wait;v.stop++;s.events.push('van-'+stop.id);say(s,stop.id);}else if(stop&&stop.d-v.d<160)speed=Math.min(speed,60+(stop.d-v.d)*1.1);
    if(ROUTE_END-v.d<220)speed=Math.min(speed,45+(ROUTE_END-v.d)*.9);}
   if(dv>1050&&s.waitSaid<=0&&!v.done){s.events.push('van-espera');s.waitSaid=12;}s.waitSaid-=dt;
   const ca=Math.cos(v.a),sa=Math.sin(v.a),rel=(p.x-v.x)*ca+(p.y-v.y)*sa,lat=Math.abs(-(p.x-v.x)*sa+(p.y-v.y)*ca);if(rel>0&&rel<80&&lat<26)speed=0;
   const ox=v.x,oy=v.y;v.d=Math.min(ROUTE_END,v.d+speed*dt);placeVan(s);v.vx=(v.x-ox)/dt;v.vy=(v.y-oy)/dt;if(v.d>=ROUTE_END&&!v.done){v.done=true;s.events.push('van-llega');}}
  else{v.vx=v.vy=0;}
  if(s.phase===1){const [ptx,pty]=tileOf(p);const target=aiOK(s,tile(ptx,pty))?[ptx,pty]:s.inAlley?[61,86]:[ptx,pty];s.chaseField=getField(s,'caza',[target],'ai',.45,dt);}
  for(const c of s.cars){if(c.gone)continue;if(c.kind==='civil')civilianStep(s,c,dt);else rivalStep(s,c,dt);}
  if(s.dark)darkStep(s,dt);
  railStep(s,dt);
  // Colisiones con edificios, obras, barrera y portón.
  for(const c of [p,...s.cars]){if(c.gone)continue;const w=walls(s,c);if(c===p&&w.impact>110)damage(s,(w.impact-110)*.06,p.x+w.nx*-14,p.y+w.ny*-14,'muro');}
  // Colisiones entre vehículos y con utilería.
  const all=[p,v,...s.cars.filter(c=>!c.gone)];
  for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j];if(Math.abs(a.x-b.x)>90||Math.abs(a.y-b.y)>90)continue;const hit=collide(s,a,b);
   if(hit.impact>0){const other=a===p?b:b===p?a:null;if(other){const rival=other.kind!=='civil'&&other.kind!=='reparto';if(hit.impact>70)damage(s,(hit.impact-70)*.05+(rival&&other.state!=='cruise'?1:0),hit.x,hit.y,rival?'rival':'auto');if(rival&&other.state!=='cruise'){other.backoff=2.2;other.hitCD=2.2;}}
    if(a.kind==='metal'&&hit.impact>110&&!s.ampDropped&&s.phase===1)dropAmp(s,a);if(b.kind==='metal'&&hit.impact>110&&!s.ampDropped&&s.phase===1)dropAmp(s,b);}}
  for(const o of s.obstacles){if(o.life!==undefined){o.life-=dt;}for(const c of [p,...s.cars]){if(c.gone)continue;const hit=collide(s,c,{x:o.x,y:o.y,a:0,off:0,r:o.r,mass:Infinity});if(c===p&&hit.impact>60)damage(s,(hit.impact-60)*.05,o.x,o.y,o.kind);}}
  s.obstacles=s.obstacles.filter(o=>o.life===undefined||o.life>0);
  for(const f of s.fx)f.t+=dt;s.fx=s.fx.filter(f=>f.t<f.life);
  // Tránsito: mantiene autos cerca del jugador.
  for(const c of s.cars)if(c.kind==='civil'&&Math.hypot(c.x-p.x,c.y-p.y)>1700)c.gone=true;
  s.cars=s.cars.filter(c=>!c.gone);const civ=s.cars.filter(c=>c.kind==='civil').length;if(civ<(s.phase===0?7:5)&&s.rand()<dt*1.5)spawnCivil(s,false);
  triggers(s,dt);
  return s;}

 // Auto oscuro: abre la barrera, deja una frase por la radio y se va.
 // Paso a nivel: campana y barreras durante el aviso; después cierra, pasa el tren y vuelve a abrir.
 function railStep(s,dt){const R=s.rail,K=C.rail,p=s.player;if(R.state==='idle'||R.state==='done')return;R.t+=dt;R.bell-=dt;if(R.bell<=0){R.bell=1;s.events.push('campana');}
  const onTrack=c=>c.y>(RAIL_Y-.4)*T&&c.y<(RAIL_Y+2.4)*T&&Math.abs(c.x-(K.col+2)*T)<3*T;
  if(R.state==='warn'){if(!R.crossed&&p.y<(RAIL_Y-.2)*T&&Math.abs(p.x-(K.col+2)*T)<4*T){R.crossed=true;if(R.t>K.warn-1.3)s.events.push('justo');}
   // Si el grupo ya cruzó, las barreras bajan de inmediato y el tren pasa justo detrás; si no, al terminar el aviso.
   const past=R.crossed&&p.y<(RAIL_Y-1.6)*T;
   if((R.t>=K.warn||past)&&!onTrack(p)&&!s.cars.some(c=>!c.gone&&onTrack(c))){R.state='closed';R.t=0;s.railClosed=true;s.fields={};R.x=K.col*T-420;s.events.push('tren');say(s,R.crossed?'tren-bien':'tren-espera');}}
  else if(R.state==='closed'){R.x+=K.speed*dt;if(R.x-(K.loco+K.cars*K.car)>(K.col+4)*T+200){R.state='done';s.railClosed=false;s.fields={};s.events.push('tren-pasa');if(!R.crossed)say(s,'tren-sigue');}}}
 function darkStep(s,dt){const d=s.dark;d.t+=dt;if(d.state==='in'){d.x-=210*dt;if(d.x<=86*T){d.x=86*T;d.state='stop';d.t=0;}}else if(d.state==='stop'){if(d.t>.7&&!s.barrierOpen){s.barrierOpen=true;s.events.push('barrier');s.fields={};}if(d.t>1.6){d.state='out';d.a=0;d.t=0;}}else{d.x+=240*dt;if(d.x>116*T){s.dark=null;s.darkDone=true;}}}
 function triggers(s,dt){const p=s.player,[tx,ty]=tileOf(p);
  if(s.phase===0){if(s.phaseTime>2.4)say(s,'mapa');if(s.phaseTime>12)say(s,'conductor');
   if(Math.hypot(p.x-C.bakery.x,p.y-C.bakery.y)<260)say(s,'panaderia');
   for(const c of s.cars){if(c.kind==='cuico'&&Math.hypot(c.x-p.x,c.y-p.y)<300)say(s,'conos');if(c.kind==='pokemon'&&Math.hypot(c.x-p.x,c.y-p.y)<300)say(s,'luces');if(c.kind==='metal'&&Math.hypot(c.x-p.x,c.y-p.y)<300)say(s,'amplificador');}
   if(s.van.done&&!s.arrived&&Math.hypot(p.x-s.van.x,p.y-s.van.y)<175&&Math.abs(fwd(p))<75){s.arrived=true;s.events.push('arrive');}}
  else{if(s.phaseTime>1)say(s,'persecucion');
   if(tx>=28&&tx<=45&&ty>=76&&ty<=90&&s.checkpoint<2)say(s,'atajo');
   if(s.rail.state==='idle'&&s.checkpoint>=2&&tx>=62&&tx<=82&&ty>=RAIL_Y+3&&ty<=82){s.rail.state='warn';s.rail.t=0;s.rail.bell=0;s.events.push('tren-aviso');say(s,'tren');}
   if(!s.darkDone&&!s.dark&&Math.hypot(p.x-C.barrier.x,p.y-C.barrier.y)<430&&ty>=56){s.dark={kind:'oscuro',x:106*T,y:61.4*T,a:Math.PI,t:0,state:'in',off:13,r:13};s.events.push('oscuro');say(s,'oscuro');}
   if(s.barrierOpen&&s.checkpoint<3&&ty<=63&&ty>=56&&tx>=77&&tx<=82){s.checkpoint=3;s.integrity=Math.min(100,s.integrity+C.palloRepair);s.events.push('checkpoint','pallo');}
   const L=C.lot;const inLot=p.x>L.x0&&p.x<L.x1&&p.y>L.y0&&p.y<L.y1;
   // Si un rival se queda en el portón, después de un momento se retira y el portón puede cerrarse.
   const atGate=c=>Math.floor(c.x/T)>=81&&Math.floor(c.x/T)<=84&&Math.abs(c.y-52.5*T)<4*T;
   if(inLot&&!s.gateClosed&&p.x>85*T){s.lotTime=(s.lotTime||0)+dt;if(s.lotTime>1.5)for(const c of s.cars)if(c.kind!=='civil'&&atGate(c))c.state='leave';}else s.lotTime=0;
   if(inLot&&!s.gateClosed){const free=![...s.cars].some(atGate);if(free&&p.x>85*T){s.gateClosed=true;s.events.push('gate');say(s,'lote');for(const c of s.cars)if(c.kind!=='civil')c.state='leave';}}
   s.inLot=inLot;const B=C.bay;if(s.gateClosed&&p.x>B.x0&&p.x<B.x1&&p.y>B.y0&&p.y<B.y1&&Math.hypot(p.vx,p.vy)<24){s.parkTime+=dt;if(s.parkTime>.8&&!s.finished){s.finished=true;s.events.push('parked');}}else s.parkTime=0;}}

 // Inicia la persecución después de la compra (lo llama la interfaz al terminar el diálogo).
 function startChase(s){const n=create(s.hero,{checkpoint:1,integrity:100},s.rand);Object.assign(s,n,{time:s.time,said:{...s.said},hits:s.hits,coteUses:s.coteUses});s.events=['checkpoint'];return s;}

 // Piloto automático para pruebas y demostraciones: sigue el GPS, esquiva autos cercanos y usa a Coté si lo rodean.
 function autopilot(s,dt=1/60,opts={}){const p=s.player;s.bot=s.bot||{stuck:0,unstick:0,age:9};const g=goal(s),f=getField(s,'gps',[g],'gps',s.phase===0?.6:1.5,dt);let t=ahead(f,p.x,p.y,s.phase===0&&s.van.done?3:5);
  if(s.phase===0&&s.van.done&&Math.hypot(p.x-s.van.x,p.y-s.van.y)<240)t={x:s.van.x,y:s.van.y+(s.van.y<p.y?60:-60)};
  if(s.gateClosed){t={x:91*T,y:53*T};}
  const waitRail=s.railClosed&&p.y>(RAIL_Y+1.5)*T&&p.y<(RAIL_Y+6)*T&&Math.abs(p.x-(C.rail.col+2)*T)<4*T;
  const fake={...p,max:330,speedScale:opts.careful?.72:.86,stuck:s.bot.stuck,unstick:s.bot.unstick,unstickSteer:s.bot.dir||1};
  const ctl=steerTo(fake,t,dt,s.gateClosed?Math.min(.42,Math.hypot(t.x-p.x,t.y-p.y)/600):1);s.bot.stuck=fake.stuck;s.bot.unstick=fake.unstick;s.bot.dir=fake.unstickSteer;
  const ca=Math.cos(p.a),sa=Math.sin(p.a);for(const o of [s.van,...s.cars,...s.obstacles]){const dx=o.x-p.x,dy=o.y-p.y,fw=dx*ca+dy*sa,lat=-dx*sa+dy*ca;if(fw>0&&fw<120&&Math.abs(lat)<34){ctl.steer=clamp(ctl.steer-(lat>0?.9:-.9),-1,1);if(fw<60&&fwd(p)>120){ctl.throttle=false;ctl.brake=true;}}}
  if(s.phase===0&&s.van.done&&Math.hypot(p.x-s.van.x,p.y-s.van.y)<190){ctl.throttle=false;ctl.brake=fwd(p)>5;}
  if(waitRail){ctl.throttle=false;ctl.brake=fwd(p)>5;}
  const near=s.cars.some(c=>c.kind!=='civil'&&c.state!=='cruise'&&Math.hypot(c.x-p.x,c.y-p.y)<190);
  return{throttle:ctl.throttle,brake:ctl.brake,steer:ctl.steer,cote:near&&s.coteCD<=0&&!opts.noCote};}
 function gpsTarget(s){const f=getField(s,'gps',[goal(s)],'gps',1,0);return ahead(f,s.player.x,s.player.y,10);}

 const api={C,T,W,H,map,bumps,rails,ramps,pits,RAIL_Y,tile,solid,create,step,startChase,autopilot,gpsTarget,goal,ROUTE,STOPS,heroes,clamp,codes:{BLD,ROAD,SIDE,PLAZA,LOT,WORKS,ALLEY,BAR,GATE,RAIL}};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else window.Etapa6Sim=api;
})();

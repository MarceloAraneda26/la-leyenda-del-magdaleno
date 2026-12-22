/* Simulación independiente de la campaña publicada. Unidades por segundo. */
(() => {
  'use strict';
  const X=typeof window!=='undefined'&&window.MagdalenoExtras;
  // Resistencia: 3 puntos, uno más con Ruzio y dos más en modo tranquilo.
  const tope=hero=>(X?X.corazones():3)+(hero==='ruzio'?1:0);
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const C={width:10250,height:540,surface:84,bottom:493,radius:19,
    rocks:[{x:520,y:292,w:190,h:225},{x:1080,y:84,w:94,h:244},{x:1720,y:304,w:240,h:216},{x:2420,y:84,w:110,h:258},{x:3070,y:316,w:220,h:210},{x:3620,y:84,w:125,h:225},
      {x:4790,y:300,w:170,h:220},{x:5560,y:84,w:120,h:250},{x:6545,y:335,w:120,h:185},{x:6880,y:84,w:110,h:170},{x:7230,y:345,w:130,h:175},
      {x:8020,y:280,w:170,h:240},{x:8330,y:84,w:130,h:270},{x:8700,y:330,w:160,h:190},{x:9440,y:84,w:110,h:225},{x:9730,y:335,w:170,h:185}],
    currents:[{x:790,y:340,w:270,h:115,fx:-86,fy:0},{x:2110,y:110,w:260,h:150,fx:-48,fy:32},{x:3320,y:340,w:270,h:120,fx:-75,fy:-12},
      {x:7500,y:110,w:210,h:290,fx:-80,fy:0},{x:9200,y:95,w:720,h:390,fx:62,fy:0}],
    // Tramos con nombre: al entrar por primera vez se explica qué cambia.
    zones:[{x:0,name:'La orilla'},{x:2050,name:'El paso del buzo'},{x:4470,name:'El bosque de huiros'},{x:6230,name:'Los troncos de la balsa'},{x:7890,name:'La poza oscura'}],
    // Huiros: frenan a quien nada; el impulso los corta.
    kelp:[{x:4560,y:84,w:90,h:409},{x:5060,y:230,w:110,h:263},{x:5330,y:84,w:100,h:240},{x:5820,y:84,w:110,h:409}],
    // Troncos sueltos que suben y bajan: hay que esperar el momento de pasar.
    logs:[{x:6360,h:190,period:4.2,phase:0},{x:6735,h:200,period:3.8,phase:1.9},{x:7080,h:200,period:3.8,phase:3.4},{x:7415,h:190,period:4.4,phase:.8}],
    dark:{x:7780,to:9320},
    // Páginas del cuaderno: optativas, fuera del camino corto.
    pages:[{x:1330,y:455},{x:2010,y:455},{x:3385,y:445},{x:5115,y:440},{x:6935,y:455},{x:8600,y:455}],
    checkpoints:[{x:1460,y:220},{x:2820,y:230},{x:4380,y:230},{x:6140,y:240},{x:7800,y:200}],ingredient:{x:9080,y:400},exit:{x:10130,y:155},
    // Buzos: rondan un punto; el último despierta al tomar el Agua Clara y persigue hasta la salida.
    divers:[{x:2665,y:381,ax:95,ay:42,wx:1.1,wy:.7},{x:5215,y:270,ax:30,ay:135,wx:.8,wy:1.15},{x:5700,y:410,ax:70,ay:30,wx:1.2,wy:.9},{x:8540,y:415,ax:80,ay:26,wx:1.05,wy:.8},{x:8900,y:200,ax:60,ay:80,wx:.9,wy:1.2},{x:0,y:0,chase:true}],chaseSpeed:172,chaseGap:430};
  function create(hero='marcelo',saved){
    const cp=Number.isInteger(saved?.checkpoint)?clamp(saved.checkpoint,0,C.checkpoints.length):0;
    const start=cp?C.checkpoints[cp-1]:{x:130,y:218};
    const pages=Array.isArray(saved?.pages)?[...new Set(saved.pages)].filter(i=>Number.isInteger(i)&&i>=0&&i<C.pages.length):[];
    return {hero,x:start.x,y:start.y,vx:0,vy:0,hp:tope(hero),max:tope(hero),sano:0,checkpoint:cp,hasIngredient:!!saved?.hasIngredient&&cp===C.checkpoints.length,
      time:0,boost:0,boostCD:0,coteCD:0,calm:0,invincible:0,dir:1,finished:false,
      pages,zone:zoneAt(start.x),logs:C.logs.map(l=>logY(l,0)),enemies:C.divers.map(d=>({x:d.x,y:d.y,stun:0,dir:-1,chase:!!d.chase,active:!d.chase})),events:[]};
  }
  function zoneAt(x){let z=0;C.zones.forEach((q,i)=>{if(x>=q.x)z=i;});return z;}
  // Borde superior de un tronco: recorre todo el alto y se detiene un instante en cada extremo.
  function logY(l,time){const k=clamp(Math.sin((time/l.period)*Math.PI*2+l.phase)*1.35,-1,1),top=C.surface-20,bottom=C.bottom-l.h+20;return top+(bottom-top)*(k+1)/2;}
  const LOG_W=46;
  function hurt(s,push){s.hp--;s.sano=0;s.invincible=1.8;s.vx=push*170;s.events.push('hit');if(s.hp<=0)respawn(s);}
  function obstaclePoints(b){
    const {x,y,w,h}=b;
    return y===C.surface?[[x,y],[x+w,y],[x+w,y+h*.58],[x+w*.8,y+h*.88],[x+w*.47,y+h],[x+w*.19,y+h*.83],[x,y+h*.48]]:
      [[x,y+h],[x,y+h*.43],[x+w*.17,y+h*.17],[x+w*.42,y],[x+w*.72,y+h*.09],[x+w*.94,y+h*.4],[x+w,y+h]];
  }
  function circlePolygon(x,y,r,points){
    let inside=false;
    for(let i=0,j=points.length-1;i<points.length;j=i++){
      const [ax,ay]=points[j],[bx,by]=points[i],dx=bx-ax,dy=by-ay;
      if(((ay>y)!==(by>y))&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;
      const t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1),0,1);
      if((x-ax-t*dx)**2+(y-ay-t*dy)**2<r*r)return true;
    }
    return inside;
  }
  function blocked(x,y){return C.rocks.some(b=>x>b.x-C.radius&&x<b.x+b.w+C.radius&&y>b.y-C.radius&&y<b.y+b.h+C.radius&&circlePolygon(x,y,C.radius,obstaclePoints(b)));}
  function respawn(s){const p=s.checkpoint?C.checkpoints[s.checkpoint-1]:{x:130,y:218};s.x=p.x;s.y=p.y;s.vx=s.vy=0;s.max=tope(s.hero);s.hp=s.max;s.sano=0;s.invincible=2;s.boost=0;for(const e of s.enemies)if(e.chase)e.active=false;s.events.push('respawn');}
  function step(s,input,dt){
    s.events=[];if(s.finished)return s;
    dt=clamp(dt,0,1/30);s.time+=dt;
    for(const key of ['boost','boostCD','coteCD','calm','invincible'])s[key]=Math.max(0,s[key]-dt);
    for(const e of s.enemies)e.stun=Math.max(0,e.stun-dt);
    // Pallo recupera un punto cada 15 segundos sin golpes.
    if(s.hero==='pallo'&&s.hp<s.max&&(s.sano+=dt)>=15){s.sano=0;s.hp++;s.events.push('respiro');}
    let ix=(input.right?1:0)-(input.left?1:0),iy=(input.down?1:0)-(input.up?1:0);
    const magnitude=Math.hypot(ix,iy);if(magnitude>1){ix/=magnitude;iy/=magnitude;}
    if(ix)s.dir=ix>0?1:-1;
    if(input.boost&&s.boostCD<=0){s.boost=.36;s.boostCD=s.hero==='pulga'?1.3:2;s.events.push('boost');}
    if(input.cote&&s.coteCD<=0){s.coteCD=10;s.calm=3.2;for(const e of s.enemies)if(Math.abs(e.x-s.x)<700)e.stun=3.2;s.events.push('cote');}
    if(s.boost>0&&magnitude===0)ix=s.dir;
    let fx=0,fy=0;
    // Coté calma las corrientes en contra; la que ayuda a salir sigue igual.
    for(const c of C.currents)if((s.calm<=0||c.fx>0)&&s.x>c.x&&s.x<c.x+c.w&&s.y>c.y&&s.y<c.y+c.h){const k=s.hero==='tobi'&&c.fx<0?.5:1;fx+=c.fx*k;fy+=c.fy*k;}
    s.tangled=s.boost<=0&&C.kelp.some(k=>s.x>k.x&&s.x<k.x+k.w&&s.y>k.y&&s.y<k.y+k.h);
    const extra=s.boost>0?2:s.tangled?(s.hero==='tobi'?.69:.38):1;
    const tx=ix*170*extra+fx,ty=iy*135*extra+fy;
    const smooth=1-Math.exp(-dt*7);s.vx+=(tx-s.vx)*smooth;s.vy+=(ty-s.vy)*smooth;
    const nx=clamp(s.x+s.vx*dt,C.radius,C.width-C.radius);
    if(!blocked(nx,s.y))s.x=nx;else s.vx=0;
    const ny=clamp(s.y+s.vy*dt,C.surface+C.radius,C.bottom-C.radius);
    if(!blocked(s.x,ny))s.y=ny;else s.vy=0;
    s.enemies.forEach((e,i)=>{const d=C.divers[i];
      if(e.chase){
        // Tras perder con el Agua Clara en la mano, espera a que el jugador vuelva a pasar por donde estaba.
        if(!s.hasIngredient||(!e.active&&s.x<C.ingredient.x-40))return;
        if(!e.active){e.active=true;e.stun=1;e.x=Math.max(60,s.x-C.chaseGap);e.y=s.y;s.events.push('chase');}
        if(e.stun<=0){const dx=s.x-e.x,dy=s.y-e.y,n=Math.hypot(dx,dy)||1;e.x+=dx/n*C.chaseSpeed*dt;e.y+=dy/n*C.chaseSpeed*dt;e.dir=dx>0?1:-1;}
      }else if(e.stun<=0){const x=d.x+Math.sin(s.time*d.wx)*d.ax;e.dir=x>=e.x?1:-1;e.x=x;e.y=d.y+Math.sin(s.time*d.wy)*d.ay;}
      if(Math.hypot(s.x-e.x,s.y-e.y)<42&&s.invincible<=0&&e.stun<=0){hurt(s,s.x>=e.x?1:-1);if(e.chase&&e.active){e.x-=160;e.stun=1.2;}}
    });
    C.logs.forEach((l,i)=>{s.logs[i]=logY(l,s.time);
      if(s.invincible<=0&&Math.abs(s.x-l.x)<LOG_W/2+C.radius-4&&s.y>s.logs[i]-C.radius+4&&s.y<s.logs[i]+l.h+C.radius-4)hurt(s,s.x>=l.x?1:-1);});
    const zone=zoneAt(s.x);if(zone>s.zone){s.zone=zone;s.events.push('zone');}
    C.pages.forEach((p,i)=>{if(!s.pages.includes(i)&&Math.hypot(s.x-p.x,s.y-p.y)<38){s.pages.push(i);s.events.push('page');}});
    C.checkpoints.forEach((c,i)=>{if(i+1>s.checkpoint&&s.x>c.x-25){s.checkpoint=i+1;s.max=tope(s.hero);s.hp=s.max;s.events.push('checkpoint');}});
    if(!s.hasIngredient&&Math.hypot(s.x-C.ingredient.x,s.y-C.ingredient.y)<48){s.hasIngredient=true;s.events.push('ingredient');}
    if(s.hasIngredient&&Math.hypot(s.x-C.exit.x,s.y-C.exit.y)<62){s.finished=true;s.events.push('finish');}
    return s;
  }
  const api={C,LOG_W,logY,zoneAt,create,step,blocked,respawn,clamp,obstaclePoints};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else window.Etapa5Sim=api;
})();

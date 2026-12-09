/* Simulación independiente de la campaña publicada. Unidades por segundo. */
(() => {
  'use strict';
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const C={width:4320,height:540,surface:84,bottom:493,radius:19,
    rocks:[{x:520,y:292,w:190,h:225},{x:1080,y:84,w:94,h:244},{x:1720,y:304,w:240,h:216},{x:2420,y:84,w:110,h:258},{x:3070,y:316,w:220,h:210},{x:3620,y:84,w:125,h:225}],
    currents:[{x:790,y:340,w:270,h:115,fx:-86,fy:0},{x:2110,y:110,w:260,h:150,fx:-48,fy:32},{x:3320,y:340,w:270,h:120,fx:-75,fy:-12}],
    checkpoints:[{x:1460,y:220},{x:2820,y:230}],ingredient:{x:4050,y:387},exit:{x:4220,y:155}};
  function create(hero='marcelo',saved){
    const cp=Number.isInteger(saved?.checkpoint)?clamp(saved.checkpoint,0,2):0;
    const start=cp?C.checkpoints[cp-1]:{x:130,y:218};
    return {hero,x:start.x,y:start.y,vx:0,vy:0,hp:3,checkpoint:cp,hasIngredient:!!saved?.hasIngredient,
      time:0,boost:0,boostCD:0,coteCD:0,calm:0,invincible:0,dir:1,finished:false,
      enemy:{x:2670,y:390,stun:0},events:[]};
  }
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
  function respawn(s){const p=s.checkpoint?C.checkpoints[s.checkpoint-1]:{x:130,y:218};s.x=p.x;s.y=p.y;s.vx=s.vy=0;s.hp=3;s.invincible=2;s.boost=0;s.events.push('respawn');}
  function step(s,input,dt){
    s.events=[];if(s.finished)return s;
    dt=clamp(dt,0,1/30);s.time+=dt;
    for(const key of ['boost','boostCD','coteCD','calm','invincible'])s[key]=Math.max(0,s[key]-dt);
    s.enemy.stun=Math.max(0,s.enemy.stun-dt);
    let ix=(input.right?1:0)-(input.left?1:0),iy=(input.down?1:0)-(input.up?1:0);
    const magnitude=Math.hypot(ix,iy);if(magnitude>1){ix/=magnitude;iy/=magnitude;}
    if(ix)s.dir=ix>0?1:-1;
    if(input.boost&&s.boostCD<=0){s.boost=.36;s.boostCD=2;s.events.push('boost');}
    if(input.cote&&s.coteCD<=0){s.coteCD=10;s.calm=3.2;s.enemy.stun=3.2;s.events.push('cote');}
    if(s.boost>0&&magnitude===0)ix=s.dir;
    let fx=0,fy=0;
    if(s.calm<=0)for(const c of C.currents)if(s.x>c.x&&s.x<c.x+c.w&&s.y>c.y&&s.y<c.y+c.h){fx+=c.fx;fy+=c.fy;}
    const extra=s.boost>0?2:1;
    const tx=ix*170*extra+fx,ty=iy*135*extra+fy;
    const smooth=1-Math.exp(-dt*7);s.vx+=(tx-s.vx)*smooth;s.vy+=(ty-s.vy)*smooth;
    const nx=clamp(s.x+s.vx*dt,C.radius,C.width-C.radius);
    if(!blocked(nx,s.y))s.x=nx;else s.vx=0;
    const ny=clamp(s.y+s.vy*dt,C.surface+C.radius,C.bottom-C.radius);
    if(!blocked(s.x,ny))s.y=ny;else s.vy=0;
    if(s.enemy.stun<=0){s.enemy.x=2665+Math.sin(s.time*1.1)*95;s.enemy.y=381+Math.sin(s.time*.7)*42;}
    if(Math.hypot(s.x-s.enemy.x,s.y-s.enemy.y)<42&&s.invincible<=0&&s.enemy.stun<=0){
      s.hp--;s.invincible=1.8;s.vx=-s.dir*170;s.events.push('hit');if(s.hp<=0)respawn(s);
    }
    C.checkpoints.forEach((c,i)=>{if(i+1>s.checkpoint&&s.x>c.x-25){s.checkpoint=i+1;s.hp=3;s.events.push('checkpoint');}});
    if(!s.hasIngredient&&Math.hypot(s.x-C.ingredient.x,s.y-C.ingredient.y)<48){s.hasIngredient=true;s.events.push('ingredient');}
    if(s.hasIngredient&&Math.hypot(s.x-C.exit.x,s.y-C.exit.y)<62){s.finished=true;s.events.push('finish');}
    return s;
  }
  const api={C,create,step,blocked,respawn,clamp,obstaclePoints};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else window.Etapa5Sim=api;
})();

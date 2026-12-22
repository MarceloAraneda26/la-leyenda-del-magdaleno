/* Lanzar el arma: reglas de los tiros, pose y dibujo que comparten la etapa 1 (src/distancia.js) y la etapa 4 (src/etapa4.js). */
(() => {
  'use strict';
  const M=window.Magdaleno,g=M.ctx,{F}=M.draw;
  M.tiros={inicio:3,max:5,damage:20,cooldown:.42,duration:.34,release:.12,speed:560,life:.75};
  const R=M.tiros;
  const ease=v=>{v=M.clamp(v,0,1);return v*v*(3-2*v);};
  const LANZA=[[0,.12,.20,.77],[.08,2.35,.95,.5],[.13,1.45,.10,.2],[.22,.62,.15,.5],[.34,.12,.20,.77]];
  // p: attack (tiempo que queda del golpe), squat (0 a 1) y throwT (tiempo que queda del lanzamiento).
  M.playerRig=function(id,p){
    const rig=M.meleePose(id,p.attack>0?M.melee.duration-p.attack:-1,p.squat||0);
    if(!(p.throwT>0))return rig;
    const t=R.duration-p.throwT;let i=1;while(i<LANZA.length-1&&t>LANZA[i][0])i++;const a=LANZA[i-1],b=LANZA[i],u=ease((t-a[0])/(b[0]-a[0]));
    rig.front=[M.lerp(a[1],b[1],u),M.lerp(a[2],b[2],u)];rig.lean=t<.08?-.05:.06*(1-ease((t-.13)/.2));rig.phase='lanzamiento';
    // La mano queda vacía entre que suelta el arma y saca la siguiente.
    if(t>=R.release&&t<.27)rig.tool=null;else rig.tool.psi=M.lerp(a[3],b[3],u);
    return rig;
  };
  // Arma en vuelo: estela corta y giro sobre su centro, no sobre el mango. k amplía el dibujo a la escala de cada etapa.
  M.drawFlying=function(q,x,k=1){
    if(x< -60*k||x>M.W+60*k)return;
    g.save();g.globalAlpha=.3;for(let i=1;i<4;i++)F(x-q.dir*(12+i*10)*k,q.y-1+i%2*3,8*k,2*k,M.weapons[q.hero].color);g.restore();
    g.save();g.translate(Math.round(x),Math.round(q.y));g.scale(q.dir*k,k);g.rotate(q.spin);g.translate(0,-M.weapons[q.hero].length*.45);
    M.drawTool({kind:'melee',weapon:q.hero,psi:0,show:1,motion:0},.9,()=>{});g.restore();
  };
})();

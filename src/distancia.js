/* Etapa 1: lanzar el arma a distancia y agacharse.
 * Tiros: se parte con 3, se llevan 5 como máximo y cada lata del camino devuelve uno. La cuenta vive en M.progress.ammo,
 * así que se guarda y se recupera con el punto de control.
 * Agacharse: baja la altura del cuerpo de 80 a 44 px. Esquiva lo que vuela a la altura de la mano y permite cruzar las pasadas bajas. */
(() => {
  'use strict';
  const M=window.Magdaleno,T=M.T,g=M.ctx,{F,line,text,poly}=M.draw;
  M.tiros={inicio:3,max:5,damage:20,cooldown:.42,duration:.34,release:.12,speed:560,life:.75};
  const ALTO=80,BAJO=44,LENTO=110,R=M.tiros;
  const ammo=()=>{const n=M.progress?.ammo;return Number.isInteger(n)?M.clamp(n,0,R.max):R.inicio;};
  M.ammo=ammo;
  // Suma los tiros de una lata; devuelve si cabía.
  M.addAmmo=(n=1)=>{const before=ammo();M.progress.ammo=Math.min(R.max,before+n);return M.progress.ammo>before;};

  // ---- Pasadas bajas: una por zona, con dos latas debajo. También se pueden saltar por encima.
  const PASADAS=[{first:60,last:63,name:'ANDAMIO'},{first:33,last:36,name:'BARANDA'},{first:45,last:47,name:'TRONCO'}];
  M.pasadas=PASADAS;
  const buildZone=M.buildZone;
  M.buildZone=function(zone,hero,progress){
    const s=buildZone(zone,hero,progress);s.pasada=PASADAS[zone];s.thrown=[];
    for(let i=0;i<2;i++)s.cans.push({id:'pasada:'+zone+':'+i,x:(s.pasada.first+s.pasada.last+1)/2*T+(i?16:-16),y:10*T-5});
    return s;
  };
  const solidAt=M.solidAt;
  M.solidAt=function(col,row){const q=M.session?.pasada;return row===8&&q&&col>=q.first&&col<=q.last?true:solidAt(col,row);};
  // Al volver tras una caída siempre hay con qué lanzar.
  const respawn=M.respawn;
  M.respawn=function(){respawn();if(M.progress)M.progress.ammo=Math.max(R.inicio,ammo());};

  // ---- Agacharse
  function cabe(p){const c0=Math.floor((p.x-p.hw+.5)/T),c1=Math.floor((p.x+p.hw-.5)/T);for(let r=Math.floor((p.y-ALTO+.5)/T);r<=Math.floor((p.y-1)/T);r++)for(let c=c0;c<=c1;c++)if(M.solidAt(c,r))return false;return true;}
  function agacharse(p,dt){
    const quiere=M.down('down')&&p.onGround&&!(p.ult>0)&&!(p.hurt>0)&&!M.tap('jump');
    p.crouch=quiere||(!!p.crouch&&!cabe(p));
    p.h=p.crouch?BAJO:ALTO;p.topSpeed=p.crouch?LENTO:0;
    if(p.crouch&&!cabe(p)&&M.tap('ultimate')){M.pressed.KeyV=false;M.notify('AQUÍ NO CABE LA DEFINITIVA');}
    p.squat=M.clamp((p.squat||0)+(p.crouch?dt:-dt)/.09,0,1);
  }

  // ---- Lanzar
  function lanzar(s,p){
    if(p.throwCd>0||p.attack>0||p.ult>0||p.hurt>0||p.stun>0)return;
    if(ammo()<1){M.notify('SIN TIROS · JUNTA LATAS PARA RECARGAR','#e9b98f');M.audio.tone(150,110,.07,'square',.02);p.throwCd=.3;return;}
    M.progress.ammo=ammo()-1;p.throwT=R.duration;p.throwCd=R.cooldown;p.thrown=false;p.attackCd=Math.max(p.attackCd,R.duration);M.audio.melee(s.hero,'start');
  }
  function soltar(s,p){
    p.thrown=true;const x=p.x+p.face*26,y=p.y-(p.crouch?24:56);
    s.thrown.push({hero:s.hero,x,y,px:x,vx:p.face*R.speed,vy:0,life:R.life,dir:p.face,spin:0,w:26,h:18});M.audio.tone(420,760,.09,'triangle',.02);
  }
  const caja=q=>({x:Math.min(q.x,q.px)-q.w/2,y:q.y-q.h/2,w:Math.abs(q.x-q.px)+q.w,h:q.h});
  function choque(s,q){M.burst(q.x,q.y,M.weapons[q.hero].color,8);M.audio.melee(q.hero,'impact');}
  function volar(s,dt){
    for(const q of [...s.thrown]){
      q.life-=dt;q.px=q.x;q.x+=q.vx*dt;q.spin+=dt*17;
      // Vuela recto y cae al final: el alcance es de casi media pantalla.
      if(q.life<.3)q.vy+=1500*dt;q.y+=q.vy*dt;
      const box=caja(q),quitar=()=>{const i=s.thrown.indexOf(q);if(i>=0)s.thrown.splice(i,1);};
      const e=s.enemies.filter(e=>!e.dead&&M.overlap(box,M.box(e))).sort((a,b)=>Math.abs(a.x-q.px)-Math.abs(b.x-q.px))[0];
      if(e){quitar();choque(s,q);M.hitEnemy(e,R.damage);if(M.state!=='play'||M.session!==s)return;continue;}
      const b=s.boss;if(b?.active&&!b.dead&&M.overlap(box,M.box(b))){quitar();choque(s,q);M.hitBoss(R.damage);if(M.state!=='play'||M.session!==s)return;continue;}
      const c=Math.floor(q.x/T),r=Math.floor(q.y/T);
      if(M.solidAt(c,r)||q.y>450&&M.solidAt(c,10)){quitar();choque(s,q);continue;}
      if(q.life<=0||q.y>600)quitar();
    }
  }
  const update=M.update;
  M.update=function(dt){
    const s=M.session,p=s?.player,jugando=M.state==='play'&&!!s&&!(M.hitstop>0);
    if(jugando){
      p.throwCd=Math.max(0,(p.throwCd||0)-dt);
      agacharse(p,dt);
      if(p.throwT>0){p.throwT=Math.max(0,p.throwT-dt);if(p.hurt>0||p.ult>0)p.throwT=0;else if(!p.thrown&&R.duration-p.throwT>=R.release)soltar(s,p);}
      if(M.tap('throw'))lanzar(s,p);
    }
    update(dt);
    if(!jugando||M.state!=='play'||M.session!==s)return;
    volar(s,dt);if(M.state!=='play'||M.session!==s)return;
    // Dos ayudas breves, una sola vez por partida: ante el primer enemigo que dispara y ante la primera pasada.
    const f=M.progress.flags,q=s.pasada;
    if(!f.tutorial_tiro&&s.zone===0&&p.x>11*T&&p.x<16*T){f.tutorial_tiro=true;M.notify('X: LANZA TU ARMA · CADA LATA DA UN TIRO','#f1d29b');}
    if(!f.tutorial_agacharse&&s.zone===0&&p.x>28*T&&p.x<33*T){f.tutorial_agacharse=true;M.notify('↓: AGÁCHATE Y ESQUIVA LOS AVISOS','#b3d0c4');}
    if(!M.prompt&&!p.crouch&&p.onGround&&p.y>440&&p.x>(q.first-2)*T&&p.x<(q.last+3)*T)M.prompt='↓ · PASAR AGACHADO';
  };

  // ---- Poses: la misma para dibujar y para calcular el golpe.
  const ease=v=>{v=M.clamp(v,0,1);return v*v*(3-2*v);};
  const LANZA=[[0,.12,.20,.77],[.08,2.35,.95,.5],[.13,1.45,.10,.2],[.22,.62,.15,.5],[.34,.12,.20,.77]];
  M.playerRig=function(id,p){
    const rig=M.meleePose(id,p.attack>0?M.melee.duration-p.attack:-1,p.squat||0);
    if(!(p.throwT>0))return rig;
    const t=R.duration-p.throwT;let i=1;while(i<LANZA.length-1&&t>LANZA[i][0])i++;const a=LANZA[i-1],b=LANZA[i],u=ease((t-a[0])/(b[0]-a[0]));
    rig.front=[M.lerp(a[1],b[1],u),M.lerp(a[2],b[2],u)];rig.lean=t<.08?-.05:.06*(1-ease((t-.13)/.2));rig.phase='lanzamiento';
    // La mano queda vacía entre que suelta el arma y saca la siguiente.
    if(t>=R.release&&t<.27)rig.tool=null;else rig.tool.psi=M.lerp(a[3],b[3],u);
    return rig;
  };
  M.drawThrown=function(s,cam){
    for(const q of s.thrown||[]){
      const x=q.x-cam;if(x< -60||x>M.W+60)continue;
      g.save();g.globalAlpha=.3;for(let i=1;i<4;i++)F(x-q.dir*(12+i*10),q.y-1+i%2*3,8,2,M.weapons[q.hero].color);g.restore();
      // Gira sobre su centro, no sobre el mango.
      g.save();g.translate(Math.round(x),Math.round(q.y));g.scale(q.dir,1);g.rotate(q.spin);g.translate(0,-M.weapons[q.hero].length*.45);
      M.drawTool({kind:'melee',weapon:q.hero,psi:0,show:1,motion:0},.9,()=>{});g.restore();
    }
  };

  // ---- Pasadas: el tablón es más delgado que el bloque que choca, para que la cabeza no lo atraviese.
  const props=M.props;
  M.props=function(s,cam,time){
    props(s,cam,time);
    const q=s.pasada;if(!q)return;const x=q.first*T-cam,w=(q.last-q.first+1)*T;if(x>M.W+160||x+w<-160)return;
    for(const px of [x+3,x+w-10]){F(px,384,7,66,'#1b2733');F(px+1,384,3,66,s.zone===2?'#5d4937':'#7d8b91');F(px-3,445,13,5,'#33414b');}
    if(s.zone===0){F(x-6,360,w+12,25,'#3a3027');F(x-6,360,w+12,6,'#c39a5f');F(x-6,366,w+12,3,'#8c6b41');for(let i=0;i<w/30;i++)F(x+i*30+8,369,2,13,'#22201f');F(x-6,381,w+12,4,'#6f8087');}
    else if(s.zone===1){F(x-6,360,w+12,25,'#33414a');F(x-6,360,w+12,5,'#aeb9b4');for(let i=0;i<w/22;i++)poly([[x+i*22,381],[x+i*22+9,381],[x+i*22+17,367],[x+i*22+8,367]],i%2?'#d9b45f':'#26333d');F(x-6,382,w+12,3,'#1d2932');}
    else{F(x-12,360,w+24,25,'#3b2d24');F(x-12,360,w+24,6,'#6b8a55');F(x-12,366,w+24,12,'#6d5239');for(let i=0;i<w/26;i++)F(x+i*26,370+i%2*5,16,2,'#4d3a2b');F(x-16,363,8,20,'#a98558');F(x-14,367,4,11,'#7b5b3b');}
    F(x-58,404,3,46,'#647d74');F(x-88,386,64,22,'#1b3940');text('↓ BAJO',x-56,401,12,'#dec58c','center');
  };
})();

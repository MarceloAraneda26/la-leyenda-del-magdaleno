/* Etapa 8 · Dibujo en primera persona (raycasting) de la bodega. Texturas pintadas en canvas;
 * rivales con las láminas de movimiento-v2 (guardia, paso, puño y patada). */
(() => {
 'use strict';
 const S=window.Etapa8Sim,{W,H}=S,TS=64;
 function tex(draw){const c=document.createElement('canvas');c.width=c.height=TS;const g=c.getContext('2d');draw(g);return c;}
 const noise=(g,a,b,n,alpha)=>{for(let i=0;i<n;i++){const x=(i*37+11)%TS,y=(i*53+7)%TS;g.fillStyle=`rgba(${a},${alpha})`;g.fillRect(x,y,b,b);}};
 function brick(g,base='#7a3b2a',mortar='#3a221a'){g.fillStyle=mortar;g.fillRect(0,0,TS,TS);for(let r=0;r<8;r++)for(let c=-1;c<4;c++){const x=c*20+(r%2?10:0),y=r*8;g.fillStyle=r%3===0&&c%2?'#86452f':base;g.fillRect(x+1,y+1,18,6);}noise(g,'0,0,0',1,80,.25);}
 const T={
  '#':tex(g=>brick(g)),
  '&':tex(g=>{brick(g);g.fillStyle='#f0e2b4';g.fillRect(12,10,40,40);g.fillStyle='#c4442f';g.fillRect(12,10,40,10);g.fillStyle='#2a1636';g.fillRect(16,24,32,3);g.fillRect(16,30,24,3);g.fillRect(16,36,28,3);g.fillStyle='#7ee0c8';g.beginPath();g.arc(40,42,5,0,7);g.fill();g.fillStyle='#fff';g.font='bold 7px system-ui';g.fillText('FIESTA',18,18);}),
  '=':tex(g=>{g.fillStyle='#8a6034';g.fillRect(0,0,TS,TS);g.strokeStyle='#5a3a1c';g.lineWidth=3;g.strokeRect(2,2,60,60);g.beginPath();g.moveTo(2,2);g.lineTo(62,62);g.moveTo(62,2);g.lineTo(2,62);g.stroke();g.fillStyle='#a5773f';for(let y=8;y<TS;y+=12)g.fillRect(4,y,56,2);}),
  '%':tex(g=>{g.fillStyle='#5c6670';g.fillRect(0,0,TS,TS);for(let x=0;x<TS;x+=8){g.fillStyle='#727d88';g.fillRect(x,0,3,TS);g.fillStyle='#454d55';g.fillRect(x+5,0,2,TS);}g.fillStyle='#3a4148';g.fillRect(0,30,TS,3);noise(g,'200,120,60',2,30,.25);}),
  'v':tex(g=>{for(let x=0;x<TS;x++){const s=Math.sin(x/5)*.5+.5;g.fillStyle=`rgb(${110+s*60|0},${18+s*14|0},${36+s*20|0})`;g.fillRect(x,0,1,TS);}g.fillStyle='#e0b14a';g.fillRect(0,0,TS,4);}),
  '|':tex(g=>{g.fillStyle='#6b4423';g.fillRect(0,0,TS,TS);g.fillStyle='#7d5130';for(let x=4;x<TS;x+=15)g.fillRect(x,2,11,60);g.fillStyle='#d9b36a';g.fillRect(50,32,6,4);}),
  '1':tex(g=>{g.fillStyle='#24548c';g.fillRect(0,0,TS,TS);g.fillStyle='#3a74b8';g.fillRect(6,6,52,52);g.fillStyle='#e9f2ff';g.fillRect(26,22,12,8);g.fillRect(30,30,4,14);g.fillRect(30,40,8,3);}),
  '2':tex(g=>{g.fillStyle='#7a1f22';g.fillRect(0,0,TS,TS);g.fillStyle='#a83236';g.fillRect(6,6,52,52);g.fillStyle='#ffe9e0';g.fillRect(26,22,12,8);g.fillRect(30,30,4,14);g.fillRect(30,40,8,3);}),
  '3':tex(g=>{g.fillStyle='#2a1636';g.fillRect(0,0,TS,TS);g.fillStyle='#e0b14a';g.fillRect(0,0,TS,3);g.fillRect(0,61,TS,3);g.fillRect(31,3,2,58);g.font='bold 12px system-ui';g.fillText('VIP',21,24);g.fillStyle='#7ee0c8';g.beginPath();g.arc(32,44,5,0,7);g.fill();})};
 // Íconos de objetos.
 function icon(draw){const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');draw(g);return c;}
 const ICON={h:icon(g=>{g.fillStyle='#d9973f';g.beginPath();g.moveTo(3,22);g.quadraticCurveTo(16,2,29,22);g.closePath();g.fill();g.fillStyle='#b97a2b';for(let x=6;x<28;x+=4)g.fillRect(x,20,2,3);g.fillStyle='#f0c070';g.fillRect(10,12,8,2);}),
  f:icon(g=>{g.fillStyle='#2f6fb0';g.fillRect(8,6,16,24);g.fillStyle='#7ee0c8';g.fillRect(10,12,12,16);g.fillStyle='#1f4f80';g.fillRect(12,2,8,5);g.fillStyle='#fff8';g.fillRect(11,13,2,12);}),
  k:icon(g=>{g.fillStyle='#5fa8ff';g.beginPath();g.arc(10,16,7,0,7);g.fill();g.fillStyle='#0b1a2c';g.beginPath();g.arc(10,16,3,0,7);g.fill();g.fillStyle='#5fa8ff';g.fillRect(16,14,14,4);g.fillRect(24,18,3,5);g.fillRect(28,18,2,4);}),
  q:icon(g=>{g.fillStyle='#ff6a5a';g.beginPath();g.arc(10,16,7,0,7);g.fill();g.fillStyle='#2c0b0b';g.beginPath();g.arc(10,16,3,0,7);g.fill();g.fillStyle='#ff6a5a';g.fillRect(16,14,14,4);g.fillRect(24,18,3,5);g.fillRect(28,18,2,4);}),
  t:icon(g=>{g.fillStyle='#ffffff30';g.strokeStyle='#e9f7ff';g.lineWidth=2;g.beginPath();g.rect(9,8,14,22);g.fill();g.stroke();g.fillStyle='#e9f7ff';g.fillRect(13,3,6,6);g.fillStyle='#ffd65a';g.beginPath();g.moveTo(11,11);g.lineTo(21,11);g.lineTo(16,19);g.closePath();g.fill();g.beginPath();g.moveTo(16,19);g.lineTo(21,28);g.lineTo(11,28);g.closePath();g.fill();})};
 const darks=new WeakMap();
 function silhouette(img){let c=darks.get(img);if(c)return c;c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d');g.drawImage(img,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#08050c';g.fillRect(0,0,c.width,c.height);darks.set(img,c);return c;}
 // Piso, techo y paredes se escriben directo en los píxeles de la imagen chica: en un celular es mucho más barato que pedirle
 // al lienzo cientos de columnas por cuadro. Las texturas quedan ya oscurecidas en 64 pasos (error menor que 2 de 255).
 // Se guardan por columnas, con la primera y la última fila repetidas: así cada columna de pantalla lee memoria seguida y puede
 // mezclar dos filas vecinas (suavizado vertical) sin revisar los bordes.
 const PASOS=64,LADO=8,ALTO=TS+2,MAXSOMBRA=.82,paredes=new Map();
 function pared(tile){let c=paredes.get(tile);if(c)return c;c=document.createElement('canvas');c.width=c.height=TS*LADO;const g=c.getContext('2d',{willReadFrequently:true});
  for(let i=0;i<PASOS;i++){const x=i%LADO*TS,y=Math.floor(i/LADO)*TS;g.drawImage(T[tile]||T['#'],x,y);g.fillStyle=`rgba(8,5,12,${i/(PASOS-1)*MAXSOMBRA})`;g.fillRect(x,y,TS,TS);}
  const de=new Int32Array(g.getImageData(0,0,c.width,c.height).data.buffer),px=new Int32Array(PASOS*TS*ALTO);
  for(let i=0,o=0;i<PASOS;i++)for(let x=0;x<TS;x++)for(let y=-1;y<=TS;y++)px[o++]=de[(Math.floor(i/LADO)*TS+Math.max(0,Math.min(TS-1,y)))*TS*LADO+i%LADO*TS+x];paredes.set(tile,px);return px;}
 const rgb=h=>{const n=h.length<5?[...h.slice(1)].map(c=>c+c).join(''):h.slice(1);return[0,2,4].map(i=>parseInt(n.slice(i,i+2),16));};
 const mezcla=(a,b,t)=>(255<<24|Math.round(a[2]+(b[2]-a[2])*t)<<16|Math.round(a[1]+(b[1]-a[1])*t)<<8|Math.round(a[0]+(b[0]-a[0])*t))>>>0;
 const CIELO=rgb('#0d0a10'),SUELO=rgb('#141214');
 // Muros del minimapa: no cambian, se pintan una vez por tamaño.
 let plano=null;
 function minimapa(cs,dpr){if(plano?.cs===cs&&plano.dpr===dpr)return plano.c;const c=document.createElement('canvas');c.width=Math.round((W*cs+4)*dpr);c.height=Math.round((H*cs+4)*dpr);const g=c.getContext('2d');g.scale(dpr,dpr);g.globalAlpha=.85;g.fillStyle='#0b0a10';g.fillRect(0,0,W*cs+4,H*cs+4);
  g.fillStyle='#5a5560';for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(S.isWall(S.grid[y][x]))g.fillRect(2+x*cs,2+y*cs,cs,cs);plano={cs,dpr,c};return c;}
 let boss=null;
 function bossSprite(){if(boss)return boss;const c=document.createElement('canvas');c.width=128;c.height=128;const g=c.getContext('2d');g.fillStyle='#5a3418';g.fillRect(10,92,108,10);g.fillRect(16,102,6,26);g.fillRect(106,102,6,26);
  window.Etapa8Retos?.enmascarado(g,64,104,96,0,true);g.fillStyle='#e9f7ff55';g.fillRect(24,80,12,12);g.fillRect(92,80,12,12);g.fillStyle='#7ee0c8';g.fillRect(86,76,8,16);boss=c;return c;}

 function make(canvas,sprites){const g=canvas.getContext('2d'),low=document.createElement('canvas'),lg=low.getContext('2d',{willReadFrequently:true}),view={w:960,h:540,dpr:1,RW:320,RH:180,plane:.66};let zbuf=new Float32Array(320),marco=null,px=null;
  function resize(){const box=canvas.parentElement.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);view.w=Math.max(1,box.width);view.h=Math.max(1,box.height);view.dpr=dpr;canvas.width=Math.round(view.w*dpr);canvas.height=Math.round(view.h*dpr);
   const portrait=view.h>view.w;view.RW=portrait?200:320;view.RH=Math.max(120,Math.min(480,Math.round(view.RW*view.h/view.w)));view.plane=portrait?.52:.66;low.width=view.RW;low.height=view.RH;zbuf=new Float32Array(view.RW);marco=lg.createImageData(view.RW,view.RH);px=new Int32Array(marco.data.buffer);}
  const roomTint={patio:['#2b2a30','#55504a'],emo:['#1f1628','#3e3346'],metal:['#1b1b1e','#4a4038'],tiempo:['#16222c','#3d4a52'],jefe:['#1c0d14','#46222c'],pasillo:['#222','#4a4744']};
  for(const k of Object.keys(roomTint))roomTint[k]=roomTint[k].map(rgb);
  function draw(s,dt,mode,extra={}){if(!px)resize();const RW=view.RW,RH=view.RH,p=s.player,dirX=Math.cos(p.a),dirY=Math.sin(p.a),pl=view.plane,plX=-dirY*pl,plY=dirX*pl,focal=RW/2/pl,bob=Math.sin(p.bob)*2*(extra.reduceMotion?0:1),hz=RH/2+bob;
   const tint=roomTint[s.room]||roomTint.pasillo;for(let y=0;y<RH;y++){const c=y+.5;px.fill(c<hz?mezcla(CIELO,tint[0],c/hz):mezcla(SUELO,tint[1],(c-hz)/(RH-hz)),y*RW,(y+1)*RW);}
   for(let x=0;x<RW;x++){const cam=2*x/RW-1,rx=dirX+plX*cam,ry=dirY+plY*cam;let mx=Math.floor(p.x),my=Math.floor(p.y);const ddx=Math.abs(1/rx),ddy=Math.abs(1/ry),stx=rx<0?-1:1,sty=ry<0?-1:1;
    let sdx=rx<0?(p.x-mx)*ddx:(mx+1-p.x)*ddx,sdy=ry<0?(p.y-my)*ddy:(my+1-p.y)*ddy,side=0,hit=null,perp=30,u=0;
    for(let n=0;n<64;n++){if(sdx<sdy){sdx+=ddx;mx+=stx;side=0;}else{sdy+=ddy;my+=sty;side=1;}const c=S.tileAt(mx,my);if(S.isWall(c)||S.isDoor(c)){perp=side===0?sdx-ddx:sdy-ddy;let wx=side===0?p.y+perp*ry:p.x+perp*rx;wx-=Math.floor(wx);
      if(S.isDoor(c)){const d=s.doors.find(d=>d.x===mx&&d.y===my);const o=d?d.open:0;if(wx<o)continue;u=wx-o;}else u=wx;hit=c;break;}}
    zbuf[x]=perp;if(!hit)continue;const lh=focal/perp,top=hz-lh/2;let tx=Math.floor(u*TS);if((side===0&&rx<0)||(side===1&&ry>0))tx=TS-1-tx;
    const paso=Math.round(Math.min(MAXSOMBRA,perp/11+(side?.16:0))/MAXSOMBRA*(PASOS-1)),tex=pared(hit),from=(paso*TS+tx)*ALTO,y1=Math.min(RH,Math.ceil(top+lh-.5)),dv=TS/lh;
    // v en punto fijo: los 16 bits bajos son la fracción, y de ella bastan 5 bits para mezclar las dos filas.
    let y=Math.max(0,Math.ceil(top-.5)),v=((y+.5-top)*dv+.5)*65536|0;const paso16=dv*65536|0;
    for(let i=y*RW+x;y<y1;y++,i+=RW,v+=paso16){const k=from+(v>>16),a=tex[k],b=tex[k+1];if(a===b){px[i]=a;continue;}const f=v>>11&31,ar=a&0xff00ff,av=a&0xff00;
     px[i]=-16777216|ar+(((b&0xff00ff)-ar)*f>>5)&0xff00ff|av+(((b&0xff00)-av)*f>>5)&0xff00;}}
   lg.putImageData(marco,0,0);
   // Objetos y rivales, de atrás hacia adelante.
   const list=[];for(const f of s.foes)list.push({x:f.x,y:f.y,f});for(const it of s.items)if(!it.taken)list.push({x:it.x,y:it.y,it});for(const sh of s.shots)list.push({x:sh.x,y:sh.y,sh});for(const c of s.cards)list.push({x:c.x,y:c.y,card:c});for(const f of s.fx)list.push({x:f.x,y:f.y,fx:f});list.push({x:13.5,y:2.6,boss:true});
   const inv=1/(plX*dirY-dirX*plY);for(const o of list){const dx=o.x-p.x,dy=o.y-p.y;o.tx=inv*(dirY*dx-dirX*dy);o.ty=inv*(-plY*dx+plX*dy);}
   list.filter(o=>o.ty>.15).sort((a,b)=>b.ty-a.ty).forEach(o=>sprite(o));
   function column(img,sx,sy,sw,sh,cx,wWorld,hWorld,lift,o,alpha=1){const sc=focal/Math.max(o.ty,o.f?1.6:0),w=wWorld*sc,h=hWorld*sc,bottom=hz+sc*.5-lift*sc,left=cx-w/2;const x0=Math.max(0,Math.floor(left)),x1=Math.min(RW-1,Math.ceil(left+w));
    // Los tramos visibles entre paredes se copian enteros, no columna por columna. El medio píxel conserva el muestreo por columna.
    const px=sw/w,half=sx?px/2:0,runs=[];let a=-1;for(let x=x0;x<=x1+1;x++){const u=(x-left)/w,vis=x<=x1&&o.ty<zbuf[x]&&u>=0&&u<1;if(vis&&a<0)a=x;else if(!vis&&a>=0){runs.push([a,x-a]);a=-1;}}
    const paint=src=>{for(const [x,n]of runs){const from=sx+(x-left)*px-half;lg.drawImage(src,from,sy,Math.min(n*px,sx+sw-from),sh,x,bottom-h,n,h);}};
    if(alpha<1)lg.globalAlpha=alpha;paint(img);lg.globalAlpha=1;
    // La distancia oscurece solo la figura: se usa una silueta oscura de la misma lámina.
    const shade=Math.min(.7,o.ty/12);if(shade>.05){lg.globalAlpha=shade*alpha;paint(silhouette(img));lg.globalAlpha=1;}return{top:bottom-h,w,h,bottom};}
   function sprite(o){const cx=RW/2*(1+o.tx/o.ty);if(cx<-RW||cx>RW*2)return;
    if(o.f){const f=o.f,dir=cx>RW/2?'izquierda':'derecha';let frame=f.sat?0:f.state==='windup'?(f.kind==='metalero'||f.kind==='flaite'?3:2):f.state==='chase'||f.state==='hide'?Math.floor(s.time*6+f.id)%2:0;
     const img=sprites?.[f.kind+'_'+dir+'_'+frame];if(!img)return;const sat=f.sat,r=column(img,48,56,160,172,cx,sat?.95:.9,sat?.62:.98,sat?-.02:0,o,f.stun>0?.85:1);
     if(r.top<RH&&o.ty<zbuf[Math.max(0,Math.min(RW-1,Math.round(cx)))]){const K=S.C.KINDS[f.kind];if(sat||f.stun>0){lg.fillStyle='#ffe26a';lg.font=`${Math.max(6,r.h*.14|0)}px system-ui`;lg.textAlign='center';for(let i=0;i<3;i++){const a=s.time*5+i*2.1;lg.fillText('★',cx+Math.cos(a)*r.w*.25,r.top+Math.sin(a)*r.h*.04);}}
      else{if(f.mareo>0){const bw=Math.max(8,r.w*.5);lg.fillStyle='#0008';lg.fillRect(cx-bw/2,r.top-5,bw,3);lg.fillStyle='#7ee0c8';lg.fillRect(cx-bw/2,r.top-5,bw*f.mareo/K.max,3);}
       if(f.state==='windup'){lg.fillStyle='#ff8a7a';lg.font=`bold ${Math.max(8,r.h*.2|0)}px system-ui`;lg.textAlign='center';lg.fillText('!',cx,r.top-7);}
       if(f.state==='hide'){lg.fillStyle='#d9c7ff';lg.font=`bold ${Math.max(6,r.h*.1|0)}px system-ui`;lg.textAlign='center';lg.fillText('¡ME VOY!',cx,r.top-6);}}}}
    else if(o.it){const bobY=Math.sin(s.time*3+o.it.id)*.04+.05;column(ICON[o.it.k],0,0,32,32,cx,.36,.36,-bobY,o);}
    else if(o.sh){const sc=focal/o.ty,r=Math.max(1,(o.sh.big?.32:.09)*sc);lg.fillStyle=o.sh.big?'#8a6034':'#7ee0c8cc';lg.beginPath();lg.arc(cx,hz+sc*.12,r,0,7);lg.fill();}
    else if(o.card){const sc=focal/o.ty;lg.fillStyle='#e0c25a';lg.fillRect(cx-.08*sc,hz-.05*sc,.16*sc,.1*sc);}
    else if(o.fx){const sc=focal/o.ty,a=o.fx.t/o.fx.life;lg.fillStyle=`rgba(126,224,200,${1-a})`;for(let i=0;i<5;i++){const an=i*1.3;lg.fillRect(cx+Math.cos(an)*a*.3*sc,hz+Math.sin(an)*a*.2*sc,Math.max(1,.04*sc),Math.max(1,.04*sc));}}
    else if(o.boss){column(bossSprite(),0,0,128,128,cx,1.3,1.3,0,o);}}
   // Dispensador de la fórmula fallida.
   const wx=RW/2+Math.cos(p.bob*.5)*3*(extra.reduceMotion?0:1),wy=RH-4+Math.abs(Math.sin(p.bob*.5))*3,u=RH/180;lg.save();lg.translate(wx,wy);lg.scale(u,u);
   lg.fillStyle='#2b2b30';lg.fillRect(-10,-28,20,28);lg.fillStyle='#ffffff30';lg.strokeStyle='#d8f3ea';lg.lineWidth=1;lg.fillRect(-26,-50,22,40);lg.strokeRect(-26,-50,22,40);lg.fillStyle='#7ee0c8';const lv=38*s.ammo/S.C.ammo;lg.fillRect(-25,-11-lv,20,lv);
   lg.strokeStyle='#4a4a52';lg.lineWidth=3;lg.beginPath();lg.moveTo(-15,-50);lg.quadraticCurveTo(-8,-62,0,-48);lg.stroke();lg.fillStyle='#6a6a74';lg.fillRect(-4,-52,8,26);lg.fillStyle='#e0b14a';lg.fillRect(-3,-56,6,5);
   if(p.flash>0){lg.fillStyle='#7ee0c8';lg.beginPath();lg.arc(0,-62,7,0,7);lg.fill();lg.fillStyle='#e9fff8';lg.beginPath();lg.arc(0,-62,3,0,7);lg.fill();}lg.restore();
   if(p.hurt>0){lg.fillStyle=`rgba(200,40,40,${p.hurt*.9})`;lg.fillRect(0,0,RW,4);lg.fillRect(0,RH-4,RW,4);lg.fillRect(0,0,4,RH);lg.fillRect(RW-4,0,4,RH);}
   if(extra.coteRing>0){lg.strokeStyle=`rgba(255,130,150,${extra.coteRing})`;lg.lineWidth=3;lg.strokeRect(2,2,RW-4,RH-4);}
   g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.drawImage(low,0,0,canvas.width,canvas.height);g.setTransform(view.dpr,0,0,view.dpr,0,0);
   // Mira y minimapa en resolución completa.
   g.strokeStyle='#ffffffb0';g.lineWidth=2;const mx0=view.w/2,my0=view.h/2;g.beginPath();g.moveTo(mx0-8,my0);g.lineTo(mx0-3,my0);g.moveTo(mx0+3,my0);g.lineTo(mx0+8,my0);g.moveTo(mx0,my0-8);g.lineTo(mx0,my0-3);g.moveTo(mx0,my0+3);g.lineTo(mx0,my0+8);g.stroke();
   if(mode==='play'||mode==='paused'){const cs=view.w<520?3:4,mw=W*cs,mh=H*cs,ox=Math.round((view.w-mw-8)*view.dpr)/view.dpr,oy=8;g.drawImage(minimapa(cs,view.dpr),ox-2,oy-2,mw+4,mh+4);g.globalAlpha=.85;
    for(const d of s.doors){g.fillStyle=d.open>=1?'#2a2a2a':d.kind==='1'?'#4a8ae0':d.kind==='2'?'#e05a4a':d.kind==='3'?'#c08ae0':'#a07a4a';g.fillRect(ox+d.x*cs,oy+d.y*cs,cs,cs);}
    for(const it of s.items)if(!it.taken&&'kqt'.includes(it.k)){g.fillStyle=it.k==='k'?'#5fa8ff':it.k==='q'?'#ff6a5a':'#ffd65a';g.fillRect(ox+it.x*cs-2,oy+it.y*cs-2,4,4);}
    for(const f of s.foes)if(f.seen&&!f.sat){g.fillStyle='#ff5a4a';g.fillRect(ox+f.x*cs-1,oy+f.y*cs-1,2,2);}
    const ob=S.objective(s);if(Math.sin(s.time*6)>0){g.strokeStyle='#ffd65a';g.lineWidth=1.5;g.strokeRect(ox+ob.x*cs-1,oy+ob.y*cs-1,cs+2,cs+2);}
    g.globalAlpha=1;g.save();g.translate(ox+p.x*cs,oy+p.y*cs);g.rotate(p.a);g.fillStyle='#fff';g.beginPath();g.moveTo(5,0);g.lineTo(-3,-3);g.lineTo(-3,3);g.closePath();g.fill();g.restore();}}
  return{view,resize,draw};}
 window.Etapa8Draw={make,TEX:T,ICON};
})();

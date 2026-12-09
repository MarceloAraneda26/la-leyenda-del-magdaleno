/* Etapa 6: dibujo cenital de la ciudad, vehículos, efectos, GPS y minimapa. Arte nativo de canvas, sin imágenes externas. */
(() => {
 'use strict';
 const S=window.Etapa6Sim,{T,W,H}=S,K=S.codes,HALF=.5;
 const hash=(x,y)=>{let h=(x*374761393+y*668265263)^0x5bd1e995;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;};
 const ROOFS=[['#a8563c','#8d4530','#c06a4c'],['#9aa6ab','#7f8b90','#b7c1c4'],['#cfc6b3','#b3aa98','#e1d9c6'],['#b9714b','#9c5c3c','#cd8761'],['#7f8c78','#6a7764','#97a48f']];
 const PAINT=['#c84a3f','#3f74b8','#e0c35a','#5f9b62','#d9d6cf','#7a5aa8'];
 const HAIR={marcelo:'#2b211b',ruzio:'#b4643a',pulga:'#2f241f',tobi:'#1d1a18',pallo:'#5a3d2a'};
 function layer(){const c=document.createElement('canvas');c.width=W*T*HALF;c.height=H*T*HALF;const g=c.getContext('2d');g.scale(HALF,HALF);const tile=(x,y)=>S.tile(x,y);
  g.fillStyle='#4a4f50';g.fillRect(0,0,W*T,H*T);
  // Manzanas: techos por lote, patios interiores y sombras.
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=tile(x,y),px=x*T,py=y*T;
   if(t===K.ROAD){g.fillStyle=(x+y)%2?'#3b3f44':'#3d4146';g.fillRect(px,py,T,T);if(hash(x,y)<.12){g.fillStyle='#34383c';g.fillRect(px+hash(y,x)*24,py+hash(x+3,y)*24,6,3);}}
   else if(t===K.SIDE||t===K.GATE){g.fillStyle='#b5ae9e';g.fillRect(px,py,T,T);g.fillStyle='#a49d8d';g.fillRect(px,py+T-2,T,2);g.fillRect(px+T-2,py,2,T);}
   else if(t===K.ALLEY){g.fillStyle='#8a8478';g.fillRect(px,py,T,T);g.fillStyle='#77716a';if(hash(x,y)<.4)g.fillRect(px+5,py+hash(x,y+9)*26,22,2);}
   else if(t===K.LOT){g.fillStyle='#55595b';g.fillRect(px,py,T,T);}
   else if(t===K.PLAZA){g.fillStyle=(x+y)%2?'#4f8c4a':'#538f4d';g.fillRect(px,py,T,T);}
   else if(t===K.RAIL){g.fillStyle='#6d665b';g.fillRect(px,py,T,T);g.fillStyle='#7d766a';if(hash(x,y)<.5)g.fillRect(px+hash(y,x)*24,py+hash(x+1,y)*24,5,4);}
   else if(t===K.WORKS||t===K.BAR){g.fillStyle='#3d4146';g.fillRect(px,py,T,T);}
   else{g.fillStyle='#6f6a62';g.fillRect(px,py,T,T);}}
  // Techos por lotes de 3 o 4 baldosas dentro de cada manzana.
  for(let y=0;y<H;y+=1)for(let x=0;x<W;x+=1){}
  const blocks=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(tile(x,y)!==K.BLD)continue;if(tile(x-1,y)===K.BLD||tile(x,y-1)===K.BLD)continue;let x1=x,y1=y;while(x1+1<W&&tile(x1+1,y)===K.BLD)x1++;while(y1+1<H&&tile(x,y1+1)===K.BLD)y1++;blocks.push([x,y,x1,y1]);}
  for(const [x0,y0,x1,y1] of blocks){let x=x0;while(x<=x1){const w=Math.min(x1-x+1,2+Math.floor(hash(x,y0)*3));let y=y0;while(y<=y1){const h=Math.min(y1-y+1,2+Math.floor(hash(y,x)*3)),pal=ROOFS[Math.floor(hash(x*7,y*3)*ROOFS.length)],px=x*T,py=y*T,pw=w*T,ph=h*T;
     const court=w>=3&&h>=3&&hash(x,y*5)<.35;g.fillStyle=pal[0];g.fillRect(px+1,py+1,pw-2,ph-2);g.fillStyle=pal[1];
     if(pal===ROOFS[1]){for(let k=4;k<pw;k+=6)g.fillRect(px+k,py+2,1,ph-4);}else if(pal===ROOFS[2]){g.fillRect(px+pw-12,py+6,8,8);g.fillStyle='#3c6c8c';g.fillRect(px+pw-11,py+7,6,6);}else{for(let k=6;k<ph;k+=7)g.fillRect(px+2,py+k,pw-4,2);g.fillStyle=pal[2];g.fillRect(px+2,py+ph/2-1,pw-4,2);}
     if(court){g.fillStyle='#5a7f4c';g.fillRect(px+T,py+T,pw-2*T,ph-2*T);g.fillStyle='#3f6b39';g.beginPath();g.arc(px+pw/2,py+ph/2,Math.min(pw,ph)/2-T+6,0,7);g.fill();}
     g.fillStyle='#00000030';g.fillRect(px+pw-3,py+3,3,ph-3);g.fillRect(px+3,py+ph-3,pw-3,3);y+=h;}x+=w;}}
  // Líneas de calzada: eje central segmentado y pasos de cebra en los cruces.
  g.fillStyle='#e8d36a';for(const r of S.C.AV)for(let x=S.C.ST[0]*T;x<(S.C.ST[S.C.ST.length-1]+4)*T;x+=40){const tx=Math.floor(x/T);if(S.C.ST.some(c=>tx>=c&&tx<=c+3))continue;if(tile(tx,r+1)===K.ROAD)g.fillRect(x,(r+2)*T-2,22,4);}
  for(const c of S.C.ST)for(let y=S.C.AV[0]*T;y<(S.C.AV[S.C.AV.length-1]+4)*T;y+=40){const ty=Math.floor(y/T);if(S.C.AV.some(r=>ty>=r&&ty<=r+3))continue;if(tile(c+1,ty)===K.ROAD)g.fillRect((c+2)*T-2,y,4,22);}
  g.fillStyle='#d9d6c9';for(const r of S.C.AV)for(const c of S.C.ST){for(let k=0;k<4*T;k+=10){if(tile(c-1,r)===K.ROAD){g.fillRect((c-1)*T+6,r*T+k+2,20,5);}if(tile(c+4,r)===K.ROAD)g.fillRect((c+4)*T+6,r*T+k+2,20,5);if(tile(c,r-1)===K.ROAD)g.fillRect(c*T+k+2,(r-1)*T+6,5,20);if(tile(c,r+4)===K.ROAD)g.fillRect(c*T+k+2,(r+4)*T+6,5,20);}}
  // Señales PARE en algunas esquinas.
  for(const r of S.C.AV)for(const c of S.C.ST)if(hash(c,r)<.4){const x=(c-1)*T+8,y=(r-1)*T+8;g.fillStyle='#5b5b5b';g.fillRect(x+5,y+9,2,8);g.fillStyle='#c8322e';g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8;g.lineTo(x+6+Math.cos(a)*7,y+6+Math.sin(a)*7);}g.fill();g.fillStyle='#fff';g.fillRect(x+2,y+5,8,2);}
  // Vía del tren: durmientes y dos rieles a lo ancho de la ciudad; en las calles, paso a nivel con cruces de San Andrés.
  {const y0=S.RAIL_Y*T;g.fillStyle='#5a3f2a';for(let x=0;x<W*T;x+=13)g.fillRect(x,y0+10,7,2*T-20);g.fillStyle='#b9b3a6';g.fillRect(0,y0+19,W*T,3);g.fillRect(0,y0+2*T-22,W*T,3);g.fillStyle='#ece7da';g.fillRect(0,y0+19,W*T,1);g.fillRect(0,y0+2*T-22,W*T,1);
   for(const c of S.C.ST){const cx=c*T;for(const [sx,sy] of [[cx-T+4,y0-T+6],[cx+4*T+6,y0+2*T+4]]){g.fillStyle='#5b5b5b';g.fillRect(sx+9,sy+6,3,18);g.strokeStyle='#f2f0e8';g.lineWidth=4;g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+20,sy+12);g.moveTo(sx+20,sy);g.lineTo(sx,sy+12);g.stroke();g.strokeStyle='#c8322e';g.lineWidth=1.5;g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+20,sy+12);g.moveTo(sx+20,sy);g.lineTo(sx,sy+12);g.stroke();}}}
  // Atajo: rampa de tablones y zanja abierta.
  {const rx=51*T,ry=86*T;g.fillStyle='#a07a48';g.fillRect(rx,ry+2,T,2*T-4);g.fillStyle='#7c5a32';for(let k=0;k<2*T-4;k+=8)g.fillRect(rx,ry+2+k,T,2);g.fillStyle='#d9a05a';g.fillRect(rx+T-5,ry+2,5,2*T-4);
   g.fillStyle='#3a2a1c';g.fillRect(53*T,ry,2*T,2*T);g.fillStyle='#2a1d12';g.fillRect(53*T+6,ry+6,2*T-12,2*T-12);g.fillStyle='#f19a4a';for(let k=0;k<2*T;k+=16){g.fillRect(53*T-4,ry+k,4,8);g.fillRect(55*T,ry+k,4,8);}}
  // Árboles en veredas.
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(tile(x,y)===K.SIDE&&hash(x*3,y*11)<.07){const px=x*T+16,py=y*T+16;g.fillStyle='#00000038';g.beginPath();g.arc(px+4,py+4,13,0,7);g.fill();g.fillStyle='#3d7a3a';g.beginPath();g.arc(px,py,13,0,7);g.fill();g.fillStyle='#5a9a4c';g.beginPath();g.arc(px-4,py-4,7,0,7);g.fill();}
  // Plaza: senderos radiales, fuente circular, palmeras y pérgolas (misma organización que la etapa 7).
  {const cx=71*T,cy=53*T;g.strokeStyle='#d8cfb6';g.lineWidth=22;g.beginPath();g.moveTo(65*T,cy);g.lineTo(77*T,cy);g.moveTo(cx,47*T);g.lineTo(cx,59*T);g.moveTo(65.5*T,47.5*T);g.lineTo(76.5*T,58.5*T);g.moveTo(76.5*T,47.5*T);g.lineTo(65.5*T,58.5*T);g.stroke();
   g.fillStyle='#d8cfb6';g.beginPath();g.arc(cx,cy,92,0,7);g.fill();g.fillStyle='#8f8a7c';g.beginPath();g.arc(cx,cy,64,0,7);g.fill();g.fillStyle='#3a8ec7';g.beginPath();g.arc(cx,cy,56,0,7);g.fill();g.fillStyle='#6fbde3';g.beginPath();g.arc(cx-10,cy-10,30,0,7);g.fill();g.fillStyle='#e6f4f8';g.beginPath();g.arc(cx,cy,8,0,7);g.fill();
   for(const [px,py] of [[67,49],[75,49],[67,57],[75,57],[69,52],[73,54]]){const x=px*T,y=py*T;g.fillStyle='#00000040';g.beginPath();g.arc(x+6,y+6,22,0,7);g.fill();g.fillStyle='#2f6b33';for(let i=0;i<7;i++){const a=i/7*Math.PI*2;g.beginPath();g.ellipse(x+Math.cos(a)*12,y+Math.sin(a)*12,15,5,a,0,7);g.fill();}g.fillStyle='#6e5435';g.beginPath();g.arc(x,y,5,0,7);g.fill();}
   g.fillStyle='#8a6a42';for(const x of [65.6,76.4])for(let y=49;y<58;y+=2.2){g.fillRect(x*T-6,y*T,12,40);}g.fillStyle='#6d5232';for(const x of [65.6,76.4])g.fillRect(x*T-9,49*T,4,9*T);}
  // Estacionamiento: demarcación de espacios.
  g.strokeStyle='#e9e6dc';g.lineWidth=3;for(let x=85;x<=93;x+=2){g.beginPath();g.moveTo(x*T,48.2*T);g.lineTo(x*T,50*T);g.moveTo(x*T,56*T);g.lineTo(x*T,57.8*T);g.stroke();}
  // Obras: vallas, conos y montones de arena.
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(tile(x,y)===K.WORKS){const px=x*T,py=y*T;if(hash(x,y)<.35){g.fillStyle='#c9a868';g.beginPath();g.ellipse(px+16,py+16,14,10,0,0,7);g.fill();}
   if((tile(x-1,y)!==K.WORKS||tile(x+1,y)!==K.WORKS||tile(x,y-1)!==K.WORKS||tile(x,y+1)!==K.WORKS)){g.fillStyle='#f0f0ea';g.fillRect(px+2,py+12,28,8);g.fillStyle='#e0682b';for(let k=0;k<28;k+=8)g.fillRect(px+2+k,py+12,4,8);}
   if(hash(x+1,y)<.3){g.fillStyle='#ea6a24';g.beginPath();g.moveTo(px+16,py+6);g.lineTo(px+22,py+24);g.lineTo(px+10,py+24);g.fill();g.fillStyle='#fff';g.fillRect(px+13,py+15,6,3);}}
  // Vía férrea y estación (referencia ferroviaria declarada como adaptación).
  g.fillStyle='#6b5b47';for(let y=0;y<H*T;y+=12)g.fillRect(1.6*T,y,1.8*T,5);g.fillStyle='#9ea3a6';g.fillRect(2*T,0,3,H*T);g.fillRect(3*T,0,3,H*T);
  g.fillStyle='#a55a3d';g.fillRect(0.1*T,70*T,1.4*T,12*T);g.fillStyle='#8c4a32';for(let y=70;y<82;y+=.5)g.fillRect(0.1*T,y*T,1.4*T,2);
  // Atajo de servicio: rayas de advertencia en la entrada.
  for(const x of [46,59]){g.fillStyle='#e7c64a';for(let k=0;k<64;k+=12)g.fillRect(x*T+4,86*T+k,6,6);}
  for(const [x,y] of [[50,86],[55,86],[70,24],[100,42]]){const vertical=x===50||x===55||x===70||x===100;g.fillStyle='#d8c457';for(let k=0;k<4;k++){if(S.bumps[(y+k)*W+x])g.fillRect(x*T+10,(y+k)*T,12,T);}void vertical;}
  return c;}
 function minimap(){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),img=g.createImageData(W,H);
  const col={[K.BLD]:[60,58,55],[K.ROAD]:[150,150,140],[K.SIDE]:[110,108,100],[K.PLAZA]:[80,140,70],[K.LOT]:[120,120,120],[K.WORKS]:[220,110,40],[K.ALLEY]:[170,150,110],[K.BAR]:[220,60,50],[K.GATE]:[120,120,120],[K.RAIL]:[125,98,72]};
  for(let i=0;i<W*H;i++){const [r,g2,b]=col[S.map[i]]||[0,0,0];img.data.set([r,g2,b,235],i*4);}g.putImageData(img,0,0);return c;}

 // Vehículos vistos desde arriba. El eje x local apunta hacia adelante.
 function vehicle(g,c,t,hero){const air=c.air>0&&c.airMax?Math.sin(Math.PI*(1-c.air/c.airMax)):0;
  if(air){g.fillStyle='#00000055';g.beginPath();g.ellipse(c.x+air*16,c.y+air*20,30,16,c.a,0,7);g.fill();}
  g.save();g.translate(c.x,c.y);g.rotate(c.a);if(air)g.scale(1+air*.38,1+air*.38);const k=c.kind,L=k==='metal'?62:k==='reparto'?58:k==='player'?54:k==='cuico'?56:k==='pokemon'?44:k==='oscuro'?52:46,Wd=k==='metal'?32:k==='reparto'?30:k==='player'?28:k==='pokemon'?24:26;
  g.fillStyle='#00000048';g.fillRect(-L/2+4,-Wd/2+5,L,Wd);
  if(k==='pokemon'){const glow=.45+.25*Math.sin(t*9);g.fillStyle=`rgba(${Math.sin(t*3)>0?'95,255,180':'255,90,220'},${glow})`;g.beginPath();g.ellipse(0,0,L/2+9,Wd/2+9,0,0,7);g.fill();}
  const body={player:'#e6dbb6',reparto:'#f1f1ec',cuico:'#1e2328',metal:'#18181b',pokemon:'#b7e34a',oscuro:'#0d0e10',civil:PAINT[c.paint||0]}[k];
  g.fillStyle='#151515';for(const sx of [-L/2+9,L/2-11])for(const sy of [-Wd/2-2,Wd/2-3])g.fillRect(sx,sy,9,5);
  g.fillStyle=body;g.fillRect(-L/2,-Wd/2,L,Wd);g.fillStyle='#00000030';g.fillRect(-L/2,Wd/2-4,L,4);
  if(k==='player'){g.fillStyle='#6fa7c8';g.fillRect(-L/2,-Wd/2+4,L,3);g.fillRect(-L/2,Wd/2-7,L,3);g.fillStyle='#2c3a44';g.fillRect(L/2-15,-Wd/2+3,8,Wd-6);g.fillStyle='#d5c89f';g.fillRect(-L/2+6,-Wd/2+3,L-24,Wd-6);
   const heads=[hero,'cote','x','x','x','x'];g.fillStyle=HAIR[hero]||'#222';g.beginPath();g.arc(L/2-11,-5,4,0,7);g.fill();g.fillStyle='#2b201a';g.beginPath();g.arc(L/2-11,5,4,0,7);g.fill();void heads;
   g.fillStyle='#8c7a50';g.fillRect(-L/2+10,-6,16,12);g.strokeStyle='#5e5132';g.lineWidth=1;g.strokeRect(-L/2+10,-6,16,12);g.strokeStyle='#5e5132';g.beginPath();g.moveTo(-L/2+8,-Wd/2+3);g.lineTo(-L/2+8,Wd/2-3);g.stroke();}
  else if(k==='reparto'){g.fillStyle='#2c3a44';g.fillRect(L/2-14,-Wd/2+3,8,Wd-6);g.fillStyle='#e2e2dc';g.fillRect(-L/2+3,-Wd/2+3,L-20,Wd-6);g.fillStyle='#7a3c8c';for(const [x,y] of [[-L/2+6,0],[-L/2+9,-3],[-L/2+9,3],[-L/2+12,0],[-L/2+12,-6],[-L/2+12,6]]){g.beginPath();g.arc(x,y,2.6,0,7);g.fill();}g.fillStyle='#3b8a3d';g.fillRect(-L/2+14,-1,4,2);}
  else if(k==='cuico'){g.fillStyle='#9aa3ab';g.fillRect(-L/2+2,-Wd/2,L-4,2);g.fillRect(-L/2+2,Wd/2-2,L-4,2);g.fillStyle='#2c3a44';g.fillRect(L/2-20,-Wd/2+3,9,Wd-6);g.fillRect(-L/2+6,-Wd/2+4,7,Wd-8);g.fillStyle='#384149';g.fillRect(-6,-6,12,12);}
  else if(k==='metal'){g.fillStyle='#e8622a';for(const sy of [-Wd/2,Wd/2-4]){g.beginPath();g.moveTo(-10,sy);g.lineTo(8,sy);g.lineTo(-2,sy+(sy<0?6:-2));g.lineTo(14,sy+(sy<0?2:2));g.lineTo(-14,sy+(sy<0?4:0));g.fill();}
   g.fillStyle='#2c3a44';g.fillRect(L/2-13,-Wd/2+3,7,Wd-6);if(!c.ampGone){const w=Math.sin(t*9)*.08;g.save();g.translate(-6,0);g.rotate(w);g.fillStyle='#4b4b4f';g.fillRect(-12,-10,24,20);g.fillStyle='#2a2a2c';g.beginPath();g.arc(0,0,7,0,7);g.fill();g.fillStyle='#777';g.beginPath();g.arc(0,0,3,0,7);g.fill();g.strokeStyle='#c9b46a';g.lineWidth=1.5;g.beginPath();g.moveTo(-14,-4);g.lineTo(14,4);g.stroke();g.restore();}}
  else if(k==='pokemon'){g.fillStyle='#e04fc4';g.fillRect(-L/2,-Wd/2,6,Wd);g.fillStyle='#2c3a44';g.fillRect(L/2-14,-Wd/2+3,7,Wd-6);g.fillStyle='#2b2b2b';g.fillRect(-L/2-3,-Wd/2,3,Wd);}
  else if(k==='oscuro'){g.fillStyle='#22262a';g.fillRect(L/2-17,-Wd/2+3,9,Wd-6);g.fillStyle='#e9e5da';g.beginPath();g.ellipse(L/2-12,-4,3.5,4.5,0,0,7);g.fill();g.fillStyle='#111';g.fillRect(L/2-13,-6,1.5,1.5);g.fillRect(L/2-13,-3,1.5,1.5);}
  else{g.fillStyle='#2c3a44';g.fillRect(L/2-14,-Wd/2+3,7,Wd-6);g.fillRect(-L/2+5,-Wd/2+4,6,Wd-8);g.fillStyle='#ffffff30';g.fillRect(-6,-Wd/2+3,12,Wd-6);}
  // Luces: delanteras y de freno.
  const braking=c.brakeLight||c.state==='warn'||c.state==='check'||c.state==='block';g.fillStyle='#fff6c8';g.fillRect(L/2-2,-Wd/2+2,2,5);g.fillRect(L/2-2,Wd/2-7,2,5);g.fillStyle=braking?'#ff3a2a':'#8a1e18';g.fillRect(-L/2,-Wd/2+2,2,5);g.fillRect(-L/2,Wd/2-7,2,5);
  if(c.stun>0){g.rotate(-c.a);for(let i=0;i<3;i++){const a=t*6+i*2.1;g.fillStyle='#ffe26a';g.fillText('★',Math.cos(a)*16-5,Math.sin(a)*8-26);}}
  g.restore();}

 function make(canvas){const g=canvas.getContext('2d'),view={w:960,h:540,dpr:1,zoom:1,cx:0,cy:0,shake:0,ready:false},static_=layer(),mini=minimap();let images=null;
  function resize(){const box=canvas.parentElement.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);view.dpr=dpr;view.w=Math.max(1,box.width);view.h=Math.max(1,box.height);canvas.width=Math.round(view.w*dpr);canvas.height=Math.round(view.h*dpr);
   // Escala según el espacio visible: al menos 600 x 400 px de ciudad, sin achicar el furgón por debajo de unos 30 px.
   view.zoom=S.clamp(Math.min(view.w/600,view.h/400),.52,1.6);}
  function draw(s,dt,mode,extra={}){images=extra.images||images;const t=s.time;g.setTransform(view.dpr,0,0,view.dpr,0,0);g.imageSmoothingEnabled=false;
   const p=s.player;let lx=p.x+p.vx*.45,ly=p.y+p.vy*.45;
   // Encuadre de un momento (el tren que pasa detrás): la cámara se corre hacia ese punto sin soltar al furgón.
   if(extra.focus){const w=extra.focus.w??.6;lx+=(extra.focus.x-lx)*w;ly+=(extra.focus.y-ly)*w;}if(!view.ready){view.cx=lx;view.cy=ly;view.ready=true;}const k=Math.min(1,dt*3.2);view.cx+=(lx-view.cx)*k;view.cy+=(ly-view.cy)*k;
   if(s.events.includes('hit'))view.shake=Math.min(8,view.shake+4);if(extra.shake)view.shake=Math.min(12,view.shake+extra.shake);view.shake=Math.max(0,view.shake-dt*20);const reduce=extra.reduceMotion;
   const z=view.zoom,ox=view.w/2-view.cx*z+(reduce?0:(Math.random()-.5)*view.shake),oy=view.h/2-view.cy*z+(reduce?0:(Math.random()-.5)*view.shake);
   g.fillStyle='#3b3a37';g.fillRect(0,0,view.w,view.h);g.setTransform(view.dpr*z,0,0,view.dpr*z,ox*view.dpr,oy*view.dpr);
   g.drawImage(static_,0,0,W*T,H*T);
   // Barrera, portón y espacio marcado.
   if(!s.barrierOpen){g.fillStyle='#e9e7df';g.fillRect(78*T,57.4*T,4*T,10);g.fillStyle='#d1342c';for(let x=0;x<4*T;x+=20)g.fillRect(78*T+x,57.4*T,10,10);g.fillStyle='#555';g.fillRect(77.6*T,57*T,10,24);}
   else{g.fillStyle='#e9e7df';g.save();g.translate(77.8*T,57.5*T);g.rotate(-1.35);g.fillRect(0,0,4*T,8);g.fillStyle='#d1342c';for(let x=0;x<4*T;x+=20)g.fillRect(x,0,10,8);g.restore();}
   if(s.gateClosed){g.fillStyle='#c9c4b5';g.fillRect(83*T+8,51*T,10,4*T);g.fillStyle='#8a8577';for(let y=0;y<4*T;y+=12)g.fillRect(83*T+8,51*T+y,10,3);}
   const B=S.C.bay,pulse=.5+.5*Math.sin(t*5);g.strokeStyle=s.phase===1?`rgba(255,214,90,${.55+pulse*.45})`:'#e9e6dc80';g.lineWidth=4;g.strokeRect(B.x0+4,B.y0+4,B.x1-B.x0-8,B.y1-B.y0-8);
   g.fillStyle='#ffd65a';g.font='bold 22px system-ui';g.textAlign='center';if(s.phase===1)g.fillText('P',(B.x0+B.x1)/2,(B.y0+B.y1)/2+8);
   // Letreros (adaptación: no identifican locales reales).
   sign(g,S.C.bakery.x,S.C.bakery.y-6,'PANADERÍA','#f3e3b5','#6b3d22');sign(g,11.5*T,88*T,'BODEGA · ÚLTIMA ENTREGA','#e8e0c8','#5a2d63');sign(g,51*T,85.2*T,'ENTRADA DE SERVICIO','#efd36a','#3d3424');
   sign(g,51*T,41.2*T,'CALLE EN OBRAS','#f19a4a','#2c2420');sign(g,89*T,46.6*T,'ESTACIONAMIENTO','#d9e8f2','#24465c');sign(g,71*T,45.6*T,'PLAZA DE PARRAL','#d6edc9','#2e5a2b');sign(g,1*T,69.4*T,'ESTACIÓN','#efe4cf','#5c3420');
   for(const o of s.obstacles){if(o.kind==='cono'){g.fillStyle='#00000040';g.beginPath();g.arc(o.x+2,o.y+3,8,0,7);g.fill();g.fillStyle='#ef6a22';g.beginPath();g.arc(o.x,o.y,8,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(o.x,o.y,4,0,7);g.fill();}
    else{g.save();g.translate(o.x,o.y);g.rotate(.4);g.fillStyle='#00000040';g.fillRect(-12,-9,26,22);g.fillStyle='#4b4b4f';g.fillRect(-13,-11,26,22);g.fillStyle='#2a2a2c';g.beginPath();g.arc(0,0,7,0,7);g.fill();g.restore();}}
   // Marcas de objetivo y GPS.
   const goalTile=S.goal(s);if(s.phase===0&&!s.arrived){const v=s.van;g.strokeStyle='#ffd65a';g.lineWidth=3;g.beginPath();g.arc(v.x,v.y,40+pulse*6,0,7);g.stroke();}
   if(s.rail)railDraw(g,s,t);
   for(const c of s.cars)vehicle(g,c,t,s.hero);vehicle(g,s.van,t,s.hero);if(s.dark)vehicle(g,{...s.dark,kind:'oscuro'},t,s.hero);
   if(s.integrity<40&&!reduce){for(let i=0;i<3;i++){const a=(t*1.3+i*.33)%1;g.fillStyle=`rgba(200,200,200,${.45*(1-a)})`;g.beginPath();g.arc(p.x-Math.cos(p.a)*26+Math.sin(t+i)*4,p.y-Math.sin(p.a)*26-a*30,6+a*10,0,7);g.fill();}}
   vehicle(g,p,t,s.hero);
   for(const f of s.fx){const a=f.t/f.life;g.strokeStyle=`rgba(255,220,90,${1-a})`;g.lineWidth=2;for(let i=0;i<6;i++){const ang=i*1.05+f.x;g.beginPath();g.moveTo(f.x+Math.cos(ang)*a*8,f.y+Math.sin(ang)*a*8);g.lineTo(f.x+Math.cos(ang)*(6+a*20),f.y+Math.sin(ang)*(6+a*20));g.stroke();}}
   for(const c of s.cars){if(c.state==='honk')bubble(g,c.x,c.y-34,'PIIII','#fff3a8');if(c.state==='warn')bubble(g,c.x,c.y-30,'!','#ff8a7a');}
   if(extra.coteRing>0){const a=1-extra.coteRing;g.strokeStyle=`rgba(255,130,150,${extra.coteRing})`;g.lineWidth=6;g.beginPath();g.arc(p.x,p.y,40+a*S.C.coteRadius,0,7);g.stroke();}
   if(mode==='play'){const gp=S.gpsTarget(s);if(gp){const a=Math.atan2(gp.y-p.y,gp.x-p.x),r=58;g.save();g.translate(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r);g.rotate(a);g.fillStyle='#ffd65ad8';g.strokeStyle='#3d2e08';g.lineWidth=2;g.beginPath();g.moveTo(14,0);g.lineTo(-8,-10);g.lineTo(-3,0);g.lineTo(-8,10);g.closePath();g.fill();g.stroke();g.restore();}}
   g.setTransform(view.dpr,0,0,view.dpr,0,0);
   if(extra.banner&&extra.banner.left>0){const b=extra.banner,a=Math.min(1,b.left*3),sz=Math.min(64,view.w/9)*(1+(1-a)*.2);g.save();g.globalAlpha=a;g.font=`900 ${sz}px system-ui,sans-serif`;g.textAlign='center';g.lineWidth=8;g.strokeStyle='#1d1206';g.strokeText(b.text,view.w/2,view.h*.3);g.fillStyle='#ffd65a';g.fillText(b.text,view.w/2,view.h*.3);g.restore();}
   // Minimapa.
   if(mode==='play'||mode==='paused'){const mw=view.w<520?92:132,mh=mw*H/W,mx=view.w-mw-10,my=10;g.globalAlpha=.9;g.fillStyle='#0b1a1c';g.fillRect(mx-3,my-3,mw+6,mh+6);g.drawImage(mini,mx,my,mw,mh);g.globalAlpha=1;const sx=mw/(W*T),sy=mh/(H*T);
    const dot=(x,y,c,r=3)=>{g.fillStyle=c;g.fillRect(mx+x*sx-r,my+y*sy-r,r*2,r*2);};for(const c of s.cars)if(c.kind!=='civil')dot(c.x,c.y,'#ff5a4a',2);dot(goalTile[0]*T,goalTile[1]*T,'#ffd65a',3);if(s.phase===0)dot(s.van.x,s.van.y,'#c58bff',3);dot(p.x,p.y,'#ffffff',3);}
   if(mode==='title'||mode==='loading'){g.fillStyle='#061b23a0';g.fillRect(0,0,view.w,view.h);}}
  // Paso a nivel: barreras (arriba o abajo), luces que parpadean y el tren cuando pasa.
 function railDraw(g,s,t){const R=s.rail,y0=S.RAIL_Y*T,K=S.C.rail,warn=R.state==='warn'||R.state==='closed',down=R.state==='closed'?1:R.state==='warn'?Math.max(0,Math.min(1,(R.t-(K.warn-1.2))/1.2)):0;
  for(const c of S.C.ST){const cx=c*T;for(const [px,py,dir] of [[cx-6,y0-12,1],[cx+4*T+6,y0+2*T+12,-1]]){
    g.fillStyle='#3d3d40';g.fillRect(px-4,py-4,8,8);const on=warn&&Math.floor(t*4)%2===0;g.fillStyle=on?'#ff3b2f':'#5a2622';g.beginPath();g.arc(px,py,4,0,7);g.fill();if(on){g.fillStyle='rgba(255,60,40,.25)';g.beginPath();g.arc(px,py,14,0,7);g.fill();}
    g.save();g.translate(px,py);g.rotate(dir>0?-(1-down)*1.45:Math.PI+(1-down)*1.45);const len=4*T+4;g.fillStyle='#f2f0e8';g.fillRect(0,-3,len,6);g.fillStyle='#d1342c';for(let x=6;x<len;x+=24)g.fillRect(x,-3,12,6);g.restore();}}
  if(R.state==='closed'){const L=K.loco,C=K.car;let x=R.x;const yy=y0+T-22;
   g.fillStyle='#00000040';g.fillRect(x-L-K.cars*C+6,yy+6,L+K.cars*C,44);
   for(let i=K.cars-1;i>=0;i--){const wx=x-L-(i+1)*C;g.fillStyle='#8f989e';g.fillRect(wx+4,yy,C-8,44);g.fillStyle='#6d767c';g.fillRect(wx+4,yy+19,C-8,6);g.fillStyle='#bfe0ef';for(let k=10;k<C-14;k+=14)g.fillRect(wx+k,yy+5,8,10);g.fillStyle='#2b2b2e';g.fillRect(wx,yy+20,4,4);}
   g.fillStyle='#24507a';g.fillRect(x-L,yy-2,L,48);g.fillStyle='#f2c230';g.fillRect(x-L,yy+18,L,8);g.fillStyle='#1b2b3a';g.fillRect(x-20,yy+4,14,36);g.fillStyle='#fff6c0';g.fillRect(x-4,yy+4,4,8);g.fillRect(x-4,yy+32,4,8);
   g.fillStyle='rgba(255,246,190,.18)';g.beginPath();g.moveTo(x,yy+6);g.lineTo(x+150,yy-30);g.lineTo(x+150,yy+74);g.lineTo(x,yy+38);g.fill();}}
 function bubble(g,x,y,text,color){g.font='bold 13px system-ui';const w=g.measureText(text).width+12;g.fillStyle='#1c1c1c';g.fillRect(x-w/2-1,y-11,w+2,20);g.fillStyle=color;g.fillRect(x-w/2,y-10,w,18);g.fillStyle='#1c1c1c';g.textAlign='center';g.fillText(text,x,y+4);}
  function sign(g,x,y,text,bg,fg){g.font='bold 15px system-ui';const w=g.measureText(text).width+14;g.fillStyle='#00000050';g.fillRect(x-w/2+3,y-12,w,22);g.fillStyle=bg;g.fillRect(x-w/2,y-15,w,22);g.fillStyle=fg;g.textAlign='center';g.fillText(text,x,y+1);}
  return{view,resize,draw};}
 window.Etapa6Draw={make,vehicle};
})();

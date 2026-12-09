/* Piezas del escenario de la plaza, basadas en las dos fotos de referencia:
 * palmeras canarias, árboles, pérgolas de madera con bases claras, faroles, bancas,
 * baranda blanca de la fuente y entorno urbano (vereda, calle, autos y fachadas genéricas).
 * Las piezas fijas se dibujan una vez en lienzos auxiliares y luego se copian escaladas. */
(() => {
 'use strict';
 const RES=2,DEPTH=.64;
 function rng(seed){let a=(seed*2654435761)>>>0||1;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
 function sprite(w,h,ox,oy,paint){const c=document.createElement('canvas');c.width=Math.ceil(w*RES);c.height=Math.ceil(h*RES);const x=c.getContext('2d');x.scale(RES,RES);x.translate(ox,oy);paint(x);return{c,w,h,ox,oy};}
 const fillPoly=(x,pts,col)=>{x.fillStyle=col;x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fill();};
 const rect=(x,a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h);};
 const circle=(x,a,b,r,col)=>{x.fillStyle=col;x.beginPath();x.arc(a,b,r,0,Math.PI*2);x.fill();};
 // Punto de una pieza: desplazamiento horizontal, profundidad (achatada como el suelo) y altura.
 const P=(dx,dy,h)=>[dx,dy*DEPTH-h];

 // Palmera canaria: tronco grueso con escamas en rombo, piña de bases de hojas y corona de hojas arqueadas.
 function palmTrunk(seed,height){const r=rng(seed),lean=(r()-.5)*12,N=30;
  const half=t=>7+5.5*Math.pow(1-t,3)+.6*Math.sin(t*11+seed);
  return{lean,height,s:sprite(64,height+16,32,height+6,x=>{
   const pts=[];for(let i=0;i<=N;i++){const t=i/N;pts.push([lean*t*t-half(t),-height*t]);}for(let i=N;i>=0;i--){const t=i/N;pts.push([lean*t*t+half(t),-height*t]);}
   fillPoly(x,pts,'#7d6d57');x.save();x.clip();
   for(let y=0;y<height;y+=2){const t=y/height,c=lean*t*t,w=half(t);rect(x,c-w,-y-2,w*.55,2,'#998a6e');rect(x,c+w*.3,-y-2,w*.75,2,'#5f5241');}
   for(let j=0;j*6<height;j++){const t=j*6/height,c=lean*t*t;for(let k=-3;k<=3;k++){const cx=c+(k+(j%2)*.5)*6,cy=-j*6;fillPoly(x,[[cx,cy-2.6],[cx+2.8,cy],[cx,cy+2.6],[cx-2.8,cy]],'rgba(58,46,34,.5)');}}
   x.restore();fillPoly(x,[[-16,0],[16,0],[11,-6],[-11,-6]],'rgba(70,58,44,.55)');})};}
 // Cada hoja es una lámina dentada y tupida (como las palmas de la foto), no un trazo suelto.
 function palmCrown(seed){const r=rng(seed*7+3),fronds=[],N=32;
  for(let i=0;i<N;i++){const a=i/N*Math.PI*2+r()*.2,e=[1.15,.7,.32,.05][i%4]+(r()-.5)*.22,L=52+r()*16;fronds.push({a,e,L,depth:Math.sin(a)});}
  fronds.sort((p,q)=>p.depth-q.depth);
  const frond=(x,f)=>{const pts=[],n=16;for(let i=0;i<=n;i++){const t=i/n,h=f.L*Math.cos(f.e)*t;pts.push([Math.cos(f.a)*h,Math.sin(f.a)*h*.45-f.L*Math.sin(f.e)*t+f.L*.58*t*t]);}
   const shade=f.depth<-.3?0:f.depth<.35?1:2,cols=[['#1d3a1c','#2b4f25','#3f6431'],['#264a22','#3a652d','#5b8a3c'],['#2f5826','#4a7a34','#79a64a']][shade];
   const left=[],right=[];for(let i=0;i<=n;i++){const [px,py]=pts[i],[qx,qy]=pts[Math.max(0,i-1)],[nx,ny]=pts[Math.min(n,i+1)],dx=nx-qx,dy=ny-qy,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,t=i/n,
    w=(10*Math.sin(Math.PI*Math.min(1,t*1.08))*(1-.3*t)+.6)*(i%2?1:.62);left.push([px-uy*w,py+ux*w+w*.35]);right.push([px+uy*w,py-ux*w+w*.35]);}
   fillPoly(x,[...left,...[...right].reverse()],cols[0]);
   x.lineCap='round';x.lineWidth=2.2;for(let i=2;i<n;i++){const [px,py]=pts[i];x.strokeStyle=cols[1+(i%2)*(shade?1:0)];
    for(const side of[left,right]){const [ax,ay]=side[i];x.beginPath();x.moveTo(px,py);x.lineTo(px+(ax-px)*.85,py+(ay-py)*.85);x.stroke();}}
   x.strokeStyle=shade?'#86a050':'#4f6a34';x.lineWidth=1.3;x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke();};
  return sprite(200,170,100,92,x=>{x.fillStyle='#1f3b1d';x.beginPath();x.ellipse(0,4,30,16,0,0,Math.PI*2);x.fill();fronds.filter(f=>f.depth<0).forEach(f=>frond(x,f));
   x.fillStyle='#8a6a3f';x.beginPath();x.ellipse(0,5,13,11,0,0,Math.PI*2);x.fill();
   for(let i=0;i<9;i++){const a=i/9*Math.PI*2;fillPoly(x,[[Math.cos(a)*4,4+Math.sin(a)*3],[Math.cos(a)*13,6+Math.sin(a)*9],[Math.cos(a+.3)*11,4+Math.sin(a+.3)*8]],i%2?'#a58350':'#6f5432');}
   fronds.filter(f=>f.depth>=0).forEach(f=>frond(x,f));});}

 // Árbol de hojas: copa de grumos con sombra, tono medio y brillo hacia el sol (arriba a la izquierda).
 const LEAVES=[['#203c27','#325b35','#4a7a42','#6d9c53'],['#27462a','#3d6b33','#5e9140','#8bb755'],['#1d3a2d','#2e5638','#447147','#62905a']];
 function treeSprite(seed){const r=rng(seed*13+5),pal=LEAVES[seed%3];
  return sprite(160,196,80,184,x=>{
   fillPoly(x,[[-6,0],[6,0],[4,-72],[-4,-72]],'#5c4b38');rect(x,-4,-72,3,72,'#7a6549');
   x.strokeStyle='#5c4b38';x.lineWidth=4;x.beginPath();x.moveTo(0,-58);x.lineTo(-20,-92);x.moveTo(1,-64);x.lineTo(19,-98);x.stroke();
   const clumps=[];for(let i=0;i<20;i++){const a=r()*Math.PI*2,d=Math.sqrt(r());clumps.push({x:Math.cos(a)*d*46,y:-110+Math.sin(a)*d*36,r:13+r()*9});}
   clumps.forEach(c=>circle(x,c.x,c.y,c.r+2,pal[0]));clumps.forEach(c=>circle(x,c.x,c.y,c.r,pal[1]));
   clumps.forEach(c=>circle(x,c.x-2,c.y-3,c.r*.74,pal[2]));clumps.filter(c=>c.x+(c.y+110)*1.2<10).forEach(c=>circle(x,c.x-4,c.y-6,c.r*.42,pal[3]));
   for(let i=0;i<3;i++)circle(x,(r()-.5)*60,-90+r()*14,2+r()*1.5,pal[0]);});}
 // Conífera oscura, como la que se ve en la toma aérea.
 function pineSprite(){return sprite(130,236,65,228,x=>{rect(x,-3,-200,6,200,'#4f3f30');
  for(let j=0;j<10;j++){const y=-46-j*17,w=58*(1-j/11)+6;fillPoly(x,[[-w,y+9],[-w*.55,y-3],[0,y-9],[w*.55,y-3],[w,y+9],[w*.5,y+3],[0,y],[-w*.5,y+3]],j%2?'#1f3a2a':'#24422e');
   x.strokeStyle='#3c6544';x.lineWidth=1.5;x.beginPath();x.moveTo(-w*.6,y-2);x.lineTo(0,y-8);x.lineTo(w*.5,y-3);x.stroke();}
  fillPoly(x,[[-5,-210],[0,-226],[5,-210]],'#24422e');});}

 // Pérgola: cuatro pilares de madera sobre bases claras, dos vigas laterales y tablas cruzadas encima, con las puntas salidas.
 function pergolaSprite(){return sprite(128,160,64,128,x=>{const box=(x0,x1,d0,d1,h,top,front)=>{fillPoly(x,[P(x0,d0,h),P(x1,d0,h),P(x1,d1,h),P(x0,d1,h)],top);fillPoly(x,[P(x0,d1,h),P(x1,d1,h),P(x1,d1,0),P(x0,d1,0)],front);rect(x,x0,d1*DEPTH-1,x1-x0,1.5,'#958c70');};
  const post=(dx,dy)=>{const [a,b]=P(dx,dy,92),[,c]=P(dx,dy,12);rect(x,a-5,b,10,c-b,'#5a3e26');rect(x,a-5,b,4,c-b,'#80593a');rect(x,a+3,b,2,c-b,'#45301d');};
  const base=(dx,dy)=>box(dx-11,dx+11,dy-10,dy+10,12,'#ece5cf','#cbc1a4');
  base(-32,-26);base(32,-26);post(-32,-26);post(32,-26);
  // Vigas a lo largo de la profundidad, sobre los pilares.
  for(const s of[-1,1]){fillPoly(x,[P(s*32-3.5,-42,96),P(s*32+3.5,-42,96),P(s*32+3.5,42,96),P(s*32-3.5,42,96)],'#5f4127');const [a,b]=P(s*32,42,96);rect(x,a-3.5,b,7,6,'#4a321e');}
  base(-32,26);base(32,26);post(-32,26);post(32,26);
  // Tablas cruzadas: cara superior clara y canto oscuro.
  for(let i=0;i<9;i++){const dy=-36+i*9,[a,b]=P(-52,dy,100);rect(x,a,b,104,1.8,'#a77c4d');rect(x,a,b+1.8,104,1.3,'#553a22');rect(x,a,b,2.5,3.1,'#4a321e');rect(x,a+101.5,b,2.5,3.1,'#4a321e');}});}
 // Farol de la plaza, con poste oscuro y linterna clara.
 function lampSprite(){return sprite(30,146,15,138,x=>{fillPoly(x,[[-6,0],[6,0],[4,-12],[-4,-12]],'#353c3f');rect(x,-2,-114,4,104,'#465054');rect(x,-2,-114,1.4,104,'#7d888c');
  fillPoly(x,[[-7,-117],[7,-117],[5,-121],[-5,-121]],'#353c3f');rect(x,-4.5,-131,9,13,'#f3e9c0');rect(x,-4.5,-131,2,13,'#fff8de');fillPoly(x,[[-8,-131],[8,-131],[0,-138]],'#353c3f');});}
 // Auto genérico estacionado, visto de lado.
 function carSprite(col){return sprite(66,34,33,30,x=>{fillPoly(x,[[-29,-5],[-29,-14],[-24,-17],[-14,-18],[-8,-27],[12,-27],[19,-18],[28,-16],[29,-5]],col);
  fillPoly(x,[[-12,-18],[-7,-25],[0,-25],[0,-18]],'#a7c7d3');fillPoly(x,[[2,-18],[2,-25],[11,-25],[16,-18]],'#a7c7d3');rect(x,-29,-10,58,2,'rgba(0,0,0,.18)');
  rect(x,27,-15,2,3,'#f3e2a0');rect(x,-29,-15,2,3,'#c9473f');for(const w of[-17,17]){circle(x,w,-5,5.5,'#1d2022');circle(x,w,-5,2.3,'#9aa1a4');}});}
 // Fachada genérica de la calle norte: muro, ventanas, puerta y a veces un toldo. Sin nombres ni marcas.
 const WALLS=['#e4d6b4','#b8ccd4','#cf8d72','#ebe7dc','#c6d2a4','#d9b98d'];
 function facadeSprite(w,h,seed){const r=rng(seed*31+9),wall=WALLS[seed%WALLS.length];
  return sprite(w,h+40,0,h+36,x=>{fillPoly(x,[[0,-h],[w,-h],[w,-h-34],[0,-h-34]],'#8f8a84');rect(x,0,-h-3,w,3,'#6f6a64');rect(x,0,-h,w,h,wall);rect(x,0,-10,w,10,'rgba(60,50,40,.28)');
   const floors=Math.max(1,Math.floor((h-34)/34));for(let f=0;f<floors;f++)for(let wx=14;wx+14<w;wx+=30){const y=-h+12+f*34;rect(x,wx,y,14,17,'#56707f');rect(x,wx,y,14,2,'#f2efe6');rect(x,wx+6,y,2,17,'#e8e3d6');}
   const door=14+Math.floor(r()*(w-50));rect(x,door,-30,18,30,'#5a4532');rect(x,door+2,-28,14,10,'#7f9aa6');
   if(r()<.6){const shop=door>w/2?10:door+30,sw=Math.min(w-shop-10,60);rect(x,shop,-28,sw,20,'#6f8a96');const cols=r()<.5?['#c9473f','#f2ead7']:['#3f7a5a','#f2ead7'];for(let i=0;i*10<sw;i++)fillPoly(x,[[shop+i*10,-36],[shop+i*10+10,-36],[shop+i*10+11,-29],[shop+i*10-1,-29]],cols[i%2]);}});}

 function make(g,project,view){
  const palms=[0,1,2,3,4,5].map(i=>({trunk:palmTrunk(i+1,[150,166,142,158,170,146][i]),crown:palmCrown(i+1)}));
  const trees=[0,1,2].map(treeSprite),pine=pineSprite(),pergola=pergolaSprite(),lamp=lampSprite(),cars=['#b23b34','#3c5f8c','#d9d4c8','#4b4f52','#c99a36'].map(carSprite);
  const blit=(s,x,y,k,flip=1)=>{if(flip<0){g.save();g.translate(x,y);g.scale(-1,1);g.drawImage(s.c,-s.ox*k,-s.oy*k,s.w*k,s.h*k);g.restore();}else g.drawImage(s.c,x-s.ox*k,y-s.oy*k,s.w*k,s.h*k);};
  const facades=[];{const r=rng(77);let x=-340,i=0;while(x<1460){const w=150+Math.floor(r()*90),h=74+Math.floor(r()*56);facades.push({x,w,h,s:facadeSprite(w,h,i++)});x+=w+6;}}
  function palm(x,y,t,fade,i){const P=palms[i%palms.length],p=project(x,y),k=view.zoom;g.save();g.globalAlpha=fade;g.imageSmoothingEnabled=true;blit(P.trunk.s,p.x,p.y,k);
   g.translate(p.x+P.trunk.lean*k,p.y-P.trunk.height*k);g.rotate(Math.sin(t*.65+i*1.7)*.018);blit(P.crown,0,0,k);g.restore();}
  function tree(x,y,seed,fade,kind){const p=project(x,y);g.save();g.globalAlpha=fade;g.imageSmoothingEnabled=true;blit(kind==='pino'?pine:trees[seed%3],p.x,p.y,view.zoom,seed%2?-1:1);g.restore();}
  function pergolaAt(x,y,fade){const p=project(x,y);g.save();g.globalAlpha=fade;g.imageSmoothingEnabled=true;blit(pergola,p.x,p.y,view.zoom);g.restore();}
  function lampAt(x,y){const p=project(x,y);g.save();g.imageSmoothingEnabled=true;blit(lamp,p.x,p.y,view.zoom);g.restore();}
  function car(x,y,i,flip){const p=project(x,y);g.save();g.imageSmoothingEnabled=true;blit(cars[i%cars.length],p.x,p.y,view.zoom,flip);g.restore();}
  function facade(f,y){const p=project(f.x,y);g.save();g.imageSmoothingEnabled=true;g.drawImage(f.s.c,p.x,p.y-f.s.oy*view.zoom,f.s.w*view.zoom,f.s.h*view.zoom);g.restore();}
  // Banca oscura de tablas con patas de fierro, como en la foto del acceso.
  function bench(x,y){const p=project(x,y),k=view.zoom;g.save();g.translate(p.x,p.y);g.scale(k,k);
   const R=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(a,b,w,h);};
   R(-23,-28,3,18,'#222628');R(20,-28,3,18,'#222628');R(-25,-27,50,3.5,'#5d4531');R(-25,-22,50,3.5,'#4f3a29');
   R(-27,-12,54,3.5,'#71553a');R(-27,-8.5,54,2.5,'#5a4330');R(-24,-7,3,8,'#222628');R(21,-7,3,8,'#222628');g.restore();}
  // Baranda blanca alrededor de la fuente, en tramos para que se ordene con los luchadores.
  function railSegment(cx,cy,r,i,n){const a0=i/n*Math.PI*2,a1=(i+1)/n*Math.PI*2,k=view.zoom,h=12*k,p0=project(cx+Math.cos(a0)*r,cy+Math.sin(a0)*r),p1=project(cx+Math.cos(a1)*r,cy+Math.sin(a1)*r),back=Math.sin((a0+a1)/2)<0;
   g.fillStyle=back?'#d3ccb8':'#ebe6d6';g.beginPath();g.moveTo(p0.x,p0.y);g.lineTo(p1.x,p1.y);g.lineTo(p1.x,p1.y-h);g.lineTo(p0.x,p0.y-h);g.closePath();g.fill();
   g.fillStyle=back?'#b2aa94':'#c2baa4';for(let j=1;j<4;j++){const t=j/4,xx=p0.x+(p1.x-p0.x)*t,yy=p0.y+(p1.y-p0.y)*t;g.fillRect(xx-.8*k,yy-h+3*k,1.6*k,h-5*k);}
   g.strokeStyle='#f8f5ea';g.lineWidth=2.6*k;g.beginPath();g.moveTo(p0.x,p0.y-h);g.lineTo(p1.x,p1.y-h);g.stroke();
   g.fillStyle='#f3efe2';g.fillRect(p0.x-2.2*k,p0.y-h-2*k,4.4*k,h+2*k);}
  return{palm,tree,pergola:pergolaAt,lamp:lampAt,car,facade,facades,bench,railSegment};
 }

 // Entorno urbano en el suelo: vereda con baldosas rojas, solera, calle con demarcación y pasos de cebra, y techos fuera de la manzana.
 function ground(bg,W,H){const lots='#8d877b';bg.fillStyle=lots;bg.fillRect(-400,-400,W+800,H+800);
  const r=rng(5);const roofs=['#a4553f','#9b9890','#cfcabd','#7d7a74','#b77a52'];
  const lotRow=(x0,y0,x1,y1,vertical)=>{let p=vertical?y0:x0;const end=vertical?y1:x1;while(p<end){const len=110+r()*120;bg.fillStyle=roofs[Math.floor(r()*roofs.length)];
   if(vertical)bg.fillRect(x0,p,x1-x0,Math.min(len,end-p)-6);else bg.fillRect(p,y0,Math.min(len,end-p)-6,y1-y0);
   bg.strokeStyle='rgba(40,36,30,.35)';bg.lineWidth=3;if(vertical)bg.strokeRect(x0+2,p+2,x1-x0-4,Math.min(len,end-p)-10);else bg.strokeRect(p+2,y0+2,Math.min(len,end-p)-10,y1-y0-4);p+=len;}};
  lotRow(-400,-260,-192,H+300,true);lotRow(W+192,-260,W+400,H+300,true);lotRow(-400,H+192,W+400,H+400,false);
  bg.fillStyle='#bfb9ac';bg.fillRect(-190,-190,W+380,H+380);
  bg.fillStyle='rgba(30,30,30,.18)';bg.fillRect(-190,-190,W+380,14);
  bg.fillStyle='#4c5155';bg.fillRect(-152,-152,W+304,H+304);
  for(let i=0;i<260;i++){bg.fillStyle=i%2?'#52575b':'#474c50';bg.fillRect(-150+(i*197)%(W+300),-150+(i*113)%(H+300),4,2);}
  bg.strokeStyle='#e8e2c9';bg.lineWidth=3;bg.setLineDash([26,22]);bg.strokeRect(-99,-99,W+198,H+198);bg.setLineDash([]);
  bg.fillStyle='#ece8da';const zebra=(x,y,w,h,vertical)=>{for(let i=0;i<6;i++)vertical?bg.fillRect(x+i*18,y,10,h):bg.fillRect(x,y+i*18,w,10);};
  zebra(W/2-52,-150,0,102,true);zebra(W/2-52,H+48,0,102,true);zebra(-150,402-52,102,0,false);zebra(W+48,402-52,102,0,false);
  bg.fillStyle='#dcd7ca';bg.fillRect(-50,-50,W+100,H+100);
  bg.fillStyle='#c9c1b1';bg.fillRect(-46,-46,W+92,H+92);
  bg.strokeStyle='#b5ab98';bg.lineWidth=1;for(let x=-46;x<W+46;x+=24){bg.beginPath();bg.moveTo(x,-46);bg.lineTo(x,H+46);bg.stroke();}for(let y=-46;y<H+46;y+=24){bg.beginPath();bg.moveTo(-46,y);bg.lineTo(W+46,y);bg.stroke();}
  bg.strokeStyle='#b4614a';bg.lineWidth=5;bg.strokeRect(-26,-26,W+52,H+52);
  for(let x=-26;x<=W+26;x+=96){bg.beginPath();bg.moveTo(x,-46);bg.lineTo(x,-6);bg.moveTo(x,H+6);bg.lineTo(x,H+46);bg.stroke();}
  for(let y=-26;y<=H+26;y+=96){bg.beginPath();bg.moveTo(-46,y);bg.lineTo(-6,y);bg.moveTo(W+6,y);bg.lineTo(W+46,y);bg.stroke();}}
 // Sombras fijas sobre el suelo (sol desde arriba a la izquierda).
 function shadow(bg,kind,x,y){bg.fillStyle='rgba(28,44,26,.17)';const ell=(a,b,rx,ry)=>{bg.beginPath();bg.ellipse(a,b,rx,ry,0,0,Math.PI*2);bg.fill();};
  if(kind==='palm'){ell(x+44,y+26,40,24);bg.fillRect(x,y-3,40,6);}
  else if(kind==='tree'||kind==='pino'){ell(x+30,y+14,kind==='pino'?38:50,28);}
  else if(kind==='pergola'){bg.fillStyle='rgba(28,44,26,.13)';for(let i=0;i<9;i++)bg.fillRect(x-36,y-16+i*9,104,3);}
  else if(kind==='lamp'){bg.fillRect(x,y-2,46,4);}
  else if(kind==='bench'){ell(x+8,y+6,30,10);}}
 window.Etapa7Scenery={make,ground,shadow};
})();

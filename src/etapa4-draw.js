/* Etapa 4: figuras escolares, escenas de recuerdos, enemigos y Don Mario. Todo dibujado por código. */
(() => {'use strict';
const M=window.Magdaleno,E=window.Etapa4,D=E.draw={};
const C={pants:'#6c717a',pantsDark:'#53585f',sweater:'#1e2c4f',sweaterDark:'#16213d',shirt:'#e9e4d6',shoe:'#15171c',skin:'#c99c7c',skinDark:'#ad8063',burdeo:'#6e1f33',burdeoLight:'#8f2b44',blazer:'#1b2647',gold:'#d6b45f'};
D.C=C;
const R=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h));};
const P=(g,pts,c)=>{g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();};
const T=(g,s,x,y,size,c,align='center')=>{g.font='bold '+size+'px monospace';g.textAlign=align;g.fillStyle=c;g.fillText(s,Math.round(x),Math.round(y));g.textAlign='left';};
D.R=R;D.P=P;D.T=T;
// Cabeza recortada del sprite real: conserva la cara de cada amigo.
// En los recuerdos del colegio los amigos tienen su misma cara, pero sin barba (decisión del usuario, 2026-11-09).
// Cara escolar: desde la fila jaw hacia abajo se redibuja una mandíbula juvenil, más angosta y con mentón redondeado,
// centrada en cx y de media anchura hw. Arriba de jaw solo se limpian las patillas (rects). La boca es una sonrisa simple
// en la fila mouth; open:true la dibuja abierta con dientes, como en el sprite de cada uno.
const BEARD={marcelo:{jaw:26,cx:23,hw:14,chin:6.5,exp:2,mouth:30,kind:'line',rects:[[8,21,13,25],[33,21,38,25]]},ruzio:{jaw:26,cx:22.5,hw:14.5,chin:6,exp:2.2,mouth:30,kind:'smile',rects:[[7,22,11,25],[37,22,40,25]]},pulga:{jaw:26,cx:16.5,hw:12,chin:4,exp:1.7,mouth:29,kind:'teeth',rects:[[4,22,8,25],[25,22,29,25]]},tobi:{jaw:25,cx:23,hw:14.5,chin:7.5,exp:3,mouth:29,kind:'teeth',rects:[[7,20,14,24],[33,20,40,24],[15,22,21,24],[27,22,33,24]]},pallo:{jaw:26,cx:19.5,hw:12.5,chin:5,exp:2,mouth:30,kind:'line',rects:[[5,22,9,25],[30,22,34,25]]},
 // Coté no tiene barba: solo se alisan los puntos de sombreado de mejillas y mentón, sin tocar nariz ni boca.
 cote:{smooth:[8,23,33,35],keep:[[15,24,25,28],[14,29,28,31]]}};
// Versión escolar de 16 años de cada amigo (personajes_16bit_detallados/escolares_16_20261207, 128x192).
// Si está cargada, su cabeza reemplaza al recorte afeitado del sprite adulto; si no, se usa el adulto como respaldo.
const SCHOOL={};for(const id of ['marcelo','ruzio','pulga','tobi','pallo','cote']){const im=new Image();im.src='assets/escolares/'+id+'.png';SCHOOL[id]=im;}
// Cabeza escolar con el cuello: desde la primera fila opaca hasta justo antes del cuello de la camisa (primera fila blanca bajo la cara).
function schoolCrop(id){const img=SCHOOL[id];if(!img||!img.complete||!img.naturalWidth)return null;
 const W=img.naturalWidth,H=img.naturalHeight,t=document.createElement('canvas');t.width=W;t.height=H;const tg=t.getContext('2d');tg.drawImage(img,0,0);const d=tg.getImageData(0,0,W,H).data;
 let top=-1;for(let y=0;y<H&&top<0;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>128){top=y;break;}if(top<0)return null;
 let end=Math.min(H,top+50);for(let y=top+38;y<top+60&&y<H;y++){let white=0;for(let x=0;x<W;x++){const i=(y*W+x)*4;if(d[i+3]>128&&d[i]>215&&d[i+1]>215&&d[i+2]>205)white++;}if(white>=3){end=y;break;}}
 let l=W,r=-1;for(let y=top;y<end;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>128){l=Math.min(l,x);r=Math.max(r,x);}
 // Centro de la cara: el ancho de la fila más ancha entre la frente y el mentón, para que el pelo de un lado no corra la cabeza.
 // Coté: su pelo largo sigue bajo el cuello; se agregan esas filas, pero solo los pixeles de pelo (oscuros y sin el azul del blazer).
 const extra=id==='cote'?24:0,mid=(()=>{let a=W,b=-1;for(let x=0;x<W;x++)if(d[((end-6)*W+x)*4+3]>128){a=Math.min(a,x);b=Math.max(b,x);}return (a+b)/2;})(),hair=i=>{const x=(i/4)%W;return Math.abs(x+.5-mid)>10&&d[i+3]>128&&.3*d[i]+.59*d[i+1]+.11*d[i+2]<80&&d[i+2]<d[i]+14;};
 if(extra)for(let y=end;y<end+extra&&y<H;y++)for(let x=0;x<W;x++)if(hair((y*W+x)*4)){l=Math.min(l,x);r=Math.max(r,x);}
 const sw=r-l+1,sh=end-top,cv=document.createElement('canvas');cv.width=sw;cv.height=sh+extra;const c=cv.getContext('2d');c.drawImage(img,l,top,sw,sh,0,0,sw,sh);
 if(extra){const im=c.getImageData(0,0,sw,sh+extra);for(let y=0;y<extra;y++)for(let x=0;x<sw;x++){const i=((end+y)*W+x+l)*4;if(end+y<H&&hair(i)){const o=((sh+y)*sw+x)*4;im.data[o]=d[i];im.data[o+1]=d[i+1];im.data[o+2]=d[i+2];im.data[o+3]=255;}}c.putImageData(im,0,0);}
 return {cv,sw,sh:sh+extra,neck:sh,...skinOf(c,sw,sh),school:true};}
const heads={};
function headCrop(id){if(heads[id]?.school)return heads[id];const sc=schoolCrop(id);if(sc)return heads[id]=sc;const img=M.images?.[id],b=M.bounds?.[id];if(!img||!b||!img.complete||!img.naturalWidth)return null;if(heads[id])return heads[id];
 const sw=Math.ceil(b.w*.62),sh=Math.round(b.h*.25),sx=Math.round(b.x+(b.w-b.w*.62)/2),sy=b.y,cv=document.createElement('canvas');cv.width=sw;cv.height=sh;const c=cv.getContext('2d');c.drawImage(img,sx,sy,sw,sh,0,0,sw,sh);
 const skin=skinOf(c,sw,sh),cfg=BEARD[id];if(cfg)try{shave(c,sw,sh,cfg);}catch{}return heads[id]={cv,sw,sh,...skin};}
// Piel de la cara: percentil 40 de los pixeles de tono piel en el centro del rostro.
function skinOf(c,w,h){try{const d=c.getImageData(0,0,w,h).data,px=[];for(let y=Math.round(h*.4);y<h*.75;y++)for(let x=Math.round(w*.3);x<w*.7;x++){const i=(y*w+x)*4;if(d[i+3]>200&&d[i]>d[i+1]&&d[i+1]>d[i+2]&&d[i]>150)px.push([.3*d[i]+.59*d[i+1]+.11*d[i+2],d[i],d[i+1],d[i+2]]);}
 if(px.length<8)return{};px.sort((a,b)=>a[0]-b[0]);const [,r,g,b]=px[Math.floor(px.length*.4)],hex=(r,g,b)=>'#'+[r,g,b].map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');return{skin:hex(r,g,b),skinDark:hex(r*.86,g*.84,b*.84)};}catch{return{};}}
// Contextura escolar de cada amigo según su ficha y su sprite: ancho de tronco (w), de hombros (sh), guata, grosor de brazos y piernas.
// Marcelo robusto, Tobi de hombros anchos, Ruzio de rostro y cuerpo redondeado, Pallo intermedio, Pulga delgado. Coté conserva su figura.
const KID_BUILD={_:{w:26,sh:30,belly:0,arm:7,leg:9},marcelo:{w:30,sh:34,belly:2,arm:8,leg:10},tobi:{w:27,sh:35,belly:0,arm:8,leg:10},ruzio:{w:29,sh:32,belly:2,arm:8,leg:10},pallo:{w:25,sh:29,belly:0,arm:7,leg:9},pulga:{w:22,sh:26,belly:0,arm:6,leg:8},cote:{w:24,sh:28,belly:0,arm:6,leg:8}};
function shave(c,w,h,cfg){const im=c.getImageData(0,0,w,h),d=im.data,at=(x,y)=>(y*w+x)*4,lum=i=>.3*d[i]+.59*d[i+1]+.11*d[i+2];
 if(cfg.smooth){const [x0,y0,x1,y1]=cfg.smooth,kept=(x,y)=>(cfg.keep||[]).some(([a,b,c2,e])=>x>=a&&x<=c2&&y>=b&&y<=e),tone=i=>d[i+3]>200&&d[i]>120&&d[i]>d[i+1]&&d[i+1]>d[i+2]&&d[i]-d[i+2]>40&&lum(i)>95,px=[];
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=at(x,y);if(tone(i))px.push(lum(i));}if(px.length<10)return;px.sort((a,b)=>a-b);const ref=px[Math.floor(px.length*.6)];let best=null;
  for(let y=y0;y<=y1&&!best;y++)for(let x=x0;x<=x1;x++){const i=at(x,y);if(tone(i)&&Math.abs(lum(i)-ref)<2){best=[d[i],d[i+1],d[i+2]];break;}}if(!best)return;
  for(let y=y0;y<Math.min(h,y1+1);y++)for(let x=x0;x<=x1;x++){const i=at(x,y);if(kept(x,y)||!tone(i))continue;d[i]=best[0];d[i+1]=best[1];d[i+2]=best[2];}c.putImageData(im,0,0);return;}
 const isSkin=i=>d[i+3]>200&&d[i]>d[i+1]&&d[i+1]>d[i+2]&&d[i]>150&&d[i]-d[i+2]>50;
 // Piel de referencia: las mejillas sobre la mandíbula, en la franja central.
 const cand=[];for(let y=Math.max(0,cfg.jaw-7);y<cfg.jaw;y++)for(let x=Math.round(cfg.cx-cfg.hw*.8);x<=cfg.cx+cfg.hw*.8;x++){const i=at(x,y);if(isSkin(i))cand.push([lum(i),d[i],d[i+1],d[i+2]]);}
 if(cand.length<6)return;cand.sort((a,b)=>a[0]-b[0]);const sk=cand[Math.floor(cand.length*.45)],base=[sk[1],sk[2],sk[3]],shade=[sk[1]*.87,sk[2]*.83,sk[3]*.83],line=[43,26,18],lipC=[128,60,48];
 const orig=new Uint8ClampedArray(d),oa=(x,y)=>x>=0&&x<w&&y>=0&&y<h&&orig[at(x,y)+3]>100;
 const set=(x,y,col,a=255)=>{const i=at(x,y);d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=a;};
 // Patillas sobre la mandíbula: piel lisa, respetando el contorno.
 for(const [x0,y0,x1,y1] of cfg.rects||[])for(let y=y0;y<=Math.min(y1,cfg.jaw-1);y++)for(let x=x0;x<=x1;x++){if(!oa(x,y))continue;const edge=!oa(x-1,y)||!oa(x+1,y);set(x,y,edge?line:(!oa(x-2,y)||!oa(x+2,y))?shade:base);}
 // Transición sobre la mandíbula: lo que sobresale (orejas, patillas, mechones) se redondea en diagonal hacia la mandíbula.
 for(let y=Math.max(0,cfg.jaw-3);y<cfg.jaw;y++){const lim=cfg.hw+1+(cfg.jaw-1-y)*1.6;for(let x=0;x<w;x++){if(!oa(x,y))continue;const dx=Math.abs(x+.5-cfg.cx);if(dx>lim)set(x,y,[0,0,0],0);else if(dx>lim-1)set(x,y,line);}}
 // Mandíbula: media anchura que se cierra en un mentón redondo en la última fila.
 const span=h-cfg.jaw,half=y=>{const q=(y-cfg.jaw+.5)/span;return cfg.chin+(cfg.hw-cfg.chin)*Math.pow(Math.max(0,1-Math.pow(q,cfg.exp)),.5);};
 const inJaw=(x,y)=>y>=cfg.jaw&&y<h&&Math.abs(x+.5-cfg.cx)<=half(y);
 for(let y=cfg.jaw;y<h;y++)for(let x=0;x<w;x++){if(!inJaw(x,y)){set(x,y,[0,0,0],0);continue;}
  const edge=!inJaw(x-1,y)||!inJaw(x+1,y)||(y<h-1&&!inJaw(x,y+1))||y===h-1;
  const near=!edge&&(!inJaw(x-2,y)||!inJaw(x+2,y)||y>=h-3);set(x,y,edge?line:near?shade:base);}
 // Boca según la expresión del sprite: dientes del original con borde de labio, sonrisa suave o línea neutra.
 const m=cfg.mouth,mx=Math.round(cfg.cx),oteeth=(x,y)=>{if(!oa(x,y))return false;const i=at(x,y),L=.3*orig[i]+.59*orig[i+1]+.11*orig[i+2];return L>195&&Math.abs(orig[i]-orig[i+2])<45;};
 if(cfg.kind==='teeth'){const tp=[];for(let y=cfg.jaw-1;y<h;y++)for(let x=0;x<w;x++)if(oteeth(x,y))tp.push([x,y]);
  for(const [x,y] of tp)for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if(!oteeth(X,Y)&&inJaw(X,Y))set(X,Y,lipC);}
  for(const [x,y] of tp)if(inJaw(x,y))set(x,y,[244,240,230]);}
 else if(cfg.kind==='smile'){for(let x=mx-3;x<=mx+2;x++)set(x,m,lipC);set(mx-4,m-1,lipC);set(mx+3,m-1,lipC);for(let x=mx-2;x<=mx+1;x++)set(x,m+1,shade);}
 else{for(let x=mx-3;x<=mx+2;x++)set(x,m,lipC);for(let x=mx-2;x<=mx+1;x++)set(x,m+1,shade);}
 c.putImageData(im,0,0);}
D.headCrop=headCrop;
// Las cabezas escolares se dibujan a escala fija por pixel (SCHOOL_K unidades por pixel), así el pelo ancho no achica la cara.
const SCHOOL_K=.84;
function spriteHead(g,id,w,dir){const hc=headCrop(id);if(!hc)return false;if(hc.school)w=hc.sw*SCHOOL_K;const dh=w*hc.sh/hc.sw,down=hc.neck?w*(hc.sh-hc.neck)/hc.sw:0;g.save();if(dir<0)g.scale(-1,1);g.drawImage(hc.cv,0,0,hc.sw,hc.sh,-w/2,-dh+down,w,dh);g.restore();return dh-down;}
/* Cuerpos escolares: el sprite generado se separa en piezas (tronco con cabeza, dos brazos y dos piernas) para animarlo sin redibujarlo.
   Los cortes se miden en el propio sprite: los huecos entre brazo y tronco, la fila donde se separan las piernas y el final de las manos.
   Se dibuja a BODY_K unidades por pixel (unas 112 unidades de alto), con los pies en (0,0). */
const BODY_K=.64,bodies={},HAND_END={cote:125};
function schoolBody(id){if(bodies[id])return bodies[id];const img=SCHOOL[id];if(!img||!img.complete||!img.naturalWidth)return null;
 const W=img.naturalWidth,H=img.naturalHeight,t=document.createElement('canvas');t.width=W;t.height=H;const tg=t.getContext('2d');tg.drawImage(img,0,0);const src=tg.getImageData(0,0,W,H),d=src.data;
 const op=(x,y)=>x>=0&&x<W&&y>=0&&y<H&&d[(y*W+x)*4+3]>128,runs=y=>{const r=[];let s=-1;for(let x=0;x<=W;x++){const o=op(x,y);if(o&&s<0)s=x;if(!o&&s>=0){r.push([s,x-1]);s=-1;}}return r;};
 let top=-1,bot=-1;for(let y=0;y<H;y++)if(runs(y).length){if(top<0)top=y;bot=y;}if(top<0)return null;
 const L=[],Rg=[];for(let y=80;y<135;y++){const r=runs(y);if(r.length>=3){L.push((r[0][1]+r[1][0])/2);Rg.push((r[r.length-2][1]+r[r.length-1][0])/2);}}if(!L.length)return null;
 const med=a=>a.sort((p,q)=>p-q)[a.length>>1],cutL=med(L),cutR=med(Rg);
 let split=-1,mid=(cutL+cutR)/2;for(let y=115;y<bot&&split<0;y++){const r=runs(y).filter(([a,b])=>b>cutL&&a<cutR);if(r.length===2&&r[1][0]-r[0][1]>1){split=y;mid=(r[0][1]+r[1][0])/2;}}if(split<0)return null;
 const legTop=split-2;let handEnd=HAND_END[id]||0;if(!handEnd)for(let y=top+40;y<split+4;y++)for(let x=0;x<W;x++)if(op(x,y)&&(x<cutL||x>cutR))handEnd=y;
 let armTop=bot;for(let y=top+30;y<handEnd&&armTop===bot;y++)for(let x=0;x<cutL-2;x++)if(op(x,y)){armTop=y;break;}
 // Cuello: la fila más angosta bajo la cabeza, para el cuello ortopédico de Pallo.
 let neck=top+40,nw=W;for(let y=top+30;y<armTop;y++){const r=runs(y);if(!r.length)continue;const w2=r[r.length-1][1]-r[0][0];if(w2<nw){nw=w2;neck=y;}}
 // Coté: su pelo largo cae sobre los hombros (hasta la fila 88) y la falda asoma junto a las manos; ambos se quedan con el tronco.
 const hair=(i,y)=>id==='cote'&&d[i+3]>128&&(y<88&&.3*d[i]+.59*d[i+1]+.11*d[i+2]<80&&d[i+2]<d[i]+14||d[i]>70&&d[i]>2*d[i+1]&&d[i+2]>d[i+1]);
 const mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const cx=c.getContext('2d');return{c,im:cx.createImageData(W,H),cx};},P={torso:mk(),armL:mk(),armR:mk(),legL:mk(),legR:mk()};
 const ext={L:[W,-1],R:[W,-1]};
 for(let y=top;y<=bot;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(d[i+3]<=128)continue;let part='torso';
  if(y>=top+30&&y<=handEnd&&(x<cutL||x>cutR)&&!hair(i,y)){part=x<cutL?'armL':'armR';if(y>=handEnd-12){const e=ext[x<cutL?'L':'R'];e[0]=Math.min(e[0],x);e[1]=Math.max(e[1],x);}}
  else if(y>=legTop)part=x<mid?'legL':'legR';
  const o=P[part].im.data;o[i]=d[i];o[i+1]=d[i+1];o[i+2]=d[i+2];o[i+3]=255;}
 for(const k in P)P[k].cx.putImageData(P[k].im,0,0);
 return bodies[id]={W,H,top,bot,cx:(cutL+cutR)/2,cutL,cutR,legTop,handEnd,neck,pL:[cutL-1,armTop+5],pR:[cutR+1,armTop+5],handL:ext.L,handR:ext.R,torso:P.torso.c,armL:P.armL.c,armR:P.armR.c,legL:P.legL.c,legR:P.legR.c};}
D.schoolBody=schoolBody;
// Posición de la mano derecha (en pantalla) de un amigo con el brazo girado en ang, relativa a sus pies; null si el sprite no cargó.
D.kidHand=function(id,h,ang){const sb=schoolBody(id);if(!sb)return null;const k=h/100*BODY_K,[px,py]=sb.pR,hx=(sb.handR[0]+sb.handR[1])/2-px,hy=sb.handEnd-6-py,c=Math.cos(ang),s=Math.sin(ang);return{x:(px-sb.cx+hx*c-hy*s)*k,y:(py-sb.bot-1+hx*s+hy*c)*k};};
// Figura escolar del sprite: piernas que se levantan por turno, brazos que giran en el hombro (arriba, extendido o balanceo) y los extras de cada recuerdo.
function drawSchool(g,sb,o,dir,swing,lift){g.save();if(dir<0)g.scale(-1,1);g.scale(BODY_K,BODY_K);g.translate(-sb.cx,-sb.bot-1);
 const legH=sb.bot+1-sb.legTop,leg=(cv,up)=>g.drawImage(cv,0,sb.legTop,sb.W,legH,0,sb.legTop,sb.W,legH-up);
 if(o.only!=='arms'){leg(sb.legL,Math.max(0,swing)*lift/BODY_K);leg(sb.legR,Math.max(0,-swing)*lift/BODY_K);
 g.drawImage(sb.torso,0,0);}
 if(o.only==='body'){g.restore();return;}
 if(o.collar&&o.only!=='arms'){const y0=sb.neck-3,x0=Math.round(sb.cx-15);R(g,x0-1,y0-1,32,14,KINK);R(g,x0,y0,30,12,'#e8dcc2');R(g,x0,y0,30,2,'#c9b994');R(g,x0,y0+10,30,2,'#c9b994');R(g,x0+13,y0+2,4,8,'#d6c6a3');}
 // Ángulos en pantalla (lado -1 izquierda); con la figura espejada se convierten al lado y giro locales.
 const angS=s=>o.armUp?(s<0?2.75:-2.6):o.hug?s*.55:o.armOut&&s>0?(o.armAng??-1.25):o.stiff?0:-.1*swing;
 for(const side of [-1,1]){const s=side*dir,p=side<0?sb.pL:sb.pR,shrink=o.armUp||o.hug||(o.armOut&&s>0)||o.stiff?1:1-.1*Math.max(0,side*swing);
  g.save();g.translate(p[0],p[1]);g.rotate(dir*angS(s));g.scale(1,shrink);g.translate(-p[0],-p[1]);g.drawImage(side<0?sb.armL:sb.armR,0,0);
  const h=side<0?sb.handL:sb.handR,hw=h[1]-h[0]+1;
  if(s>0&&o.bandage&&hw>0){R(g,h[0]-1,sb.handEnd-13,hw+2,9,KINK);R(g,h[0],sb.handEnd-12,hw,7,'#f1eee6');R(g,h[0]+1,sb.handEnd-9,hw-2,2,'#b23a3a');}
  if(s>0&&o.hanky&&hw>0){R(g,h[0]-2,sb.handEnd-2,hw+6,10,KINK);R(g,h[0]-1,sb.handEnd-1,hw+4,8,'#ffffff');}
  g.restore();}
 g.restore();}
const generic=[['#c99c7c','#2d2420'],['#b58468','#191512'],['#d7ae8e','#5a3b24'],['#a8775c','#2a1f1a'],['#cfa184','#7a5233']];
/* Compañeros, profesores, chinas y huasos dibujados en la misma grilla de los sprites escolares (128 de ancho, 16 filas extra arriba para el sombrero),
   con sombreado, contorno de 1 pixel y las mismas piezas (tronco con cabeza, brazos y piernas) para animarlos igual que a los amigos.
   Semilla impar: niña con blazer y falda (o china en la cueca). Tobi de huaso usa la cabeza de su sprite escolar. */
const GEN={},PADT=16;
const shadeHex=(h,f)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(h.slice(i,i+2),16)*f))).toString(16).padStart(2,'0')).join('');
function genericBody(o){const outfit=o.outfit||'uniform',seed=o.seed||0,key=(o.id||'')+'|'+outfit+'|'+seed;if(GEN[key])return GEN[key];
 const useHead=!!o.id,img=useHead?SCHOOL[o.id]:null,hc=useHead?headCrop(o.id):null;if(useHead&&(!img||!img.complete||!img.naturalWidth||!hc?.school))return null;
 const W=128,H=192+PADT,Y=PADT,parts={},ctx={};for(const n of ['torso','armL','armR','legL','legR']){const c=document.createElement('canvas');c.width=W;c.height=H;parts[n]=c;ctx[n]=c.getContext('2d');}
 const r=(n,x,y,w,h,c)=>{ctx[n].fillStyle=c;ctx[n].fillRect(x,y+Y,w,h);},m=(n,x,y,w,h,c)=>{const a=n==='arm'?'armL':n==='leg'?'legL':n,b=n==='arm'?'armR':n==='leg'?'legR':n;r(a,x,y,w,h,c);r(b,128-x-w,y,w,h,c);};
 const adult=outfit==='teacher',girl=outfit==='china'||(outfit==='uniform'&&!useHead&&seed%2===1),style=adult?0:Math.floor(seed/2)%3;
 const [gs,gh]=generic[seed%generic.length],sk=hc?.skin||gs,skD=shadeHex(sk,.84),hair=adult?'#8d8a84':gh,hairD=shadeHex(hair,.7),hairL=shadeHex(hair,1.45);
 const mat={uniform:girl?{top:C.blazer,topD:'#121a33',sl:C.blazer,slD:'#121a33',leg:'#1b2238',legD:'#121729'}:{top:C.sweater,topD:C.sweaterDark,sl:C.sweater,slD:C.sweaterDark,leg:C.pants,legD:C.pantsDark},
  teacher:{top:'#6a4f3a',topD:'#533d2c',sl:'#6a4f3a',slD:'#533d2c',leg:'#5d5145',legD:'#4a4037'},china:{top:'#c5476a',topD:'#a33655',sl:'#c5476a',slD:'#a33655',leg:sk,legD:skD},
  huaso:{top:'#9a2b2b',topD:'#7a1f22',sl:'#262326',slD:'#18161a',leg:'#1d1b1d',legD:'#121113'}}[outfit]||{};
 // Piernas y zapatos (o botas de huaso).
 m('leg',44,128,19,46,mat.leg);m('leg',44,128,3,46,mat.legD);m('leg',59,128,2,46,mat.legD);m('leg',50,150,6,1,mat.legD);
 if(outfit==='huaso'){m('leg',42,152,21,31,'#3a2a20');m('leg',42,152,21,3,'#5a4230');m('leg',36,178,5,3,C.gold);}
 else{m('leg',38,174,25,9,C.shoe);m('leg',42,175,9,2,'#4a4650');}
 m('leg',38,182,25,1,'#0b0b0e');
 // Tronco según la vestimenta.
 const T=(x,y,w,h,c)=>r('torso',x,y,w,h,c);
 T(52,56,24,1,mat.top);T(47,57,34,1,mat.top);T(44,58,40,1,mat.top);T(43,59,42,69,mat.top);T(43,59,3,69,mat.topD);T(82,59,3,69,mat.topD);T(47,62,1,50,shadeHex(mat.top,1.3));T(50,98,8,1,mat.topD);T(70,102,8,1,mat.topD);T(52,108,6,1,mat.topD);
 if(outfit==='uniform'&&!girl){T(43,116,42,12,mat.topD);for(let x=45;x<84;x+=3)T(x,118,1,9,shadeHex(mat.top,.6));
  for(let i=0;i<13;i++){const h2=Math.max(0,9-Math.floor(i*.75));T(64-h2-1,56+i,h2*2+2,1,mat.topD);}for(let i=0;i<12;i++){const h2=Math.max(0,8-Math.floor(i*.75));T(64-h2,56+i,h2*2,1,C.shirt);}T(52,56,5,4,C.shirt);T(71,56,5,4,C.shirt);}
 else if(outfit==='uniform'){for(let i=0;i<24;i++){const h2=Math.max(1,9-Math.floor(i*.4));T(64-h2,56+i,h2*2,1,C.shirt);}T(52,56,5,4,C.shirt);T(71,56,5,4,C.shirt);
  for(let i=0;i<22;i++){T(54+Math.floor(i*.4),58+i,2,1,mat.topD);T(72-Math.floor(i*.4),58+i,2,1,mat.topD);}T(63,88,2,2,'#8a90a8');T(63,98,2,2,'#8a90a8');T(50,96,9,2,mat.topD);T(69,96,9,2,mat.topD);
  for(let y=106;y<142;y++){const h2=22+Math.floor((y-106)*.2);T(64-h2,y,h2*2,1,C.burdeo);}for(let x=44;x<86;x+=6)T(x,110,2,32,'#561627');T(40,140,48,2,C.burdeoLight);}
 else if(outfit==='teacher'){for(let i=0;i<30;i++){const h2=Math.max(2,10-Math.floor(i*.3));T(64-h2,56+i,h2*2,1,'#e3ddce');}T(62,58,4,34,'#3c4f6a');T(61,58,6,4,'#2c3b52');T(43,120,42,8,mat.leg);T(43,122,42,2,'#3a332b');}
 else if(outfit==='china'){T(50,56,28,3,'#ffffff');for(let x=50;x<78;x+=3)T(x,59,2,2,'#ffffff');T(43,96,42,3,'#ffffff');
  for(let y=98;y<152;y++){const h2=24+Math.floor((y-98)*.3);T(64-h2,y,h2*2,1,'#e6c34f');}for(let y=98;y<152;y+=3){const h2=24+Math.floor((y-98)*.3);T(64-h2,y,2,3,'#c9a43a');T(64+h2-2,y,2,3,'#c9a43a');}
  for(let i=0;i<14;i++)T(44+(i*11)%40,104+Math.floor(i/4)*12+(i%2)*4,4,4,'#c5476a');T(37,149,54,3,'#c9a43a');}
 else if(outfit==='huaso'){T(52,56,24,8,'#efe9db');for(let y=60;y<114;y++){const h2=22+Math.floor((y-60)*.12);T(64-h2,y,h2*2,1,mat.top);}
  for(const [y,c] of [[72,'#e2c98a'],[80,'#3c4b7a'],[88,'#e2c98a'],[96,'#3c4b7a'],[104,'#e2c98a']])T(39,y,50,3,c);for(let x=38;x<90;x+=3)T(x,114,2,4,mat.top);T(43,114,42,14,mat.leg);T(43,117,42,3,'#7a1f22');}
 // Brazos: hombro, manga, puño y mano con pulgar.
 m('arm',36,58,7,6,mat.sl);m('arm',32,62,10,50,mat.sl);m('arm',32,62,2,50,mat.slD);m('arm',32,107,10,4,mat.slD);
 if(outfit==='china'){m('arm',33,84,8,24,sk);m('arm',33,84,2,24,skD);m('arm',32,80,10,4,'#ffffff');}
 m('arm',33,111,8,13,sk);m('arm',34,124,6,2,sk);m('arm',40,112,2,5,sk);m('arm',33,111,8,1,skD);m('arm',35,121,1,3,skD);m('arm',37,121,1,4,skD);
 // Cabeza: la del sprite escolar (Tobi huaso) o una genérica con cara, orejas, ojos con brillo y peinado según la semilla.
 let top=5;
 if(useHead){let t0=-1;const tc=document.createElement('canvas');tc.width=W;tc.height=192;const tg=tc.getContext('2d');tg.drawImage(img,0,0);const dd=tg.getImageData(0,0,W,192).data;for(let y=0;y<192&&t0<0;y++)for(let x=0;x<W;x++)if(dd[(y*W+x)*4+3]>128){t0=y;break;}
  top=t0;const end=t0+hc.neck;ctx.torso.drawImage(img,0,0,W,end,0,Y,W,end);T(52,end-1,24,6,'#efe9db');}
 else{const F=(x,y,w,h,c)=>T(x,y,w,h,c);top=style===2?-1:1;
  if(girl){F(40,8,48,40,hair);for(const [x,sd] of [[40,1],[79,-1]]){F(x,46,9,28,hair);F(sd>0?x:x+5,74,4,4,hair);F(sd>0?x+2:x+5,48,2,24,hairD);}}
  F(57,46,14,12,sk);F(57,46,14,3,skD);
  F(49,10,30,2,sk);F(45,12,38,28,sk);F(46,40,36,4,sk);F(49,44,30,3,sk);F(54,47,20,2,sk);F(79,14,4,26,skD);F(78,40,4,4,skD);F(74,44,4,3,skD);
  m('torso',41,26,4,11,sk);m('torso',42,28,2,7,skD);
  m('torso',50,27,8,1,'#2a1d18');m('torso',50,28,8,5,'#ffffff');m('torso',53,28,4,5,'#3a2a22');m('torso',54,29,1,1,'#ffffff');m('torso',49,23,10,2,hairD);
  F(63,33,2,5,skD);F(61,38,6,1,skD);F(58,42,12,1,'#7c4c45');F(57,41,1,1,'#7c4c45');F(70,41,1,1,'#7c4c45');F(60,43,8,1,skD);m('torso',46,35,5,2,shadeHex(sk,.93));
  F(42,6,44,10,hair);F(44,3,40,3,hair);F(48,1,32,2,hair);m('torso',41,12,5,16,hair);F(52,4,14,2,hairL);
  if(style===0){F(45,16,38,3,hair);for(let i=0;i<10;i++)F(45+i*4,19,2+(i%2),1+(i%3),hair);}
  else if(style===1){F(45,16,26,6,hair);F(45,22,10,2,hair);F(71,16,12,2,hair);F(55,17,10,1,hairL);}
  else{F(45,16,38,2,hair);for(let i=0;i<8;i++)F(45+i*5,-1+(i%2)*2,3,4,hair);for(let i=0;i<7;i++)F(46+i*5,18,3,2,hair);}
  if(adult){m('torso',48,26,12,1,'#2b2b2b');m('torso',48,26,1,8,'#2b2b2b');m('torso',59,26,1,8,'#2b2b2b');m('torso',48,33,12,1,'#2b2b2b');F(60,28,8,1,'#2b2b2b');F(56,39,16,2,hair);}}
 if(outfit==='huaso'){T(26,top+8,76,4,'#d9c27a');T(26,top+11,76,1,'#a8924f');T(43,top-8,42,16,'#cdb46a');T(43,top-8,42,2,'#e0cc86');T(43,top+4,42,4,'#2b2724');}
 // Contorno: cada pixel vacío junto a la figura se pinta oscuro en la pieza vecina (brazos primero); los brazos se separan del tronco con una línea.
 const order=['armL','armR','torso','legL','legR'],D2={};for(const n of order)D2[n]=ctx[n].getImageData(0,0,W,H);
 const own=(x,y)=>{if(x<0||y<0||x>=W||y>=H)return null;for(const n of order)if(D2[n].data[(y*W+x)*4+3]>0)return n;return null;},ink=[0x1a,0x16,0x20],put=(n,x,y)=>{const d=D2[n].data,i=(y*W+x)*4;d[i]=ink[0];d[i+1]=ink[1];d[i+2]=ink[2];d[i+3]=255;};
 const marks=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const me=own(x,y);if(!me){for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){const nb=own(x+dx,y+dy);if(nb){marks.push([nb,x,y]);break;}}}
  else if(me[0]==='a'&&y>=66+Y&&[[-1,0],[1,0]].some(([dx])=>own(x+dx,y)==='torso'))marks.push([me,x,y]);}
 for(const [n,x,y] of marks)put(n,x,y);for(const n of order)ctx[n].putImageData(D2[n],0,0);
 return GEN[key]={W,H,top:top+Y,bot:183+Y,cx:63.5,legTop:128+Y,handEnd:125+Y,neck:50+Y,pL:[41,62+Y],pR:[86,62+Y],handL:[33,41],handR:[86,94],torso:parts.torso,armL:parts.armL,armR:parts.armR,legL:parts.legL,legR:parts.legR};}
D.genericBody=genericBody;
/* Figura escolar de frente, de 100 unidades de alto con los pies en (0,0).
   o: id, h, dir, t, walk, run, rot, outfit (uniform, huaso, china, skirt, teacher), collar, bandage, armUp, armOut, stiff, hanky, seed.
   Proporciones de niño: cabeza grande (36 de ancho), tronco con hombros redondeados, brazos junto al cuerpo y contorno oscuro como los sprites. */
const KINK='#1a1620',HEAD_W=36;
D.kid=function(g,x,y,o={}){const k=(o.h||100)/100,dir=o.dir||1,t=o.t||0,outfit=o.outfit||'uniform';const sp=o.run?16:9,sw=o.walk||o.run?Math.sin(t*sp+(o.seed||0)):0,swing=o.stiff?0:sw;
 g.save();g.translate(Math.round(x),Math.round(y));if(o.rot)g.rotate(o.rot);g.scale(k,k);
 // Amigos con uniforme o falda: cuerpo del sprite escolar generado. Huaso, china, profesores y compañeros: figura de pixeles en la misma grilla.
 const sb=o.id&&(outfit==='uniform'||outfit==='skirt')?schoolBody(o.id):genericBody(o);if(sb){drawSchool(g,sb,o,dir,swing,o.run?7:4);g.restore();return;}
 const B=KID_BUILD[o.id]||KID_BUILD._,hw=B.w/2,sh2=B.sh/2,bl=B.belly,hc=o.id?headCrop(o.id):null,sk=hc?.skin||C.skin,skD=hc?.skinDark||C.skinDark,lg=B.leg,aw=B.arm;
 const pal={uniform:{leg:C.pants,legD:C.pantsDark,top:C.sweater,topD:C.sweaterDark,sleeve:C.sweater},huaso:{leg:'#1d1b1d',legD:'#141214',top:'#efe9db',topD:'#d9d1bd',sleeve:'#9a2b2b'},china:{leg:sk,legD:skD,top:'#c5476a',topD:'#a8385a',sleeve:'#c5476a'},skirt:{leg:'#1b2238',legD:'#141a2c',top:C.blazer,topD:'#141c36',sleeve:C.blazer},teacher:{leg:'#5d5145',legD:'#4b4137',top:'#6a4f3a',topD:'#57402f',sleeve:'#6a4f3a'}}[outfit]||{};
 // Al caminar cada pierna se levanta por turno; al correr, más alto.
 const lift=o.run?7:4,liftL=Math.max(0,swing)*lift,liftR=Math.max(0,-swing)*lift,wide=outfit==='teacher'?2:0;
 const ang=(side,base)=>o.armUp?(side<0?2.75:-2.6):o.armOut&&side>0?-1.25:o.stiff?side*-.04:side*-(base+.07*swing*side);
 const armLen=side=>o.armUp||(o.armOut&&side>0)?1:1-.14*Math.abs(swing);
 const shX=Math.max(sh2-1,hw+bl-1)+wide;
 function body(col){
  // Piernas y zapatos.
  R(g,-1-lg,-39,lg,33-liftL,col(pal.leg));R(g,1,-39,lg,33-liftR,col(pal.legD));
  R(g,-3-lg,-7-liftL,lg+3,7,col(C.shoe));R(g,1,-7-liftR,lg+3,7,col(C.shoe));
  // Tronco con hombros redondeados.
  const tw=hw+wide,sw2=sh2+wide;
  if(outfit==='china'){P(g,[[-sw2+3,-72],[sw2-3,-72],[sw2,-69],[tw+1,-52],[-tw-1,-52],[-sw2,-69]],col(pal.top));P(g,[[-tw-2,-53],[tw+2,-53],[tw+15,-27],[-tw-15,-27]],col('#e6c34f'));}
  else{P(g,[[-sw2+3,-72],[sw2-3,-72],[sw2,-69],[tw+bl,-52],[tw,-38],[-tw,-38],[-tw-bl,-52],[-sw2,-69]],col(pal.top));
   if(outfit==='skirt')P(g,[[-tw-1,-41],[tw+1,-41],[tw+6,-22],[-tw-6,-22]],col(C.burdeo));}
  // Brazos colgando junto al tronco.
  for(const side of [-1,1]){g.save();g.translate(side*shX,-70);g.rotate(ang(side,.1));g.scale(1,armLen(side));R(g,side<0?-aw+1:-1,0,aw,25,col(pal.sleeve));R(g,side<0?-aw+1:-1,25,aw,6,col(sk));g.restore();}
  R(g,-4,-77,8,7,col(skD));}
 for(const [dx,dy] of [[-1.6,0],[1.6,0],[0,-1.6],[0,1.6]]){g.save();g.translate(dx,dy);body(()=>KINK);g.restore();}
 body(c=>c);
 // Detalles de cada vestimenta, sobre los colores base.
 const tw=hw+wide;
 if(outfit==='uniform'){P(g,[[-sh2,-69],[-sh2+4,-72],[-hw-bl+4,-50],[-hw+3,-39],[-hw,-38],[-hw-bl,-52]],C.sweaterDark);R(g,-hw,-43,B.w,4,C.sweaterDark);P(g,[[-6,-72],[6,-72],[0,-61]],C.shirt);R(g,-1-lg,-39,lg,2,'#5c6068');}
 else if(outfit==='huaso'){P(g,[[-sh2-1,-71],[sh2+1,-71],[hw+6,-46],[-hw-6,-46]],'#9a2b2b');for(let i=0;i<4;i++)R(g,-hw-4,-66+i*6,B.w+8,2,i%2?'#e2c98a':'#3c4b7a');R(g,-hw-1,-42,B.w+2,4,'#2b2724');R(g,-3-lg,-20-liftL,lg+3,13,'#2a2522');R(g,1,-20-liftR,lg+3,13,'#2a2522');}
 else if(outfit==='china'){for(let i=0;i<5;i++)R(g,-20+i*9,-44+(i%2)*6,4,4,'#c5476a');R(g,-15,-56,30,3,'#ffffff');}
 else if(outfit==='skirt'){P(g,[[-5,-72],[5,-72],[0,-58]],C.shirt);R(g,-1,-66,2,9,C.burdeo);R(g,-tw-5,-25,B.w+10,2,C.burdeoLight);}
 else if(outfit==='teacher'){P(g,[[-6,-72],[6,-72],[0,-58]],'#e3ddce');R(g,-1,-70,2,10,'#3c4f6a');}
 if(o.id==='ruzio'){g.save();g.translate(-shX,-70);g.rotate(ang(-1,.1));g.scale(1,armLen(-1));R(g,-aw+1,23,aw,2,'#2b2b2b');R(g,-aw+1,21,aw,1,'#8a5a3a');g.restore();}
 if(o.bandage||o.hanky){g.save();g.translate(shX,-70);g.rotate(ang(1,.1));g.scale(1,armLen(1));if(o.bandage){R(g,-2,23,aw+2,9,'#f1eee6');R(g,0,26,aw-2,2,'#b23a3a');}if(o.hanky)R(g,-1,30,10,7,'#ffffff');g.restore();}
 // Cuello ortopédico, bien notorio.
 let neck=-73;if(o.collar){R(g,-15,-89,30,17,KINK);R(g,-14,-88,28,15,'#e8dcc2');R(g,-14,-88,28,3,'#c9b994');R(g,-14,-76,28,3,'#c9b994');R(g,-2,-86,4,10,'#d6c6a3');neck=-87;}
 // Coté lleva el pelo largo y suelto: dos mechones caen sobre los hombros, bajo la cabeza recortada del sprite.
 if(o.id==='cote'&&!headCrop('cote')?.school){for(const [lx,len,s] of [[-16,24,-1],[10,21,1]])for(let i=0;i*6<len;i++){const ox=lx+(i%2?s:0),w=i*6+6>len?4:6,hh=Math.min(6,len-i*6);R(g,ox-1,neck-6+i*6,w+2,hh+1,'#0c090a');R(g,ox,neck-6+i*6,w,hh,'#1c181a');R(g,ox+2,neck-5+i*6,1,hh-2,'#3e363a');}}
 // Cabeza: la del sprite real o, para compañeros y profesores, una genérica del mismo tamaño.
 g.save();g.translate(0,neck+2);const real=o.id&&spriteHead(g,o.id,HEAD_W,dir);let top;
 if(!real){const seed=o.seed||0,[skin,hair]=generic[seed%generic.length],adult=outfit==='teacher',hc2=adult?'#7d7a74':hair,s=adult?1:1.08,long=seed%2&&!adult;g.save();g.scale(s,s);
  // Cara redondeada con orejas, flequillo, cejas, ojos con brillo y boca; las niñas (semilla impar) con pelo largo a los lados.
  if(long){R(g,-15,-30,30,26,KINK);R(g,-14,-29,28,24,hc2);}
  R(g,-13,-28,26,26,KINK);R(g,-11,-30,22,30,KINK);R(g,-15,-19,30,8,KINK);
  R(g,-12,-27,24,24,skin);R(g,-10,-29,20,28,skin);R(g,-14,-18,3,6,skin);R(g,11,-18,3,6,skin);R(g,-12,-6,24,3,C.skinDark);
  R(g,-12,-33,24,6,KINK);R(g,-13,-31,26,8,hc2);R(g,-11,-34,22,4,hc2);R(g,-13,-25,4,5,hc2);R(g,9,-25,4,5,hc2);R(g,dir>0?-6:-2,-25,8,3,hc2);
  const ex=dir>0?1:-1;R(g,-7+ex,-18,4,4,'#1e1f24');R(g,4+ex,-18,4,4,'#1e1f24');R(g,-6+ex,-18,1,1,'#ffffff');R(g,5+ex,-18,1,1,'#ffffff');
  R(g,-8+ex,-21,5,1,hc2);R(g,4+ex,-21,5,1,hc2);R(g,-1+ex,-13,2,3,C.skinDark);R(g,-4+ex,-8,8,2,'#7c4c45');
  if(adult){R(g,-10,-19,20,1,'#2b2b2b');R(g,-9,-20,7,5,'#2b2b2b80');R(g,2,-20,7,5,'#2b2b2b80');}g.restore();top=-34*s;}
 else top=-real;
 if(outfit==='huaso'){R(g,-26,top+4,52,5,'#d9c27a');R(g,-13,top-8,26,13,'#cdb46a');R(g,-13,top+2,26,3,'#2b2724');}
 g.restore();
 g.restore();};
// Marco de película para cada recuerdo.
D.frame=function(g,x,y,w,h,active){R(g,x-14,y-28,w+28,h+56,'#0d0d10');for(let i=0;i<Math.floor((w+28)/26);i++){R(g,x-6+i*26,y-21,13,10,active?'#d8cfb7':'#5b5a55');R(g,x-6+i*26,y+h+12,13,10,active?'#d8cfb7':'#5b5a55');}};
// Escenas: w=440, h=250, suelo en h-28. t avanza mientras el recuerdo está activo.
const S={};
S.tobi=(g,t,w,h)=>{const p=t%7,floor=h-28;R(g,0,0,w,h,C.burdeo);for(let i=0;i<11;i++)R(g,i*42,0,20,h-40,i%2?'#5a1829':'#7a2338');R(g,0,0,w,22,'#4a1322');for(let i=0;i<16;i++)P(g,[[i*28,22],[i*28+24,22],[i*28+12,38]],['#d33a3a','#f2efe6','#2f4a9a'][i%3]);R(g,0,floor-6,w,h-floor+6,'#7a5a3a');for(let i=0;i<12;i++)R(g,i*38,floor-6,2,h,'#5f442b');
 const couples=[{cx:110,id:null,seed:1},{cx:250,id:'tobi',seed:2},{cx:370,id:null,seed:3}];
 for(const c of couples){const a=t*2.2+c.cx,dx=Math.cos(a)*34,fall=c.id==='tobi'&&p>4.2;const sz=.85+Math.sin(a)*.08;
  D.kid(g,c.cx-dx,floor,{h:118*sz,outfit:'china',seed:c.seed+4,t,walk:true,dir:dx>0?1:-1,hanky:true});
  if(fall){const q=Math.min(1,(p-4.2)/.3),rot=q*1.55,up=p>6.2?Math.min(1,(p-6.2)/.6):0;D.kid(g,c.cx+30,floor-q*4,{id:'tobi',h:120,outfit:'huaso',rot:rot*(1-up),t:0,dir:1});if(p<5.2){for(let i=0;i<4;i++)R(g,c.cx+10+i*22,floor-8-((p*30+i*7)%16),10,6,'#c9b48ec0');T(g,'¡PLAF!',c.cx+50,floor-110,20,'#ffe39a');}}
  else D.kid(g,c.cx+dx,floor,{id:c.id,h:(c.id?122:116)*sz,outfit:'huaso',seed:c.seed,t,walk:true,dir:dx>0?-1:1,hanky:true});}};
S.marcelo=(g,t,w,h)=>{const p=t%6.5,floor=h-28;R(g,0,0,w,h,'#18233a');for(let r=0;r<5;r++){R(g,0,40+r*22,w,20,r%2?'#2a3448':'#323d52');for(let i=0;i<40;i++)R(g,(i*37+r*13)%w,44+r*22,5,7,['#c94c4c','#e6e0cf','#3c6bb0','#d7b25a'][(i+r)%4]);}
 R(g,30,10,8,40,'#9aa3ad');R(g,14,4,40,12,'#f4f0d0');R(g,0,floor-4,w,h,'#3d6b3a');R(g,0,floor-4,w,4,'#e8e6dc');
 // Reja y salto dimensionados para que Marcelo quede dentro del cuadro en todo el salto.
 const fx=230;for(let i=0;i<9;i++){R(g,fx-60+i*15,floor-90,4,90,'#8d949c');P(g,[[fx-62+i*15,floor-90],[fx-54+i*15,floor-90],[fx-58+i*15,floor-100]],'#8d949c');}R(g,fx-62,floor-88,124,4,'#6e757d');R(g,fx-62,floor-46,124,4,'#6e757d');
 let x,y,rot=0,armUp=false,band=false;if(p<1.2){x=60+p*80;y=floor;}else if(p<2.7){x=fx-70;y=floor-(p-1.2)/1.5*88;armUp=true;}else if(p<3.3){const q=(p-2.7)/.6;x=fx-70+q*140;y=floor-88-Math.sin(q*Math.PI)*18;armUp=true;}else if(p<3.6){const q=(p-3.3)/.3;x=fx+70;y=floor-88+q*88;}else{x=fx+70;y=floor;band=true;}
 D.kid(g,x,y,{id:'marcelo',h:104,t,walk:p<1.2,dir:1,armUp,bandage:band||p>3.3,rot});
 if(p>3.3&&p<4.3){for(let i=0;i<3;i++)R(g,x+16+i*6,y-40+((p-3.3)*60+i*9)%40,4,5,'#b4232f');T(g,'¡AU!',x+34,y-120,22,'#ffe39a');}};
S.pallo=(g,t,w,h)=>{const p=t%5.5,floor=h-28,shake=p<4.6?Math.sin(t*46)*4:0;g.save();g.translate(shake,Math.cos(t*39)*2);
 R(g,-10,0,w+20,h,'#d8cfb8');R(g,-10,h-90,w+20,62,C.burdeo);R(g,70,30,220,90,'#2f4a3a');R(g,70,30,220,6,'#6b5a42');g.strokeStyle='#e9eadf';g.lineWidth=2;g.beginPath();g.moveTo(90,60);g.lineTo(150,58);g.moveTo(90,80);g.lineTo(190,84);g.stroke();T(g,'2 + 2 =',210,72,14,'#e9eadf');
 const lamp=Math.sin(t*6)*.4;g.save();g.translate(360,0);g.rotate(lamp);R(g,-1,0,3,40,'#3b3b3b');R(g,-14,40,28,10,'#e9d58f');g.restore();
 R(g,-10,floor-4,w+20,h,'#8a6f50');for(let i=0;i<3;i++){R(g,40+i*140,floor-46,90,8,'#9a7a52');R(g,48+i*140,floor-38,6,38,'#6f5536');R(g,122+i*140,floor-38,6,38,'#6f5536');}g.restore();
 D.kid(g,((p*120)%560)-40,floor,{seed:2,h:108,t,run:true,dir:1});D.kid(g,((p*120+180)%560)-40,floor,{seed:5,h:110,t,run:true,dir:1});
 D.kid(g,-60+p*105,floor,{id:'pallo',h:124,t,run:true,stiff:true,collar:true,dir:1});if(p<4.6)T(g,'¡TEMBLOR!',w/2,24,22,'#b4232f');};
S.ruzio=(g,t,w,h)=>{const p=t%6.5,floor=h-28;R(g,0,0,w,h,'#cfdccb');for(let i=0;i<14;i++)for(let j=0;j<6;j++)R(g,i*32+(j%2)*16,j*26,30,24,(i+j)%2?'#c3d2bf':'#d7e2d2');R(g,0,h-96,w,68,C.burdeo);T(g,'CASINO',w-70,28,14,'#6e1f33');
 R(g,0,floor-4,w,h,'#9b8a72');R(g,40,floor-62,300,10,'#b88d5c');R(g,50,floor-52,6,48,'#7b5c3a');R(g,324,floor-52,6,48,'#7b5c3a');for(let i=0;i<5;i++){R(g,60+i*56,floor-70,34,8,'#eeeeee');R(g,64+i*56,floor-72,26,4,'#7a4e2b');}
 const chairX=250,hitC=p>3.1;g.save();g.translate(chairX,floor);if(hitC)g.rotate(Math.min(1.3,(p-3.1)*4));R(g,-12,-40,24,6,'#7b5c3a');R(g,-12,-40,4,40,'#7b5c3a');R(g,8,-40,4,40,'#7b5c3a');R(g,-12,-70,4,34,'#7b5c3a');g.restore();
 const x=30+p*62,wob=Math.sin(t*3.2)*16,rot=Math.sin(t*4.1)*.28;D.kid(g,x,floor+wob*.15,{id:'ruzio',h:122,t,walk:true,rot,dir:Math.sin(t*1.7)>-.6?1:-1});
 T(g,'hic',x+40+Math.sin(t*5)*6,floor-150-(t*20%30),16,'#f0e6c8');if(p>3.1&&p<3.8)T(g,'¡CLONK!',chairX,floor-100,18,'#b4232f');};
S.pulga=(g,t,w,h)=>{const p=t%7,floor=h-28;R(g,0,0,w,h,'#8fb4cf');R(g,0,40,w,110,C.burdeo);for(let i=0;i<8;i++)R(g,20+i*55,60,30,34,'#e3d9c3');R(g,0,140,w,10,'#4d1424');R(g,370,20,14,120,'#5b4330');for(let i=0;i<5;i++)R(g,340+i*12,10+((i*17)%30),46,30,'#3f6b3b');R(g,0,floor-6,w,h,'#a7a39a');
 let x,rot=0,lie=false;if(p<2.4){x=40+p*90;}else{x=40+2.4*90+Math.min(.3,p-2.4)*60;const q=Math.min(1,(p-2.4)/.3);rot=-q*1.57;lie=true;}
 // Otros niños se cruzan justo en el momento del choque.
 const cx=p<2.4?420-p*100:180+Math.max(0,p-2.4)*-20;D.kid(g,p<2.4?20+p*90-70:150,floor,{seed:1,h:108,t,run:p<2.4,dir:1});D.kid(g,cx,floor,{seed:3,h:110,t,run:p<2.4,dir:-1,rot:p>2.4?.25:0});D.kid(g,cx+30,floor,{seed:4,h:104,t,run:p<2.4,dir:-1});
 D.kid(g,x,floor,{id:'pulga',h:120,t,run:!lie,dir:1,rot});
 if(p>2.35&&p<3)T(g,'¡PUM!',x+10,floor-140,24,'#ffe39a');if(lie){for(let i=0;i<3;i++){const a=t*4+i*2.1;T(g,'*',x+56+Math.cos(a)*22,floor-30+Math.sin(a)*8,18,'#ffe39a');}if(p>4)for(let i=0;i<3;i++)D.kid(g,x-30+i*55,floor,{seed:i+6,h:104,dir:i?-1:1});}};
S.cote=(g,t,w,h)=>{const floor=h-28;R(g,0,0,w,h,'#9cc0d8');R(g,0,70,w,80,'#c9c1ae');for(let i=0;i<9;i++)R(g,10+i*50,82,28,40,'#8fa6b8');R(g,0,150,w,10,'#9b9584');for(let i=0;i<30;i++)R(g,(i*16)%w,floor-60+(i%3)*4,10,14,['#3c4b6b','#7c3b3b','#5b6b4b'][i%3]);R(g,0,floor-6,w,h,'#7c7a75');for(let i=0;i<10;i++)R(g,i*48,floor+6,24,4,'#e8e3d4');
 const bob=Math.abs(Math.sin(t*5))*-4,x=170+Math.sin(t*.7)*10;
 for(let i=0;i<3;i++)D.kid(g,x-90-i*60,floor+bob,{seed:i+1,h:108,t,walk:true,dir:1});
 // Estandarte burdeo con flecos dorados, movido por el viento.
 const hand=D.kidHand('cote',124,-1.25),px=Math.round(x+(hand?hand.x-2:42)),top=floor-210;R(g,px,top,4,170,'#c9b37a');R(g,px-2,top-8,8,8,C.gold);const wave=i=>Math.sin(t*4+i*.6)*6;const pts=[];for(let i=0;i<=8;i++)pts.push([px+4+i*11,top+6+wave(i)]);for(let i=8;i>=0;i--)pts.push([px+4+i*11,top+78+wave(i)]);P(g,pts,C.burdeo);for(let i=0;i<9;i++)R(g,px+4+i*11,top+78+wave(i),8,6,C.gold);T(g,'COLEGIO',px+48,top+42+wave(4),12,'#e8d9a8');
 D.kid(g,x,floor+bob,{id:'cote',h:124,t,walk:true,outfit:'skirt',dir:1,armOut:true});};
// Pita, la perrita de Chelo, de cachorra (fotos en Downloads/Amigos/Pita_referencias): mezcla de ovejero,
// lomo gris oscuro y negro, patas, mejillas y pecho color fuego, hocico oscuro y orejas con la punta doblada.
const PITA={coat:'#5e5248',back:'#2f2926',tan:'#c58a4c',tanD:'#9c6a38',muzzle:'#2a2321',nose:'#141010',eye:'#1c1410'};
// Cachorra de perfil con los pies en (x,y). dir 1 mira a la derecha. held: en brazos; peek: solo asoma la cabeza (el resto lo tapa la caja).
D.pita=function(g,x,y,o={}){const dir=o.dir||1,t=o.t||0,step=o.walk?Math.sin(t*14):0,wag=Math.sin(t*(o.wag?20:4))*(o.wag?.6:.15),k=o.s||1.4,c=PITA;
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(dir*k,k);
 if(!o.peek){g.save();g.translate(-12,-15);g.rotate(-1+wag);R(g,-2,-8,4,9,c.back);g.restore();
  if(o.held){R(g,-10,-8,4,8,c.tanD);R(g,6,-8,4,8,c.tan);}
  else{R(g,-11+step*2,-7,4,7,c.tanD);R(g,-6-step*2,-7,4,7,c.tan);R(g,4+step*2,-7,4,7,c.tanD);R(g,8-step*2,-7,4,7,c.tan);}
  R(g,-13,-17,24,11,c.coat);R(g,-13,-17,22,5,c.back);R(g,-11,-8,18,2,c.tanD);R(g,6,-14,6,8,c.tan);}
 // Cabeza grande de cachorra, con mejillas fuego, hocico oscuro y orejas dobladas.
 R(g,5,-30,15,14,c.coat);R(g,5,-30,15,3,c.back);R(g,8,-21,11,5,c.tan);R(g,16,-23,7,6,c.muzzle);R(g,21,-23,3,3,c.nose);
 R(g,13,-26,3,3,c.eye);R(g,12,-28,4,1,c.tan);
 R(g,6,-35,5,7,c.back);R(g,9,-36,5,3,c.back);R(g,7,-33,3,4,c.tanD);
 g.restore();};
// Recuerdo de Pita: Chelo, Pallo y Ruzio cruzan una plaza, encuentran a Pita en una cajita debajo de un banco,
// Chelo la saca y la abraza, y se la llevan.
S.pita=(g,t,w,h)=>{const p=t%9.5,floor=h-28;const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#cfe3e6');sky.addColorStop(1,'#eef0dc');g.fillStyle=sky;g.fillRect(0,0,w,h);
 for(let i=0;i<6;i++)R(g,i*80-10,70+(i%2)*14,64,floor-70,['#c9b8a2','#b9c3c8','#d8cdb6'][i%3]);
 R(g,0,floor-70,w,60,'#7ea35a');
 // Árboles de plaza con el tronco pintado de blanco.
 for(const [tx,s] of [[40,1],[180,.8],[400,1.1]]){R(g,tx-6*s,floor-110*s,12*s,110*s-10,'#6b5440');R(g,tx-6*s,floor-44*s,12*s,34*s,'#eeeae0');g.fillStyle='#4f7d3a';for(const [ox,oy,r] of [[0,-130,38],[-26,-112,28],[26,-110,30]]){g.beginPath();g.arc(tx+ox*s,floor+oy*s,r*s,0,Math.PI*2);g.fill();}}
 R(g,0,floor-10,w,h,'#c9b79a');for(let i=0;i<26;i++)R(g,(i*53)%w,floor+(i*7)%20,4,3,'#a8957a');
 // Banco y cajita debajo.
 const bx=300,bw=110;R(g,bx,floor-54,bw,8,'#8a5a32');R(g,bx,floor-80,bw,6,'#8a5a32');R(g,bx,floor-69,bw,5,'#8a5a32');for(const lx of [bx+8,bx+bw-14])R(g,lx,floor-74,6,74,'#3c3c3c');
 const boxX=bx+38,inBox=p<4.4;
 const stop=2.6,go=6.2,walkOut=Math.max(0,p-go)*70,base=40+Math.min(p,stop)*80+walkOut,held=p>=4.4;
 const walk=p<stop||p>go,cheer=p>4.8&&p<go,reach=Math.min(1,Math.max(0,(p-3.2)/.7))*(held?1:1),cx=base+reach*40;
 if(inBox){const bob=p>2.2?Math.abs(Math.sin(t*3))*2:0;D.pita(g,boxX+36,floor+3-bob,{dir:-1,t,peek:true,s:1.3});}
 R(g,boxX,floor-24,36,20,'#b58a55');R(g,boxX,floor-24,36,3,'#8f6a3e');P(g,[[boxX,floor-24],[boxX-8,floor-32],[boxX+4,floor-24]],'#c79c66');P(g,[[boxX+36,floor-24],[boxX+44,floor-31],[boxX+32,floor-24]],'#c79c66');
 D.kid(g,base-110,floor,{id:'ruzio',h:108,t,walk,dir:1,armUp:cheer});D.kid(g,base-55,floor,{id:'pallo',h:110,t,walk,dir:1,armUp:cheer});
 const chelo={id:'marcelo',h:106,t,walk:walk||(p>3.2&&p<3.9),dir:1,armOut:p>3.6&&!held,armAng:-.75,hug:held};
 if(held&&D.schoolBody('marcelo')){D.kid(g,cx,floor,{...chelo,only:'body'});D.pita(g,cx-6,floor-34,{dir:1,t,held:true,wag:true,s:1.3});D.kid(g,cx,floor,{...chelo,only:'arms'});}
 else{D.kid(g,cx,floor,chelo);if(held)D.pita(g,cx+32,floor-30,{dir:-1,t,held:true,wag:true,s:1.3});}
 if(p>2.2&&p<3.2)for(const dx of [-110,-55,0])T(g,'!',base+dx,floor-128,22,'#ffe39a');
 if(held&&p<go+1)for(let i=0;i<3;i++){const a=(p-4.4)*1.2+i*.7;T(g,'♥',cx+14+Math.sin(a*3+i)*12,floor-100-((a*30)%46),16,'#e2556a');}
 if(p>4.4&&p<6.4)T(g,'¡PITA!',cx+40,floor-150,22,'#ffe39a');};
D.scene=function(g,id,t,x,y,w,h,active){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);S[id](g,t,w,h);
 // Tono de recuerdo: cálido y con viñeta.
 g.fillStyle=active?'#ffd9a014':'#0c1620a0';g.fillRect(0,0,w,h);const v=g.createRadialGradient(w/2,h/2,h*.35,w/2,h/2,w*.62);v.addColorStop(0,'#00000000');v.addColorStop(1,'#000000a0');g.fillStyle=v;g.fillRect(0,0,w,h);g.restore();};
// Enemigos de la parte 4: caricaturas que huyen al ser derrotadas.
// Se dibujan dos veces: primero la silueta en tinta desplazada 2 px (contorno, como los sprites de los amigos) y luego los colores con su sombra.
const INK='#15121b';
function outlined(g,draw){for(const [dx,dy] of [[-2,0],[2,0],[0,-2],[0,2]]){g.save();g.translate(dx,dy);draw(()=>INK);g.restore();}draw(c=>c);}
function limb(g,x,y,ang,draw){g.save();g.translate(x,y);g.rotate(ang);draw();g.restore();}
// Pastero: polerón gris con capucha, jeans gastados y zapatillas. Al preparar el golpe echa el brazo atrás; al golpear lo lanza al frente.
D.pastero=function(g,x,y,o){const t=o.t||0,dir=o.dir||1,sw=o.walk?Math.sin(t*9):0,bob=o.walk?Math.abs(Math.sin(t*9))*2:Math.sin(t*2)*.8;
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(dir,1);if(o.hurt)g.globalAlpha=.6+Math.sin(t*60)*.4;
 const front=o.wind?2.5:o.strike?-1.55:sw*.45+.15,back=o.strike?.5:-sw*.45+.1;
 outlined(g,c=>{
  // Brazo de atrás.
  limb(g,-8,-86+bob,back,()=>{R(g,-4,0,8,28,c('#55595e'));R(g,-4,28,8,7,c('#a3826f'));});
  // Piernas y zapatillas.
  for(const [lx,col,sh] of [[1-sw*4,'#3f4a5c','#36404f'],[-10+sw*4,'#4e5a6b','#434e5d']]){R(g,lx,-48,10,42,c(col));R(g,lx+7,-48,3,42,c(sh));R(g,lx-2,-8,14,6,c('#e2ddd2'));R(g,lx-2,-2,14,2,c('#8a8780'));}
  // Polerón.
  g.save();g.translate(0,bob);
  P(g,[[-15,-92],[14,-92],[17,-46],[-17,-46]],c('#6a6e73'));P(g,[[-15,-92],[-8,-92],[-10,-46],[-17,-46]],c('#55595e'));
  R(g,-17,-50,34,4,c('#4b4f54'));R(g,-9,-66,20,10,c('#5d6166'));R(g,-9,-66,20,2,c('#4b4f54'));R(g,0,-90,2,12,c('#d6d2c8'));R(g,5,-90,2,10,c('#d6d2c8'));
  // Capucha y cara en sombra.
  R(g,-13,-120,28,32,c('#62666b'));R(g,-10,-123,22,4,c('#62666b'));R(g,-13,-120,6,32,c('#4f5358'));
  R(g,-1,-114,15,22,c('#b99a86'));R(g,-1,-114,15,5,c('#7d6658'));R(g,12,-116,4,26,c('#4b4f54'));
  R(g,7,-107,3,3,c('#1d1d1d'));R(g,3,-108,7,1,c('#4a3a33'));R(g,4,-98,8,2,c('#6d4a43'));R(g,2,-101,3,4,c('#a3826f'));
  g.restore();
  // Brazo de adelante con puño.
  limb(g,9,-86+bob,front,()=>{R(g,-4,0,9,30,c('#6a6e73'));R(g,3,0,2,30,c('#575b60'));R(g,-4,26,9,4,c('#4b4f54'));R(g,-4,30,9,8,c('#b99a86'));R(g,-4,36,9,2,c('#a3826f'));});
 });
 if(o.strike){g.globalAlpha=.8;for(let i=0;i<3;i++)R(g,40+i*4,-92+i*8,14-i*3,2,'#ffe9b0');g.globalAlpha=1;}
 if(o.wind)T(g,'!',2,-132,20,'#ffe39a');g.restore();};
// Vieja sapa: bata celeste con lunares, delantal, rulos de colores, lentes y cartera. Al preparar el chisme echa el brazo atrás con el papel.
D.sapa=function(g,x,y,o){const t=o.t||0,dir=o.dir||1,sw=o.walk?Math.sin(t*8):0,bob=o.walk?Math.abs(Math.sin(t*8))*1.5:Math.sin(t*2.4)*.8;
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(dir,1);if(o.hurt)g.globalAlpha=.6+Math.sin(t*60)*.4;
 const front=o.wind?2.7:o.throw?-2.1:sw*.3+.25,talk=o.wind||o.throw||Math.sin(t*7)>.6;
 outlined(g,c=>{
  // Brazo de atrás con la cartera.
  limb(g,-12,-80+bob,sw*.3-.05,()=>{R(g,-3,0,8,24,c('#7aa3c4'));R(g,-3,24,8,5,c('#b88a6c'));R(g,-9,25,16,13,c('#8a5a3a'));R(g,-9,25,16,3,c('#6a4028'));R(g,-1,30,3,3,c('#d6b45f'));});
  // Piernas con medias y zapatos.
  for(const [lx,sk] of [[2-sw*3,'#c8a68a'],[-9+sw*3,'#d8b89a']]){R(g,lx,-28,8,22,c(sk));R(g,lx-2,-6,12,6,c('#7a3b4f'));R(g,lx-2,-1,12,1,c('#4e2433'));}
  g.save();g.translate(0,bob);
  // Bata, lunares y delantal.
  P(g,[[-15,-86],[15,-86],[22,-26],[-22,-26]],c('#8fb7d6'));P(g,[[-15,-86],[-8,-86],[-13,-26],[-22,-26]],c('#7aa3c4'));R(g,-22,-30,44,4,c('#6f97b8'));
  for(let i=0;i<7;i++)R(g,-14+i*5,-80+(i%3)*16,3,3,c('#e6eef4'));
  P(g,[[-11,-64],[12,-64],[15,-33],[-14,-33]],c('#efe8d8'));P(g,[[-11,-64],[-6,-64],[-8,-33],[-14,-33]],c('#ddd3bf'));R(g,-6,-50,13,8,c('#ddd3bf'));R(g,-8,-84,3,20,c('#efe8d8'));R(g,6,-84,3,20,c('#efe8d8'));
  // Cabeza: rulos, pelo canoso, lentes y boca.
  R(g,-4,-91,8,6,c('#b88a6c'));R(g,-11,-112,22,23,c('#c99c7c'));R(g,-11,-112,5,23,c('#ad8063'));R(g,5,-99,5,3,c('#d98a8a'));
  R(g,-13,-118,26,9,c('#b3b0ab'));R(g,-13,-112,6,15,c('#b3b0ab'));R(g,-13,-118,26,2,c('#d0cdc8'));
  ['#e57b9b','#7bc1e5','#e5d27b','#9be57b'].forEach((col,i)=>{R(g,-13+i*7,-125,6,8,c(col));R(g,-12+i*7,-124,2,6,c('#ffffff88'));});
  R(g,1,-105,10,7,c('#3a3030'));R(g,2,-104,8,5,c('#cfe3ef'));R(g,5,-103,2,3,c('#1d1d1d'));R(g,-2,-103,3,1,c('#3a3030'));
  if(talk)R(g,3,-95,7,4,c('#5a1f26'));else R(g,3,-94,8,2,c('#8a3d3d'));
  g.restore();
  // Brazo de adelante: en la preparación sostiene el papel del chisme.
  limb(g,12,-80+bob,front,()=>{R(g,-3,0,8,24,c('#8fb7d6'));R(g,3,0,2,24,c('#7aa3c4'));R(g,-3,24,8,6,c('#c99c7c'));if(o.wind){R(g,-6,27,14,10,c('#f4efe2'));R(g,-4,30,10,1,c('#9a8f80'));R(g,-4,33,8,1,c('#9a8f80'));}});
 });
 if(o.wind)T(g,'!',0,-136,20,'#ffe39a');g.restore();};
// Hitos de la calle de la parte 4: cada tramo tiene sus lugares (barrio, plaza y avenida) para que se sienta el trayecto.
// x es la posición en pantalla del borde izquierdo, G el suelo y t el tiempo de la escena.
const PROP_W={almacen:240,paradero:200,plaza:520,kiosco:120,auto:170,fuente:260,schop:200};D.PROP_W=PROP_W;
const neonBox=(g,x,y,w,h,col,a)=>{g.save();g.globalAlpha=a*.18;R(g,x-3,y-3,w+6,4,col);R(g,x-3,y+h-1,w+6,4,col);R(g,x-3,y,4,h,col);R(g,x+w-1,y,4,h,col);g.globalAlpha=a;R(g,x,y,w,2,col);R(g,x,y+h-2,w,2,col);R(g,x,y,2,h,col);R(g,x+w-2,y,2,h,col);g.restore();};
D.prop=function(g,kind,x,G,t){
 if(kind==='almacen'){R(g,x,200,240,G-200,'#7d5c4a');R(g,x,200,14,G-200,'#6a4d3e');R(g,x-6,192,252,12,'#4a3530');R(g,x+30,206,180,34,'#efe2c0');R(g,x+30,236,180,4,'#c9b48a');T(g,'ALMACÉN',x+120,231,22,'#8a2b2b');
  for(let i=0;i<10;i++){R(g,x+10+i*22,250,22,20,i%2?'#e9e2d0':'#b8323a');R(g,x+10+i*22,270,22,4,i%2?'#c9c2b0':'#8a2228');}
  R(g,x+20,284,120,88,'#2b2a33');R(g,x+24,288,112,80,'#d9a85a40');R(g,x+24,316,112,3,'#5a4030');R(g,x+24,346,112,3,'#5a4030');
  const bot=['#5a2a18','#2e6b4a','#d6b45f','#7a3b4f','#3c6e9a','#c98a3a'];for(let j=0;j<8;j++){R(g,x+30+j*13,296,7,20,bot[j%6]);R(g,x+30+j*13,328,8,18,bot[(j+3)%6]);}
  R(g,x+160,288,56,G-288,'#3a2a24');R(g,x+164,292,48,60,'#d9a85a30');R(g,x+204,G-80,4,4,'#d6b45f');R(g,x+166,298,44,14,'#2e6b4a');T(g,'ABIERTO',x+188,309,9,'#e8f4ff');return;}
 if(kind==='paradero'){R(g,x+30,282,100,18,'#2f5d7c');T(g,'PARADERO',x+80,295,11,'#e8f4ff');R(g,x,300,160,10,'#2f5d7c');R(g,x,308,160,3,'#24485f');
  R(g,x+6,310,6,G-310,'#5b6670');R(g,x+148,310,6,G-310,'#5b6670');g.save();g.globalAlpha=.35;R(g,x+12,316,136,74,'#a9d3e8');g.restore();
  R(g,x+24,G-40,110,8,'#7b5c3a');R(g,x+30,G-32,5,32,'#3a3a3a');R(g,x+124,G-32,5,32,'#3a3a3a');
  R(g,x+180,272,5,G-272,'#5b6670');R(g,x+166,252,34,26,'#2f5d7c');R(g,x+170,258,26,12,'#e8f4ff');R(g,x+172,260,6,4,'#2f5d7c');R(g,x+180,260,6,4,'#2f5d7c');R(g,x+188,260,6,4,'#2f5d7c');R(g,x+172,270,5,4,'#15171c');R(g,x+189,270,5,4,'#15171c');return;}
 if(kind==='plaza'){R(g,x,G-26,520,26,'#2f5a3a');R(g,x,G-28,520,4,'#3f7a4c');for(let i=0;i<26;i++)R(g,x+6+i*20,G-30-(i%3)*2,4,4,'#4c9a66');
  for(const tx of [x+70,x+300,x+460]){const s=Math.sin(t*1.3+tx*.01)*2;R(g,tx-7,G-150,14,128,'#5a4030');R(g,tx-7,G-150,4,128,'#4a3426');
   R(g,tx-62+s,G-206,124,44,'#2a5e3f');R(g,tx-52+s,G-236,104,40,'#2f6b46');R(g,tx-38+s,G-258,76,30,'#3a7d52');R(g,tx-30+s,G-246,22,12,'#4c9a66');R(g,tx+8+s,G-222,18,10,'#4c9a66');}
  R(g,x+160,G-62,110,6,'#8a6a48');R(g,x+160,G-42,110,8,'#8a6a48');R(g,x+166,G-34,6,34,'#3a3a3a');R(g,x+258,G-34,6,34,'#3a3a3a');R(g,x+166,G-62,4,22,'#3a3a3a');R(g,x+260,G-62,4,22,'#3a3a3a');
  R(g,x+392,G-82,5,82,'#3a4048');R(g,x+366,G-104,58,24,'#2e6b4a');R(g,x+366,G-104,58,3,'#3f8a62');T(g,'PLAZA',x+395,G-87,12,'#e8f4ff');return;}
 if(kind==='kiosco'){R(g,x,300,120,G-300,'#2e7a5a');R(g,x,300,10,G-300,'#256449');R(g,x-8,286,136,16,'#1f5a42');T(g,'KIOSCO',x+60,299,13,'#f0e3b8');R(g,x+10,318,100,48,'#f0e3b8');
  const mag=['#e05050','#3c6e9a','#d6b45f','#7a3b4f','#2e6b4a','#e57b9b'];for(let k=0;k<6;k++){R(g,x+14+k*16,324,12,18,mag[k]);R(g,x+16+k*16,328,8,2,'#ffffff');}R(g,x+6,366,108,6,'#1f5a42');return;}
 if(kind==='auto'){P(g,[[x+34,G-40],[x+52,G-66],[x+124,G-66],[x+144,G-40]],'#8a2f2f');P(g,[[x+44,G-42],[x+56,G-61],[x+86,G-61],[x+86,G-42]],'#9fc3d6');P(g,[[x+92,G-42],[x+92,G-61],[x+120,G-61],[x+134,G-42]],'#9fc3d6');
  R(g,x,G-42,172,26,'#8a2f2f');R(g,x,G-42,172,4,'#a84040');R(g,x,G-20,172,4,'#5e1f1f');R(g,x+166,G-36,6,6,'#ffe39a');R(g,x,G-36,5,6,'#e05050');R(g,x+88,G-34,10,2,'#5e1f1f');
  for(const wx of [x+24,x+120]){R(g,wx,G-20,28,20,'#15171c');R(g,wx+8,G-14,12,8,'#8a8f84');}return;}
 if(kind==='fuente'){R(g,x,190,260,G-190,'#3a2f4a');R(g,x,190,12,G-190,'#2f263d');const f=.75+Math.sin(t*9)*.08+(Math.sin(t*23)>.94?-.4:0);
  R(g,x+10,200,240,48,'#1b1626');neonBox(g,x+10,200,240,48,'#ff4fa3',f);g.save();g.globalAlpha=f;T(g,'FUENTE DE SODA',x+130,233,20,'#ff8fd0');g.restore();
  R(g,x+20,270,220,104,'#1b1626');g.save();g.globalAlpha=.3;R(g,x+24,274,212,96,'#f0a25a');g.restore();R(g,x+30,330,200,8,'#d8cfb7');for(let i=0;i<5;i++){R(g,x+44+i*40,338,10,30,'#c8323a');R(g,x+40+i*40,334,18,5,'#e05050');}
  R(g,x+24,380,212,4,'#5be3ff');return;}
 if(kind==='schop'){R(g,x,210,200,G-210,'#2a3a4a');R(g,x,210,12,G-210,'#223040');const f=.8+Math.sin(t*7+1)*.1;R(g,x+14,220,172,46,'#1a2028');neonBox(g,x+14,220,172,46,'#ffd94f',f);g.save();g.globalAlpha=f;T(g,'SCHOP',x+90,256,30,'#ffd94f');
  R(g,x+150,228,20,28,'#ffd94f');R(g,x+170,234,6,14,'#ffd94f');R(g,x+150,228,20,6,'#fff3d6');g.restore();R(g,x+20,286,74,62,'#1a2028');g.save();g.globalAlpha=.6;R(g,x+24,290,66,54,'#e0b05a');g.restore();R(g,x+55,290,2,54,'#1a2028');R(g,x+120,300,54,G-300,'#1a2028');R(g,x+124,304,46,50,'#e0b05a30');return;}};
// Farol con cono de luz.
D.lamp=function(g,x,G,t){R(g,x,250,6,G-250,'#3a4048');R(g,x,250,30,5,'#3a4048');R(g,x+22,253,16,7,'#ffe39a');g.save();g.globalAlpha=.1+Math.sin(t*3+x)*.01;P(g,[[x+24,260],[x+36,260],[x+76,G],[x-16,G]],'#ffe39a');g.restore();};
// Don Mario: unos 60 años, melena larga y ondulada hasta los hombros, castaño oscuro bien canoso; barba gris oscura;
// polera gris sin mangas, short rojo y zapatillas blancas. Se dibuja con contorno como los enemigos.
const MARIO={skin:'#c49473',skinSh:'#a97c5f',hair:'#463a33',hairHi:'#62554b',gray:'#a39d96',grayLt:'#bdb8b2',beard:'#5e5b57',beardHi:'#8a8682',beardDk:'#45423f'};
// Melena ondulada que cae hasta los hombros: filas que forman el contorno (con un leve vaivén) y puntas al final.
const MARIO_BACK=[[-185,10],[-180,16],[-175,19],[-170,21],[-164,22],[-158,23],[-152,24],[-146,25],[-140,26],[-134,27],[-128,28],[-122,28],[-116,27]].map(([y,hw],i)=>{const j=Math.round(Math.sin(i*1.3)*1.5);return[-hw+j,y,hw*2+j,7];}).concat([[-27,-112,10,8],[-15,-110,9,6],[6,-110,9,6],[17,-112,10,8]]);
const MARIO_FRONT=[[-15,-178,14,10],[1,-178,14,10],[-18,-170,7,10],[11,-170,7,10],[-18,-162,6,36],[12,-162,6,36],[-24,-128,10,22],[14,-128,10,22]];
// Mechones ondulados: hebras verticales que serpentean; algunas son canas (grey de cada 16).
function waves(g,c,list,sw,grey){const ink=c('x')===INK;for(const [x0,y0,w,h] of list){const x=x0+(x0<-10?-sw:x0>4?sw:0);R(g,x,y0,w,h,c(MARIO.hair));if(ink)continue;
 for(let xx=x+1;xx<x+w-1;xx+=3){const n=((Math.round(xx)*37+11)%16+16)%16,col=n<grey?MARIO.gray:n<grey+2?MARIO.grayLt:n<grey+7?MARIO.hairHi:'#2f2621';for(let yy=y0;yy<y0+h-1;yy+=2){const ox=Math.round(Math.sin(yy*.24+xx*.15)*2);if(xx+ox>x&&xx+ox<x+w-1)R(g,xx+ox,yy,1,2,col);}}}}
D.mario=function(g,x,y,o={}){const k=(o.h||150)/150,t=o.t||0,S=MARIO;g.save();g.translate(Math.round(x),Math.round(y));g.scale(k*(o.dir||1),k);
 const sw=Math.round(Math.sin(t*2)*1.2),arm=o.give!=null?-1.35*o.give:o.wave?Math.sin(t*6)*.5-1.4:0;
 outlined(g,c=>{
  // Melena por detrás de la espalda.
  waves(g,c,MARIO_BACK,sw,5);
  // Brazo de atrás.
  R(g,-28,-120,8,40,c(S.skin));R(g,-28,-120,3,40,c(S.skinSh));R(g,-28,-80,8,8,c('#b4846a'));
  // Piernas, calcetines y zapatillas blancas.
  for(const lx of [-13,3]){R(g,lx,-50,10,40,c(S.skin));R(g,lx,-50,3,40,c(S.skinSh));R(g,lx+3,-32,5,2,c(S.skinSh));R(g,lx,-14,10,5,c('#f0ede6'));
   R(g,lx-2,-10,16,7,c('#f2efe8'));R(g,lx+10,-8,4,5,c('#e4e0d6'));R(g,lx+3,-8,6,2,c('#9aa0a8'));R(g,lx-2,-3,16,3,c('#c9c3b6'));}
  // Short rojo.
  P(g,[[-18,-78],[19,-78],[21,-48],[2,-48],[1,-58],[-1,-58],[-2,-48],[-19,-48]],c('#c8323a'));P(g,[[-18,-78],[-11,-78],[-12,-48],[-19,-48]],c('#a8282f'));R(g,-18,-78,37,4,c('#a8282f'));R(g,10,-70,6,1,c('#8f2128'));
  // Hombros y polera gris sin mangas, con algo de guata.
  R(g,-21,-126,9,10,c(S.skin));R(g,13,-126,9,10,c(S.skin));
  P(g,[[-12,-130],[12,-130],[15,-118],[20,-110],[22,-92],[23,-80],[21,-74],[-21,-74],[-23,-80],[-22,-92],[-20,-110],[-15,-118]],c('#8d9196'));
  P(g,[[-12,-130],[-7,-130],[-12,-112],[-15,-92],[-15,-74],[-21,-74],[-23,-80],[-22,-92],[-20,-110],[-15,-118]],c('#777b80'));
  R(g,-21,-77,42,3,c('#6f7378'));R(g,4,-96,12,1,c('#7c8085'));R(g,-6,-130,12,6,c(S.skin));R(g,-7,-125,14,2,c('#7c8085'));
  // Cuello y cara.
  R(g,-6,-136,12,8,c(S.skinSh));R(g,-13,-166,26,34,c(S.skin));R(g,-13,-166,4,34,c('#b0805f'));
  R(g,-6,-159,12,1,c(S.skinSh));
  R(g,-10,-155,8,2,c('#3f3a36'));R(g,2,-155,8,2,c('#3f3a36'));R(g,-9,-151,6,3,c('#efe8de'));R(g,3,-151,6,3,c('#efe8de'));R(g,-7,-151,3,3,c('#1d1d1d'));R(g,5,-151,3,3,c('#1d1d1d'));
  R(g,-11,-149,2,1,c(S.skinSh));R(g,10,-149,2,1,c(S.skinSh));R(g,-1,-149,4,9,c('#ad8064'));R(g,2,-142,2,2,c('#94694f'));
  // Barba gris oscura con bigote.
  P(g,[[-14,-143],[14,-143],[14,-130],[9,-121],[3,-117],[-3,-117],[-9,-121],[-14,-130]],c(S.beard));R(g,-10,-142,20,4,c(S.beardDk));
  if(c('x')!==INK){for(let yy=-138,r=0;yy<-121;yy+=3,r++)for(let xx=-12+(r&1)*3;xx<11;xx+=5)if(Math.abs(xx+1)<13-(yy>-130?(yy+130)*1.2:0)){const n=((xx*31+yy*17)%8+8)%8;R(g,xx,yy,n<3?2:1,2,n<3?S.beardHi:S.beardDk);}}
  R(g,-4,-135,8,2,c('#6e3e38'));
  // Melena por delante: chasquilla partida al medio y mechones que caen sobre los hombros.
  waves(g,c,MARIO_FRONT,sw,6);R(g,-1,-178,2,10,c('#2f2621'));
  // Brazo de adelante (gira para saludar o entregar la botella).
  g.save();g.translate(20,-120);g.rotate(arm);R(g,0,0,8,40,c(S.skin));R(g,5,0,3,40,c(S.skinSh));R(g,0,40,8,8,c('#b4846a'));
  if(o.bottle){R(g,-2,44,12,26,c('#5a2a18'));R(g,1,36,6,10,c('#5a2a18'));R(g,0,52,10,8,c('#e6d29a'));}g.restore();
 });
 g.restore();};
// Mano del brazo que entrega (misma transformación que D.mario), para pasar la botella de mano en mano.
D.marioHand=(x,y,o={})=>{const k=(o.h||150)/150,dir=o.dir||1,a=-1.35*(o.give||0),lx=20+4*Math.cos(a)-44*Math.sin(a),ly=-120+4*Math.sin(a)+44*Math.cos(a);return{x:x+lx*k*dir,y:y+ly*k};};
// Retrato de diálogo de 96 px.
D.portrait=function(c,id){const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,96,96);g.fillStyle='#203748';g.fillRect(0,0,96,96);const img=M.images[id],b=M.bounds[id];
 if(img&&b){const sw=b.w*.64,sh=b.h*.34,k=Math.min(88/sw,90/sh);g.drawImage(img,b.x+(b.w-sw)/2,b.y,sw,sh,(96-sw*k)/2,96-sh*k,sw*k,sh*k);return;}
 if(id==='mario'){g.save();g.translate(48,234);g.scale(1.25,1.25);D.mario(g,0,0,{h:150});g.restore();return;}
 if(id==='camanchaca'){for(let i=0;i<7;i++){g.fillStyle=['#82979d','#9daaad','#aeb8b6'][i%3];g.fillRect(6+i%3*3,12+i*9,75-i%2*12,12);}g.fillStyle='#dce0cc';g.fillRect(21,30,9,6);g.fillRect(63,30,9,6);}};
})();

/* Pixel art del recorrido lateral. Scooters, autos y local se dibujan en el mismo lienzo. */
(() => {'use strict';
const M=window.Magdaleno,S=window.Scooter,g=M.ctx,{F,line,circle,text,poly}=M.draw;
const ease=v=>{v=M.clamp(v,0,1);return v*v*(3-2*v);},carColors=['#c27868','#789eab','#d4b477','#8f85ac','#8aada0'],reduceMotion=matchMedia('(prefers-reduced-motion:reduce)');
const ridingPoses=new Map();
const gripPalettes=new Map();
function gripPalette(id){if(gripPalettes.has(id))return gripPalettes.get(id);let rgb=[213,168,132];try{const image=M.images[id],b=M.bounds[id],c=document.createElement('canvas');c.width=image.width;c.height=image.height;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);const pixels=ctx.getImageData(0,0,c.width,c.height).data,counts=new Map();for(let y=Math.floor(b.y+b.h*.655);y<b.y+b.h*.72;y++)for(let x=Math.floor(b.x+b.w*.80);x<b.x+b.w*.99;x++){const i=(y*c.width+x)*4,[r,green,blue,alpha]=pixels.slice(i,i+4);if(alpha>200&&r>95&&green>r*.48&&green<r*.97&&blue<r*.92){const key=[r,green,blue].join(',');counts.set(key,(counts.get(key)||0)+1);}}if(counts.size)rgb=[...counts].sort((a,b)=>b[1]-a[1])[0][0].split(',').map(Number);}catch{}
 const color=delta=>'rgb('+rgb.map(v=>M.clamp(v+delta,0,255)).join(',')+')',palette={skin:color(0),shadow:color(-40),light:color(25)};gripPalettes.set(id,palette);return palette;}
function grippingHand(point,palette){const x=Math.round(point.x),y=Math.round(point.y);F(x-3,y-3,6,6,palette.shadow);F(x-2,y-3,5,5,palette.skin);F(x-2,y-3,4,1,palette.light);F(x+1,y,2,3,palette.skin);F(x-2,y+1,2,1,palette.shadow);}
// La inclinación gira el cuerpo sobre los pies; el manubrio queda fijo, así que el brazo se resuelve con el objetivo girado.
function ridingPose(id,lean=0){lean=Math.round(lean*200)/200;const key=id+'|'+lean;if(ridingPoses.has(key))return ridingPoses.get(key);const bounds=M.bounds[id],height=97,width=bounds.w/bounds.h*height,cos=Math.cos(lean),sin=Math.sin(lean);
 // La solución con el codo abajo evita levantar el hombro para alcanzar el puño.
 const arm=left=>{const sx=(left?.24:.76)-.5,ex=left?.14:.86,hx=left?.13:.87,tx=left?12:34,ty=-44,dx=cos*tx+sin*ty-sx*width,dy=-sin*tx+cos*ty+.685*height,u={x:(ex-(left?.24:.76))*width,y:.185*height},v={x:(hx-ex)*width,y:.20*height},a=Math.hypot(u.x,u.y),b=Math.hypot(v.x,v.y),bend=-Math.acos(M.clamp((dx*dx+dy*dy-a*a-b*b)/(2*a*b),-1,1)),upper=Math.atan2(dy,dx)-Math.atan2(b*Math.sin(bend),a+b*Math.cos(bend)),base=Math.atan2(u.y,u.x);return[-(upper-base),-(bend+base-Math.atan2(v.y,v.x))];};
 const rig={crouch:.12,lift:0,lean,front:arm(false),back:arm(true)};ridingPoses.set(key,rig);return rig;}
S.x=at=>S.heroX+(at-(S.session?.distance||S.anim*8))*S.viewScale;
S.roadY=(lane,x=S.heroX)=>S.height*(S.vertical?.6+lane*.1:.57)+(S.vertical?0:lane*S.height*.105)+S.slope*(x-S.heroX);
// Tamaño de letra que en vertical se lee a 12 px o más en la pantalla del teléfono; en horizontal queda como está.
S.letra=n=>S.vertical?Math.max(n,Math.ceil(12/(S.escalaPantalla||1))):n;
// Encuadre: en horizontal se ven unos 304 m por delante. En vertical el metro ocupa menos ancho para conservar esa distancia
// y los scooters, autos y obras se dibujan al 80 %, así el choque sigue calzando con lo que se ve.
function encuadre(W,H){const v=S.vertical=H>=W;S.heroX=W*(v?.23:.24);S.viewScale=v?1.4:2.4;S.talla=v?.8:1;S.casas=v?1.35:1;}
function follower(i){const s=S.session,x=S.heroX-(83+i*75)*(S.vertical?.65:1),distance=s.distance-(S.heroX-x)/S.viewScale,trail=s.trail||[];let a=trail[0]||s,b=a;for(let j=trail.length-1;j>=0;j--){if(trail[j].distance<=distance){a=trail[j];b=trail[j+1]||a;break;}}const f=M.clamp((distance-a.distance)/Math.max(.01,b.distance-a.distance),0,1),lane=M.lerp(a.lane,b.lane,f),jumpY=M.lerp(a.jumpY,b.jumpY,f)*S.talla;return{x,lane,jumpY,y:S.roadY(lane,x)-jumpY};}
function sky(W,H,d){F(0,0,W,H,'#111e34');const glow=g.createLinearGradient(0,0,0,H*.6);glow.addColorStop(0,'#17213a');glow.addColorStop(.7,'#51445a');glow.addColorStop(1,'#b5836e');g.fillStyle=glow;g.fillRect(0,0,W,H*.6);const luna=H*(S.vertical?.24:.16);circle(W*.78,luna,20,'#e2c6a0');circle(W*.78-8,luna-5,17,'#263047');
 for(let i=0;i<31;i++)F((i*151+51-d*.025+W*10)%W,15+(i*31)%Math.max(20,H*.24),i%6?1:2,1,'#a9b3b7');
 for(let layer=0;layer<2;layer++)for(let i=-1;i<7;i++){const x=i*240-(d*(.035+layer*.028))%240,y=H*(S.vertical?.45:.41)+layer*H*.04;poly([[x-100,y],[x+10,y-65-layer*15],[x+100,y-28],[x+200,y]],layer?'#394258':'#30354e');}
 // Edificios lejanos en dos planos, con ventanas encendidas y tanques en las azoteas.
 for(let layer=0;layer<2;layer++){const paso=layer?96:74,vel=layer?.16:.08,base=H*(layer?.44:.42)+(S.vertical?H*.04:0),alto=S.vertical?1.7:1;for(let i=-1;i<15;i++){const n=Math.floor(d*vel/paso)+i,x=i*paso-(d*vel)%paso,h=((layer?25:52)+((n+15)*31%45+45)%45)*alto,w=paso-(layer?14:6);if(x>W)break;F(x,base-h,w,h+(layer?0:12),layer?'#354052':'#2b3349');F(x,base-h,3,h,layer?'#475266':'#38415a');if(layer)F(x+3,base-h+4,w-6,2,'#666173');
  if(((n%4)+4)%4===1){F(x+w*.6,base-h-11,13,9,layer?'#475266':'#38415a');F(x+w*.6+2,base-h-3,2,3,'#2b3349');F(x+w*.6+9,base-h-3,2,3,'#2b3349');}if(((n%5)+5)%5===2){F(x+w*.3,base-h-20,2,20,'#4a5468');F(x+w*.3-1,base-h-22,4,3,'#c9665d');}
  for(let r=0;r<Math.floor(h/15);r++)for(let j=0;j<4;j++)if((((n*7+r*5+j*3)%5)+5)%5<2)F(x+8+j*(w-12)/4,base-h+11+r*14,layer?6:4,layer?7:5,(n+r+j)%4?(layer?'#c79c69':'#94775f'):'#7fa3ac');}}
}
const HOUSE_RATE=1.3;// px por metro; el camino avanza a S.viewScale (2,4) y las casas quedan algo detrás.
const TONOS=['#6d6470','#7d665b','#566f72','#7b6e55','#5f6683','#7a5a60'];
function houses(W,H,d){const c=S.casas,paso=155*c,va=d*HOUSE_RATE*(S.vertical?S.viewScale/2.4:1);for(let i=-1;i<9;i++){const index=Math.floor(va/paso)+i,px=i*paso-va%paso,py=S.roadY(-1.7,px),v=((index%7)+7)%7;if(px>W+20)break;
 // En vertical la casa se dibuja agrandada desde su esquina.
 const x=c===1?px:0,y=c===1?py:0;if(c!==1){g.save();g.translate(px,py);g.scale(c,c);}
 // La vereda baja con la calle: el zócalo tapa la diferencia entre los dos extremos de la casa.
 const y2=y+S.slope*146;F(x,y-4,146,Math.max(4,y2-y+4),'#3a3f4b');M.fachada(g,{x,y,w:146,h:[74,112,88,118,80,104,96][v],p:49,n:index,color:TONOS[((index*5)%6+6)%6]});
 if(v%3===1)M.arbolCalle(g,x+148,y+3,.62);
 if(index%2===0){line(x+133,y,x+133,y-130,'#3a3d50',4);line(x+133,y-130,x+107,y-130,'#727176',3);F(x+98,y-129,18,4,'#f4ce91');g.globalAlpha=.16;circle(x+107,y-126,15,'#f8d5a4');g.globalAlpha=.1;poly([[x+98,y-125],[x+117,y-125],[x+163,y],[x+60,y]],'#f8d5a4');g.globalAlpha=1;}if(c!==1)g.restore();}
}
function road(W,H,d){const top0=S.roadY(-1.65,0),top1=S.roadY(-1.65,W);poly([[0,top0-9],[W,top1-9],[W,H],[0,H]],'#66646b');poly([[0,top0],[W,top1],[W,H],[0,H]],'#323d50');line(0,top0,W,top1,'#b0a28e',4);line(0,top0+9,W,top1+9,'#4a5062',2);
 for(const lane of [-.5,.5])for(let i=-1;i<W/90+1;i++){const x=i*90-(d*S.viewScale)%90,y=S.roadY(lane,x);line(x,y,x+42,y+S.slope*42,'#c4b28b',2);}
 for(let i=-1;i<W/240+1;i++){const x=i*240-(d*S.viewScale)%240,y=S.roadY(1.6,x);F(x,y,70,2,'#566173');F(x+19,y+9,95,1,'#4b5367');}
 // Vereda del primer plano: va más rápido que el camino y da la referencia de velocidad más clara.
 const near=d*S.viewScale*1.18,curb=2.35,y0=S.roadY(curb,0),y1=S.roadY(curb,W);
 poly([[0,y0],[W,y1],[W,H],[0,H]],'#4b4c57');line(0,y0,W,y1,'#a99b86',3);line(0,y0+5,W,y1+5,'#2c3444',2);
 for(let i=-1;i<W/64+1;i++){const x=i*64-near%64,y=S.roadY(curb,x);if(Math.floor((near+i*64)/64)%2===0)line(x,y,x+32,y+S.slope*32,'#b5675d',3);}
 for(let i=-1;i<W/110+2;i++){const x=i*110-near%110,y=S.roadY(curb,x)+14;line(x,y,x+60,y+S.slope*60,'#5d5e6a',1);}
 const post=d*S.viewScale*1.4;for(let i=-1;i<W/300+2;i++){const x=i*300-post%300,y=S.roadY(curb,x)+30;F(x,y-24,7,40,'#1c2433');F(x+1,y-24,5,4,'#c98d5e');F(x-3,y+12,13,4,'#141b28');}
 // Estelas: aparecen con la velocidad (casi nada en el plano, claras en la bajada). Se omiten con movimiento reducido.
 const k=reduceMotion.matches?0:M.clamp(((S.session?.speed||0)-55)/60,0,1);
 if(k>.04){const travel=d*S.viewScale*1.6,len=18+k*80;g.globalAlpha=.08+k*.24;
  for(let i=0;i<14;i++){const span=W+len+60,x=W-((i*233+travel)%span),y=i<9?H*.12+i*H*.045:S.roadY(curb,0)+14+(i-9)*H*.03,yy=y+S.slope*(x-S.heroX)*(i<9?0:1);line(x,yy,x+len,yy+(i<9?0:S.slope*len),i%3?'#d7b49a':'#efe3c8',1);}
  g.globalAlpha=1;}
}
function scooter(x,y,size,color='#e5b772',rider,pose={}){g.save();g.translate(Math.round(x),Math.round(y));g.rotate(Math.atan(S.slope||0)+(pose.hurt?Math.sin((pose.time||0)*26)*.018:0));g.scale(size/100,size/100);
 for(const wx of [-25,34]){circle(wx,7,8,'#0a1728');circle(wx,7,5,'#3d5163');const a=pose.spin||0;for(let j=0;j<3;j++){const t=a+j*2.094;line(wx,7,wx+Math.cos(t)*5.5,7+Math.sin(t)*5.5,'#9fb0ba',1.5);}circle(wx,7,1.8,'#c9d3d8');F(Math.round(wx+Math.cos(a)*6.2)-1,Math.round(7+Math.sin(a)*6.2)-1,2,2,'#e5b772');}F(-29,-1,62,5,'#16283a');F(-25,-4,55,4,color);line(32,2,18,-51,'#99a6ac',4);line(5,-52,36,-52,'#1a273b',4);F(4,-54,9,3,color);F(29,-54,10,3,color);F(-29,-7,13,3,'#d4d6bd');line(-25,3,-25,11,'#374d60',1);line(30,7,38,7,'#374d60',1);
 if(rider&&M.bounds?.[rider]){M.character(rider,-4,-8,97,{time:pose.time||0,armed:false,alpha:g.globalAlpha,speed:0,forwardArms:true,gripHands:true,rig:ridingPose(rider,pose.lean||0)});line(5,-52,36,-52,'#1a273b',4);F(4,-54,9,3,color);F(29,-54,10,3,color);const hands=M.rigOut[rider],palette=gripPalette(rider);grippingHand(hands.back,palette);grippingHand(hands.front,palette);}
 g.restore();}
S.drawScooter=scooter;
function car(o,x,y){g.save();g.translate(x,y);g.rotate(Math.atan(S.slope));if(S.talla!==1)g.scale(S.talla,S.talla);const col=carColors[o.color||0];circle(-30,2,10,'#101b2b');circle(30,2,10,'#101b2b');circle(-30,2,5,'#7f8992');circle(30,2,5,'#7f8992');poly([[-51,-8],[-47,-26],[-28,-29],[-14,-46],[21,-46],[39,-28],[51,-22],[51,-4],[-48,-4]],'#172639');poly([[-47,-11],[-43,-23],[-25,-25],[-11,-42],[19,-42],[36,-25],[47,-19],[47,-8]],col);poly([[-20,-27],[-9,-39],[3,-39],[3,-27]],'#759ba5');poly([[7,-39],[17,-39],[29,-27],[7,-27]],'#a0c1bd');line(-39,-20,40,-20,'#d5c9b6',2);F(-48,-19,6,6,'#f2d3a0');F(43,-18,5,5,'#d98980');F(-13,-22,7,2,'#23374b');g.restore();}
function obstacle(o){let x=S.x(o.at);if(x< -100||x>S.width+110)return;let y=S.roadY(o.lane,x);if(o.kind==='car'){if(o.clearedBy){const age=o.evadeAge||0;if(age>1.1)return;g.save();g.globalAlpha=1-age/1.1;car(o,x+age*90,y-age*65);g.restore();}else car(o,x,y);return;}g.save();g.translate(x,y);g.rotate(Math.atan(S.slope));if(S.talla!==1)g.scale(S.talla,S.talla);
 if(o.kind==='hole'){poly([[-35,-2],[-28,-10],[22,-12],[38,-2],[26,9],[-24,9]],'#bd9d79');poly([[-30,-1],[-24,-6],[20,-8],[31,-1],[22,5],[-20,5]],'#0e192b');line(-27,6,-12,7,'#7a8892',2);}
 else{F(-18,1,36,5,'#161f30');poly([[-13,1],[0,-34],[13,1]],'#dc9363');poly([[-8,-12],[-4,-21],[4,-21],[8,-12]],'#e8d7b0');F(-2,-32,4,4,'#ffcf9d');}g.restore();
}
function rescueGate(i){const s=S.session,px=S.x(S.rescueAt[i])+(S.vertical?14:0);if(s.rescued.length>i||px< -100||px>S.width+140)return;const py=S.roadY(0,px),id=s.roster[i],v=S.vertical,x=v?0:px,y=v?0:py;if(v){g.save();g.translate(px,py);g.scale(S.talla,S.talla);}scooter(x+24,y,88,'#c691a6',id);F(x-27,y-95,4,105,'#28384c');F(x+69,y-95,4,105,'#28384c');line(x-27,y-56,x+69,y-56,'#c2ae94',4);line(x-27,y-34,x+69,y-34,'#c2ae94',4);F(x+14,y-68,18,20,'#d3b574');F(x+20,y-62,6,7,'#4c3d40');const n=v?S.letra(12)/S.talla:0;text(S.names[id].toUpperCase(),x+20,y-(v?102+n*1.1:117),v?n:13,'#f3c799','center');text('CANDADO ATASCADO',x+20,y-102,v?n:9,'#d5c8c9','center');if(v)g.restore();}
function sign(at,copy,sub){const px=S.x(at);if(px< -250||px>S.width+250)return;const py=S.roadY(-1.65,px),v=S.vertical,x=v?0:px,y=v?0:py;if(v){g.save();g.translate(px,py);g.scale(S.letra(12)/12,S.letra(12)/12);}F(x-3,y-128,6,127,'#465367');F(x-93,y-128,186,45,'#263749');F(x-89,y-124,178,37,'#b6a27b');text(copy,x,y-107,12,'#253047','center');if(sub)text(sub,x,y-94,9,'#4b3c46','center');if(v)g.restore();}
// La Vieja Califa atiende detrás del mesón: el mueble la tapa de la cintura hacia abajo.
function vendor(x,y){const img=M.images.califa,b=M.bounds.califa;if(!img)return;const k=126/b.h,lift=Math.sin(S.anim*1.8)*.6;g.drawImage(img,b.x,b.y,b.w,b.h,x-b.w*k/2,y-b.h*k+lift,b.w*k,b.h*k);}
function bottle(x,y,scale=1){g.save();g.translate(x,y);g.scale(scale,scale);F(-5,-23,10,23,'#bb9455');F(-3,-29,6,8,'#d0ba7d');F(-4,-31,8,3,'#6e5148');F(-4,-16,8,9,'#eee0b1');F(-2,-14,4,5,'#6b4144');F(-4,-22,2,5,'#efd4a1');g.restore();}
function shop(W,H){const s=S.session;sky(W,H,0);
 // En vertical el local va arriba, a todo el ancho, y los amigos delante, más cerca de la cámara.
 if(S.vertical){const k=W/470,top=H*.44-356*k,f=W/400;F(0,top+332*k,W,H,'#333e50');F(0,top+350*k,W,4,'#8f8d86');g.save();g.translate(W/2-700*k,top);g.scale(k,k);local(s);trueque(s);g.restore();g.save();g.translate(W/2-300*f,H*.8-409*f);g.scale(f,f);amigos(s);g.restore();
  if(S.state==='ending')text('CONTINUARÁ…',W/2,H*.8+60,S.letra(26),'#eed5ad','center');else if(!s.traded)text('EL TRATO ESTÁ SOBRE EL MESÓN.',W/2,H*.8+60,S.letra(17),'#eed5ad','center');return;}
 const k=Math.min(W/960,H/500),top=(H-500*k)/2;F(0,top+332*k,W,H-top-332*k,'#333e50');F(0,top+350*k,W,Math.max(2,3*k),'#8f8d86');g.save();g.translate((W-960*k)/2,top);g.scale(k,k);local(s);amigos(s);trueque(s);
 if(s.traded){if(S.state==='ending')text('CONTINUARÁ…',480,461,21,'#eed5ad','center');}else text('EL TRATO ESTÁ SOBRE EL MESÓN.',480,460,17,'#eed5ad','center');g.restore();}
function local(s){F(501,114,399,242,'#645e6b');poly([[484,118],[529,77],[872,77],[915,118]],'#53475a');F(526,130,348,58,'#243a42');F(533,136,334,46,'#3c514e');text('BOTILLERÍA',700,152,13,'#d2c6ac','center');text('EL MUÑECO',700,174,26,'#f4c891','center');F(553,203,297,147,'#252a3d');F(561,210,280,100,'#ab8467');F(570,216,262,4,'#c2a080');F(570,262,262,4,'#c2a080');for(let i=0;i<8;i++){bottle(584+i*32,257,.8);bottle(584+i*32,300,.7);}vendor(707,360);F(541,323,320,38,'#735749');F(546,327,310,5,'#d4aa7b');F(551,344,291,3,'#9d7c62');text('LA VIEJA CALIFA',708,383,17,'#edc494','center');}
function trueque(s){if(s.traded){for(let i=0;i<3;i++)scooter(630+i*66,426,67,['#e5b772','#c797ae','#91bbae'][i]);if(S.state==='ending'||(s.endingDialogue?.index||0)>=3){F(480,304,120,73,'#d9cbb1');text('EL MUÑECO',540,320,11,'#463d39','center');line(489,326,591,326,'#8f7c68',1);text('Ahora me deben',540,345,10,'#563540','center');text('un favor',540,359,11,'#563540','center');}}}
function amigos(s){const ids=[s.hero,...s.rescued];ids.forEach((id,i)=>{const x=160+i*121;M.character(id,x,367,106,{time:S.anim+i*.4,armed:false,speed:0});if(!s.traded)scooter(x+23,409,83,['#e5b772','#c797ae','#91bbae'][i]);else if(i===0)bottle(x+38,315,1.4);});}
S.render=()=>{const W=S.width||960,H=S.height||540,s=S.session,d=s?.distance||S.anim*8;g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;S.width=W;S.height=H;encuadre(W,H);S.slope=.13*ease((d-S.downhillAt)/260);
 if(['story','vendor','ending'].includes(S.state)&&s){S.slope=0;shop(W,H);return;}sky(W,H,d);houses(W,H,d);road(W,H,d);sign(40,'EL VECINO','SIN MAGDALENO');sign(S.downhillAt-190,'BUENOS AIRES','EL MUÑECO →');sign(S.downhillAt+15,'BAJADA','CUIDADO · AUTOS');
 if(s?.routeHint&&s.routeHint.until>s.rideTime){const x=S.heroX+(S.vertical?120:155),y=S.roadY(s.routeHint.lane,x);g.globalAlpha=.75;line(x-45,y,x+100,y+145*S.slope,'#9adcc2',4);poly([[x+100,y+145*S.slope],[x+88,y-7+145*S.slope],[x+88,y+7+145*S.slope]],'#c6edc9');text('POR AQUÍ',x+25,y-10,S.letra(11),'#c6edc9','center');g.globalAlpha=1;}
 // Inclinación: adelante al acelerar y a alta velocidad, atrás al frenar. Se suaviza para que no tiemble.
 if(s){const t=S.anim,dt=t-(S.leanClock??t);S.leanClock=t;if(dt>0&&dt<.2){const accel=(s.speed-(S.leanSpeed??s.speed))/dt,target=M.clamp(accel/30,-1,1)*.05+(s.braking?-.06:0)+M.clamp((s.speed-40)/38,0,1)*.03;S.lean=M.lerp(S.lean||0,M.clamp(target,-.08,.08),Math.min(1,dt*5));}S.leanSpeed=s.speed;}
 const spin=s?s.distance*S.viewScale/7.5:0,lean=s&&!s.waiting?S.lean||0:0;
 const draw=[];for(const o of s?.obstacles||[])draw.push({y:S.roadY(o.lane,S.x(o.at)),paint:()=>obstacle(o)});
 if(s){for(let i=0;i<2;i++)draw.push({y:S.roadY(0,S.x(S.rescueAt[i])),paint:()=>rescueGate(i)});s.rescued.forEach((id,i)=>{const p=follower(i);draw.push({y:p.y+p.jumpY,paint:()=>scooter(p.x,p.y,(83-i*2)*S.talla,i?'#91bbae':'#c797ae',id,{time:S.anim+i*.25,air:p.jumpY>0,spin:spin*1.13+i,lean:lean*.8})});});}
 const x=S.heroX,jumpY=(s?.jumpY||0)*S.talla,e=S.talla,y=S.roadY(s?.lane||0,x)-jumpY;draw.push({y:y+jumpY,paint:()=>{g.save();if(s?.inv>0&&Math.floor(S.anim*12)%2)g.globalAlpha=.5;scooter(x,y,94*e,'#e5b772',s?.hero||M.order[0],{time:S.anim,hurt:s?.stumble>0,air:s?.jumpLeft>0,spin,lean});g.restore();if(s?.braking){F(x-35,y+16,17,2,'#d8aa76');F(x-22,y+21,10,2,'#9b7568');}if(s?.streak>=3&&s.waiting===null){const label='RACHA '+s.streak,n=S.letra(12),w=label.length*n*2/3+14,full=s.streak>=10,base=y-110*e;g.globalAlpha=.82;F(x+4-w/2,base-n-6,w,n+8,'#120c1c');g.globalAlpha=1;F(x+4-w/2,base,w*Math.min(s.streak,10)/10,2,full?'#ffd27a':'#eea16c');text(label,x+4,base-3,n,full?'#ffd27a':'#f6ead2','center');}}});draw.sort((a,b)=>a.y-b.y).forEach(item=>item.paint());
 if(s?.assist&&s.assist.until>s.rideTime){const id=s.assist.id,p=follower(s.rescued.indexOf(id)),x=p.x,y=p.y,color=M.heroes[id]?.color||'#f3a18e',name=S.helpRules[id].name,n=S.letra(10);text(name,S.vertical?Math.max(x,name.length*n*.3+6):x,S.vertical?y+16+n:y-99,n,color,'center');if(id==='cote'){const age=3-(s.assist.until-s.rideTime);g.strokeStyle=color;g.lineWidth=2;g.globalAlpha=Math.max(0,.7-age/4);for(let j=0;j<3;j++){g.beginPath();g.ellipse(x+5,y-75,18+age*75+j*16,12+age*24+j*7,0,0,Math.PI*2);g.stroke();}g.globalAlpha=1;}}
 const shade=g.createLinearGradient(0,H-70,0,H);shade.addColorStop(0,'#121c2b00');shade.addColorStop(1,'#0a1422c4');g.fillStyle=shade;g.fillRect(0,H-70,W,70);
};
})();

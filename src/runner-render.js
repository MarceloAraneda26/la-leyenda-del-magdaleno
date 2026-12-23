/* Parral ficticio de noche: perspectiva frontal, cortinas cerradas y niebla por capas. */
(() => {'use strict';
const M=window.Magdaleno,P=window.Parral,g=M.ctx,{F,line,circle,text,poly}=M.draw;
const colors=['#626569','#665c53','#536570','#696759','#635b68'];
P.project=(lane,z)=>{const k=35/(35+Math.max(-24,z));return{x:P.center+lane*P.half*k,y:P.horizon+(P.ground-P.horizon)*k,k};};
// La cámara retrocede delante del corredor: lo que aún no pisa entra por abajo y se aleja hacia el horizonte.
P.trackPoint=(lane,remaining)=>P.project(lane,-remaining*.2);
P.actorHeight=H=>M.clamp(H*.29,92,138);
P.helperLayout=()=>{const height=P.actorHeight(P.height);
 // En vertical no hay espacio al costado: Coté corre un paso más atrás y se corre hacia el centro si el héroe va por la derecha.
 if(P.vertical){const p=P.project(.94-.76*Math.max(0,P.session?.lane||0),8);return{...p,height:height*.87};}
 const p=P.project(.94,3);return{...p,x:Math.min(p.x,P.width-height*.8),height:height*.96*p.k};};
// Tamaño de letra que en vertical se lee a 12 px o más en la pantalla del teléfono; en horizontal queda como está.
P.letra=n=>P.vertical?Math.max(n,Math.ceil(12/(P.escalaPantalla||1))):n;
function sky(W,H,t){F(0,0,W,H,'#10213a');const glow=g.createLinearGradient(0,0,0,H*.58);glow.addColorStop(0,'#0b1630');glow.addColorStop(1,'#294658');g.fillStyle=glow;g.fillRect(0,0,W,H*.58);
 for(let i=0;i<42;i++){const x=(i*157+51)%W,y=18+(i*43)%Math.max(20,Math.round(H*.29));F(x,y,i%5?1:2,1,i%3?'#627d96':'#a8a994');}const luna=H*(P.vertical?.25:.13);circle(W*.79,luna,14,'#c6d2c9');circle(W*.79-6,luna-4,12,'#182b43');
 // Tres planos lejanos: la cordillera con nieve, el cerro y los techos del pueblo con sus luces.
 const far=[[0,P.horizon-34]];for(let i=0;i<=16;i++)far.push([W*i/16,P.horizon-46-(i*53)%41-(i%2)*18]);far.push([W,P.horizon+4],[0,P.horizon+4]);poly(far,'#1c3350');
 for(let i=1;i<16;i+=2){const [x,y]=far[i+1];poly([[x,y],[x-13,y+11],[x-4,y+8],[x+3,y+13],[x+12,y+9]],'#5f7a92');}
 const hill=[[0,P.horizon+6]];for(let i=0;i<=12;i++)hill.push([W*i/12,P.horizon-20-Math.sin(i*1.35+.6)*15]);hill.push([W,P.horizon+6]);poly(hill,'#182b40');
 for(let i=0;i<24;i++){const x=i*49-10;if(x>W)break;const h=20+(i*37)%39,col=i%2?'#20384b':'#1b3144';F(x,P.horizon-h,43,h+32,col);if(i%4===1)poly([[x-3,P.horizon-h],[x+21,P.horizon-h-11],[x+46,P.horizon-h]],col);else F(x+4,P.horizon-h+5,36,2,'#3a4c57');
  if(i%5===2){F(x+30,P.horizon-h-12,1,12,'#48606f');F(x+26,P.horizon-h-9,9,1,'#48606f');}for(let j=0;j<3;j++)if((i*7+j*5)%4===0)F(x+7+j*12,P.horizon-h+12+(j%2)*9,4,6,(i+j)%3?'#c79f62':'#8fb0b4');}
 F(W*.48,P.horizon-80,10,78,'#20394a');poly([[W*.48-6,P.horizon-79],[W*.48+5,P.horizon-96],[W*.48+17,P.horizon-79]],'#405360');F(W*.48+3,P.horizon-70,3,8,'#cfad70');
}
function road(W,H,distance){const h=P.horizon,b=P.ground,half=P.half,c=P.center,bottom=H+90,wide=half*(bottom-h)/(b-h);
 F(0,h,W,H-h,'#394b54');poly([[c,h],[c+wide*1.7,bottom],[c-wide*1.7,bottom]],'#536368');
 poly([[c,h],[c-wide*.33,bottom],[c-wide*.55,bottom]],'#5c686a');
 poly([[c,h],[c-wide*.55,bottom],[c+wide*.55,bottom]],'#303e4b');
 // Los carriles laterales son veredas; las líneas marcan los tres carriles.
 for(const edge of [-.33,.33,-1,1]){const a=P.project(edge,200),z=P.project(edge,-24);line(a.x,a.y,z.x,z.y,Math.abs(edge)===1?'#9c9d83':'#899388',Math.abs(edge)===1?3:2);}
 for(let i=-2;i<23;i++){const z=i*14+(distance*.2)%14;if(z< -24)continue;const a=P.project(-1,z),b=P.project(1,z);line(a.x,a.y,b.x,b.y,'#465760',Math.max(1,a.k));}
 for(let i=-2;i<17;i++){const z=i*18+(distance*.2)%18;if(z< -24)continue;for(const lane of [-.33,.33]){const a=P.project(lane-.009,z),b=P.project(lane+.009,z+7);poly([[a.x,a.y],[a.x+4*a.k,a.y],[b.x+2*b.k,b.y],[b.x,b.y]],'#b7aa76');}}
 // Cruces peatonales que pasan bajo los pies, sin cambiar la colisión.
 const cross=(distance%420-60)*.2;if(cross> -24&&cross<190){for(let i=-4;i<=4;i++){const a=P.project(i*.18-.05,cross),b=P.project(i*.18+.05,cross+5);poly([[a.x,a.y],[P.project(i*.18+.05,cross).x,a.y],[b.x,b.y],[P.project(i*.18-.05,cross+5).x,b.y]],'#aeb3a4');}}
}
// Cinco fachadas distintas (almacén, casa de adobe, dos pisos con balcón, taller y casa con antejardín), con ventanas vivas y luz en la vereda.
const CALIDA='#e7b765',FRIA='#8fc3c9',OSCURA='#2c3d4b';
function windowLit(x,y,w,h,k,lit,frame='#293544'){F(x-2*k,y-2*k,w+4*k,h+4*k,frame);F(x,y,w,h,lit||OSCURA);if(lit){F(x,y,w,h*.3,'#ffffff22');F(x+w*.1,y+h*.55,w*.28,h*.45,'#00000030');}F(x+w/2-.5*k,y,Math.max(1,k),h,frame);F(x,y+h*.48,w,Math.max(1,k),frame);}
// Muro que da a la calle, en perspectiva: u avanza por la vereda y v sube desde el suelo (0 a 1).
function costado(side,z,index,kind,near,back,roof,height,k){const far=back.y-height*.82,at=u=>{const p=P.project(side*1.03,z+22*u),t=(p.x-near.x)/((back.x-near.x)||1);return{x:p.x,base:p.y,top:roof+(far-roof)*t};};
 const quad=(a,b,v,V,c)=>{const p=at(a),q=at(b),y=(o,n)=>o.base+(o.top-o.base)*n;poly([[p.x,y(p,V)],[q.x,y(q,V)],[q.x,y(q,v)],[p.x,y(p,v)]],c);};
 const muro=['#34434f','#4a4640','#3c4a50','#3a4247','#43434f'][kind],zocalo=['#28363f','#5a4338','#2f3c43','#2b3439','#363741'][kind];quad(0,1,0,1,muro);
 // De lejos bastan el muro y sus ventanas: el detalle no se alcanza a ver y cuesta dibujarlo.
 if(k<.3){if(k>.15)for(let i=0;i<3;i++){const v=(index*3+i*5+5)%8;quad(.12+i*.3,.26+i*.3,kind===1||kind===4?.36:.6,kind===1||kind===4?.68:.84,v<3?CALIDA:v===3?FRIA:OSCURA);}return;}
 quad(0,1,0,.14,zocalo);quad(0,1,.93,1,'#5d6b72');
 const luz=n=>{const v=(index*3+n*5)%8;return v<3?CALIDA:v===3?FRIA:OSCURA;},ventana=(a,b,v,V,n)=>{const c=luz(n);quad(a-.018,b+.018,v-.025,V+.025,'#1f2b36');quad(a,b,v,V,c);if(c!==OSCURA){quad(a,b,V-(V-v)*.28,V,'#ffffff24');quad(a,a+(b-a)*.35,v,V,'#0000002b');}quad((a+b)/2-.008,(a+b)/2+.008,v,V,'#1f2b36');quad(a-.03,b+.03,v-.055,v-.025,'#6b7579');
  if(c!==OSCURA){const p=at(a),q=at(b);g.globalAlpha=.09;poly([[p.x,p.base],[q.x,q.base],[q.x-side*46*k,q.base+12*k],[p.x-side*58*k,p.base+15*k]],c);g.globalAlpha=1;}};
 const puerta=(a,b,V,c)=>{quad(a-.02,b+.02,0,V+.03,'#1f2b36');quad(a,b,0,V,c);quad(a+.02,b-.02,V*.55,V*.9,'#00000030');};
 if(kind===0){ventana(.1,.24,.62,.84,1);ventana(.38,.52,.62,.84,2);ventana(.68,.82,.62,.84,3);quad(.08,.6,.06,.46,'#24313b');for(let i=0;i<6;i++)quad(.1,.58,.08+i*.063,.125+i*.063,i%2?'#4d5a61':'#566369');quad(.05,.63,.47,.55,'#8c4b48');for(let i=0;i<5;i++)quad(.09+i*.11,.14+i*.11,.47,.55,'#b9ac8d');puerta(.74,.88,.45,'#5d4634');}
 else if(kind===1){ventana(.12,.3,.36,.68,1);quad(.06,.11,.33,.71,'#4f6a5c');quad(.31,.36,.33,.71,'#4f6a5c');puerta(.46,.6,.62,'#6d4a35');ventana(.72,.88,.36,.68,2);quad(.67,.71,.33,.71,'#4f6a5c');quad(.89,.93,.33,.71,'#4f6a5c');quad(0,1,.9,1,'#7a4d3d');quad(.1,.32,.27,.31,'#7d5a3a');for(let i=0;i<4;i++)quad(.12+i*.05,.15+i*.05,.31,.36,'#54794f');}
 else if(kind===2){for(let i=0;i<3;i++){ventana(.1+i*.3,.24+i*.3,.62,.82,i+1);quad(.06+i*.3,.28+i*.3,.55,.57,'#8b9290');for(let j=0;j<4;j++)quad(.08+i*.3+j*.055,.09+i*.3+j*.055,.57,.65,'#8b9290');}puerta(.12,.26,.42,'#4a5f67');ventana(.4,.54,.2,.4,4);ventana(.7,.86,.2,.4,5);}
 else if(kind===3){quad(.08,.92,.52,.8,'#27343d');quad(.1,.9,.54,.78,'#33505a');quad(.16,.5,.62,.7,'#d8bd7e');quad(.56,.82,.6,.72,'#a5545a');quad(.1,.42,0,.44,'#59656b');for(let i=0;i<5;i++)quad(.1,.42,.03+i*.085,.05+i*.085,'#39464e');ventana(.56,.7,.2,.42,1);ventana(.78,.9,.2,.42,2);}
 else{ventana(.12,.28,.34,.66,1);puerta(.42,.55,.6,'#7a4d3d');quad(.45,.52,.66,.7,'#ffe2a0');ventana(.7,.86,.34,.66,3);for(let i=0;i<14;i++)quad(.02+i*.07,.03+i*.07,0,.24,'#15212a');quad(0,1,.2,.22,'#15212a');quad(.0,.1,.1,.3,'#2b4a40');quad(.9,1,.1,.34,'#31544a');}
}
function building(side,z,index,shop){const E=P.escala,near=P.project(side*1.03,z),back=P.project(side*1.03,z+22);
 // En vertical las casas más cercanas quedan fuera del cuadro: no se dibujan.
 if(!P.vertical||(side<0?back.x+90*near.k*E>0:back.x-90*near.k*E<P.width))casa(side,z,index,shop,near,back);if(index%2===0)poste(side,z);}
function casa(side,z,index,shop,near,back){const outer=P.project(side*3.2,z),k=near.k*P.escala,kind=shop?0:index%5,height=[150,132,206,158,120][kind]*k*(1+(index%3)*.05),roof=near.y-height;
 const left=Math.min(near.x,outer.x),width=Math.abs(near.x-outer.x),body=colors[(index*3+kind)%colors.length],center=near.x+side*49*k,right=left+width;
 // Costado que mira a la calle, más oscuro, con una franja de luz arriba.
 poly([[near.x,roof],[back.x,back.y-height*.82],[back.x,back.y],[near.x,near.y]],'#2b3946');line(near.x,roof,back.x,back.y-height*.82,'#5d6b72',Math.max(1,2*k));
 if(k>.12)costado(side,z,index,kind,near,back,roof,height,k);
 F(left,roof,width,near.y-roof,body);F(left,near.y-20*k,width,20*k,'#00000026');F(left,roof,width,height*.16,'#00000018');
 // Algunas ventanas tienen luz y otras no; depende solo del edificio, así no parpadean.
 const lit=n=>{const v=(index*5+n*3)%7;return v<2?CALIDA:v===2?FRIA:null;};let glow=null;
 const cerca=k>=.3||!!shop;if(!cerca){poly([[left-5*k,roof],[left+width*.1,roof-16*k],[right-width*.1,roof-16*k],[right+5*k,roof]],['#6d6359','#7a4d3d','#7c8582','#5b6970','#4d5b63'][kind]);for(const o of [-34,10])F(center+o*k,roof+24*k,24*k,30*k,lit(o>0?2:1)||OSCURA);F(center-12*k,near.y-56*k,24*k,56*k,'#33414b');}
 const doorW=Math.min(width*.55,90*k),doorX=center-doorW/2,doorY=near.y-69*k;
 if(!cerca){/* silueta simple, ya dibujada */}else if(kind===1){ // Adobe: techo de tejas, postigos y puerta de madera.
  poly([[left-7*k,roof+3*k],[left+width*.06,roof-22*k],[right-width*.06,roof-22*k],[right+7*k,roof+3*k]],'#7a4d3d');for(let i=0;i<9;i++)line(center-150*k+i*36*k,roof-21*k,center-154*k+i*37*k,roof+2*k,'#5d3a31',Math.max(1,2*k));F(left-7*k,roof+2*k,width+14*k,3*k,'#4a3430');
  F(left,near.y-30*k,width,30*k,'#6b5247');const a=lit(1),b=lit(2);glow=a||b;for(const [o,l]of [[-31,a],[31,b]]){windowLit(center+(o-11)*k,roof+34*k,22*k,34*k,k,l,'#4b3a30');F(center+(o-19)*k,roof+32*k,6*k,38*k,'#4f6a5c');F(center+(o+13)*k,roof+32*k,6*k,38*k,'#4f6a5c');}
  F(center-13*k,near.y-58*k,26*k,58*k,'#3a2a24');F(center-10*k,near.y-55*k,20*k,55*k,'#6d4a35');F(center+5*k,near.y-28*k,3*k,3*k,'#d7b56f');
 }else if(kind===2){ // Dos pisos: balcón con baranda y ropa tendida.
  F(left-3*k,roof-6*k,width+6*k,8*k,'#7c8582');for(let i=0;i<12;i++)F(center-140*k+i*25*k,roof-3*k,10*k,5*k,'#56605f');const a=lit(1),b=lit(2),c=lit(3);glow=c;
  windowLit(center-34*k,roof+24*k,24*k,38*k,k,a);windowLit(center+10*k,roof+24*k,24*k,38*k,k,b);
  F(center-47*k,roof+70*k,94*k,4*k,'#8b9290');for(let i=0;i<12;i++)F(center-46*k+i*8.2*k,roof+52*k,1.5*k,18*k,'#77817f');F(center-47*k,roof+51*k,94*k,2*k,'#9aa19d');
  F(center+17*k,roof+53*k,11*k,13*k,'#a9655a');F(center+30*k,roof+53*k,8*k,10*k,'#b9c3b4');
  F(center-40*k,near.y-62*k,24*k,62*k,'#2e3a42');F(center-37*k,near.y-59*k,18*k,59*k,'#4a5f67');windowLit(center,near.y-58*k,34*k,32*k,k,c);
 }else if(kind===3){ // Taller: zinc, portón y foco sobre el letrero.
  for(let i=0;i<14;i++)F(center-160*k+i*24*k,roof-9*k,20*k,9*k,i%2?'#6f7d84':'#5b6970');F(left,roof-1*k,width,3*k,'#3d4a52');
  F(center-52*k,near.y-84*k,104*k,84*k,'#2a353f');for(let i=0;i<9;i++)F(center-49*k,near.y-81*k+i*9*k,98*k,7*k,i%2?'#59656b':'#526067');line(center-40*k,near.y-22*k,center-8*k,near.y-44*k,'#a5545a',3*k);line(center-8*k,near.y-44*k,center+20*k,near.y-20*k,'#5e8f8c',3*k);
  F(center-44*k,near.y-109*k,88*k,18*k,'#20303a');if(k>.25)text(index%2?'VULCA':'TALLER',center,near.y-96*k,Math.max(6,11*k),'#e0c483','center');F(center-2*k,near.y-119*k,4*k,8*k,'#7d8a8e');F(center-8*k,near.y-113*k,16*k,3*k,'#ffe2a0');glow=CALIDA;
  g.globalAlpha=.13;poly([[center-8*k,near.y-110*k],[center+8*k,near.y-110*k],[center+62*k,near.y],[center-62*k,near.y]],'#ffdc99');g.globalAlpha=1;
 }else if(kind===4){ // Casa con antejardín: reja, árbol y porche encendido.
  poly([[left-5*k,roof+4*k],[center,roof-34*k],[right+5*k,roof+4*k]],'#4d5b63');line(left-5*k,roof+4*k,center,roof-34*k,'#77878c',Math.max(1,2*k));const a=lit(1)||CALIDA;glow=a;windowLit(center-32*k,roof+24*k,30*k,32*k,k,a,'#33414b');F(center+10*k,near.y-62*k,22*k,62*k,'#36464f');F(center+13*k,near.y-59*k,16*k,59*k,'#7a4d3d');
  F(center+17*k,near.y-74*k,8*k,5*k,'#ffe2a0');g.globalAlpha=.16;circle(center+21*k,near.y-68*k,26*k,'#ffdc99');g.globalAlpha=1;
  F(center-58*k,near.y-88*k,5*k,88*k,'#3b3430');circle(center-56*k,near.y-98*k,25*k,'#243f38');circle(center-68*k,near.y-84*k,17*k,'#2b4a40');circle(center-44*k,near.y-86*k,16*k,'#31544a');
  for(let i=0;i<17;i++)F(center-66*k+i*8*k,near.y-27*k,1.5*k,27*k,'#1b2932');F(center-67*k,near.y-24*k,132*k,2*k,'#1b2932');F(center-67*k,near.y-6*k,132*k,2*k,'#1b2932');
 }else{ // Almacén de esquina: cortina abajo, toldo a rayas y ventanas del segundo nivel.
  poly([[left-4*k,roof],[left+width*.13,roof-15*k],[left+width*.92,roof-15*k],[right+4*k,roof]],index%2?'#76614f':'#6d6359');F(left,roof+2*k,width,4*k,'#91958c');const a=lit(1),b=lit(2);glow=a||b;
  windowLit(center-36*k,roof+20*k,26*k,27*k,k,a);windowLit(center+10*k,roof+20*k,26*k,27*k,k,b);
  F(doorX-3*k,doorY-3*k,doorW+6*k,72*k,'#253441');F(doorX,doorY,doorW,69*k,shop?'#526367':'#4f5a60');for(let i=0;i<10;i++)F(doorX,doorY+i*7*k,doorW,1*k,'#334551');F(doorX+2*k,near.y-3*k,doorW-4*k,2*k,'#8d927f');
  // El letrero se limita a la fachada: cerca de la cámara, el ancho del edificio invadiría la calle.
  if(shop){const signW=Math.min(width*.74,doorW*1.2);F(center-signW/2,doorY-24*k,signW,20*k,'#173831');if(k>.2){text(shop.name,center,doorY-10*k,Math.max(6,10*k),'#d4c89d','center');F(center-23*k,doorY+23*k,46*k,15*k,'#312c2c');text('CERRADO',center,doorY+34*k,Math.max(6,8*k),'#e3b18a','center');}}
  else{for(let i=0;i<8;i++){const x=doorX+doorW*i/8;poly([[x,doorY-14*k],[x+doorW/8,doorY-14*k],[x+doorW/8,doorY-1*k],[x+doorW/16,doorY+3*k],[x,doorY-1*k]],i%2?'#b9ac8d':'#8c4b48');}if(k>.35){F(doorX,doorY-29*k,doorW,14*k,'#2c433f');text(index%2?'ALMACÉN':'PAN AMASADO',center,doorY-19*k,Math.max(6,8*k),'#cfd8b8','center');}}
 }
 // La luz de las ventanas cae sobre la vereda.
 if(glow&&k>.3){g.globalAlpha=.1;poly([[center-34*k,near.y],[center+34*k,near.y],[center+20*k-side*70*k,near.y+17*k],[center-48*k-side*70*k,near.y+17*k]],glow);g.globalAlpha=1;}
 // Con la distancia todo toma el color de la noche: da profundidad.
 const haze=M.clamp((.5-near.k)*1.25,0,.55);if(haze>.03&&near.k>.13){g.globalAlpha=haze;F(Math.min(left,back.x)-2,roof-36*k,width+Math.abs(back.x-near.x)+4,near.y-roof+36*k,'#294658');g.globalAlpha=1;}
}
function poste(side,z){const E=P.escala,pole=P.project(side*.98,z+5),next=P.project(side*.98,z+53);pole.k*=E;next.k*=E;const poleH=155*pole.k;F(pole.x-2*pole.k,pole.y-poleH,4*pole.k,poleH,'#56636a');F(pole.x-side*24*pole.k,pole.y-poleH,side*24*pole.k,3*pole.k,'#647478');F(pole.x-13*pole.k,pole.y-poleH+13*pole.k,26*pole.k,2*pole.k,'#4a575f');
  // Cables hasta el poste siguiente.
  g.strokeStyle='#16242f';g.lineWidth=Math.max(1,1.4*pole.k);for(const o of [-11,11]){g.beginPath();g.moveTo(pole.x+o*pole.k,pole.y-poleH+13*pole.k);g.quadraticCurveTo((pole.x+next.x)/2,(pole.y-poleH+next.y-155*next.k)/2+26*pole.k,next.x+o*next.k,next.y-142*next.k);g.stroke();}
  const lx=pole.x-side*23*pole.k,ly=pole.y-poleH+4;F(lx-8*pole.k,ly,16*pole.k,4*pole.k,'#f1cf8f');g.globalAlpha=.16;circle(lx,ly+3*pole.k,17*pole.k,'#ffdc99');g.globalAlpha=.09;poly([[lx-9*pole.k,ly],[lx+9*pole.k,ly],[pole.x+48*pole.k,pole.y],[pole.x-48*pole.k,pole.y]],'#ffdc99');g.globalAlpha=1;
}
// De lejos a cerca, con las botillerías en su lugar: la casa genérica que chocaría con una se omite.
function city(distance){const lista=[];for(let i=14;i>=-1;i--){const absolute=Math.floor(distance/120)-i,at=absolute*120;for(const side of [-1,1])if(!P.shops.some((shop,j)=>(j%2?-1:1)===side&&Math.abs(shop.at-at)<=60))lista.push([side,at,Math.abs(absolute)+(side>0?3:0),null]);}
 P.shops.forEach((shop,i)=>lista.push([i%2?-1:1,shop.at,i+4,shop]));for(const [side,at,index,shop]of lista.map(q=>[...q]).sort((a,b)=>a[1]-b[1])){const z=(distance-at)*.2;if(z>=-24&&z<320)building(side,z,index,shop);}
}
function fog(W,H,t,gap,relief){const front=P.project(0,gap),edge=front.y,fade=relief>0?.34:.78;
 const gradient=g.createLinearGradient(0,Math.max(0,P.horizon-70),0,edge+16);if(P.vertical){gradient.addColorStop(0,'#344c6100');gradient.addColorStop(.18,'#344c61dd');}else gradient.addColorStop(0,'#344c61dd');gradient.addColorStop(.45,'#6b8796db');gradient.addColorStop(.87,'#a2b4bdbd');gradient.addColorStop(1,'#8fa6b500');g.fillStyle=gradient;g.globalAlpha=fade;g.fillRect(0,P.horizon-70,W,edge-P.horizon+90);
 for(let layer=0;layer<3;layer++){g.globalAlpha=(relief>0?.08:.18)+layer*.025;for(let i=-1;i<18;i++){const x=i*69+(Math.sin(t*.4+layer)*36);if(x>W)break;const y=edge-14-layer*22+Math.sin(i*.9+t*.8+layer)*9;F(x,y,82,8,'#c7d1d1');F(x+12,y-10,54,12,'#bac8cd');F(x+25,y-16,28,9,'#bdcbd0');}}
 g.globalAlpha=1;if(gap<27&&relief<=0){g.globalAlpha=(27-gap)/27*.17;F(0,0,W,H,'#b3c6cd');g.globalAlpha=1;}
}
function obstacle(o,distance){const z=o.at-distance;if(z< -210||z>120)return;const p=P.trackPoint(o.lane*.64,z),k=p.k,x=p.x,y=p.y;if(y>P.height+55*k)return;
 if(o.kind==='hole'){poly([[x-58*k,y-4*k],[x-43*k,y-14*k],[x+35*k,y-16*k],[x+63*k,y-5*k],[x+48*k,y+12*k],[x-33*k,y+13*k]],'#af9c75');poly([[x-50*k,y-3*k],[x-36*k,y-10*k],[x+32*k,y-11*k],[x+53*k,y-3*k],[x+38*k,y+8*k],[x-30*k,y+8*k]],'#0a1422');line(x-44*k,y+8*k,x-26*k,y+10*k,'#4e6570',2*k);F(x+31*k,y-11*k,9*k,3*k,'#f1cf86');F(x-52*k,y-4*k,7*k,3*k,'#f1cf86');}
 else if(o.kind==='poop'){F(x-15*k,y+2*k,30*k,4*k,'#25333c');F(x-13*k,y-5*k,26*k,8*k,'#543a2f');F(x-9*k,y-11*k,18*k,8*k,'#88603f');F(x-5*k,y-18*k,10*k,9*k,'#a57449');F(x-2*k,y-21*k,5*k,5*k,'#92633e');F(x-8*k,y-8*k,9*k,2*k,'#c29864');F(x+6*k,y-4*k,4*k,2*k,'#a6794e');}
 else{F(x-53*k,y+2*k,106*k,5*k,'#25363e');F(x-48*k,y-14*k,92*k,17*k,'#655456');F(x-47*k,y-17*k,78*k,15*k,'#8a7e79');F(x-34*k,y-17*k,7*k,15*k,'#aaa08c');F(x+5*k,y-17*k,8*k,15*k,'#aaa08c');F(x+35*k,y-13*k,16*k,13*k,'#b79372');F(x+40*k,y-16*k,10*k,4*k,'#4d4039');F(x-54*k,y-9*k,15*k,9*k,'#3c3d42');if(k>.45)text('z',x+45*k,y-24*k,10*k,'#b6c9c9','center');}
 if(z>12&&z<64&&!o.checked){const iconY=y-(o.kind==='sleeper'?42:36)*k;poly([[x,iconY-10*k],[x-7*k,iconY+2*k],[x+7*k,iconY+2*k]],o.kind==='sleeper'?'#b9b9d5':'#edbf77');F(x-1*k,iconY-5*k,2*k,4*k,'#243447');}
}
function scream(W,H,s,origin){if(s.shoutAge>2.4)return;const t=s.shoutAge;for(let i=0;i<4;i++){const age=t-i*.18;if(age<0)continue;g.globalAlpha=Math.max(0,1-age/2.1)*.5;g.strokeStyle=i%2?'#f6d2a1':'#f0a19c';g.lineWidth=2;g.beginPath();g.ellipse(origin.x,origin.y,20+age*340,12+age*160,0,0,Math.PI*2);g.stroke();}g.globalAlpha=1;if(t<1.2){const n=P.letra(17),half=P.cote.phrase.length*n*.3+8;text(P.cote.phrase,P.vertical?M.clamp(origin.x-24,half,W-half):origin.x-24,origin.y-18,n,'#ffe0b7','center');}}
function hideout(W,H,s){sky(W,H,P.anim);F(0,H*.5,W,H*.5,'#354955');
 // Encuadra la franja útil (y 55 a 495) para aprovechar las pantallas apaisadas; el suelo cubre todo el ancho.
 // En vertical se acerca a los amigos y a la luz de «El Vecino»: el resto del acoplado sale del cuadro.
 const v=P.vertical,scale=v?W/690:Math.min(W/960,H/440),offsetY=v?H*.62-360*scale:(H-440*scale)/2-55*scale,roadTop=offsetY+360*scale;F(0,roadTop,W,H-roadTop,'#2a3d49');g.save();g.translate(v?-250*scale:(W-960*scale)/2,offsetY);g.scale(scale,scale);
 // Al otro lado de la calle: una luz discreta, sin mostrar compra ni botella.
 F(615,103,297,256,'#3d4650');poly([[601,106],[638,74],[890,74],[925,106]],'#665e55');F(633,117,260,40,'#263e3a');text('EL VECINO',762,144,23,'#ecd1a0','center');F(672,175,177,178,'#24313b');F(680,179,160,174,'#5b6669');for(let i=0;i<18;i++)F(680,182+i*9,160,2,'#394b57');F(684,348,152,5,'#e3b779');F(874,163,5,161,'#35434d');circle(877,161,6,'#ecd29b');g.globalAlpha=.07;poly([[872,168],[883,168],[934,357],[822,357]],'#f6d190');g.globalAlpha=1;
 for(let i=-3;i<15;i++)F(i*90,413+((i+3)%3)*22,36,2,'#485965');
 // Acoplado articulado: caja larga, bogie trasero y enganche independiente del tractocamión.
 F(108,159,650,159,'#233b4b');F(113,164,640,145,'#536c79');F(123,173,620,4,'#8b9b9f');for(let i=0;i<11;i++)F(124+i*57,181,3,119,'#415b69');F(114,303,638,9,'#a2a08a');
 F(111,318,646,15,'#152d3d');F(265,333,423,11,'#1b303c');F(146,333,106,16,'#1b303c');F(162,349,16,30,'#22384a');F(220,349,16,30,'#22384a');line(285,343,660,343,'#425a65',3);F(114,310,7,6,'#d49c79');F(740,310,8,6,'#d9c39b');
 // Patas recogidas y quinta rueda: se distingue el semirremolque de la cabina.
 F(675,334,8,36,'#50646d');F(671,366,17,5,'#142b37');F(727,333,6,28,'#50646d');F(724,358,13,5,'#142b37');
 F(748,325,13,23,'#293e4a');F(739,344,53,7,'#88918c');F(768,351,140,19,'#172e3c');circle(769,344,5,'#c0c4b2');
 line(769,288,784,300,'#a28b72',3);line(784,300,776,315,'#7e9b9c',3);line(775,287,792,300,'#6e8795',2);
 // La cabina está unida a otro chasis, a la derecha del acoplado.
 F(795,226,112,124,'#304b5c');poly([[800,231],[867,231],[902,279],[902,326],[800,326]],'#597887');poly([[808,240],[858,240],[885,276],[808,276]],'#193247');F(812,244,42,27,'#93afb8');F(800,282,99,6,'#7c939b');F(809,294,52,42,'#486a7c');F(851,302,10,4,'#c3c4af');F(889,311,12,9,'#efd397');F(898,336,16,10,'#a9afa3');F(803,212,51,14,'#415e6f');
 for(const [x,r]of [[170,38],[228,38],[800,43],[891,43]]){circle(x,412,r,'#0c1b29');circle(x,412,r*.69,'#394e5d');circle(x,412,r*.34,'#72818a');circle(x,412,5,'#203746');}
 const others=M.order.filter(id=>id!==s.hero),ids=[...others.slice(0,2),s.hero,'cote',...others.slice(2)];
 for(let i=0;i<ids.length;i++)M.character(ids[i],292+i*67,447,92,{time:P.anim+i*.2,armed:false,rig:{crouch:.8,lift:0,lean:0,front:[.2,.55],back:[-.2,.45]}});
 if(v){g.restore();const n=P.letra(17),y=roadTop+150*scale;text('LOS SEIS. POR FIN',W/2,y,n,'#c1d8ce','center');text('EN EL MISMO LADO.',W/2,y+n*1.35,n,'#c1d8ce','center');text('UNA LUZ SIGUE ENCENDIDA.',W/2,offsetY+48*scale,n,'#c9c7b1','center');return;}
 F(290,468,396,22,'#0d2533');text('LOS SEIS. POR FIN EN EL MISMO LADO.',488,483,11,'#c1d8ce','center');F(668,55,196,18,'#172938');text('UNA LUZ SIGUE ENCENDIDA.',766,67,11,'#c9c7b1','center');g.restore();
}
P.render=function(){const W=P.width||960,H=P.height||540,s=P.session,t=P.anim||0;g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;P.center=W/2-(s?.lane||0)*13;
 // En vertical la calle es más angosta para que quepan los tres carriles, el horizonte baja y las casas crecen con el alto.
 // Del corredor al borde inferior queda la misma proporción de calle: los peligros aparecen a unos 68 m (65 m en horizontal).
 const v=P.vertical=H>=W;P.horizon=Math.round(H*(v?.37:.25));P.ground=Math.round(H*(v?.755:.72));P.half=v?W*.43:M.clamp(H*.9,300,425);P.escala=v?Math.max(1,(P.ground-P.horizon)/238):1;
 if(['story','ending'].includes(P.state)&&s){hideout(W,H,s);return;}const distance=s?.distance||t*3;sky(W,H,t);road(W,H,distance);city(distance);fog(W,H,t,s?.gap||85,s?.relief||0);
 const obstacles=s?.obstacles||P.makeObstacles();for(const o of [...obstacles].sort((a,b)=>a.at-b.at))if(o.at-distance<=0)obstacle(o,distance);
 if(s?.coteJoined){const helper=P.helperLayout();M.character('cote',helper.x,helper.y,helper.height,{time:t,walk:s.relief<=0&&P.state==='play',speed:.75,cast:s.relief>0,armed:false});scream(W,H,s,{x:helper.x,y:helper.y-helper.height*.82});}
 const hero=s?.hero||M.order[0],height=P.actorHeight(H),x=P.center+(s?.lane||0)*P.half*.64,y=P.ground-(s?.jumpY||0);
 M.character(hero,x,y,height,{time:s?.runTime||t,walk:P.state==='play'&&!s?.jumpLeft,speed:s?.slow>0?.35:1,air:s?.jumpLeft>0,rising:(s?.jumpLeft||0)>.43,hurt:s?.stumble>0,armed:false,dir:1});
 for(const o of [...obstacles].sort((a,b)=>a.at-b.at))if(o.at-distance>0)obstacle(o,distance);
 if(s?.inv>0){g.globalAlpha=Math.min(.15,s.inv*.12);F(0,0,W,H,'#cfa06c');g.globalAlpha=1;}
 const vignette=g.createLinearGradient(0,H-15,0,H-110);vignette.addColorStop(0,'#071726a6');vignette.addColorStop(1,'#07172600');g.fillStyle=vignette;g.fillRect(0,H-110,W,110);
};
})();

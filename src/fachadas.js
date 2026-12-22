/* Fachadas de Buenos Aires para las etapas 3 y 4: seis locales y casas, con pisos altos, balcones, remates y ventanas con vida.
 * Todo depende del número de la casa, así que cada cuadra es siempre la misma y no parpadea al avanzar. */
(() => {
'use strict';
const M=window.Magdaleno,LUZ=['#e9b867','#f0cd8a','#8fc3c9'],APAGADA='#26323f';
/* x, y: esquina inferior izquierda; w, h: tamaño; p: alto de una puerta (da la escala); n: número de la casa. */
M.fachada=(g,{x,y,w,h,p,n,color,neon=false})=>{
 const R=(a,b,c,d,col)=>{g.fillStyle=col;g.fillRect(Math.round(a),Math.round(b),Math.max(1,Math.round(c)),Math.max(1,Math.round(d)));},u=p/100,i=((n%997)+997)%997,kind=[0,2,1,4,3,5,1,0,3,5,2,4][i%12],top=y-h;
 const azar=k=>((i*37+k*53+(i*k)%11)%16)/16,luz=k=>azar(k)<.5?LUZ[neon&&k%2?2:Math.floor(azar(k+7)*2.4)]:null;
 const T=(t,a,b,size,col)=>{g.font='bold '+Math.max(7,Math.round(size))+'px monospace';g.textAlign='center';g.fillStyle=col;g.fillText(t,Math.round(a),Math.round(b));g.textAlign='left';};
 const derrame=(a,ancho,col,f=.1)=>{g.save();g.globalAlpha=f;g.fillStyle=col;g.beginPath();g.moveTo(a,y);g.lineTo(a+ancho,y);g.lineTo(a+ancho*1.25,y+16*u);g.lineTo(a-ancho*.25,y+16*u);g.fill();g.restore();};
 const ventana=(a,b,c,d,k,marco='#1d2731')=>{const l=luz(k);R(a-3*u,b-3*u,c+6*u,d+6*u,marco);R(a,b,c,d,l||APAGADA);if(l){R(a,b,c,d*.24,'#ffffff26');if(azar(k+3)<.45){R(a,b,c*.24,d,'#a4676055');R(a+c*.76,b,c*.24,d,'#a4676055');}if(azar(k+5)<.22){R(a+c*.42,b+d*.42,c*.2,d*.2,'#2b2430');R(a+c*.32,b+d*.62,c*.4,d*.38,'#2b2430');}}else R(a+c*.12,b+d*.1,c*.12,d*.5,'#ffffff12');R(a+c/2-1*u,b,2*u,d,marco);R(a-5*u,b+d+3*u,c+10*u,4*u,'#8d8a83');};
 const balcon=(a,b,c)=>{R(a,b,c,4*u,'#8d8a83');for(let k=0;k<=9;k++)R(a+k*(c-2*u)/9,b-20*u,2*u,20*u,'#161f28');R(a,b-22*u,c,3*u,'#161f28');if(azar(21)<.5)for(let k=0;k<3;k++){R(a+c*(.18+k*.26),b-9*u,9*u,9*u,'#8a5140');R(a+c*(.18+k*.26)-2*u,b-19*u,13*u,11*u,'#4d7a55');}};
 const toldo=(a,b,c,c1,c2)=>{for(let k=0;k<8;k++){g.fillStyle=k%2?c1:c2;g.beginPath();g.moveTo(a+c*k/8,b);g.lineTo(a+c*(k+1)/8,b);g.lineTo(a-6*u+(c+12*u)*(k+1)/8,b+17*u);g.lineTo(a-6*u+(c+12*u)*k/8,b+17*u);g.fill();}R(a-6*u,b+17*u,c+12*u,3*u,'#00000040');};
 const puerta=(a,c,d,col)=>{R(a-4*u,y-d-4*u,c+8*u,d+4*u,'#1d2731');R(a,y-d,c,d,col);R(a+c*.16,y-d*.92,c*.28,d*.36,'#00000038');R(a+c*.56,y-d*.92,c*.28,d*.36,'#00000038');R(a+c*.16,y-d*.46,c*.28,d*.36,'#00000028');R(a+c*.56,y-d*.46,c*.28,d*.36,'#00000028');R(a+c*.46,y-d*.48,c*.07,d*.05,'#d9b970');};
 // Cuerpo: canto claro a la izquierda, sombra a la derecha y zócalo de piedra.
 R(x,top,w,h,color);R(x,top,5*u,h,'#ffffff14');R(x+w-16*u,top,16*u,h,'#00000024');R(x,y-16*u,w,16*u,'#00000038');
 // Pisos altos.
 const piso=122*u,pisos=Math.max(0,Math.floor((h-piso+14*u)/(78*u)));
 for(let f=0;f<pisos;f++){const base=y-piso-f*78*u,m=kind===1?3:2;R(x,base+8*u,w,3*u,'#ffffff18');for(let k=0;k<m;k++){const c=(kind===1?26:32)*u,a=x+w*(k+.5)/m-c/2;ventana(a,base-50*u,c,48*u,10+f*5+k);if(kind===0||(kind===1&&k===1)||(kind===5&&k===0))balcon(a-8*u,base+6*u,c+16*u);}}
 // Planta baja, según el local.
 if(kind===0){puerta(x+w*.4,w*.2,p,'#6a4433');R(x+w*.4,y-p-15*u,w*.2,9*u,luz(1)||'#3a4650');for(const [q,k]of [[.12,2],[.7,3]]){ventana(x+w*q,y-88*u,w*.18,58*u,k,'#2b2a2c');for(let j=0;j<5;j++)R(x+w*q+j*w*.18/4.4,y-88*u,1.6*u,58*u,'#161f28');}}
 else if(kind===1){R(x+w*.3,y-104*u,w*.4,104*u,'#1d2731');R(x+w*.33,y-99*u,w*.34,99*u,'#b9a878');R(x+w*.33,y-99*u,w*.34,26*u,'#f3dca2');R(x+w*.49,y-99*u,3*u,99*u,'#1d2731');R(x+w*.24,y-112*u,w*.52,7*u,'#4a525a');derrame(x+w*.33,w*.34,'#f3dca2',.16);for(let j=0;j<4;j++)R(x+w*.06,y-(70-j*11)*u,w*.14,6*u,'#6d7579');ventana(x+w*.78,y-84*u,w*.14,44*u,4);}
 else if(kind===2){R(x+w*.08,y-92*u,w*.6,92*u,'#1d2731');R(x+w*.1,y-84*u,w*.56,56*u,'#f2d79a');for(let j=0;j<3;j++){R(x+w*.1,y-(66-j*17)*u,w*.56,2*u,'#8a6a48');for(let k=0;k<9;k++)R(x+w*(.115+k*.06),y-(76-j*17)*u,w*.035,10*u,['#b5524a','#4f8f86','#d9a441','#6f78a8','#e9e3cf'][(k*3+j+i)%5]);}R(x+w*.1,y-28*u,w*.56,28*u,'#4f6b73');toldo(x+w*.06,y-104*u,w*.64,'#3f7a72','#e2dcc6');R(x+w*.1,y-124*u,w*.56,17*u,'#17313a');T(i%2?'KIOSCO':'MAXI',x+w*.38,y-111*u,13*u,'#ffd98c');puerta(x+w*.76,w*.16,p*.94,'#47596a');derrame(x+w*.1,w*.56,'#f2d79a',.17);}
 else if(kind===3){R(x+w*.06,y-90*u,w*.56,76*u,'#1d2731');R(x+w*.08,y-86*u,w*.52,68*u,'#dba55e');R(x+w*.08,y-86*u,w*.52,14*u,'#f3cf8c');for(let k=0;k<3;k++){const a=x+w*(.15+k*.17);R(a,y-44*u,20*u,3*u,'#3c2a2b');R(a+9*u,y-42*u,3*u,24*u,'#3c2a2b');if(azar(30+k)<.6){R(a-7*u,y-62*u,9*u,9*u,'#3c2a2b');R(a-10*u,y-53*u,14*u,35*u,'#3c2a2b');}}R(x+w*.33,y-86*u,2*u,68*u,'#1d2731');toldo(x+w*.04,y-104*u,w*.6,'#7d3b3e','#d9cdb0');puerta(x+w*.72,w*.17,p*.96,'#5d3a2e');T(i%2?'BAR NOTABLE':'PARRILLA',x+w*.34,y-109*u,11*u,'#f0c98a');derrame(x+w*.08,w*.52,'#dba55e',.18);}
 else if(kind===4){R(x+w*.08,y-96*u,w*.5,96*u,'#1d2731');for(let j=0;j<11;j++)R(x+w*.1,y-(94-j*8.6)*u,w*.46,7*u,j%2?'#5d666c':'#69737a');
  // Mural sobre la cortina y la pared.
  g.save();g.globalAlpha=.8;for(const [q,b,r,col]of [[.2,52,17,'#b5524a'],[.36,42,21,'#4f8f86'],[.48,60,12,'#d9a441']]){g.fillStyle=col;g.beginPath();g.arc(x+w*q,y-b*u,r*u,0,Math.PI*2);g.fill();}g.restore();R(x+w*.14,y-30*u,w*.36,5*u,'#e9e3cf');R(x+w*.64,y-114*u,w*.3,16*u,'#26323f');T('GOMERÍA',x+w*.79,y-102*u,10*u,'#d8cfae');ventana(x+w*.68,y-82*u,w*.22,34*u,6);}
 else{puerta(x+w*.62,w*.2,p*.95,'#3f5a4d');R(x+w*.6,y-p*1.04,w*.24,4*u,'#8d8a83');ventana(x+w*.14,y-86*u,w*.28,46*u,7);R(x+w*.86,y-86*u,7*u,7*u,'#ffe2a0');g.save();g.globalAlpha=.14;g.fillStyle='#ffdc99';g.beginPath();g.arc(x+w*.88,y-82*u,30*u,0,Math.PI*2);g.fill();g.restore();for(let j=0;j<13;j++)R(x+w*.04+j*w*.043,y-34*u,2*u,34*u,'#161f28');R(x+w*.03,y-31*u,w*.54,3*u,'#161f28');for(const [q,b,r]of [[.1,34,15],[.22,30,12],[.48,36,16]]){g.fillStyle='#35594a';g.beginPath();g.arc(x+w*q,y-b*u,r*u,0,Math.PI*2);g.fill();}}
 // Remate: cornisa con balaustres, chapa, o azotea con tanque, antena y ropa tendida.
 R(x,top+4*u,w,9*u,'#00000030');
 if(kind===0||kind===3){R(x-7*u,top-6*u,w+14*u,10*u,'#8f887c');R(x-3*u,top-20*u,w+6*u,4*u,'#8f887c');for(let j=0;j<13;j++)R(x+w*(j+.25)/13,top-16*u,w*.028,11*u,'#7a7469');R(x+w*.42,top-30*u,w*.16,14*u,'#8f887c');}
 else{R(x-5*u,top-5*u,w+10*u,9*u,'#4a4a50');if(kind===4)for(let j=0;j<12;j++)R(x+w*j/12,top-14*u,w*.06,10*u,j%2?'#6c757a':'#59636a');
  if(kind===1||kind===5){R(x+w*.68,top-38*u,30*u,27*u,'#6f7f86');R(x+w*.68,top-38*u,30*u,5*u,'#91a0a3');R(x+w*.68+3*u,top-11*u,3*u,8*u,'#2a343c');R(x+w*.68+24*u,top-11*u,3*u,8*u,'#2a343c');}
  if(kind!==4){R(x+w*.2,top-46*u,2*u,42*u,'#59656c');for(let j=0;j<3;j++)R(x+w*.2-(9-j*2)*u,top-(44-j*8)*u,(20-j*4)*u,2*u,'#59656c');}
  if(kind===5){R(x+w*.28,top-26*u,w*.36,1.5*u,'#8d959a');for(const [q,col]of [[.32,'#b9c3b4'],[.42,'#a9655a'],[.52,'#6d88a0']])R(x+w*q,top-25*u,11*u,15*u,col);}}
};
/* Árbol de vereda con copa por capas. */
M.arbolCalle=(g,x,y,s)=>{g.fillStyle='#2c2524';g.fillRect(Math.round(x-3*s),Math.round(y-70*s),Math.ceil(6*s),Math.ceil(70*s));for(const [dx,dy,r,c]of [[-15,-82,22,'#223a35'],[16,-86,23,'#223a35'],[0,-104,25,'#2a473d'],[-9,-96,14,'#365a49'],[12,-104,12,'#365a49']]){g.fillStyle=c;g.beginPath();g.arc(x+dx*s,y+dy*s,r*s,0,Math.PI*2);g.fill();}};
})();

/* Escenas de la etapa 8 y del epílogo, pintadas en canvas: primer intento fallido, sala del fondo, mesa en La Balsa y revelación.
 * Negroni es una interpretación provisional hecha con la descripción del guion (moreno, pelo corto y crespo, bigote pequeño y fino); no hay foto de referencia. */
(() => {
 'use strict';
 const E=window.Escenas,M=window.Magdaleno;
 function lights(g,w,h,t){g.strokeStyle='#2b2b2b';g.lineWidth=1.5;g.beginPath();g.moveTo(0,h*.12);for(let x=0;x<=w;x+=w/16)g.lineTo(x,h*.12+Math.sin(x/w*Math.PI)*h*.08);g.stroke();
  for(let i=0;i<=16;i++){const x=i*w/16,y=h*.12+Math.sin(x/w*Math.PI)*h*.08+6;g.fillStyle=`hsla(${(i*50)%360},90%,65%,${.6+.4*Math.sin(t*2+i)})`;g.beginPath();g.arc(x,y,4,0,7);g.fill();}}
 function barrel(g,x,y,s){g.fillStyle='#7a4a24';g.beginPath();g.ellipse(x,y,s*.5,s*.36,0,0,7);g.fill();g.fillStyle='#5a3418';g.fillRect(x-s*.46,y-s*.18,s*.92,s*.05);g.fillRect(x-s*.46,y+s*.12,s*.92,s*.05);g.fillStyle='#3a2210';g.beginPath();g.ellipse(x+s*.42,y,s*.08,s*.3,0,0,7);g.fill();}
 function laptop(g,x,y,s,errors,t){g.fillStyle='#2c2f36';g.fillRect(x-s*.5,y-s*.62,s,s*.6);g.fillStyle=errors?(Math.sin(t*10)>0?'#c4442f':'#7a1f22'):'#3a74b8';g.fillRect(x-s*.44,y-s*.56,s*.88,s*.48);g.fillStyle='#ffffffcc';g.font=`bold ${s*.12}px system-ui`;g.textAlign='center';g.fillText(errors?'ERROR':'CRIANZA',x,y-s*.3);g.fillStyle='#454a52';g.fillRect(x-s*.6,y-s*.02,s*1.2,s*.08);}
 function device(g,x,y,s,color,t,level=.7){g.fillStyle='#4a4a52';g.fillRect(x-s*.35,y-s*.1,s*.7,s*.12);g.fillStyle='#ffffff25';g.strokeStyle='#d8f3ea';g.lineWidth=2;g.fillRect(x-s*.25,y-s*.9,s*.5,s*.8);g.strokeRect(x-s*.25,y-s*.9,s*.5,s*.8);
  g.fillStyle=color;g.fillRect(x-s*.23,y-s*.12-s*.76*level,s*.46,s*.76*level);for(let i=0;i<4;i++){const by=y-s*.2-((t*.6+i*.25)%1)*s*.6;g.fillStyle='#ffffff60';g.beginPath();g.arc(x-s*.1+i*s*.07,by,s*.025,0,7);g.fill();}
  g.strokeStyle='#8a8a94';g.lineWidth=3;g.beginPath();g.moveTo(x+s*.25,y-s*.7);g.quadraticCurveTo(x+s*.55,y-s*.95,x+s*.6,y-s*.4);g.stroke();}
 function table(g,x,y,w,h){g.fillStyle='#6b4423';g.fillRect(x-w/2,y,w,h*.18);g.fillStyle='#4a2e18';g.fillRect(x-w*.45,y+h*.18,w*.05,h*.8);g.fillRect(x+w*.4,y+h*.18,w*.05,h*.8);}
 function rival(g,img,x,y,h,t){if(!img)return;g.save();g.imageSmoothingEnabled=false;g.translate(x,y);g.rotate(Math.sin(t*3)*.12);g.drawImage(img,48,56,160,172,-h*.47,-h,h*.93,h);g.restore();g.fillStyle='#ffe26a';g.font=`${h*.12}px system-ui`;g.textAlign='center';for(let i=0;i<3;i++){const a=t*5+i*2.1;g.fillText('★',x+Math.cos(a)*h*.2,y-h*1.02+Math.sin(a)*h*.04);}}
 // Primer intento: noche, luces de fiesta, la mezcla sale azul verdosa y marea a un rival.
 function taller(g,w,h,t,opt={}){const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#0b1430');sky.addColorStop(1,'#2a2440');g.fillStyle=sky;g.fillRect(0,0,w,h);lights(g,w,h,t);
  g.fillStyle='#2c3a2a';g.fillRect(0,h*.62,w,h*.38);g.fillStyle='#3d3a36';g.fillRect(0,h*.7,w,h*.3);
  E.group(g,M.order.filter(id=>id!==opt.hero).concat(['cote']),w*.55,h,h*.86,t,{height:h*.3});if(opt.hero)E.person(g,opt.hero,w*.5,h*.9,h*.34,false,0);
  const tx=w*.74,ty=h*.66;table(g,tx,ty,w*.34,h*.3);barrel(g,tx-w*.1,ty-h*.04,h*.12);laptop(g,tx+w*.02,ty,h*.12,opt.errors,t);device(g,tx+w*.11,ty,h*.24,opt.mix==='fail'?'#3fc1b0':'#c98a3a',t,opt.level??.7);
  if(opt.dizzy)rival(g,opt.rivalImg,w*.93,h*.92,h*.3,t);
  if(opt.hood){g.fillStyle='#1a1820';g.fillRect(w*.965,h*.5,w*.03,h*.2);g.fillStyle='#ece8dd';g.beginPath();g.ellipse(w*.98,h*.47,w*.008,h*.015,0,0,7);g.fill();}}
 // Sala del fondo: cortinas, mesa con vasos de utilería y el enmascarado sentado.
 function salaJefe(g,w,h,t,opt={}){g.fillStyle='#1c0d14';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=18){const s=Math.sin(x/9)*.5+.5;g.fillStyle=`rgb(${100+s*50|0},${16+s*10|0},${32+s*16|0})`;g.fillRect(x,0,18,h*.72);}
  g.fillStyle='#e0b14a';g.fillRect(0,0,w,6);g.fillStyle='#2a1a14';g.fillRect(0,h*.72,w,h*.28);g.fillStyle='#fff3c0';g.beginPath();g.moveTo(w*.62,0);g.lineTo(w*.52,h*.72);g.lineTo(w*.92,h*.72);g.closePath();g.globalAlpha=.08;g.fill();g.globalAlpha=1;
  window.Etapa8Retos?.enmascarado(g,w*.74,h*.76,h*.42,t,true);table(g,w*.74,h*.62,w*.34,h*.3);for(let i=0;i<4;i++){g.fillStyle='#e9f7ff40';g.strokeStyle='#e9f7ff';g.lineWidth=1.5;g.fillRect(w*.62+i*w*.05,h*.56,w*.025,h*.06);g.strokeRect(w*.62+i*w*.05,h*.56,w*.025,h*.06);}
  g.fillStyle='#7ee0c8';g.fillRect(w*.83,h*.53,w*.02,h*.09);g.fillStyle='#fff';g.fillRect(w*.833,h*.51,w*.014,h*.02);
  const ids=[opt.hero||'marcelo',...M.order.filter(id=>id!==opt.hero),'cote'];ids.forEach((id,i)=>E.person(g,id,w*.08+i*w*.075,h*.98,h*.36*(id==='cote'?.96:1),false,opt.still?0:Math.abs(Math.sin(t*2+i))*1.5));}
 // Mesa del epílogo en La Balsa de noche: los cinco componentes y la mezcla que toma color.
 const ITEMS=[['agua','#7ec8e8'],['uva','#7a3c8c'],['roble','#7a4a24'],['tiempo','#ffd65a'],['esencia','#7ee0c8']];
 // Nombres de los componentes bajo los frascos, todos del mismo tamaño y sin pisarse: se miden y, si el nombre
 // completo no cabe en su espacio, pasa a dos líneas; si tampoco, se usan los nombres cortos escalonados (como en celular).
 const LABELS=['AGUA CLARA','BASE DE UVA','CORAZÓN DE ROBLE','TIEMPO EMBOTELLADO','ESENCIA'],SHORT=['AGUA','UVA','ROBLE','TIEMPO','ESENCIA'];
 const split=t=>{const c=t.lastIndexOf(' ',Math.ceil(t.length/2)+2);return c>0?[t.slice(0,c),t.slice(c+1)]:[t];};
 function labelLayout(g,w,h){const slot=w*.12*.92,base=Math.max(9,h*.022),short={lines:SHORT.map(t=>[t]),px:Math.max(9,Math.min(12,w*.028)),stagger:true};
  if(w*.12<110)return short;
  const fit=(sets,min)=>{for(let px=base;px>=min;px-=.5){g.font=`600 ${px}px system-ui`;if(sets.every(ls=>ls.every(l=>g.measureText(l).width<=slot)))return{lines:sets,px,stagger:false};}return null;};
  return fit(LABELS.map(t=>[t]),Math.max(9,base*.85))||fit(LABELS.map(split),9)||short;}
 function mesa(g,w,h,t,opt={}){E.balsa(g,w,h,t,'night',{cabin:true});const tx=w*.5,ty=h*.7;g.fillStyle='#00000040';g.fillRect(0,ty-h*.02,w,h*.32);
  const ids=[...M.order,'cote',...(opt.seven?['negroni']:[])];const n=ids.length,gap=Math.min(w*.84/n,h*.24),ph=Math.min(h*.3,gap*2.6);ids.forEach((id,i)=>{const x=w/2+(i-(n-1)/2)*gap;if(id==='negroni')negroni(g,x,h*.72,ph,{bob:opt.still?0:Math.abs(Math.sin(t*2+i))*1.5});else E.person(g,id,x,h*.72,ph*(id==='cote'?.96:1),i>n/2,opt.still?0:Math.abs(Math.sin(t*2+i))*1.5);});
  table(g,tx,ty,w*.6,h*.3);const placed=opt.items??0,u=ph/.3;const L=labelLayout(g,w,h);ITEMS.forEach(([id,c],i)=>{if(i>=placed)return;const x=tx-w*.24+i*w*.12,y=ty-h*.02;g.fillStyle=c;if(id==='roble')barrel(g,x,y-u*.03,u*.08);else{g.fillRect(x-u*.015,y-u*.07,u*.03,u*.07);g.fillStyle='#ffffff80';g.fillRect(x-u*.008,y-u*.09,u*.016,u*.02);}
   g.fillStyle='#fff';g.textAlign='center';g.font=`600 ${L.px}px system-ui`;L.lines[i].forEach((l,k)=>g.fillText(l,x,ty+h*.045+k*L.px*1.15+(L.stagger&&i%2?h*.022:0)));});
  // La jarra va en el suelo, delante de la mesa y a la derecha: queda bajo los pies del grupo y no tapa a nadie.
  if(opt.mix>0){const amber=E.mix('3fc1b0','c9822f',Math.min(1,opt.mix)),s=Math.min(h*.18,w*.3),dx=Math.min(tx+w*.36,w-s*.75),dy=h*.97;device(g,dx,dy,s,amber,t,.4+.4*Math.min(1,opt.mix));if(opt.mix>=1){g.fillStyle=`rgba(255,200,110,${.15+.1*Math.sin(t*3)})`;g.beginPath();g.arc(dx,dy-s*.5,s*.7,0,7);g.fill();}}
  if(opt.masked){window.Etapa8Retos?.enmascarado(g,w*.12,h*.66,h*.3,t,false);}
  if(opt.toast){g.fillStyle=`rgba(255,240,200,${.3+.2*Math.sin(t*5)})`;for(let i=0;i<7;i++){g.beginPath();g.arc(w/2+(i-3)*gap*.6,h*.42-Math.abs(i-3)*4,4,0,7);g.fill();}}}
 // Negroni: figura y rostro provisionales.
 const SKIN='#8a5a3c',HAIR='#1a1412';
 // Lámina de 40×80 pintada píxel a píxel y con contorno, para que se parezca al estilo de los demás.
 let NS=null;
 function negroniSprite(){if(NS)return NS;const a=document.createElement('canvas');a.width=40;a.height=80;const p=a.getContext('2d');const r=(c,x,y,w,h)=>{p.fillStyle=c;p.fillRect(x,y,w,h);};
  const SH='#6e4630',SHIRT='#4f6b7d',SHIRT2='#3f5767',PANT='#2c3a55',PANT2='#233047';
  // Piernas, zapatos y cinturón.
  r(PANT,11,52,8,23);r(PANT,21,52,8,23);r(PANT2,11,52,2,23);r(PANT2,27,52,2,23);r('#1b1b1e',9,74,11,5);r('#1b1b1e',20,74,11,5);r('#3a3a40',11,74,6,1);r('#3a3a40',22,74,6,1);
  r('#2a1f18',10,50,20,3);r('#c8a24a',19,50,3,3);
  // Polera, mangas, brazos y manos.
  r(SHIRT,10,28,20,23);r(SHIRT2,10,30,2,20);r(SHIRT2,28,30,2,20);r(SHIRT,6,29,5,9);r(SHIRT,29,29,5,9);r(SHIRT2,6,36,5,2);r(SHIRT2,29,36,5,2);r('#3a5060',16,28,8,2);
  r(SKIN,7,38,4,11);r(SKIN,29,38,4,11);r(SH,7,38,1,11);r(SH,32,38,1,11);r(SKIN,6,48,5,4);r(SKIN,29,48,5,4);
  // Cuello, cara y orejas.
  r(SH,17,25,7,4);r(SKIN,11,7,19,16);r(SKIN,12,22,17,2);r(SKIN,13,24,15,2);r(SKIN,9,13,2,5);r(SKIN,30,13,2,5);r(SH,9,15,1,2);r(SH,31,15,1,2);r(SH,12,23,1,1);r(SH,28,23,1,1);
  // Pelo corto y crespo.
  r(HAIR,10,3,21,6);r(HAIR,10,8,3,5);r(HAIR,28,8,3,5);for(const x of [11,14,17,20,23,26,29])r(HAIR,x,2,2,1);for(const x of [12,18,24])r(HAIR,x,1,2,1);r('#2c2420',13,4,2,1);r('#2c2420',19,3,2,1);r('#2c2420',25,4,2,1);
  // Cejas, ojos, nariz, bigote fino y boca.
  r(HAIR,13,12,5,1);r(HAIR,23,12,5,1);r('#f4ece0',14,14,3,2);r('#f4ece0',24,14,3,2);r('#1b1412',15,14,2,2);r('#1b1412',24,14,2,2);
  r(SH,20,15,1,4);r(SH,19,19,3,1);r(HAIR,17,21,7,1);r('#5a2e22',18,23,5,1);
  // Contorno oscuro alrededor de la silueta.
  const o=document.createElement('canvas');o.width=42;o.height=82;const q=o.getContext('2d');for(const [dx,dy] of [[0,1],[2,1],[1,0],[1,2]])q.drawImage(a,dx,dy);q.globalCompositeOperation='source-in';q.fillStyle='#120c0a';q.fillRect(0,0,42,82);q.globalCompositeOperation='source-over';q.drawImage(a,1,1);return NS=o;}
 function negroni(g,x,y,h,opt={}){const b=opt.bob||0,img=negroniSprite(),s=h/80;g.save();g.imageSmoothingEnabled=false;g.fillStyle='#00000040';g.beginPath();g.ellipse(x,y,16*s,3.5*s,0,0,7);g.fill();
  g.drawImage(img,Math.round(x-21*s),Math.round(y-80*s-b),Math.round(42*s),Math.round(82*s));g.restore();}
 function face(g,x,y,size){g.save();g.imageSmoothingEnabled=false;g.drawImage(negroniSprite(),5,0,32,32,x-size/2,y-size/2,size,size);g.restore();}
 function negroniFace(g,x,y,size){g.save();g.fillStyle='#173f47';g.fillRect(x-size/2,y-size/2,size,size);g.beginPath();g.rect(x-size/2,y-size/2,size,size);g.clip();face(g,x,y+size*.04,size*.96);g.restore();}
 // Revelación: el rostro se sostiene antes de que alguien hable.
 function revelacion(g,w,h,t,opt={}){E.balsa(g,w,h,t,'night',{cabin:true});g.fillStyle='#000a';g.fillRect(0,0,w,h);const size=Math.min(w,h)*.5,k=Math.min(1,(opt.k??1));
  negroniFace(g,w/2,h*.46,size);if(k<1){window.Etapa8Retos?.enmascarado(g,w/2,h*.46+size*.72,size*1.2,0,false);g.fillStyle=`rgba(0,0,0,${1-k})`;g.fillRect(0,0,w,h);}
  g.fillStyle='#ece8dd';g.beginPath();g.ellipse(w/2+size*.62,h*.46+size*.3,size*.11,size*.14,.4,0,7);g.fill();g.fillStyle='#1b1a1f';g.fillRect(w/2+size*.57,h*.46+size*.25,size*.04,size*.02);g.fillRect(w/2+size*.64,h*.46+size*.26,size*.04,size*.02);}
 function cielo(g,w,h,t,text){const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#050a1c');gr.addColorStop(1,'#14284a');g.fillStyle=gr;g.fillRect(0,0,w,h);for(let i=0;i<220;i++){const x=(i*137.5)%w,y=(i*91.7)%(h*.85),tw=.4+.6*Math.abs(Math.sin(t+i));g.fillStyle=`rgba(255,250,230,${tw})`;g.fillRect(x,y,i%11===0?2:1,i%11===0?2:1);}
  g.fillStyle='#0a1410';g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=w/20)g.lineTo(x,h*(.82+.05*Math.sin(x/w*7)));g.lineTo(w,h);g.fill();g.fillStyle='#ffd77a';g.fillRect(w*.2,h*.86,6,5);
  if(text){g.fillStyle='#f3e6c4';g.textAlign='center';g.font=`700 ${Math.max(18,Math.min(36,w*.045))}px system-ui`;g.fillText(text,w/2,h*.45);}}
 Object.assign(E,{taller,salaJefe,mesa,negroni,negroniFace,revelacion,cielo,barrel});
})();

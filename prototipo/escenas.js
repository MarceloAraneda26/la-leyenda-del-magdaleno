/* Escenas pintadas en canvas para las etapas 5 a 8: La Balsa (según las dos fotos de referencia), afiche del torneo y figuras de los amigos.
 * La Balsa: playa curva de arena a la izquierda, agua turquesa, rocas grises, ladera muy verde a la derecha, cerros con sectores rocosos y un puente metálico bajo al fondo. */
(() => {
 'use strict';
 const M=window.Magdaleno;
 const lerp=(a,b,t)=>a+(b-a)*t,mix=(c1,c2,t)=>{const a=c1.match(/\w\w/g).map(h=>parseInt(h,16)),b=c2.match(/\w\w/g).map(h=>parseInt(h,16));return'#'+a.map((v,i)=>Math.round(lerp(v,b[i],t)).toString(16).padStart(2,'0')).join('');};
 const PAL={day:{sky:['#5ea7e6','#bfe0f5'],hill:'#6f8a62',rock:'#a59c92',slope:'#3f7b2f',water:'#3aa6b4',deep:'#1f6e8a',sand:'#e6d8bd',tint:null},
  dusk:{sky:['#3b4f86','#f0a36a'],hill:'#55615a',rock:'#8f7e78',slope:'#2f5a2c',water:'#3a8fa4',deep:'#20546f',sand:'#d9bf9c',tint:'#ff9a5a22'},
  night:{sky:['#0b1430','#1f3157'],hill:'#1f2a32',rock:'#3d4148',slope:'#14281c',water:'#173f55',deep:'#0e2a3a',sand:'#6a6458',tint:'#1a2a5530'}};
 function stars(g,w,h,t){for(let i=0;i<140;i++){const x=(i*97.3%1)*w||((i*977)%w),y=((i*53)%Math.floor(h*.55)),tw=.5+.5*Math.sin(t*2+i);g.fillStyle=`rgba(255,250,230,${.35+tw*.6})`;g.fillRect((i*137)%w,y,i%9===0?2:1,i%9===0?2:1);}}
 // Paisaje del río. mode: day | dusk | night.
 function balsa(g,w,h,t=0,mode='dusk',opt={}){const P=PAL[mode]||PAL.dusk;const sky=g.createLinearGradient(0,0,0,h*.6);sky.addColorStop(0,P.sky[0]);sky.addColorStop(1,P.sky[1]);g.fillStyle=sky;g.fillRect(0,0,w,h);
  if(mode==='night'){stars(g,w,h,t);g.fillStyle='#f4ecd0';g.beginPath();g.arc(w*.82,h*.12,Math.min(w,h)*.035,0,7);g.fill();}
  if(mode==='dusk'){g.fillStyle='#ffd9a0';g.beginPath();g.arc(w*.18,h*.36,Math.min(w,h)*.06,0,7);g.fill();}
  // Cerros de fondo con cumbres rocosas.
  g.fillStyle=mix(P.hill.slice(1),P.rock.slice(1),.35);g.beginPath();g.moveTo(0,h*.42);for(let x=0;x<=w;x+=w/24){g.lineTo(x,h*(.24+.08*Math.sin(x/w*7+1)+.05*Math.sin(x/w*17)));}g.lineTo(w,h*.6);g.lineTo(0,h*.6);g.fill();
  g.fillStyle=P.hill;g.beginPath();g.moveTo(0,h*.5);for(let x=0;x<=w;x+=w/30){g.lineTo(x,h*(.33+.06*Math.sin(x/w*5+2)+.03*Math.sin(x/w*21)));}g.lineTo(w,h*.62);g.lineTo(0,h*.62);g.fill();
  // Ladera muy verde de la orilla opuesta (derecha), con copas de árboles.
  g.fillStyle=P.slope;g.beginPath();g.moveTo(w*.3,h*.6);g.quadraticCurveTo(w*.55,h*.18,w,h*.05);g.lineTo(w,h*.62);g.fill();
  for(let i=0;i<70;i++){const u=(i*.6180339)%1,v=(i*.414)%1,x=w*(.36+u*.66),top=h*(.6-(x/w-.3)/.7*.52),y=lerp(top,h*.6,v);g.fillStyle=i%3?mix(P.slope.slice(1),'ffffff',.08):mix(P.slope.slice(1),'000000',.15);g.beginPath();g.arc(x,y,w*.022+(i%4)*2,0,7);g.fill();}
  // Puente metálico bajo, al fondo.
  const by=h*.555;g.fillStyle=mode==='night'?'#4a5058':'#8c9399';g.fillRect(w*.12,by,w*.26,h*.012);g.strokeStyle=g.fillStyle;g.lineWidth=Math.max(1,w*.002);for(let x=w*.12;x<w*.38;x+=w*.013){g.beginPath();g.moveTo(x,by);g.lineTo(x+w*.0065,by-h*.018);g.lineTo(x+w*.013,by);g.stroke();}g.fillRect(w*.12,by-h*.019,w*.26,h*.004);g.fillRect(w*.24,by,w*.006,h*.03);
  // Río turquesa que se abre hacia el frente.
  const water=g.createLinearGradient(0,h*.58,0,h);water.addColorStop(0,P.water);water.addColorStop(1,P.deep);g.fillStyle=water;g.beginPath();g.moveTo(w*.18,h*.585);g.lineTo(w,h*.58);g.lineTo(w,h);g.lineTo(w*.2,h);g.bezierCurveTo(w*.18,h*.85,w*.24,h*.7,w*.18,h*.585);g.fill();
  g.strokeStyle=mode==='night'?'#ffffff22':'#ffffff55';g.lineWidth=2;for(let i=0;i<9;i++){const y=h*(.64+i*.04),x=w*(.35+((i*.37+t*.02)%1)*.55);g.beginPath();g.moveTo(x,y);g.lineTo(x+w*.05,y);g.stroke();}
  // Rocas grises de la orilla derecha.
  for(let i=0;i<9;i++){const x=w*(.72+i*.035),y=h*(.6+((i*7)%5)*.012);g.fillStyle=i%2?P.rock:mix(P.rock.slice(1),'000000',.2);g.beginPath();g.ellipse(x,y,w*.03,h*.02,0,0,7);g.fill();}
  // Playa curva de arena a la izquierda y piedras sumergidas.
  g.fillStyle=P.sand;g.beginPath();g.moveTo(0,h*.6);g.lineTo(w*.2,h*.59);g.bezierCurveTo(w*.26,h*.72,w*.2,h*.86,w*.26,h);g.lineTo(0,h);g.fill();
  g.strokeStyle=mix(P.sand.slice(1),'6a5a40',.45);g.lineWidth=3;g.beginPath();g.moveTo(w*.2,h*.595);g.bezierCurveTo(w*.255,h*.72,w*.2,h*.86,w*.255,h);g.stroke();
  g.fillStyle='#ffffff40';for(let i=0;i<6;i++){g.beginPath();g.ellipse(w*(.4+i*.09),h*(.8+(i%3)*.05),w*.02,h*.01,0,0,7);g.fill();}
  g.fillStyle=mix(P.slope.slice(1),'c9d18a',.35);for(let i=0;i<8;i++){g.beginPath();g.moveTo(w*(.03+i*.012),h);g.lineTo(w*(.04+i*.012),h*(.9-((i*3)%4)*.02));g.lineTo(w*(.05+i*.012),h);g.fill();}
  if(P.tint){g.fillStyle=P.tint;g.fillRect(0,0,w,h);}
  if(opt.cabin){const cx=w*.08,cy=h*.6;g.fillStyle='#4a3324';g.fillRect(cx,cy-h*.12,w*.1,h*.12);g.fillStyle='#2e1f16';g.beginPath();g.moveTo(cx-w*.01,cy-h*.12);g.lineTo(cx+w*.05,cy-h*.19);g.lineTo(cx+w*.11,cy-h*.12);g.fill();g.fillStyle=mode==='night'?'#ffd77a':'#9cb7c7';g.fillRect(cx+w*.02,cy-h*.09,w*.025,h*.04);g.fillRect(cx+w*.06,cy-h*.09,w*.025,h*.04);}
 }
 // Figura de cuerpo completo desde los sprites del juego (pies en x,y).
 function person(g,id,x,y,hgt,flip=false,bob=0){const img=M.images?.[id],b=M.assetBounds?.[id];if(!img||!b)return;const w=b.w*hgt/b.h;g.save();g.imageSmoothingEnabled=false;g.translate(x,y-bob);if(flip)g.scale(-1,1);g.fillStyle='#00000040';g.beginPath();g.ellipse(0,bob,w*.45,hgt*.05,0,0,7);g.fill();g.drawImage(img,b.x,b.y,b.w,b.h,-w/2,-hgt,w,hgt);g.restore();}
 function group(g,ids,w,h,y,t=0,opt={}){const hgt=opt.height||Math.min(h*.36,w/ (ids.length*0.62+1));const gap=Math.min(w*.8/ids.length,hgt*.7);const x0=w/2-gap*(ids.length-1)/2;ids.forEach((id,i)=>person(g,id,x0+i*gap,y,hgt*(id==='cote'?.96:1),i>ids.length/2,opt.still?0:Math.abs(Math.sin(t*2+i))*2));}
 // Afiche del torneo: participantes desproporcionados y el premio.
 function poster(g,w,h,t=0){g.fillStyle='#21313a';g.fillRect(0,0,w,h);const pw=Math.min(w*.8,h*.62),ph=pw*1.38,x=w/2-pw/2,y=h/2-ph/2;g.save();g.translate(x,y);g.rotate(Math.sin(t)*.006);
  g.fillStyle='#00000060';g.fillRect(8,10,pw,ph);g.fillStyle='#f3e6c4';g.fillRect(0,0,pw,ph);g.fillStyle='#c4442f';g.fillRect(0,0,pw,ph*.2);g.fillStyle='#fff6dc';g.textAlign='center';g.font=`900 ${pw*.075}px system-ui`;g.fillText('LA ÚLTIMA JUNTA',pw/2,ph*.09);g.fillText('DE LA PLAZA',pw/2,ph*.165);
  const cols=['#2f2f33','#e04fc4','#1e2328','#7a3fa0','#f2a33a'];for(let i=0;i<5;i++){const cx=pw*(.16+i*.17),hh=ph*(.3+((i*3)%4)*.025);g.fillStyle=cols[i];g.fillRect(cx-pw*.06,ph*.66-hh,pw*.12,hh);g.beginPath();g.arc(cx,ph*.66-hh-pw*.05,pw*.055,0,7);g.fill();g.fillStyle='#f3e6c4';g.fillRect(cx-pw*.03,ph*.66-hh-pw*.06,pw*.015,pw*.015);g.fillRect(cx+pw*.015,ph*.66-hh-pw*.06,pw*.015,pw*.015);g.fillStyle=cols[i];}
  g.fillStyle='#7a4a24';g.beginPath();g.ellipse(pw/2,ph*.78,pw*.12,ph*.06,0,0,7);g.fill();g.fillStyle='#5a3418';g.fillRect(pw*.38,ph*.74,pw*.24,ph*.015);g.fillRect(pw*.38,ph*.81,pw*.24,ph*.015);
  g.fillStyle='#3a2a1a';g.font=`800 ${pw*.06}px system-ui`;g.fillText('PREMIO: CORAZÓN DE ROBLE',pw/2,ph*.91);g.font=`600 ${pw*.035}px system-ui`;g.fillText('Ambiente familiar · Inscripción en la pérgola',pw/2,ph*.96);g.restore();}
 window.Escenas={balsa,person,group,poster,mix};
})();

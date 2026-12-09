/* Plaza basada en las referencias: fuente azul, paseos, palmeras y pérgolas. */
(() => {
 'use strict';
 const S=window.Etapa7Sim,C=S.C,M=window.Magdaleno,g=M.ctx;
 function make(canvas){
  const view={w:960,h:540,cx:560,cy:402,zoom:.82,cssScale:1};let lastState=null,lastMode='loading';
  // Ubicación de las piezas fijas. Las pérgolas enmarcan el acceso sur, como en la foto desde el paseo.
  const PALMS=[[430,230],[690,235],[360,510],[775,510],[445,660],[690,665]];
  const TREES=[[90,130,0],[210,115,1],[855,115,'pino'],[1030,170,2],[80,480,1],[1050,540,0],[130,720,2],[945,740,1]];
  const BENCHES=[[170,260],[955,250],[160,575],[960,580],[330,790],[790,790]];
  const PERGOLAS=[[470,768],[650,768]];
  const LAMPS=[[505,62],[615,62],[120,-20],[400,-20],[720,-20],[1000,-20],[-22,180],[-22,640],[1142,180],[1142,640]];
  const CARS=[[90,-138,0,1],[330,-138,1,-1],[820,-138,2,1],[1080,-138,3,-1],[200,962,4,-1],[930,962,1,1]];
  const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h));};
  const line=(x,y,X,Y,c,w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='square';g.beginPath();g.moveTo(Math.round(x),Math.round(y));g.lineTo(Math.round(X),Math.round(Y));g.stroke();};
  const poly=(pts,c)=>{g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();};
  function ellipse(x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();}
  function label(t,x,y,size=12,col='#233e37'){g.font=`bold ${size}px monospace`;g.fillStyle=col;g.textAlign='center';g.fillText(t,Math.round(x),Math.round(y));g.textAlign='left';}
  const project=(x,y)=>({x:view.w/2+(x-view.cx)*view.zoom,y:view.h/2+(y-view.cy)*view.zoom*.64});
  const fighter=window.Etapa7Fight.make(g,project,view);
  const scenery=window.Etapa7Scenery.make(g,project,view);
  // El suelo incluye la vereda, la calle y los techos que rodean la manzana de la plaza.
  const OX=340,OY=270,floor=document.createElement('canvas');floor.width=1120+OX*2;floor.height=820+OY*2;const bg=floor.getContext('2d');
  function buildFloor(){
   bg.translate(OX,OY);window.Etapa7Scenery.ground(bg,1120,820);
   bg.save();bg.beginPath();bg.rect(0,0,1120,820);bg.clip();
   bg.fillStyle='#678356';bg.fillRect(0,0,1120,820);
   for(let i=0;i<1500;i++){bg.fillStyle=['#738d5b','#5b7b50','#80945f'][i%3];bg.fillRect((i*157)%1120,(i*269)%820,5+i%7,3);}
   bg.strokeStyle='#d2c7ae';bg.lineWidth=76;bg.lineCap='square';
   for(let i=0;i<8;i++){const a=i*Math.PI/4;bg.beginPath();bg.moveTo(560,402);bg.lineTo(560+Math.cos(a)*700,402+Math.sin(a)*540);bg.stroke();}bg.restore();bg.strokeStyle='#9c937f';bg.lineWidth=3;bg.strokeRect(0,0,1120,820);
   bg.fillStyle='#c5bba4';bg.beginPath();bg.ellipse(560,402,452,313,0,0,Math.PI*2);bg.fill();
   bg.save();bg.clip();bg.strokeStyle='#b0aa94';bg.lineWidth=1;
   for(let x=100;x<1050;x+=32){bg.beginPath();bg.moveTo(x,70);bg.lineTo(x,750);bg.stroke();}
   for(let y=90;y<740;y+=30){bg.beginPath();bg.moveTo(60,y);bg.lineTo(1060,y);bg.stroke();}bg.restore();
   bg.strokeStyle='#a99c7c';bg.lineWidth=4;bg.beginPath();bg.ellipse(560,402,449,310,0,0,Math.PI*2);bg.stroke();
   bg.strokeStyle='#f1db8c';bg.lineWidth=5;bg.setLineDash([18,13]);bg.beginPath();bg.ellipse(C.cx,C.cy,C.rx,C.ry,0,0,Math.PI*2);bg.stroke();bg.setLineDash([]);
   bg.fillStyle='#648857';bg.beginPath();bg.ellipse(560,390,101,101,0,0,Math.PI*2);bg.fill();
   bg.fillStyle='#a0a28d';bg.beginPath();bg.arc(560,390,75,0,Math.PI*2);bg.fill();
   bg.fillStyle='#ddd8bd';bg.beginPath();bg.arc(560,390,70,0,Math.PI*2);bg.fill();
   bg.fillStyle='#347bba';bg.beginPath();bg.arc(560,390,63,0,Math.PI*2);bg.fill();
   bg.fillStyle='#4c9bce';bg.beginPath();bg.arc(560,390,53,0,Math.PI*2);bg.fill();
   bg.fillStyle='#1e629f';bg.beginPath();bg.arc(560,390,14,0,Math.PI*2);bg.fill();
   for(const gate of C.gates){bg.fillStyle='#f5e6ae';bg.fillRect(gate.x-18,gate.y-9,36,18);}
   const sh=window.Etapa7Scenery.shadow;PALMS.forEach(([x,y])=>sh(bg,'palm',x,y));TREES.forEach(([x,y,v])=>sh(bg,v==='pino'?'pino':'tree',x,y));
   PERGOLAS.forEach(([x,y])=>sh(bg,'pergola',x,y));LAMPS.forEach(([x,y])=>sh(bg,'lamp',x,y));BENCHES.forEach(([x,y])=>sh(bg,'bench',x,y));
  }
  buildFloor();
  function actor(s){const p=s.player,q=project(p.x,p.y);if(p.inv<=0||p.ultAge>=0||Math.floor(s.time*14)%2===0)fighter.hero(p,s.hero,s.time,true);}
  // Ceremonia final: escenario frente a la fuente, el barril premio, el trío saltando, Coté celebrando y papel picado.
  let cereT=0;
  function stage(){const k=view.zoom,a=project(370,600),b=project(750,600),c=project(490,588),d=project(630,588);
   R(a.x,a.y-18*k,b.x-a.x,18*k,'#7a5634');R(a.x,a.y-18*k,b.x-a.x,4*k,'#b48a55');for(let x=a.x+24*k;x<b.x;x+=48*k)R(x,a.y-14*k,2*k,14*k,'#5c3f25');
   R(c.x,c.y-32*k,d.x-c.x,14*k,'#8a6340');R(c.x,c.y-32*k,d.x-c.x,4*k,'#c49a62');}
  function prize(){const q=project(602,586),k=view.zoom,bob=Math.sin(cereT*3)*2*k;g.save();g.translate(q.x,q.y-32*k+bob);
   R(-17*k,-44*k,34*k,44*k,'#6d4d2c');R(-19*k,-34*k,38*k,5*k,'#d0b06f');R(-19*k,-12*k,38*k,5*k,'#d0b06f');R(-12*k,-44*k,4*k,44*k,'#82603a');
   const r=(9+Math.sin(cereT*5)*2)*k;g.globalAlpha=.85;poly([[0,-58*k-r],[3*k,-58*k-3*k],[r,-58*k],[3*k,-58*k+3*k],[0,-58*k+r],[-3*k,-58*k+3*k],[-r,-58*k],[-3*k,-58*k-3*k]],'#fff3b5');g.globalAlpha=1;
   g.restore();const f=project(602,600),size=Math.max(8,9*k);g.font=`bold ${size}px monospace`;const pw=g.measureText('CORAZÓN DE ROBLE').width+10;R(f.x-pw/2,f.y-15*k,pw,size+6,'#3b2716');label('CORAZÓN DE ROBLE',f.x,f.y-15*k+size+1,size,'#fff0c2');}
  function celebration(objects,s){const t=cereT,ids=s.supportIds||[];
   const jumper=(id,x,y,face,lift,phase,main,extra={})=>({y:601+(main?1:0),draw:()=>{g.save();g.translate(0,-lift*view.zoom);
    fighter.hero({x,y,vx:0,vy:0,face,attackAge:-1,ultAge:-1,hurt:0,rest:0,special:0,move:0,inv:0,bounce:Math.max(0,Math.sin(t*6+phase))*12,...extra},id,t,main);g.restore();}});
   objects.push({y:599,draw:stage});
   // El protagonista lanza un cruzado al aire cada 2,4 s.
   const fist=t%2.4;objects.push(jumper(s.hero,545,585,1,32,0,true,fist<.34?{attackAge:fist,move:1}:{}));
   if(ids[0])objects.push(jumper(ids[0],445,588,1,18,1.6,false));if(ids[1])objects.push(jumper(ids[1],680,588,-1,18,3.1,false));
   objects.push({y:603,draw:prize});
   if(M.images.cote)objects.push({y:628,draw:()=>fighter.hero({x:705,y:628,face:-1,attackAge:-1,ultAge:-1,cheer:true,bounce:Math.max(0,Math.sin(t*7+.8))*9},'cote',t)});}
  function confetti(){const t=cereT,cols=['#f3d36b','#e46b5c','#6fc3df','#9fd58a','#f7f1de','#c77dd8'];
   for(let i=0;i<90;i++){const sp=38+(i%7)*11,x=(((i*137.5)%view.w)+Math.sin(t*1.7+i)*18+view.w)%view.w,y=((i*61)%570+t*sp)%570-20;g.save();g.translate(x,y);g.rotate(t*3+i);R(-3,-2,6,4,cols[i%6]);g.restore();}
   const w=Math.min(view.w-30,430),x0=(view.w-w)/2;R(x0,12,w,34,'#7c2e2e');R(x0,12,w,4,'#a94a3d');
   for(let i=0;i+18<=w;i+=18)poly([[x0+i,46],[x0+i+18,46],[x0+i+9,56]],(i/18)%2?'#f3d36b':'#f7f1de');
   label('¡CAMPEONES DE LA JUNTA!',view.w/2,35,view.w<420?12:17,'#fff0c2');}
  function draw(s,dt,mode){lastState=s;lastMode=mode;if(!s)return;
   const ceremony=mode==='end',preview=['title','loading','preview'].includes(mode),combatZoom=Math.max(view.w<650?.79:.86,82/(116*view.cssScale)),targetZoom=ceremony?Math.max(view.w<650?.92:1.05,75/(116*view.cssScale)):preview?Math.min(view.w/1140,540/620):combatZoom;
   view.zoom=targetZoom;const boss=!preview&&!ceremony&&s.enemies.find(e=>e.boss),half=view.w/(2*view.zoom),fx=boss?(s.player.x*.65+boss.x*.35):s.player.x+s.player.face*30,fy=boss?Math.min(s.player.y-40,(s.player.y+boss.y)/2-30):s.player.y-40,tx=ceremony||preview||half>560?560:S.clamp(fx,half,1120-half),ty=ceremony?470:preview?402:S.clamp(fy,boss?215:300,505);
   if(ceremony)cereT+=dt||0;else cereT=0;
   const easing=dt?Math.min(1,dt*5):1;view.cx+=(tx-view.cx)*easing;view.cy+=(ty-view.cy)*easing;
   R(0,0,view.w,540,'#8d877b');
   g.save();g.translate(view.w/2,270);g.scale(view.zoom,view.zoom*.64);g.translate(-view.cx,-view.cy);g.drawImage(floor,-OX,-OY);
   for(let i=0;i<3;i++){const r=18+((s.time*10+i*16)%42);g.strokeStyle='#a4d3e0';g.lineWidth=2;g.beginPath();g.arc(560,390,r,0,Math.PI*2);g.stroke();}
   if(!preview&&!ceremony)for(const e of s.enemies)if(e.attackAge>=0&&e.attackAge<C.rivals[e.type].wind){ellipse(e.x,e.y,49,49,'#c95e4940');g.strokeStyle='#c96846';g.lineWidth=3;g.beginPath();g.arc(e.x,e.y,49,0,Math.PI*2);g.stroke();}
   // Portón del grupo que Coté anunció: se marca hasta que entra el último de ese grupo.
   const call=!preview&&!ceremony&&s.call&&s.call.wave===s.wave&&s.spawned<s.call.from+s.call.n?s.call:null;if(call){const gate=C.gates[call.gate],pulse=Math.sin(s.time*8);ellipse(gate.x,gate.y,40+pulse*5,40,'#f2a58f55');g.strokeStyle='#f2a58f';g.lineWidth=4;g.beginPath();g.arc(gate.x,gate.y,46+pulse*5,0,Math.PI*2);g.stroke();}
   for(const e of (!preview&&!ceremony?s.enemies:[]))if(e.marked>0){g.strokeStyle='#ff7a57';g.lineWidth=5;g.setLineDash([10,7]);g.lineDashOffset=-s.time*30;g.beginPath();g.arc(e.x,e.y,42,0,Math.PI*2);g.stroke();g.setLineDash([]);}
   // Embestida del Campeón: el carril rojo avisa por dónde va a pasar. Aturdido, un anillo dorado.
   if(!preview&&!ceremony)for(const e of s.enemies)if(e.boss){const ch=e.charge;if(ch.state==='wind'||ch.state==='run'){const len=640;g.save();g.translate(e.x,e.y);g.rotate(Math.atan2(ch.dy,ch.dx));g.globalAlpha=ch.state==='wind'?.25+.3*Math.abs(Math.sin(s.time*14)):.18;g.fillStyle='#d8402f';g.fillRect(0,-32,len,64);g.globalAlpha=1;g.strokeStyle='#ff6b4a';g.lineWidth=4;g.setLineDash([18,12]);g.lineDashOffset=-s.time*90;g.beginPath();g.moveTo(0,-32);g.lineTo(len,-32);g.moveTo(0,32);g.lineTo(len,32);g.stroke();g.setLineDash([]);g.restore();}
    if(e.dazed>0){g.strokeStyle='#f2d88e';g.lineWidth=5;g.beginPath();g.arc(e.x,e.y,56+Math.sin(s.time*10)*4,0,Math.PI*2);g.stroke();}}
   if(!ceremony)for(const fx of s.fx){g.globalAlpha=fx.life/fx.max;if(fx.kind==='splash'){const t=1-fx.life/fx.max;g.fillStyle='#bfe6f2';for(let i=0;i<12;i++){const a=i/12*Math.PI*2;g.beginPath();g.arc(fx.x+Math.cos(a)*(20+70*t),fx.y+Math.sin(a)*(20+70*t),7*(1-t)+2,0,Math.PI*2);g.fill();}g.strokeStyle='#e8f7fb';g.lineWidth=4;g.beginPath();g.arc(fx.x,fx.y,30+80*t,0,Math.PI*2);g.stroke();}
    else if(fx.kind==='crash'){const t=1-fx.life/fx.max;for(let i=0;i<8;i++){const a=i/8*Math.PI*2;line(fx.x+Math.cos(a)*(18+30*t),fx.y+Math.sin(a)*(18+30*t),fx.x+Math.cos(a)*(42+55*t),fx.y+Math.sin(a)*(42+55*t),'#ffd27a',6);}}
    else if(fx.kind==='power'||fx.kind==='support'){g.strokeStyle=M.heroes[fx.hero||s.hero].color;g.lineWidth=7;g.beginPath();g.arc(fx.x,fx.y,fx.r*(1-fx.life/fx.max),0,Math.PI*2);g.stroke();}else{line(fx.x-10,fx.y,fx.x+10,fx.y,'#fff2b4',5);line(fx.x,fx.y-10,fx.x,fx.y+10,'#fff2b4',5);}g.globalAlpha=1;}
   g.restore();
   const objects=[];
   // Piezas fijas. Se aclaran si tapan a un luchador que está detrás.
   const actors=preview||ceremony?[]:[s.player,...s.allies,...s.enemies];
   const covers=(x,y,w,h)=>{const q=project(x,y);return actors.some(a=>{const p=project(a.x,a.y);return Math.abs(q.x-p.x)<w*view.zoom&&p.y<q.y&&p.y>q.y-h*view.zoom;});};
   for(const f of scenery.facades)objects.push({y:-190,draw:()=>scenery.facade(f,-190)});
   for(const [x,y,i,flip]of CARS)objects.push({y,draw:()=>scenery.car(x,y,i,flip)});
   PALMS.forEach(([x,y],i)=>{if(!(ceremony&&y>600))objects.push({y,draw:()=>scenery.palm(x,y,s.time,covers(x,y,85,215)?.35:1,i)});});
   for(const [x,y,v]of TREES)objects.push({y,draw:()=>scenery.tree(x,y,v==='pino'?0:v,covers(x,y,70,180)?.4:1,v)});
   for(const [x,y]of BENCHES)objects.push({y,draw:()=>scenery.bench(x,y)});
   if(!ceremony)for(const [x,y]of PERGOLAS)objects.push({y:y+36,draw:()=>scenery.pergola(x,y,covers(x,y+36,66,150)?.4:1)});
   for(const [x,y]of LAMPS)objects.push({y,draw:()=>scenery.lamp(x,y)});
   for(let i=0;i<28;i++){const a=(i+.5)/28*Math.PI*2;objects.push({y:C.fountain.y+Math.sin(a)*80,draw:()=>scenery.railSegment(C.fountain.x,C.fountain.y,80,i,28)});}
   if(!preview&&!ceremony){objects.push({y:s.player.y,draw:()=>actor(s)});for(const a of s.allies)objects.push({y:a.y,draw:()=>fighter.hero(a,a.id,s.time)});for(const e of s.enemies)objects.push({y:e.y,draw:()=>fighter.rival(e,s)});
    for(const e of s.departed)objects.push({y:e.y,draw:()=>fighter.rival({...e,x:e.x+e.vx*.08*(1-e.life),y:e.y+e.vy*.08*(1-e.life)},s,e.life)});
   }
   if(ceremony)celebration(objects,s);else{objects.push({y:705,draw:()=>{const q=project(730,705);if(M.images.cote)fighter.hero({x:730,y:705,face:-1,attackAge:-1,ultAge:-1,shout:s.help>0},'cote',s.time);}});
   objects.push({y:668,draw:()=>{const q=project(850,668),k=view.zoom;R(q.x-16*k,q.y-40*k,32*k,39*k,'#6d4d2c');R(q.x-18*k,q.y-30*k,36*k,5*k,'#bba16f');R(q.x-18*k,q.y-11*k,36*k,5*k,'#bba16f');label('ROBLE',q.x,q.y-47*k,10*k,'#e7dbaf');}});}
   objects.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());
   if(ceremony)confetti();
   if(!preview&&!ceremony)for(const e of s.enemies){const q=project(e.x,e.y);if(q.x<20||q.x>view.w-20||q.y<30||q.y>510){const xx=S.clamp(q.x,17,view.w-17),yy=S.clamp(q.y,30,510);g.save();g.translate(xx,yy);g.rotate(Math.atan2(q.y-270,q.x-view.w/2));poly([[9,0],[-6,-6],[-6,6]],'#f0ca75');g.restore();}}
   if(!preview&&!ceremony){const call=s.call&&s.call.wave===s.wave&&s.spawned<s.call.from+s.call.n?s.call:null;if(call){const gate=C.gates[call.gate],q=project(gate.x,gate.y),xx=S.clamp(q.x,60,view.w-60),yy=S.clamp(q.y-58*view.zoom,40,500),names={flaite:'FLAITES',cuico:'CUICOS',emo:'EMOS',otaku:'OTAKUS',pokemon:'POKEMONES',metalero:'METALEROS'};R(xx-52,yy-14,104,20,'#1d2f2bdd');label(names[call.type]+' ×'+call.n,xx,yy,12,'#f6c3b0');}
    for(const fx of s.fx)if(fx.kind==='splash'){const q=project(fx.x,fx.y),t=1-fx.life/fx.max,k=view.zoom;g.globalAlpha=Math.min(1,fx.life/fx.max*1.6);for(let i=0;i<11;i++){const dx=(i-5)*8*k*(.6+t),h=Math.sin(Math.min(1,t*1.5)*Math.PI)*(62+((i*37)%34))*k;g.fillStyle=i%2?'#d9f1f7':'#9fd3e4';g.beginPath();g.arc(q.x+dx,q.y-h,5*k,0,Math.PI*2);g.fill();}g.globalAlpha=1;label('¡AL AGUA!',q.x,q.y-112*k,16,'#e8f7fb');}
    for(const e of s.enemies)if(e.boss){const q=project(e.x,e.y),k=view.zoom,x=q.x+(e.face||1)*36*k,y=q.y-178*k,t=e.rage?'CAMPEÓN ENOJADO':'CAMPEÓN';R(x-(e.rage?66:38),y-13,e.rage?132:76,18,'#1d2f2bdd');label(t,x,y,12,e.rage?'#ff9a7a':'#f2d88e');if(e.dazed>0)label('¡AHORA!',x,y-26+Math.sin(s.time*8)*3,18,'#ffe08a');}
    for(const e of s.enemies)if(e.marked>0){const q=project(e.x,e.y),y=q.y-150*view.zoom+Math.sin(s.time*6)*3;poly([[q.x-12,y-15],[q.x+12,y-15],[q.x,y+2]],'#3a1d18');poly([[q.x-9,y-13],[q.x+9,y-13],[q.x,y-1]],'#ff7a57');R(q.x-4,y-29,8,14,'#3a1d18');R(q.x-2,y-27,4,11,'#ff7a57');}
    if(s.help>0&&s.escape){const p=project(s.player.x,s.player.y),a=Math.atan2(s.escape.y*.64,s.escape.x),k=view.zoom,len=(70+Math.sin(s.time*10)*6)*k;g.save();g.translate(p.x,p.y-50*k);g.rotate(a);g.globalAlpha=Math.min(1,s.help*1.5);line(30*k,0,30*k+len,0,'#f2a58f',7*k);poly([[30*k+len+16*k,0],[30*k+len-2*k,-13*k],[30*k+len-2*k,13*k]],'#f2a58f');g.restore();label('¡POR AQUÍ!',S.clamp(p.x+s.escape.x*120*k,52,view.w-52),p.y-50*k+s.escape.y*.64*120*k-18*k,15,'#ffe1d4');}}
  }
  function resize(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;view.cssScale=r.height/540;view.w=Math.max(280,Math.round(540*r.width/r.height));const dpr=Math.min(window.devicePixelRatio||1,1.5),w=Math.round(view.w*dpr),h=Math.round(540*dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}g.setTransform(dpr,0,0,dpr,0,0);g.imageSmoothingEnabled=false;draw(lastState,0,lastMode);}
  return {draw,resize,view};
 }
 window.Etapa7Draw={make};
})();

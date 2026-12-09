/* Cuerpos articulados sin herramientas. Caras y vestuario de los sprites originales. */
(() => {
 'use strict';const S=window.Etapa7Sim,C=S.C,M=window.Magdaleno,clamp=S.clamp;
 const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
 function extension(age,impact,duration){return age<impact?smooth((age/impact-.25)/.75):1-smooth((age-impact)/(duration-impact));}
 function pose(a,id,time){const dir=a.face||1,walk=clamp(Math.hypot(a.vx||0,a.vy||0)/170,0,1),v={front:[dir*.12,-dir*2.85],back:[-dir*.12,-dir*2.65],kick:0,lean:0,hop:0,scale:1,open:false,walk};
  if(id==='cote'){v.front=[0,0];v.back=[0,0];v.open=true;}
  if(a.attackAge>=0){const move=C.moves[a.move||0],k=extension(a.attackAge,move.impact,move.duration);v.walk*=.4;
   if(move.kind==='kick'){v.kick=k;v.lean=-dir*.08*k;v.front=[0,-dir*2.5];v.back=[-dir*.1,-dir*2.6];}
   else{v.front=[dir*(.12-1.51*k),-dir*(2.85*(1-k)+.02)];v.back=[-dir*.12,-dir*2.65];v.lean=dir*.065*k;if(move.kind==='cross')v.lean=dir*.10*k;}
  }
  if(a.ultAge>=0){const def=C.powers[id],t=a.ultAge,k=extension(t,def.impact,def.duration);v.walk=0;
   if(id==='pulga'){v.kick=k;v.hop=Math.sin(clamp(t/def.duration,0,1)*Math.PI)*82;v.front=[-dir*.8,-dir*1.1];v.back=[dir*.5,dir*.4];}
   else if(id==='tobi'){v.scale=1+Math.sin(clamp(t/def.duration,0,1)*Math.PI)*.42;v.front=[-dir*(2.8-1.8*k),-dir*.2];v.back=[dir*(2.6-1.6*k),dir*.2];v.hop=t<def.impact?Math.sin(t/def.impact*Math.PI)*12:0;v.lean=dir*.09*k;}
   else if(id==='ruzio'){v.front=[-dir*(3.2-2*k),-dir*.15];v.back=[dir*.5,-dir*.6];v.lean=dir*.12*k;}
   else if(id==='pallo'){v.front=[-dir*(.5+.85*k),-dir*(1.3*(1-k))];v.back=[dir*(.5+.85*k),dir*(1.3*(1-k))];v.open=true;}
   else{const burst=Math.sin(t*37)*.2;v.front=[-dir*(.6+.8*k+burst),-dir*.25];v.back=[dir*.5,-dir*(.8-burst)];v.lean=dir*.07*k;}
  }
  if(a.special>0){v.front=[-dir*1.2,-dir*.1];v.hop=id==='pulga'?Math.sin(a.special/.7*Math.PI)*27:0;v.open=id==='pallo';}
  if(a.cheer){v.front=[-dir*2.8,-dir*.1];v.back=[dir*2.6,dir*.1];}
  if(a.bounce)v.hop+=a.bounce; // Salto de festejo en la ceremonia final.
  return v;
 }
 function make(g,project,view){
  const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h));};
  const line=(x,y,X,Y,c,w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();};
  const P=(p,c)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();};
  function label(text,x,y,size,c){g.font=`bold ${Math.max(9,size)}px monospace`;g.textAlign='center';g.fillStyle=c;g.fillText(text,Math.round(x),Math.round(y));g.textAlign='left';}
  const skins={marcelo:'#d0a082',ruzio:'#ddb59b',pulga:'#d8ae8b',tobi:'#c09579',pallo:'#cfa58c',cote:'#d5a384'};
  function companion(image,b,h,a,time){const k=h/116,w=116*b.w/b.h,cheer=!!a.cheer,breath=Math.sin(time*3)*.7;
   g.save();g.scale(k,k);
   for(const sign of [-1,1]){line(sign*7,-48,sign*10,-25,'#252b33',15);line(sign*10,-25,sign*11,-4,'#252b33',13);line(sign*7,-48,sign*10,-25,'#3b4049',10);line(sign*10,-25,sign*11,-4,'#444953',9);R(sign*11-7,-5,16,6,'#22272d');R(sign*11-6,0,15,2,'#787f85');}
   for(const sign of [-1,1]){const ex=sign*(cheer?24:21),ey=cheer?-101:-67,hx=sign*(cheer?26:19),hy=cheer?-119:-53;line(sign*14,-83,ex,ey,'#342c30',12);line(ex,ey,hx,hy,'#342c30',10);line(sign*14,-83,ex,ey,'#c34b33',8);line(ex,ey,hx,hy,'#d5a384',6);R(hx-3,hy-4,7,8,'#e2b69a');}
   P([[-15,-89],[14,-89],[19,-66],[15,-45],[-16,-45],[-19,-66]],'#342c30');P([[-13,-86],[12,-86],[16,-66],[12,-47],[-13,-47],[-16,-66]],'#c64d33');P([[-12,-84],[-7,-84],[-8,-50],[-13,-50],[-16,-67]],'#e56b42');line(0,-85,0,-48,'#e3aa71',2);R(-12,-65,9,2,'#94392d');R(5,-65,9,2,'#94392d');
   g.drawImage(image,b.x,b.y,b.w,b.h*.30,-w/2,-118+breath,w,35);g.restore();
  }
  function hero(a,id,time,main=false){const image=M.images[id],b=M.bounds[id];if(!image||!b)return;const p=project(a.x,a.y),h=(main?116:112)*view.zoom,w=b.w*h/b.h,dir=a.face||1,rig=pose(a,id,time),cycle=time*10+(a.ally?1:0),stride=Math.sin(cycle)*rig.walk;
   const skin=skins[id]||skins.marcelo;
   g.save();g.translate(p.x,p.y);g.fillStyle=main?'#e7ddb45c':'#b5e7cd42';g.beginPath();g.ellipse(0,3,24*view.zoom,7*view.zoom,0,0,Math.PI*2);g.fill();
   if(a.rest>0)g.globalAlpha=.5;
   g.translate(0,-rig.hop*view.zoom);g.scale(rig.scale,rig.scale);g.rotate(rig.lean);g.translate(0,-Math.abs(stride)*1.5);
   // Modelos de combate (prototipo/combate-assets-v1); Coté y la ausencia de modelos usan el cuerpo articulado.
   const SP=window.Etapa7Sprites;if(id==='cote'&&!SP?.has(id)){companion(image,b,h,a,time);g.restore();}else if(SP?.has(id)&&SP.draw(g,id,dir,SP.frameFor(a,id,time),h,a)){g.restore();}else{
   function piece(rect,pivot,mask){const [x0,y0,x1,y1]=rect,[px,py]=pivot;g.save();if(mask){g.beginPath();mask.forEach(([x,y],i)=>i?g.lineTo((x-px)*w,(y-py)*h):g.moveTo((x-px)*w,(y-py)*h));g.closePath();g.clip();}g.drawImage(image,b.x+x0*b.w,b.y+y0*b.h,(x1-x0)*b.w,(y1-y0)*b.h,Math.round((x0-px)*w),Math.round((y0-py)*h),Math.ceil((x1-x0)*w),Math.ceil((y1-y0)*h));g.restore();}
   function joint(point,parent,angle,draw){g.save();g.translate((point[0]-parent[0])*w,(point[1]-parent[1])*h);g.rotate(angle);draw();g.restore();}
   const root=[.5,1],leadingRight=dir>0;
   function leg(left){const sign=left?1:-1,front=left!==leadingRight,hip=[left?.37:.63,.63],knee=[left?.35:.65,.81],ankle=[left?.34:.66,.94];let hipA=stride*sign*.22,kneeA=-sign*Math.max(0,stride*sign)*.30;
    if(front&&rig.kick>0){hipA=-dir*1.50*rig.kick;kneeA=dir*.12*rig.kick;}else if(rig.kick>0){hipA=dir*.12*rig.kick;kneeA=-dir*.12*rig.kick;}
    joint(hip,root,hipA,()=>{piece(left?[.18,.62,.51,.835]:[.49,.62,.82,.835],hip,left?[[.22,.62],[.51,.62],[.51,.835],[.18,.835]]:[[.49,.62],[.78,.62],[.82,.835],[.49,.835]]);joint(knee,hip,kneeA,()=>{piece(left?[0,.79,.51,.955]:[.49,.79,1,.955],knee);joint(ankle,knee,front&&rig.kick?-.1*dir*rig.kick:-(hipA+kneeA)*.65,()=>piece(left?[0,.925,.51,1]:[.49,.925,1,1],ankle));});});
   }
   leg(true);leg(false);
   function arm(left,front){const shoulder=[left?.24:.76,.315],elbow=[left?.14:.86,.50],angles=front?rig.front:rig.back;
    joint(shoulder,root,angles[0],()=>{piece(left?[0,.30,.29,.52]:[.71,.30,1,.52],shoulder,left?[[0,.30],[.29,.30],[.26,.52],[0,.52]]:[[.71,.30],[1,.30],[1,.52],[.74,.52]]);joint(elbow,shoulder,angles[1],()=>{piece(left?[0,.48,.255,.675]:[.745,.48,1,.675],elbow,left?[[0,.48],[.255,.48],[.20,.675],[0,.675]]:[[.745,.48],[1,.48],[1,.675],[.80,.675]]);
      const hx=((left?.13:.87)-elbow[0])*w,hy=(.69-elbow[1])*h,k=h/116;
      R(hx-5*k,hy-5*k,10*k,9*k,'#674c3c');R(hx-4*k,hy-4*k,8*k,7*k,skin);R(hx-3*k,hy-3*k,6*k,2*k,'#ebc7a2');if(rig.open)R(hx-2*k,hy-8*k,4*k,7*k,skin);
    });});
   }
   arm(leadingRight,false);piece([.22,.29,.78,.65],root);arm(!leadingRight,true);joint([.5,.28],root,a.hurt>0?.04*dir:0,()=>piece([0,0,1,.31],[.5,.28]));g.restore();}
   const tagY=p.y-(124*rig.scale+rig.hop)*view.zoom;
   if(main){P([[p.x-6,tagY-6],[p.x+6,tagY-6],[p.x,tagY+1]],'#f5db8d');}
   else if(id!=='cote'){const name=a.rest>0?'RECUPERANDO':M.heroes[id].name,size=Math.max(11,10/(view.cssScale||1));g.font=`bold ${size}px monospace`;const width=g.measureText(name).width+10;R(p.x-width/2,tagY-size-2,width,size+5,'#183e37dd');label(name,p.x,tagY,size,'#daf0cd');}
  }
  const palettes={metalero:{shirt:'#282c35',light:'#444a55',pants:'#263544',hair:'#29211f',skin:'#bd9277',shoes:'#24292d'},pokemon:{shirt:'#af568f',light:'#d28ab6',pants:'#33465c',hair:'#24202e',skin:'#d1a17f',shoes:'#a44f65'},cuico:{shirt:'#d6ccad',light:'#f0e4c4',pants:'#34435b',hair:'#604430',skin:'#d9ad8d',shoes:'#79583c'},emo:{shirt:'#3b3446',light:'#5e5065',pants:'#272b39',hair:'#1c1f2a',skin:'#d9b59b',shoes:'#53505d'},otaku:{shirt:'#75619e',light:'#a894c2',pants:'#384a61',hair:'#313140',skin:'#cda184',shoes:'#b4b6a7'},flaite:{shirt:'#387e95',light:'#66a7ba',pants:'#2e4d67',hair:'#2b2d33',skin:'#bb9273',shoes:'#d6dbd1'}};
  function rival(e,s,alpha=1){const def=e.boss?{...C.rivals[e.type],build:C.boss.build}:C.rivals[e.type],col=palettes[e.type],p=project(e.x,e.y),k=view.zoom*.94,face=e.face||1,wind=e.attackAge>=0,age=e.attackAge,kick=e.combo===2;
   let strike=0;if(wind)strike=age<def.wind?smooth((age/def.wind-.30)/.70):1-smooth((age-def.wind)/.30);
   const t=s.time*9+e.id,walk=e.stun>0||wind?0:Math.sin(t)*3;
   g.save();g.globalAlpha=alpha;g.translate(p.x,p.y);g.scale(k*def.build,k*(e.boss?C.boss.scale*.92:1));g.fillStyle='#24433255';g.beginPath();g.ellipse(0,3,25,7,0,0,Math.PI*2);g.fill();g.translate(wind?face*strike*2:0,Math.abs(walk)*-.22);
   if(window.Etapa7Sprites?.drawRival(g,e,s.time,120)){
    if(e.boss){const bx=face*30;R(bx-27,-51,54,9,'#4a3712');R(bx-25,-50,50,6,e.rage?'#e0703a':'#e2b640');R(bx-8,-54,16,13,'#4a3712');R(bx-6,-52,12,9,'#f6e08a');R(bx-3,-50,6,5,e.rage?'#b8402a':'#b88a1c');}
    if(e.stun>0)label('★',Math.sin(s.time*8)*15,-137,18,'#f2d88e');
    if(e.hit>0||e.guard===0||e.age<1.8){R(-24,-132,48,6,'#233d37');R(-22,-130,44*e.guard/e.maxGuard,2,e.guard===0?'#f0d17e':'#cc917b');}
    g.restore();return;
   }
   function limb(ax,ay,bx,by,cx,cy,color,width){line(ax,ay,bx,by,'#202d33',width+4);line(bx,by,cx,cy,'#202d33',width+3);line(ax,ay,bx,by,color,width);line(bx,by,cx,cy,color,width-1);}
   for(const sign of [-1,1]){const front=sign===face,extend=front&&kick?strike:0,hx=sign*10,hy=-48,kx=hx+walk*sign+face*extend*24,ky=-25-extend*26,fx=kx+face*extend*31,fy=-3-extend*43;
    limb(hx,hy,kx,ky,fx,fy,col.pants,10);R(fx-8,fy-3,20,8,'#202b2d');R(fx-7,fy-2,18,5,col.shoes);R(fx-6,fy+2,18,2,'#9bafa8');R(kx-3,ky-2,4,7,'#56616a');
   }
   P([[-18,-89],[17,-89],[21,-67],[17,-46],[-17,-46],[-21,-69]],'#202c30');P([[-16,-86],[15,-86],[18,-67],[15,-48],[-15,-48],[-18,-69]],col.shirt);P([[-16,-85],[-7,-85],[-7,-50],[-15,-48],[-18,-69]],col.light);R(-14,-51,28,4,'#242d35');R(-3,-50,7,3,'#9c9c86');
   for(const sign of [-1,1]){const front=sign===face,punch=front&&!kick?strike:0,sx=sign*17,sy=-82,ex=sign*(24+5*punch),ey=-61-punch*21,wx=sign*(27+37*punch),wy=-68-punch*17;
    limb(sx,sy,ex,ey,wx,wy,col.shirt,9);line(ex,ey,wx,wy,col.skin,6);R(wx-5,wy-4,10,9,'#4c4039');R(wx-4,wy-3,8,7,col.skin);R(wx-3,wy-3,6,2,'#e0b792');
   }
   if(e.type==='metalero'){R(-17,-85,8,36,'#33363c');R(10,-85,8,36,'#33363c');R(-11,-76,7,7,'#8b9d9b');R(6,-67,7,5,'#9d807a');for(let i=0;i<3;i++)R(-17+i*3,-83,2,3,'#aebbb0');}
   if(e.type==='pokemon'){for(let i=0;i<3;i++){R(-22,-78+i*6,8,2,'#dab1cc');R(16,-78+i*6,8,2,'#dab1cc');}R(-6,-75,13,5,'#ded2bf');R(-9,-66,21,2,'#814663');}
   if(e.type==='cuico'){P([[-17,-86],[-4,-88],[-7,-67],[-15,-70]],'#ede5ce');P([[16,-86],[4,-88],[8,-68],[15,-70]],'#e2d9bd');R(-2,-84,3,12,'#7e8e81');R(-9,-61,8,2,'#ac9e7b');}
   if(e.type==='emo'){for(let i=0;i<4;i++)R(-22,-77+i*5,8,2,'#a2789e');R(-3,-76,9,9,'#8b6b87');R(-1,-74,5,2,'#cbb6bf');R(-1,-70,4,2,'#cbb6bf');}
   if(e.type==='otaku'){R(-16,-84,32,4,'#cdb78a');R(-2,-80,4,25,'#d2c6a3');R(-11,-69,9,6,'#4c4863');R(9,-82,5,17,'#e1b373');}
   if(e.type==='flaite'){R(-2,-86,3,35,'#c0d6cd');R(-16,-84,7,4,'#d6e3d6');R(9,-84,7,4,'#d6e3d6');R(-13,-69,8,3,'#d0dfd6');R(5,-60,8,4,'#23566a');}
   P([[-12,-114],[9,-115],[15,-109],[14,-91],[7,-84],[-6,-85],[-14,-93],[-15,-107]],'#263032');P([[-10,-112],[8,-112],[12,-107],[11,-92],[5,-88],[-5,-89],[-11,-95],[-12,-106]],col.skin);R(-10,-108,5,13,'#e3bd9c');R(8,-104,4,12,'#a57860');R(face>0?11:-15,-100,5,6,col.skin);R(-8,-102,6,2,'#46382f');R(3,-102,6,2,'#46382f');R(-6,-99,3,3,'#242c32');R(4,-99,3,3,'#242c32');R(-1,-97,3,5,'#ac7a62');R(-4,-91,9,2,'#7e5146');R(-3,-89,7,1,'#d8ac8a');
   P([[-14,-108],[-15,-115],[-9,-120],[8,-120],[15,-115],[14,-104],[8,-108],[2,-109],[-5,-106]],col.hair);R(-8,-117,13,2,'#63524a');
   if(e.type==='metalero'){P([[-15,-113],[-10,-113],[-11,-92],[-15,-81],[-20,-82],[-18,-106]],col.hair);P([[10,-113],[16,-112],[19,-84],[13,-81],[10,-93]],col.hair);R(-8,-94,17,7,col.hair);R(-5,-88,11,4,'#4e3830');}
   if(e.type==='pokemon'||e.type==='emo'){P([[-14,-116],[15,-116],[15,-98],[7,-107],[0,-96],[-5,-108],[-13,-102]],col.hair);if(e.type==='pokemon'){P([[3,-116],[7,-115],[5,-103],[1,-99]],'#be7b9e');R(-14,-95,2,5,'#b4c4b7');}}
   if(e.type==='cuico'){R(-12,-101,12,7,'#4f5148');R(2,-101,11,7,'#4f5148');R(0,-99,3,2,'#b5b8a5');R(-10,-100,8,4,'#727d7c');R(4,-100,7,4,'#727d7c');}
   if(e.type==='otaku'){R(-16,-113,33,5,'#c6c6b0');R(-3,-112,7,3,'#8e5664');R(14,-112,11,3,'#b1ac9a');R(21,-110,3,12,'#b1ac9a');}
   if(e.type==='flaite'){P([[-17,-111],[-15,-120],[10,-122],[17,-116],[17,-109]],'#d5d6c3');R(-14,-119,22,2,'#eff0dc');R(face>0?10:-27,-111,18,4,'#526d78');R(-2,-119,5,5,'#668693');}
   if(e.stun>0)label('★',Math.sin(s.time*8)*15,-137,18,'#f2d88e');
   if(e.hit>0||e.guard===0||e.age<1.8){R(-24,-132,48,6,'#233d37');R(-22,-130,44*e.guard/e.maxGuard,2,e.guard===0?'#f0d17e':'#cc917b');}
   g.restore();
  }
  return{hero,rival};
 }
 window.Etapa7Fight={make,pose,extension};
})();

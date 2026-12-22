/* Entrada inspirada en las dos fotos de La Balsa. Fondo submarino provisional. */
(() => {
  'use strict';
  const C=window.Etapa5Sim.C;
  function make(canvas,images,bounds){
    const g=canvas.getContext('2d'),view={w:960,h:540,screenW:960,zoom:1,camera:0,cameraY:0};
    let lastState=null,lastMode='loading';
    const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h));};
    const P=(points,c)=>{g.fillStyle=c;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));g.closePath();g.fill();};
    function line(x,y,X,Y,c,w=2){g.strokeStyle=c;g.lineWidth=w;g.lineCap='square';g.beginPath();g.moveTo(Math.round(x),Math.round(y));g.lineTo(Math.round(X),Math.round(Y));g.stroke();}
    function text(t,x,y,n=14,c='#f3ebcb'){g.font=`bold ${n}px monospace`;g.fillStyle=c;g.fillText(t,Math.round(x),Math.round(y));}
    function tree(x,y,h,seed=0){
      R(x-3,y-h*.7,6,h*.7,'#455344');
      const colors=['#315b39','#42783f','#579644','#72a34c'];
      for(let j=0;j<9;j++){
        const a=j*2.4+seed,xx=x+Math.sin(a)*h*.21,yy=y-h*.65+Math.cos(a)*h*.20,rr=h*(.19+(j%3)*.02);
        P([[xx-rr,yy-rr*.5],[xx-rr*.5,yy-rr],[xx+rr*.5,yy-rr],[xx+rr,yy-rr*.3],[xx+rr,yy+rr*.5],[xx+rr*.3,yy+rr],[xx-rr*.7,yy+rr],[xx-rr,yy+rr*.4]],colors[(j+seed)%4]);
      }
    }
    function bridge(x,y,w){
      R(x,y,w,8,'#c8cfcb');R(x,y+8,w,5,'#65777c');
      for(let i=0;i<8;i++){const px=x+i*w/8;line(px,y,px+w/8,y-14,'#afbfc0',3);line(px,y-14,px+w/8,y,'#d4dcda',2);}
      R(x,y-15,w,3,'#cbd6d4');R(x+w*.24,y+12,7,29,'#b8c4bd');R(x+w*.79,y+12,7,23,'#b8c4bd');
    }
    function coast(t){
      const w=view.screenW,h=540;
      R(0,0,w,h,'#70bfe2');R(0,65,w,90,'#8bcedd');
      P([[0,160],[w*.13,114],[w*.27,126],[w*.46,86],[w*.58,109],[w*.72,143],[w,124],[w,310],[0,310]],'#718c6a');
      P([[0,160],[w*.13,114],[w*.25,126],[w*.43,91],[w*.49,100],[w*.39,109],[w*.32,145],[w*.19,158]],'#a5b0a1');
      P([[w*.42,292],[w*.49,205],[w*.65,141],[w*.82,101],[w,48],[w,391]],'#365d38');
      for(let i=0;i<35;i++)tree(w*.38+i*w*.023,290-(i/35)*140,55+(i*17%48),i%4);
      for(let i=0;i<10;i++)tree(i*w*.037,300-(i%3)*14,58+(i*13%36),i%4);
      R(0,310,w,230,'#15768a');R(0,340,w,200,'#138b9c');R(0,397,w,143,'#219cad');
      P([[0,326],[w*.17,340],[w*.24,359],[w*.16,385],[w*.12,439],[w*.20,540],[0,540]],'#d3c6a2');
      P([[0,340],[w*.15,353],[w*.20,367],[w*.12,389],[w*.08,443],[w*.15,540],[0,540]],'#e5d7b7');
      P([[w*.92,280],[w*.81,310],[w*.78,346],[w*.88,366],[w,360],[w,250]],'#8b9991');
      P([[w*.91,289],[w*.82,317],[w*.85,326],[w*.94,314],[w,275]],'#c0c5b0');
      for(let i=0;i<28;i++){const px=w*.20+((i*73)%Math.max(1,w*.8)),py=363+(i*31)%171;R(px,py,7+(i%4)*3,3,i%2?'#5dafa7':'#c1c8a1');}
      for(let i=0;i<24;i++){const px=((i*83+t*9)%w),py=328+(i*23)%208;R(px,py,11+i%7,2,'#95d6cb60');}
      bridge(w*.17,302,w*.25);
      P([[w*.03,443],[w*.06,433],[w*.10,438],[w*.11,457],[w*.06,465],[w*.02,457]],'#b3b8aa');
      for(let i=0;i<10;i++)R(i*21,510-(i%3)*12,3,30,'#6a8c3d');
    }
    function swimmer(id,x,y,t,dir=1,speed=0){
      if(window.MagdalenoSwim?.draw(g,id,x,y,t,dir,speed))return;
      const img=images[id],b=bounds[id];if(!img||!b)return;
      const h=80,w=h*b.w/b.h,effort=.25+.75*Math.min(1,speed/140),phase=t*(speed>35?7:3.2);
      const pants=id==='ruzio'?'#344b66':id==='pulga'?'#68675c':'#343b41',skin=id==='ruzio'?'#e1b39c':id==='tobi'?'#bf9479':'#d2a086';
      const shirt={marcelo:['#81a5cd','#b6cef0'],ruzio:['#222a31','#3b4249'],pulga:['#862c3e','#b44b56'],tobi:['#9abdb5','#c9dfd4'],pallo:['#252c32','#41494e']}[id];
      const build=id==='ruzio'?1.16:id==='tobi'?1.08:id==='pulga'?.9:1;
      g.save();g.translate(Math.round(x),Math.round(y));g.scale(dir,build);
      // Batido alternado: piernas largas y cercanas al eje del cuerpo, sin abrirlas como una rana.
      for(const sign of [-1,1]){const kick=Math.sin(phase+sign*Math.PI/2)*effort,hipY=sign*4,kneeY=hipY+kick*4,ankleY=hipY-kick*7;
        line(-12,hipY,-28,kneeY,'#17323a',9);line(-28,kneeY,-44,ankleY,'#17323a',8);
        line(-12,hipY,-28,kneeY,pants,6);line(-28,kneeY,-44,ankleY,pants,5);R(-48,ankleY-2,8,5,'#252d32');}
      function arm(sign){const a=phase+(sign<0?Math.PI:0),reach=Math.cos(a)*effort,sx=11,sy=sign*6,ex=6+reach*11,ey=sign*(11+Math.sin(a)*4*effort),hx=15+reach*16,hy=sign*(8-Math.sin(a)*3*effort);
        line(sx,sy,ex,ey,'#17323a',8);line(ex,ey,hx,hy,'#17323a',7);line(sx,sy,ex,ey,shirt[0],5);line(ex,ey,hx,hy,skin,4);R(hx-2,hy-2,5,4,skin);}
      arm(-1);P([[-16,-9],[10,-9],[19,-5],[19,6],[8,10],[-16,9]],'#17323a');P([[-14,-7],[10,-7],[16,-3],[16,5],[7,8],[-14,7]],shirt[0]);line(-11,-5,9,-5,shirt[1],3);
      if(id==='marcelo')P([[12,0],[8,-3],[-10,0],[8,3]],'#344665');
      arm(1);g.restore();
      // La cara original sigue erguida y nunca se refleja, para conservar sus rasgos.
      g.drawImage(img,b.x,b.y,b.w,b.h*.30,Math.round(x+dir*28-w/2),Math.round(y-15),w,24);
    }
    function rock(b,cam){const x=b.x-cam;if(x+b.w<0||x>view.w)return;
      const points=window.Etapa5Sim.obstaclePoints(b).map(([xx,yy])=>[xx-cam,yy]);
      P(points,'#47696b');
      g.save();g.beginPath();points.forEach(([xx,yy],i)=>i?g.lineTo(xx,yy):g.moveTo(xx,yy));g.closePath();g.clip();
      P([[x+b.w*.44,b.y],[x+b.w*.62,b.y+b.h*.47],[x+b.w*.33,b.y+b.h],[x+b.w,b.y+b.h],[x+b.w,b.y]],'#31565f');
      P([[x,b.y+b.h*.57],[x+b.w*.26,b.y+b.h*.23],[x+b.w*.48,b.y+b.h*.12],[x+b.w*.28,b.y+b.h*.57],[x,b.y+b.h*.84]],'#708c7f');
      for(let i=0;i<8;i++)R(x+9+(i*29)%Math.max(1,b.w-20),b.y+25+(i*41)%Math.max(1,b.h-37),12+i%8,3,'#6f8c83');
      line(x+b.w*.43,b.y+b.h*.22,x+b.w*.53,b.y+b.h*.59,'#254c58',3);
      line(x+b.w*.53,b.y+b.h*.59,x+b.w*.38,b.y+b.h*.72,'#254c58',3);
      g.restore();
      if(b.y===84)for(let i=0;i<4;i++){const xx=x+9+i*20;line(xx,84,xx+11,116+i*12,'#6b6d42',5);line(xx+11,116+i*12,xx+5,131+i*12,'#506149',3);}
    }
    // Buzo: traje morado de contorno oscuro, máscara, tanque y aletas que baten. El que persigue lleva franjas rojas.
    function diver(e,x,y,t){if(x<-90||x>view.w+90)return;const O='#1a1626',S1=e.chase?'#5a3a5e':'#4c426e',suit=e.chase?'#7c4f74':'#6d6293',kick=e.stun>0?0:Math.sin(t*8);
      g.save();g.translate(Math.round(x),Math.round(y));g.scale(e.dir<0?-1:1,1);
      for(const k of [1,-1]){const a=kick*k*6;line(-14,4*k,-32,4*k+a,O,11);line(-14,4*k,-32,4*k+a,k>0?S1:suit,7);P([[-31,4*k+a-4],[-52,4*k+a*1.7-8],[-52,4*k+a*1.7+7],[-31,4*k+a+4]],O);P([[-33,4*k+a-2],[-49,4*k+a*1.7-5],[-49,4*k+a*1.7+4],[-33,4*k+a+2]],e.chase?'#d8604f':'#d8b45a');}
      R(-18,-21,31,11,O);R(-16,-19,27,7,'#9aa6ad');R(-16,-19,27,2,'#cfd8da');R(10,-18,5,5,'#5c666c');
      P([[-18,-11],[13,-11],[19,-5],[19,8],[9,13],[-18,11]],O);P([[-16,-9],[12,-9],[16,-4],[16,6],[8,10],[-16,9]],suit);P([[-16,3],[16,3],[15,7],[8,10],[-16,9]],S1);R(-6,-9,4,19,e.chase?'#d8604f':'#d8b45a');
      line(8,5,27,13+kick*2,O,9);line(8,5,27,13+kick*2,suit,5);R(26,9+kick*2,8,8,O);R(27,10+kick*2,6,6,'#2a2438');
      R(15,-17,25,24,O);R(17,-15,21,20,S1);R(17,-15,21,5,suit);R(25,-10,16,11,O);R(27,-8,12,7,e.stun>0?'#8fb7b0':'#a8e2ea');R(28,-7,5,2,'#f1ffff');R(33,-5,3,3,'#24323a');R(26,2,12,3,'#c79272');R(35,2,6,5,O);line(35,5,24,11,'#33404a',3);line(24,11,8,-12,'#33404a',3);
      g.restore();text(e.stun>0?'★':'!',x-5,y-30+Math.sin(t*5)*2,18,e.stun>0?'#e8d788':e.chase?'#ff9b83':'#e6c8e6');
      if(e.stun<=0)for(let i=0;i<4;i++)R(x+(e.dir<0?-1:1)*30+Math.sin(t*3+i)*5,y-18-((t*34+i*15)%58),3+i%2,3+i%2,'#b9e6df90');}
    // Huiros: una pared de algas que se mece; al enredarse, se agitan.
    function kelp(k,cam,s){const x=k.x-cam;if(x+k.w<-20||x>view.w+20)return;const top=k.y<=C.surface,floor=k.y+k.h>=C.bottom-2,mine=s.tangled&&s.x>k.x-10&&s.x<k.x+k.w+10;R(x,k.y,k.w,k.h,'#1d5a3c30');
      for(let i=0,n=Math.ceil(k.w/13);i<n;i++){const bx=x+6+i*13,sw=q=>Math.sin(s.time*(mine?5:1.3)+i*1.1+q*2.6)*(mine?9:6),y0=floor?k.y+k.h+(k.y+k.h>=C.bottom-2?16:0):k.y,dir=floor?-1:1,len=k.h+(floor?16:0)-((i*37)%4)*(top&&floor?0:16);
        g.strokeStyle=['#2f7148','#3f8a56','#25603f'][i%3];g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(bx,y0);for(let q=1;q<=8;q++)g.lineTo(bx+sw(q/8),y0+dir*len*q/8);g.stroke();
        for(let q=1;q<11;q++){const yy=y0+dir*len*q/11,xx=bx+sw(q/11),side=(q+i)%2?1:-1;P([[xx,yy],[xx+side*13,yy+dir*5],[xx+side*3,yy+dir*11]],['#4f9c5c','#3a8250','#69b068'][(q+i)%3]);}}}
    // Tronco de la balsa, colgando de su cadena.
    function log(l,y,cam){const x=l.x-cam,W=window.Etapa5Sim.LOG_W;if(x<-60||x>view.w+60)return;for(let yy=C.surface;yy<y;yy+=12){R(x-3,yy,6,8,'#39444a');R(x-1,yy+2,2,4,'#8b989c');}
      R(x-W/2-3,y-3,W+6,l.h+6,'#2a1b12');R(x-W/2,y,W,l.h,'#7a5234');R(x-W/2,y,9,l.h,'#9a6d45');R(x+W/2-10,y,10,l.h,'#573820');for(let i=0;i<Math.floor(l.h/24);i++){R(x-12+(i*17)%19,y+16+i*24,3,15,'#573820');R(x-4+(i*11)%14,y+9+i*24,2,11,'#94683f');}
      R(x-W/2-2,y+20,W+4,8,'#c2ab78');R(x-W/2-2,y+26,W+4,2,'#8a7549');R(x-W/2-2,y+l.h-30,W+4,8,'#c2ab78');R(x-W/2-2,y+l.h-24,W+4,2,'#8a7549');P([[x-W/2,y+l.h],[x+W/2,y+l.h],[x+W/2-7,y+l.h+7],[x-W/2+7,y+l.h+7]],'#4a2f1b');}
    // Chelo ubica la página pendiente más cercana: una flecha con la hoja, a su alrededor, mientras está lejos.
    function buscador(s,cam){let mejor=null,dist=1500;C.pages.forEach((p,i)=>{const d=Math.hypot(p.x-s.x,p.y-s.y);if(!s.pages.includes(i)&&d<dist){dist=d;mejor=p;}});if(!mejor||dist<130)return;
      const a=Math.atan2(mejor.y-s.y,mejor.x-s.x),x=s.x-cam+Math.cos(a)*78,y=s.y+Math.sin(a)*66;g.save();g.translate(Math.round(x),Math.round(y));R(-7,-9,14,18,'#2b2a22');R(-5,-7,10,14,'#efe3bd');R(-3,-3,6,2,'#8a7a58');R(-3,1,6,2,'#8a7a58');g.rotate(a);P([[14,-7],[25,0],[14,7]],'#ffe08a');g.restore();}
    // Poza oscura: solo se ve alrededor de quien nada; Coté alumbra todo mientras dura su ayuda.
    let light=null;
    function darkness(s,cam,w,h){const into=Math.min(1,Math.max(0,(s.x-C.dark.x+160)/260)),out=Math.min(1,Math.max(0,(C.dark.to+260-s.x)/260)),k=Math.min(into,out)*(s.calm>0?.3:1);if(k<=.01)return;
      if(!light)light=document.createElement('canvas');const q=.25,cw=Math.ceil(w*q),ch=Math.ceil(h*q);if(light.width!==cw||light.height!==ch){light.width=cw;light.height=ch;}const c=light.getContext('2d');c.setTransform(q,0,0,q,0,0);c.globalCompositeOperation='source-over';c.clearRect(0,0,w,h);c.fillStyle='rgba(2,12,24,.93)';c.fillRect(0,0,w,h);c.globalCompositeOperation='destination-out';
      const hole=(x,y,r,a=1)=>{if(x<-r||x>w+r)return;const gr=c.createRadialGradient(x,y,r*.3,x,y,r);gr.addColorStop(0,'rgba(0,0,0,'+a+')');gr.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gr;c.fillRect(x-r,y-r,r*2,r*2);};
      hole(s.x-cam+s.dir*40,s.y,(s.hero==='marcelo'?300:215)+Math.sin(s.time*3)*5);if(!s.hasIngredient)hole(C.ingredient.x-cam,C.ingredient.y,135);for(const p of C.checkpoints)hole(p.x-cam,440,110,.8);C.pages.forEach((p,i)=>{if(!s.pages.includes(i))hole(p.x-cam,p.y,60,.7);});for(const e of s.enemies)if(e.active)hole(e.x-cam+e.dir*32,e.y-4,46,.6);
      g.save();g.globalAlpha=k;g.imageSmoothingEnabled=true;g.drawImage(light,0,0,w,h);g.restore();}
    function water(s,dt){
      const w=view.w,h=540;
      const target=Math.max(0,Math.min(C.width-w,s.x-w*.35));view.camera+=(target-view.camera)*Math.min(1,dt*6);
      const cam=view.camera;
      R(0,0,w,h,'#082b3c');R(0,0,w,40,'#8abfc0');
      for(let i=-1;i<Math.ceil(w/140)+2;i++){const x=i*140-(cam*.14%140);P([[x,56],[x+65,7],[x+150,48],[x+150,84],[x,84]],'#5a7a56');tree(x+85,84,55,i%2+2);}
      bridge(110-cam*.18,67,155);
      // Cabaña de La Balsa en la orilla, con su muelle.
      {const cx=420-cam*.18;if(cx>-120&&cx<w+60){P([[cx,58],[cx+34,38],[cx+68,58]],'#5a3a28');R(cx+6,58,56,26,'#7a5236');R(cx+14,64,12,10,'#e8d79a');R(cx+40,64,12,10,'#e8d79a');R(cx+29,68,10,16,'#4a2e1e');R(cx+62,80,48,4,'#8a6a48');for(let k=0;k<3;k++)R(cx+68+k*16,84,3,10,'#6a5038');}}
      R(0,84,w,79,'#246f76');R(0,163,w,118,'#1b606d');R(0,281,w,125,'#154d62');R(0,406,w,134,'#103d55');
      // Siluetas de roca a lo lejos: se mueven más lento que el primer plano.
      for(let i=-1;i<Math.ceil(w/260)+2;i++){const x=i*260-(cam*.3%260),hh=70+(((i%3)+3)%3)*28;P([[x,h],[x+30,h-hh],[x+95,h-hh-22],[x+170,h-hh+8],[x+240,h]],'#0a3043');}
      // Reflejos de luz bajo la superficie.
      for(let i=0;i<Math.ceil(w/48)+2;i++){const x=i*48-(cam*.6%48)+Math.sin(s.time*1.6+i)*6;R(x,90+Math.sin(s.time*2+i*1.7)*3,18+(i%3)*6,2,'#bfeee433');}
      for(let i=0;i<8;i++){const x=((i*173-cam*.35)%Math.max(1,w+180))-80;P([[x,84],[x+30,84],[x+170,h],[x+100,h]],'#9dd5b00b');}
      for(let i=0;i<40;i++){const x=((i*131-cam*.5+s.time*5)%(w+60)+w+60)%(w+60)-30,y=120+((i*89-s.time*(7+i%3))%390+390)%390;R(x,y,i%4===0?3:2,2,'#9fd3c570');}
      R(0,C.bottom+15,w,45,'#536e65');R(0,C.bottom+15,w,5,'#a0a98a');
      for(let i=Math.floor(cam/60)-1;i<(cam+w)/60+1;i++){const x=i*60-cam;P([[x,520],[x+7,504-(i%3)*4],[x+22,503],[x+30,518]],'#84968b');}
      for(const c of C.currents){const x=c.x-cam;if(x+c.w<0||x>w)continue;
        R(x,c.y,c.w,c.h,s.calm>0?'#bce7ba12':'#74d8d119');
        const way=c.fx>0?-1:1;for(let i=0;i<Math.max(6,c.w/70);i++)for(const yy of c.h>300?[c.y+c.h*.2,c.y+c.h*.5,c.y+c.h*.8]:[c.y+c.h/2]){const xx=x+((i*(c.w>300?71:43)-s.time*44*way)%c.w+c.w)%c.w;line(xx+12*way,yy-6,xx,yy,'#9dcfc0',2);line(xx,yy,xx+12*way,yy+6,'#9dcfc0',2);}
      }
      // Huiro que se mece cerca del fondo.
      for(let i=Math.floor(cam*.8/90)-1;i<(cam*.8+w)/90+1;i++){const bx=i*90-cam*.8+(((i*53)%40)+40)%40,tall=40+(((i*29)%5)+5)%5*14,sway=Math.sin(s.time*1.3+i)*7;
        g.strokeStyle=i%2?'#2f6f4f':'#3d7d55';g.lineWidth=4;g.beginPath();g.moveTo(bx,C.bottom+16);g.quadraticCurveTo(bx+sway,C.bottom+16-tall*.5,bx+sway*1.6,C.bottom+16-tall);g.stroke();}
      // Restos de La Balsa hundidos en el tramo de los troncos.
      {const x=6230-cam;if(x<w+40&&x>-1500)for(let i=0;i<6;i++){const xx=x+i*245;P([[xx,508],[xx+118,494],[xx+122,502],[xx+4,518]],'#4a3423');P([[xx+30,512],[xx+70,476],[xx+78,480],[xx+42,516]],'#5e432c');}}
      C.rocks.forEach(b=>rock(b,cam));C.kelp.forEach(k=>kelp(k,cam,s));C.logs.forEach((l,i)=>log(l,s.logs[i],cam));
      C.checkpoints.forEach((c,i)=>{const x=c.x-cam;if(x<-80||x>w+80)return;
        // Plataforma de descanso: piedra plana con letrero. Al llegar se recupera el aire.
        P([[x-46,493],[x-38,478],[x+40,476],[x+50,493]],'#5f7d74');R(x-38,476,78,4,'#8fa99a');R(x+10,452,44,14,'#e6d9a8');text('DESCANSO',x+12,463,8,'#3a3020');line(x+32,466,x+32,476,'#8a7a5a',2);
        line(x,480,x,442,'#b9ccac',3);P([[x,442],[x+27,448],[x,458]],s.checkpoint>i?'#ddc378':'#97b7a4');for(let j=0;j<4;j++){const yy=480-((s.time*30+j*22)%190);R(x+Math.sin(j*2+s.time)*10,yy,4,4,'#99c7bc');}});
      if(!s.hasIngredient){const x=C.ingredient.x-cam,y=C.ingredient.y+Math.sin(s.time*3)*5;if(x>-100&&x<w+100){
        R(x-28,y-25,56,61,'#bff3c019');R(x-13,y-19,26,38,'#d4e7b4');R(x-9,y-15,18,29,'#71d8ce');R(x-8,y-28,16,10,'#e4c679');R(x-5,y-12,4,18,'#e0fff2');text('AGUA CLARA',x-49,y-42,13);
      }}
      C.pages.forEach((p,i)=>{if(s.pages.includes(i))return;const x=p.x-cam;if(x<-40||x>w+40)return;const y=p.y+Math.sin(s.time*2.4+i)*4;
        R(x-22,y-22,44,44,'#ffe9a818');R(x-11,y-14,22,28,'#2b2a22');R(x-9,y-12,18,24,'#efe3bd');P([[x+3,y-12],[x+9,y-6],[x+3,y-6]],'#c9b98a');for(let k=0;k<4;k++)R(x-6,y-3+k*4,k===3?7:12,2,'#8a7a58');});
      s.enemies.forEach((e,i)=>{if(e.active)diver(e,e.x-cam,e.y,s.time+i*.7);});
      const exitX=C.exit.x-cam;
      if(exitX<w+100&&exitX>-100){line(exitX,90,exitX,191,'#c5d6b7',3);P([[exitX,90],[exitX+37,101],[exitX,116]],'#e5c383');text('PLAYITA',exitX-30,217,13);}
      if(s.invincible<=0||Math.floor(s.time*12)%2===0)swimmer(s.hero,s.x-cam,s.y,s.time,s.dir,Math.hypot(s.vx,s.vy));
      if(s.boost>0)for(let i=0;i<5;i++)R(s.x-cam-s.dir*(35+i*11),s.y+Math.sin(i+s.time*12)*10,5-i*.4,4,'#d6e9c1');
      if(s.calm>0){g.strokeStyle='#d7e8ac';g.lineWidth=3;g.beginPath();g.ellipse(s.x-cam,s.y,70+Math.sin(s.time*8)*4,50,0,0,Math.PI*2);g.stroke();}
      R(0,84,w,3,'#bed8b5');
      darkness(s,cam,w,h);if(s.hero==='marcelo')buscador(s,cam);
    }
    function resize(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;view.screenW=Math.max(280,Math.round(540*r.width/r.height));view.zoom=Math.max(1,78/(80*r.height/540));view.w=view.screenW/view.zoom;view.h=540/view.zoom;const dpr=Math.min(window.devicePixelRatio||1,1.5),cw=Math.round(view.screenW*dpr),ch=Math.round(540*dpr);if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}g.setTransform(dpr,0,0,dpr,0,0);g.imageSmoothingEnabled=false;render(lastState,0,lastMode);}
    function render(state,dt,mode){lastState=state;lastMode=mode;if(!state||mode==='title'||mode==='loading'||(mode==='dialog'&&state.time===0)){coast(state?.time||0);return;}const targetY=Math.max(0,Math.min(540-view.h,state.y-view.h*.53));view.cameraY+=(targetY-view.cameraY)*(dt?Math.min(1,dt*6):1);g.save();g.scale(view.zoom,view.zoom);g.translate(0,-view.cameraY);water(state,dt);g.restore();}
    return {render,resize,view,swimmer};
  }
  window.Etapa5Draw={make};
})();

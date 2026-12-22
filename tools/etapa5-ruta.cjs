/* Nadador automático de la etapa 5 para las pruebas: sigue puntos de paso, espera los troncos y usa impulso y Coté. */
const BASE=[[400,220],[800,220],[925,220],[950,410],[1250,410],[1460,220],[1610,220],[2040,220],[2230,220],[2300,430],[2610,440],[2840,220],[3000,220],[3410,220],[3500,410],[3870,410],[4100,300],[4380,230],
 [4530,220],[4740,200],[5000,190],[5110,190],[5290,400],[5500,430],[5760,430],[5790,250],[6140,240],[6290,250],[6430,250],[6640,240],[6830,330],[7010,330],[7180,250],[7345,250],[7480,440],[7760,300],[7950,200],[8210,200],[8290,420],[8490,410],[8660,220],[8880,300],[9080,400],[9330,390],[9600,390],[9690,240],[9950,220],[10130,155]];
const WITH_PAGES=[[1250,410,[1330,455]],[2040,220,[2010,455]],[3500,410,[3385,445]],[5110,190,[5115,440]],[6830,330,[6935,455]],[8490,410,[8600,455]]];
module.exports=(S,s,{pages=false,pause=0,desde=0}={})=>{const route=BASE.filter(p=>p[0]>=desde).map(p=>[...p]);if(pages)for(const[x,y,p]of WITH_PAGES){const i=route.findIndex(r=>r[0]===x&&r[1]===y);route.splice(i+1,0,p);}
 let hits=0,deaths=0,stuck=null;const tick=input=>{S.step(s,input,1/60);if(s.events.includes('hit'))hits++;if(s.events.includes('respawn'))deaths++;};
 for(const[x,y]of route){let n=0;for(let i=0;i<pause*60;i++)tick({});
  while(!s.finished&&Math.hypot(s.x-x,s.y-y)>22){if(n++>60*40){stuck=[x,y];break;}
   const dx=x-s.x,dy=y-s.y;
   // Espera antes del tronco hasta que deje libre la altura a la que se va a pasar.
   const l=S.C.logs.find(l=>l.x>s.x&&l.x-s.x<62&&x>l.x),clear=l&&[0,.2,.4,.6].every(t=>{const top=S.logY(l,s.time+t);return s.y<top-26||s.y>top+l.h+26;});
   const wait=l&&!clear;
   const near=s.enemies.some(e=>e.active&&e.stun<=0&&Math.hypot(e.x-s.x,e.y-s.y)<150);
   tick({right:!wait&&dx>12,left:dx<-12||(wait&&l.x-s.x<52),down:dy>12,up:dy<-12,cote:s.coteCD<=0&&near,boost:s.tangled});}
  if(stuck||s.finished)break;}
 return{x:Math.round(s.x),time:+s.time.toFixed(1),hits,deaths,pages:s.pages.length,ok:s.finished,stuck};};
module.exports.BASE=BASE;

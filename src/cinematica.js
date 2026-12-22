/* Cinemáticas de diálogo para todas las etapas.
 * Mientras dura una conversación, los que hablan aparecen en escena con su sprite del juego. La cámara pasa del
 * plano general al plano medio de quien habla (o a un plano de dos), la boca se mueve según la letra que suena y
 * el texto aparece como subtítulo entre barras de cine. Quien no tiene sprite de cuerpo aparece con su retrato en
 * plano de busto, y quien habla desde fuera (radio, parlante, teléfono) queda como voz en off.
 *
 * Uso desde cada etapa (el cuadro de diálogo propio sigue existiendo: queda invisible salvo sus botones):
 *   const cine=Magdaleno.Cinematica.hook({stage,dialog,next,skip,images,bounds});
 *   cine.start(ids,{lead,place,style});   // al abrir la conversación
 *   cine.say(id,texto,{name,portrait});    // en cada línea
 *   cine.stop();                           // al cerrar
 * style 'narrador': el fondo se ve nítido y quien habla queda chico en una esquina (para escenas pintadas). */
(() => {
 'use strict';
 const M=window.Magdaleno=window.Magdaleno||{};
 // Boca de cada sprite del juego (PNG de 96 × 160): centro x, fila y ancho, en píxeles de la imagen.
 const BOCA={marcelo:[48.5,37,6],ruzio:[48.5,36,8],pulga:[44,38,6],tobi:[48,36,7],pallo:[46.5,39,5],cote:[44,38,7]};
 const HEROES=['marcelo','ruzio','pulga','tobi','pallo','cote'],ALTO={cote:.93,carabinero:1.25,matahombres:1.3};
 // Los secundarios (src/secundarios.js) traen su propia boca y altura.
 for(const [id,q] of Object.entries(M.secundarios||{})){if(q.boca)BOCA[id]=q.boca;ALTO[id]=q.alto||1;}
 const VOCAL=/[aeiouáéíóúü]/i,LETRA=/[a-zñáéíóúü]/i,ease=x=>x<.5?2*x*x:1-(-2*x+2)**2/2;
 let css=false;
 function style(){if(css)return;css=true;const s=document.createElement('style');s.textContent=
  '.cine-canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated}.cine-canvas[hidden]{display:none}'+
  '.cine-canvas.cine-desenfoque{-webkit-backdrop-filter:blur(3px) brightness(.72) saturate(.85);backdrop-filter:blur(3px) brightness(.72) saturate(.85)}'+
  '.cine-host{visibility:hidden!important;background:transparent!important;border-color:transparent!important;box-shadow:none!important}'+
  '.cine-host button,.cine-host a{visibility:visible}'+
  // Los toques rápidos no dejan marcado el texto de los botones.
  '.cine-host button,.cine-botones button{-webkit-user-select:none;user-select:none}'+
  '.cine-botones{position:absolute;inset:0;pointer-events:none}.cine-botones[hidden]{display:none}'+
  '.cine-botones .cine-next{pointer-events:auto;position:absolute!important;right:2.2%!important;bottom:calc(8.5% + 8px)!important;left:auto!important;top:auto!important;margin:0!important;width:auto!important;min-width:0!important;min-height:44px!important;display:inline-flex!important;align-items:center;gap:6px;padding:0 18px!important;font:800 13px/1 system-ui,sans-serif!important;letter-spacing:.04em;background:#e7d28f!important;color:#1c2a22!important;border:0!important;border-radius:6px!important;box-shadow:0 2px 8px #0008!important;transform:none!important}'+
  '.cine-botones .cine-skip{pointer-events:auto;position:absolute!important;right:2.2%!important;top:calc(8.5% + 8px)!important;left:auto!important;bottom:auto!important;margin:0!important;width:auto!important;min-height:44px!important;padding:0 14px!important;font:700 13px/1 system-ui,sans-serif!important;color:#f3ead0!important;background:#000a!important;border:0!important;border-radius:4px!important;text-decoration:none!important}';document.head.append(s);}
 const fit=(ctx,text,max)=>{const words=text.split(' '),out=[];let row='';for(const w of words){const t=row?row+' '+w:w;if(ctx.measureText(t).width>max&&row){out.push(row);row=w;}else row=t;}if(row)out.push(row);return out;};
 function hook(o){style();
  const stage=o.stage,c=document.createElement('canvas');c.className='cine-canvas';c.hidden=true;c.setAttribute('aria-hidden','true');
  const box=document.createElement('div');box.className='cine-botones';box.hidden=true;const back=[];
  // tap: tocar cualquier parte de la escena avanza la conversación (como el cuadro de la etapa 1 en el celular).
  if(o.tap){box.style.pointerEvents='auto';box.addEventListener('click',e=>{if(e.target===box)o.next?.click();});}
  const g=c.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W=960,H=540,esc=1,active=false,cast=[],t=0,bars=0,line=null,lastId=null,shots=0,raf=0,last=0,opts={},busts={};
  const cam={x:.5,y:.5,z:1},from={...cam},to={...cam};let camT=1;
  function place(){const d=o.dialog;if(d&&d.parentElement&&c.parentElement!==d.parentElement)d.parentElement.insertBefore(c,d);else if(!c.parentElement)stage.append(c);
   if(box.parentElement!==c.parentElement)c.parentElement.insertBefore(box,d&&d.parentElement===c.parentElement?d.nextSibling:null);
   const z=parseInt(getComputedStyle(o.dialog||stage).zIndex);c.style.zIndex=Number.isFinite(z)?String(z):'';box.style.zIndex=Number.isFinite(z)?String(z+1):'3';}
  // Los botones del cuadro propio pasan a una capa visible mientras dura la cinemática y después vuelven a su lugar.
  function lend(){for(const [el,cls] of [[o.next,'cine-next'],[o.skip,'cine-skip']]){if(!el||el.parentElement===box)continue;back.push([el,el.parentElement,el.nextSibling,cls]);el.classList.add(cls);box.append(el);}box.hidden=false;}
  function giveBack(){while(back.length){const [el,parent,next,cls]=back.pop();el.classList.remove(cls);if(next&&next.parentElement===parent)parent.insertBefore(el,next);else parent.append(el);}box.hidden=true;}
  function resize(){const r=(c.parentElement||stage).getBoundingClientRect();if(!r.width||!r.height)return;const dpr=Math.min(window.devicePixelRatio||1,2),w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);if(c.width!==w||c.height!==h){c.width=w;c.height=h;}H=540;W=540*r.width/r.height;esc=r.height/540;}
  const who=id=>cast.find(q=>q.id===id);
  const spread=(n,room)=>n<=2?.26:Math.min(n<=4?.19:.15,room/(n-1));
  function layout(ids,lead){const n=ids.length;if(!n)return[];const gap=spread(n,.78),order=[...ids];
   // El protagonista al centro; Coté y quienes no son del grupo hacia los bordes.
   if(lead&&order.includes(lead)){order.splice(order.indexOf(lead),1);order.splice(Math.floor(order.length/2),0,lead);}
   return order.map((id,i)=>({id,x:.5+(i-(n-1)/2)*gap,y:.93-(i%2)*.025,h:.44*(ALTO[id]||1),i}));}
  function start(ids,so={}){opts=so;place();resize();cast=[];busts={};t=0;bars=reduce?1:0;shots=0;lastId=null;line=null;
   const body=[...new Set(ids)].filter(id=>o.images?.[id]&&o.bounds?.[id]);
   if(so.style==='narrador')cast=[];else cast=layout(body,so.lead);
   Object.assign(cam,{x:.5,y:.5,z:1});camT=1;c.classList.toggle('cine-desenfoque',so.style!=='narrador'&&so.blur!==false);
   o.dialog?.classList.add('cine-host');lend();
   active=true;c.hidden=false;cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop);}
  function stop(){active=false;c.hidden=true;line=null;cancelAnimationFrame(raf);o.dialog?.classList.remove('cine-host');giveBack();}
  // Encuadre de cada línea: general, plano medio de quien habla o plano de dos.
  function frame(id){
   const s=who(id),b=busts[id],prev=lastId&&lastId!==id?who(lastId):null;let k;
   if(opts.style==='narrador'||(!s&&!b)||shots===0)k={x:.5,y:.5,z:1};
   else if(b)k={x:b.x,y:.62,z:1.35};
   else{const face=s.y-s.h*.86;
    if(prev&&shots%3===2){const z=1.4;k={x:(s.x+prev.x)/2,y:face+.13/z,z};}
    else{const z=s.id===lastId?2.05:1.85;k={x:s.x,y:face+.1/z,z};}}
   k.x=Math.max(.5/k.z,Math.min(1-.5/k.z,k.x));k.y=Math.max(.5/k.z,Math.min(1-.5/k.z,k.y));
   Object.assign(from,cam);Object.assign(to,k);camT=reduce?1:0;if(reduce)Object.assign(cam,k);shots++;}
  function say(id,text,so={}){if(!active)return;
   if(so.portrait&&!who(id)&&!busts[id]){const src=so.portrait;let img;if(src instanceof HTMLImageElement||typeof src==='string'){img=new Image();img.src=typeof src==='string'?src:src.src;}else{img=document.createElement('canvas');img.width=src.width;img.height=src.height;try{img.getContext('2d').drawImage(src,0,0);}catch{}}busts[id]={img,x:.82,born:t};
    // El retrato entra por la derecha: el grupo se corre a la izquierda para no quedar tapado.
    const n=cast.length,gap=spread(n,.6);for(const q of cast){q.tx=.37+(q.i-(n-1)/2)*gap;if(reduce)q.x=q.tx;}}
   frame(id);line={id,text,name:so.name||id,color:so.color||M.heroes?.[id]?.color||(id==='cote'?'#f2a58f':'#e7d28f'),age:0,dur:Math.max(1.1,text.length/15),hop:/[¡!]/.test(text)};lastId=id;}
  function mouth(id){if(!line||line.id!==id||line.age>=line.dur)return 0;const p=Math.floor(line.age*10)/10/line.dur,ch=line.text[Math.min(line.text.length-1,Math.floor(p*line.text.length))]||' ';return VOCAL.test(ch)?2:LETRA.test(ch)?1:0;}
  const P=(x,y)=>({x:(x-cam.x)*W*cam.z+W/2,y:(y-cam.y)*H*cam.z+H/2});
  function person(q){const img=o.images[q.id],b=o.bounds[q.id],p=P(q.x,q.y),k=q.h*H*cam.z/b.h,talking=line?.id===q.id;
   let lift=Math.sin(t*2.1+q.i*1.7)*.5*k;if(talking&&line.hop&&line.age<.42)lift-=Math.sin(line.age/.42*Math.PI)*7*k;
   const dx=p.x-(b.x+b.w/2)*k,dy=p.y-(b.y+b.h)*k+lift;
   g.fillStyle='#0005';g.beginPath();g.ellipse(p.x,p.y,b.w*.42*k,4*k,0,0,Math.PI*2);g.fill();
   g.save();if(talking){g.translate(p.x,p.y);g.rotate(Math.sin(line.age*5)*.006);g.translate(-p.x,-p.y);}
   g.drawImage(img,dx,dy,img.width*k,img.height*k);
   const m=mouth(q.id),bc=BOCA[q.id];if(m&&bc){const [mx,my,mw]=bc,w=(m===2?mw:mw-2)*k,x=dx+mx*k-w/2,y=dy+my*k;g.fillStyle='#3a1517';g.fillRect(x,y,w,m*k);if(m===2){g.fillStyle='#eadfd2';g.fillRect(x+k,y,w-2*k,k*.55);}}
   g.restore();}
  // Retrato en plano de busto, apoyado en el borde inferior, para quien no tiene sprite de cuerpo.
  function bust(id,b){const a=Math.min(1,(t-b.born)*4),p=P(b.x,1),side=H*.5*cam.z,talking=line?.id===id,lift=talking&&line.age<line.dur?Math.abs(Math.sin(line.age*9))*2*cam.z:0;
   g.save();g.globalAlpha=a;g.fillStyle='#0008';g.fillRect(p.x-side/2-4*cam.z,p.y-side-6*cam.z,side+8*cam.z,side+6*cam.z);if(!(b.img instanceof HTMLImageElement)||b.img.complete)g.drawImage(b.img,p.x-side/2,p.y-side-lift,side,side);g.restore();}
  // La escena mide siempre 540 de alto y se achica en el celular: los textos conservan un mínimo legible en pantalla (15 y 12 px)
  // y el ancho de la línea termina antes del botón SEGUIR.
  function subtitle(){if(!line)return;const n=Math.min(line.text.length,Math.ceil(line.age*38)),txt=line.text.slice(0,n),bh=H*.085,narrow=W<700,size=Math.max(narrow?17:20,15/esc),tag=n=>Math.max(n,12/esc);
   g.font=`600 ${size}px system-ui,sans-serif`;const x=W*.06,rows=fit(g,txt,Math.min(W*(narrow?.7:.62),W*.978-x-((o.next?.offsetWidth||100)+10)/esc)),base=H-bh-10;
   g.textAlign='left';g.shadowColor='#000';g.shadowBlur=6;g.shadowOffsetY=2;g.fillStyle='#fff7e6';rows.forEach((r,i)=>g.fillText(r,x,base-(rows.length-1-i)*size*1.3));
   g.font=`800 ${tag(narrow?13:14)}px monospace`;g.fillStyle=line.color;g.fillText(String(line.name).toUpperCase(),x,base-rows.length*size*1.3-4);g.shadowBlur=0;g.shadowOffsetY=0;
   if(opts.place){g.font=`700 ${tag(narrow?12:13)}px monospace`;g.fillStyle='#d8cfa8';g.fillText(String(opts.place).toUpperCase(),x,H*.085*.66);}}
  function draw(dt){resize();t+=dt;bars=Math.min(1,bars+dt*3);if(line)line.age+=dt;
   for(const q of cast)if(q.tx!=null&&q.x!==q.tx)q.x=Math.abs(q.tx-q.x)<.001?q.tx:q.x+(q.tx-q.x)*Math.min(1,dt*5);
   if(camT<1){camT=Math.min(1,camT+dt/.55);const e=ease(camT);for(const k of ['x','y','z'])cam[k]=from[k]+(to[k]-from[k])*e;}
   g.setTransform(c.width/W,0,0,c.height/H,0,0);g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;
   if(opts.background){g.save();if(cam.z>1.25)g.filter=`blur(${Math.min(3,(cam.z-1.2)*2.4).toFixed(1)}px) brightness(.9)`;opts.background(g,W,H,cam,t);g.restore();}
   opts.extras?.(g,W,H,cam,t,P);
   if(opts.style==='narrador'){const id=line?.id,q=id&&o.images?.[id]&&o.bounds?.[id]?{id,x:.12,y:.97,h:.36*(ALTO[id]||1),i:0}:null;const keep={...cam};Object.assign(cam,{x:.5,y:.5,z:1});if(q)person(q);else if(id&&busts[id])bust(id,{...busts[id],x:.12});Object.assign(cam,keep);}
   else{[...cast].sort((a,b)=>a.y-b.y).forEach(person);for(const [id,b] of Object.entries(busts))bust(id,b);}
   const vig=g.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.95);vig.addColorStop(0,'#0000');vig.addColorStop(1,'#0006');g.fillStyle=vig;g.fillRect(0,0,W,H);
   const bh=H*.085*ease(bars);g.fillStyle='#000';g.fillRect(0,0,W,bh);g.fillRect(0,H-bh,W,bh);
   const grad=g.createLinearGradient(0,H*.6,0,H-bh);grad.addColorStop(0,'#0000');grad.addColorStop(1,'#000d');g.fillStyle=grad;g.fillRect(0,H*.6,W,H*.4-bh);
   subtitle();}
  function loop(now){if(!active)return;const dt=Math.min(.1,(now-last)/1000||0);last=now;try{draw(dt);}catch(e){console.error(e);}raf=requestAnimationFrame(loop);}
  // Si la etapa cierra su cuadro por otro camino (saltar, pausa, derrota), la cinemática se cierra sola.
  if(o.dialog)new MutationObserver(()=>{if(active&&o.dialog.hidden)stop();}).observe(o.dialog,{attributes:true,attributeFilter:['hidden']});
  return{start,stop,say,get active(){return active;},canvas:c,shown:()=>line?line.text.slice(0,Math.ceil(line.age*38)):''};
 }
 // Nombre visible a id ('Chelo' → 'marcelo', 'Coté' → 'cote'); deja igual lo que no reconoce.
 function idOf(name){if(!name)return name;const n=String(name).toLowerCase();if(n==='coté'||n==='cote')return'cote';for(const id of HEROES)if(id===n||M.heroes?.[id]?.name?.toLowerCase()===n)return id;return name;}
 M.Cinematica={hook,idOf,BOCA};
})();

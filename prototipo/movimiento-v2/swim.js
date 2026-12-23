/* Secuencias de nado aisladas del combate y de la campaña. */
(() => {
 'use strict';const meta=window.MAGDALENO_MOTION_V2,images={},wait=ms=>new Promise(r=>setTimeout(r,ms));
 const image=src=>new Promise((ok,bad)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=bad;i.src=src;});
 // Las láminas miran a la derecha y la izquierda es su espejo exacto, cuadro por cuadro (tools/prepare-laminas-webp.cjs).
 // El espejo se guarda como imagen y no como lienzo: al achicar un lienzo el navegador escoge otros píxeles y el dibujo cambia.
 async function mirror(right){const c=document.createElement('canvas'),g=c.getContext('2d');c.width=right.width;c.height=right.height;
  for(let x=0;x<c.width;x+=256){g.setTransform(-1,0,0,1,x+256,0);g.drawImage(right,x,0,256,256,0,0,256,256);}
  const blob=await new Promise(r=>c.toBlob(r));if(!blob)return c;const url=URL.createObjectURL(blob);try{return await image(url);}catch{return c;}finally{URL.revokeObjectURL(url);}}
 // Una lámina por amigo; si falla, se pide otra vez. Resuelve igual aunque falle: el nadador se dibuja con el cuerpo articulado.
 async function sheet(id,file){const src='movimiento-v2/'+file;try{const right=await image(src).catch(()=>wait(900).then(()=>image(src)));images[id+'/izquierda']=await mirror(right);images[id+'/derecha']=right;}catch{}}
 function load(){return Promise.all(Object.entries(meta?.livianas?.swim||{}).map(([id,file])=>sheet(id,file)));}
 function draw(g,id,x,y,time,dir,speed){const image=images[id+'/'+(dir>0?'derecha':'izquierda')];if(!image)return false;const frame=Math.floor(time*(speed>35?7:3))%4,k=80/meta.swimWidth;g.save();g.imageSmoothingEnabled=false;g.drawImage(image,frame*256,0,256,256,Math.round(x-128*k),Math.round(y-128*k),256*k,256*k);g.restore();return true;}
 window.MagdalenoSwim={load,draw};
})();

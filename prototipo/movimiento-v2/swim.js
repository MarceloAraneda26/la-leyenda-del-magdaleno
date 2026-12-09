/* Secuencias de nado aisladas del combate y de la campaña. */
(() => {
 'use strict';const meta=window.MAGDALENO_MOTION_V2,images={};
 function load(){return Promise.all(Object.entries(meta?.swim||{}).flatMap(([id,sides])=>Object.entries(sides).map(([dir,src])=>new Promise(resolve=>{const i=new Image();i.onload=()=>{images[id+'/'+dir]=i;resolve();};i.onerror=()=>resolve();i.src='movimiento-v2/'+src;}))));}
 function draw(g,id,x,y,time,dir,speed){const image=images[id+'/'+(dir>0?'derecha':'izquierda')];if(!image)return false;const frame=Math.floor(time*(speed>35?7:3))%4,k=80/meta.swimWidth;g.save();g.imageSmoothingEnabled=false;g.drawImage(image,frame*256,0,256,256,Math.round(x-128*k),Math.round(y-128*k),256*k,256*k);g.restore();return true;}
 window.MagdalenoSwim={load,draw};
})();

/* Corrección de las láminas generadas de combate-assets-v1 antes del empaquetado.
 * Lee originales/<id>.png (no los modifica) y escribe corregidos/<id>.png:
 * - Bordes limpios: quita la neblina casi transparente y las motas sueltas, deja el alpha en 0 o 255
 *   y reemplaza el color de los bordes semitransparentes por el del interior vecino (sin halos rojos ni verdes).
 * - Huecos cerrados semitransparentes (vidrio de los lentes) se rellenan con su color, sin dejar ver el fondo.
 * - Marcelo: ensancha el torso y la cintura para acercarlo a la contextura de su sprite del juego.
 * Después hay que correr tools/prepare-combat-assets.cjs, que usa corregidos/ cuando existe. */
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('./browser.cjs');
const pack=path.resolve(__dirname,'..','prototipo','combate-assets-v1'),ids=['marcelo','ruzio','pulga','tobi','pallo'];
// Ensanche del torso por personaje (1 = sin cambio).
const WIDEN={marcelo:1.16};
(async()=>{const browser=await chromium.launch({headless:true});const report=[];
 try{const page=await browser.newPage();fs.mkdirSync(path.join(pack,'corregidos'),{recursive:true});
 for(const id of ids){const url='data:image/png;base64,'+fs.readFileSync(path.join(pack,'originales',id+'.png')).toString('base64');
  const r=await page.evaluate(async({url,widen})=>{
   const img=new Image();await new Promise((ok,ko)=>{img.onload=ok;img.onerror=ko;img.src=url;});
   const W=img.width,H=img.height,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);
   const src=g.getImageData(0,0,W,H),d=src.data,N=W*H,CORE=224,KEEP=128,MIN=60;
   // 1. Máscara sólida y eliminación de motas pequeñas (8 vecinos).
   const solid=new Uint8Array(N);for(let i=0;i<N;i++)solid[i]=d[i*4+3]>=KEEP?1:0;
   const seen=new Uint8Array(N),stack=new Int32Array(N);let specks=0;
   for(let i=0;i<N;i++){if(!solid[i]||seen[i])continue;let n=0,top=0;stack[top++]=i;seen[i]=1;const comp=[];
    while(top){const p=stack[--top];comp.push(p);n++;const x=p%W,y=(p/W)|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=W||yy>=H)continue;const q=yy*W+xx;if(solid[q]&&!seen[q]){seen[q]=1;stack[top++]=q;}}}
    if(n<MIN){for(const p of comp)solid[p]=0;specks++;}}
   // 1b. Huecos cerrados (por ejemplo el vidrio semitransparente de los lentes): se rellenan con su propio color.
   const outside=new Uint8Array(N);let top2=0;for(let x=0;x<W;x++){for(const y of [0,H-1]){const q=y*W+x;if(!solid[q]&&!outside[q]){outside[q]=1;stack[top2++]=q;}}}for(let y=0;y<H;y++){for(const x of [0,W-1]){const q=y*W+x;if(!solid[q]&&!outside[q]){outside[q]=1;stack[top2++]=q;}}}
   while(top2){const p=stack[--top2],x=p%W,y=(p/W)|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=W||yy>=H)continue;const q=yy*W+xx;if(!solid[q]&&!outside[q]){outside[q]=1;stack[top2++]=q;}}}
   const hole=new Uint8Array(N);let holes=0;for(let i=0;i<N;i++)if(!solid[i]&&!outside[i]&&d[i*4+3]>=16){solid[i]=1;hole[i]=1;holes++;}
   // 2. Color de borde tomado del interior (alpha original >= CORE) en un radio de 3.
   const out=new Uint8ClampedArray(N*4);let fixed=0;
   for(let i=0;i<N;i++){if(!solid[i])continue;const k=i*4;out[k+3]=255;
    if(d[k+3]>=CORE||hole[i]){out[k]=d[k];out[k+1]=d[k+1];out[k+2]=d[k+2];continue;}
    const x=i%W,y=(i/W)|0;let R=0,G=0,B=0,n=0;
    for(let rad=1;rad<=3&&!n;rad++)for(let dy=-rad;dy<=rad;dy++)for(let dx=-rad;dx<=rad;dx++){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=W||yy>=H)continue;const q=(yy*W+xx)*4;if(d[q+3]>=CORE){R+=d[q];G+=d[q+1];B+=d[q+2];n++;}}
    if(n){out[k]=R/n;out[k+1]=G/n;out[k+2]=B/n;fixed++;}else{out[k]=d[k];out[k+1]=d[k+1];out[k+2]=d[k+2];}}
   // 3. Ensanche del torso por cuadro: banda central estirada y el resto desplazado hacia afuera.
   let widened=0;
   if(widen>1){const cw=Math.ceil(W/4),ch=Math.ceil(H/4),res=new Uint8ClampedArray(out);
    for(let f=0;f<16;f++){const x0=f%4*cw,y0=Math.floor(f/4)*ch,x1=Math.min(W,x0+cw),y1=Math.min(H,y0+ch);
     let top=-1,bot=-1;for(let y=y0;y<y1&&top<0;y++)for(let x=x0;x<x1;x++)if(out[(y*W+x)*4+3]){top=y;break;}
     for(let y=y1-1;y>=y0&&bot<0;y--)for(let x=x0;x<x1;x++)if(out[(y*W+x)*4+3]){bot=y;break;}
     const hgt=bot-top,neck=top+hgt*.21,hip=top+hgt*.56,ramp=hgt*.05;
     // Centro y ancho de la cintura: tramo opaco más largo en la fila del cinturón.
     const wy=Math.round(top+hgt*.5);let best=[0,0],run=-1;for(let x=x0;x<=x1;x++){const on=x<x1&&out[(wy*W+x)*4+3];if(on&&run<0)run=x;if(!on&&run>=0){if(x-run>best[1]-best[0])best=[run,x];run=-1;}}
     const cx=(best[0]+best[1])/2,half=(best[1]-best[0])/2*1.15;
     for(let y=Math.max(y0,Math.floor(neck-ramp));y<=Math.min(y1-1,Math.ceil(hip+ramp));y++){
      const t=Math.min(1,Math.max(0,(y-(neck-ramp))/ramp),Math.max(0,((hip+ramp)-y)/ramp)),s=1+(widen-1)*t,extra=half*(s-1);
      for(let x=x0;x<x1;x++){const dx=x-cx;let sx;if(Math.abs(dx)<=half*s)sx=cx+dx/s;else sx=x-Math.sign(dx)*extra;sx=Math.round(sx);const q=(y*W+x)*4;
       if(sx<x0||sx>=x1){res[q+3]=0;continue;}const p=(y*W+sx)*4;res[q]=out[p];res[q+1]=out[p+1];res[q+2]=out[p+2];res[q+3]=out[p+3];}}
     widened++;}
    out.set(res);}
   g.putImageData(new ImageData(out,W,H),0,0);return{data:c.toDataURL('image/png').split(',')[1],specks,fixed,widened,holes};
  },{url,widen:WIDEN[id]||1});
  fs.writeFileSync(path.join(pack,'corregidos',id+'.png'),Buffer.from(r.data,'base64'));report.push({id,motasQuitadas:r.specks,bordesRecoloreados:r.fixed,cuadrosEnsanchados:r.widened,huecosRellenados:r.holes});
 }
 console.log(JSON.stringify(report));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

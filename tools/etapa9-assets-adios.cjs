'use strict';
// Etapa 9: arma la pose animada 'adios' (despedida con la mano) de Pulga y Coté, solo en local con ffmpeg.
// No hay pose de despedida en las láminas: se toma una pose con la mano abierta hacia el lado y se gira el
// antebrazo hacia arriba desde el codo, en tres ángulos (la mano se mece de un lado a otro).
// Correr después de tools/etapa9-assets-pack.cjs y tools/etapa9-assets-correcciones.cjs.
// Escribe sprites/<id>/<look>/adios_0.png, adios_1.png y adios_2.png (256 x 256). El reproductor los recorre 0-1-2-1.
const path=require('node:path'),{execFileSync}=require('node:child_process');
const pack=path.resolve(__dirname,'../prototipo/etapa9-assets-v1');
// base: pose de origen; codo: punto de giro; punta: extremo de la mano; ancho: media anchura de la franja del
// codo a la punta que se gira (antebrazo y mano; junto al codo, 9 píxeles, para no tomar el cuerpo); angulos: giro de cada cuadro en grados (negativo levanta).
const ADIOS=[
 {id:'cote',look:'elegante',base:'vamonos',codo:[156,123],punta:[197,104],ancho:19,angulos:[-30,-42,-54]},
 {id:'pulga',look:'elegante',base:'distraer',codo:[151,131],punta:[195,112],ancho:19,angulos:[-30,-42,-54]}];
const leer=f=>execFileSync('ffmpeg',['-v','error','-i',f,'-f','rawvideo','-pix_fmt','rgba','-'],{maxBuffer:1<<26});
const escribir=(f,px)=>execFileSync('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','256x256','-i','-',f],{input:px});
const i4=(x,y)=>(y*256+x)*4;
for(const a of ADIOS){const dir=path.join(pack,'sprites',a.id,a.look),src=leer(path.join(dir,a.base+'.png'));
 const [cx,cy]=a.codo,[tx,ty]=a.punta,L=Math.hypot(tx-cx,ty-cy),ux=(tx-cx)/L,uy=(ty-cy)/L;
 // Distancia a lo largo del antebrazo (desde el codo) o -1 si el píxel no es del antebrazo ni de la mano.
 const largo=(x,y)=>{const rx=x-cx,ry=y-cy,p=rx*ux+ry*uy;return p>.5&&p<L+12&&Math.abs(rx*uy-ry*ux)<=(p<12?9:a.ancho)?p:-1;};
 // Dibuja en px el antebrazo girado g grados, solo la parte hasta 'hasta' píxeles del codo.
 const girar=(px,g,hasta)=>{const r=g*Math.PI/180,c=Math.cos(r),s=Math.sin(r);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){const dx=x-cx,dy=y-cy,sx=Math.round(cx+dx*c+dy*s),sy=Math.round(cy-dx*s+dy*c);
   if(sx<0||sy<0||sx>255||sy>255)continue;const p=largo(sx,sy);if(p<0||p>hasta)continue;const j=i4(sx,sy);if(src[j+3]<128)continue;src.copy(px,i4(x,y),j,j+4);}};
 a.angulos.forEach((g,n)=>{const px=Buffer.from(src);
  // Se borra el antebrazo original, se rellena el codo con giros intermedios (así la articulación no queda
  // con un hueco) y encima va el antebrazo entero en su ángulo final.
  for(let y=0;y<256;y++)for(let x=0;x<256;x++)if(largo(x,y)>=0)px[i4(x,y)+3]=0;
  for(let k=0;k<8;k++)girar(px,g*k/8,12);
  girar(px,g,1e9);
  escribir(path.join(dir,'adios_'+n+'.png'),px);console.log('adios',a.id,a.look,n,g+'°');});}

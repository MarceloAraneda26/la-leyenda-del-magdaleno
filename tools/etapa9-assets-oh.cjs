'use strict';
// Etapa 9: arma la pose 'oh' de Chelo (marcelo/urbano), solo en local con ffmpeg, para el «oh oh ohhh» de 1:06.
// No hay en las láminas una pose con los ojos cerrados y los puños junto al mentón: se parte de baile_3 (puños a la
// altura del pecho), se suben los antebrazos hacia el mentón (el puño sube entero y la manga se estira desde el
// codo) y se cierran los ojos (párpado curvo sobre el color de la piel).
// Correr después de tools/etapa9-assets-pack.cjs y tools/etapa9-assets-correcciones.cjs.
// Escribe sprites/marcelo/urbano/oh.png (256 x 256).
const path=require('node:path'),{execFileSync}=require('node:child_process');
const dir=path.resolve(__dirname,'../prototipo/etapa9-assets-v1/sprites/marcelo/urbano');
const leer=f=>execFileSync('ffmpeg',['-v','error','-i',f,'-f','rawvideo','-pix_fmt','rgba','-'],{maxBuffer:1<<26});
const escribir=(f,px)=>execFileSync('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','256x256','-i','-',f],{input:px});
const i4=(x,y)=>(y*256+x)*4;
const src=leer(path.join(dir,'baile_3.png')),px=Buffer.from(src);
// Brazos: columnas del brazo (afuera hasta el borde del torso), fila de arriba del puño, fila de abajo del puño,
// codo (fila de abajo), cuánto sube el puño (dy) y cuánto entra hacia el mentón (dx, con signo).
const BRAZOS=[
 {x:(y)=>[70,y<=118?101:104],arriba:100,puno:126,codo:148,dy:10,dx:9},
 {x:(y)=>[y<=118?151:149,182],arriba:100,puno:126,codo:148,dy:10,dx:-9}];
for(const b of BRAZOS){const dentro=(x,y)=>{const [a,c]=b.x(y);return y>=b.arriba&&y<=b.codo&&x>=a&&x<=c;};
 // Se borra el brazo original y se dibuja levantado: el puño sube dy sin deformarse, la manga se estira hasta el
 // codo, que queda en su lugar, y el brazo se inclina hacia adentro (dx arriba, 0 en el codo).
 for(let y=0;y<256;y++)for(let x=0;x<256;x++)if(dentro(x,y)&&src[i4(x,y)+3]>0)px[i4(x,y)+3]=0;
 const top=b.arriba-b.dy,cut=b.puno-b.dy;
 for(let y=top;y<=b.codo;y++){const sy=Math.round(y<=cut?y+b.dy:b.puno+(y-cut)*(b.codo-b.puno)/(b.codo-cut)),sh=b.dx*(b.codo-y)/(b.codo-top);
  for(let x=0;x<256;x++){const sx=Math.round(x-sh);if(sx<0||sx>255||!dentro(sx,sy))continue;const j=i4(sx,sy);if(src[j+3]<128)continue;src.copy(px,i4(x,y),j,j+4);}}}
// Ojos cerrados: se tapa el ojo con la piel de la fila de abajo y se dibuja un párpado curvo (las puntas suben).
const piel=(x)=>i4(x,83),oscuro=i4(116,78);
for(const [a,c] of [[111,122],[131,142]]){for(let y=76;y<=80;y++)for(let x=a;x<=c;x++){if(src[i4(x,y)+3]<128)continue;px.copy(px,i4(x,y),piel(x),piel(x)+4);}
 for(let x=a+2;x<=c-2;x++)src.copy(px,i4(x,78),oscuro,oscuro+4);src.copy(px,i4(a+1,77),oscuro,oscuro+4);src.copy(px,i4(c-1,77),oscuro,oscuro+4);
 // El pliegue del párpado abierto (fila 75) pasa a ser una sombra suave de piel.
 for(let x=a;x<=c;x++){if(src[i4(x,75)+3]<128)continue;const j=i4(x,75),k=piel(x);for(let q=0;q<3;q++)px[j+q]=Math.round(src[k+q]*.9);px[j+3]=255;}
 // Sombra suave del párpado sobre la línea.
 for(let x=a+2;x<=c-2;x++){const j=i4(x,77);px[j]=Math.round(px[j]*.88);px[j+1]=Math.round(px[j+1]*.84);px[j+2]=Math.round(px[j+2]*.84);}}
escribir(path.join(dir,'oh.png'),px);console.log('oh marcelo urbano');

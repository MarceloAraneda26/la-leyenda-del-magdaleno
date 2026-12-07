'use strict';
/* Etapa 9: Ruzio urbano sin polera (pedido del 7 de diciembre de 2026).
 * Lee siempre los cuadros originales con polera desde
 *   prototipo/etapa9-assets-v1/respaldos/ruzio_urbano_con_polera_20261207/
 * y reescribe sprites/ruzio/urbano/*.png: la polera blanca pasa a piel (con el sombreado de los brazos),
 * se borran las costuras de mangas y cuello, y en las poses de frente o de lado se agregan pelo en el pecho,
 * ombligo y una cadena dorada. Las vistas izquierdas se vuelven a reflejar desde las derechas.
 * Al final rehace las láminas laminas/ruzio_urbano.png y laminas/ruzio_urbano_reflejada.png.
 * Solo local, usa ffmpeg. Uso: node tools/etapa9-ruzio-sin-polera.cjs [carpeta_debug]
 */
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const pack=path.resolve(__dirname,'../prototipo/etapa9-assets-v1');
const src=path.join(pack,'respaldos/ruzio_urbano_con_polera_20261207'),dst=path.join(pack,'sprites/ruzio/urbano');
const debug=process.argv[2]||null;
const W=256;
const read=f=>execFileSync('ffmpeg',['-v','error','-i',f,'-f','rawvideo','-pix_fmt','rgba','-'],{maxBuffer:1<<22});
const write=(buf,f,vf)=>execFileSync('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','256x256','-i','-',...(vf?['-vf',vf]:[]),'-frames:v','1','-pix_fmt','rgba',f],{input:buf});
const manifest=JSON.parse(fs.readFileSync(path.join(pack,'manifest.json'),'utf8'));
const entry=manifest.characters.find(c=>c.id==='ruzio'&&c.look==='urbano');
const base=entry.frames.map(f=>f.name),mirrors=entry.mirroredFrames;
const extra=fs.readdirSync(src).filter(f=>/^[a-z_0-9]+\.png$/.test(f)&&!f.startsWith('ruzio_')&&!f.startsWith('preview_')).map(f=>f.slice(0,-4)).filter(n=>!base.includes(n)&&!mirrors.some(m=>m.name===n));

// Orientación de cada pose para decidir los detalles del pecho.
const BACK=new Set(['espalda']);
const SIDE=new Set(['perfil_derecha','caminar_0','caminar_1','caminar_2','caminar_3','correr_0','correr_1','correr_2','correr_3']);

const info=d=>{const px=(x,y)=>{const i=(y*W+x)*4;return[d[i],d[i+1],d[i+2],d[i+3]];};return px;};
const lum=(r,g,b)=>(r+g+b)/3,sat=(r,g,b)=>Math.max(r,g,b)-Math.min(r,g,b);
const isWhite=(r,g,b,a)=>a>128&&sat(r,g,b)<=40&&lum(r,g,b)>=150&&b<=r+30;
const isGray=(r,g,b,a)=>a>128&&sat(r,g,b)<=46&&b<=r+14;
const isJeans=(r,g,b,a)=>a>128&&b>r+25&&b>70;
const nearJeans=(px,x,y)=>{for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=W)continue;if(isJeans(...px(X,Y)))return true;}return false;};
const isSkin=(r,g,b,a)=>a>200&&r>g&&g>b&&r-b>45&&lum(r,g,b)>80;

function components(mask){const lab=new Int32Array(W*W),list=[];let id=0;
 for(let i=0;i<W*W;i++)if(mask[i]&&!lab[i]){id++;const st=[i],px=[];lab[i]=id;
  while(st.length){const j=st.pop();px.push(j);const x=j%W,y=j/W|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=W)continue;const k=Y*W+X;if(mask[k]&&!lab[k]){lab[k]=id;st.push(k);}}}
  let x0=W,x1=0,y0=W,y1=0,cy=0;for(const j of px){const x=j%W,y=j/W|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);cy+=y;}
  list.push({px,x0,x1,y0,y1,cy:cy/px.length});}
 return list;}

// Paleta de piel tomada de los brazos del cuadro de frente (con polera): se ordena por luminancia.
function skinPalette(d){const px=info(d),c=[];let top=W;
 for(let y=0;y<W&&top===W;y++)for(let x=0;x<W;x++)if(px(x,y)[3]>128){top=y;break;}
 for(let y=top+70;y<W;y++)for(let x=0;x<W;x++){const p=px(x,y);if(isSkin(...p))c.push(p.slice(0,3));}
 c.sort((a,b)=>lum(...a)-lum(...b));return c;}

function sinPolera(name,d,pal){
 const px=info(d),o=Buffer.from(d);
 let figTop=W;for(let y=0;y<W&&figTop===W;y++)for(let x=0;x<W;x++)if(px(x,y)[3]>128){figTop=y;break;}
 const white=new Uint8Array(W*W);for(let y=0;y<W;y++)for(let x=0;x<W;x++)if(isWhite(...px(x,y)))white[y*W+x]=1;
 const comps=components(white).sort((a,b)=>b.px.length-a.px.length);
 const beret=c=>c.y0<=figTop+4;
 const main=comps.find(c=>!beret(c)&&c.cy<200);
 const belowIsJeans=c=>{let n=0,j=0;const seen=new Set();for(const p of c.px){const x=p%W,y=p/W|0;if(seen.has(x)&&y<=seen.get(x))continue;}
  const bottom=new Map();for(const p of c.px){const x=p%W,y=p/W|0;if(!bottom.has(x)||bottom.get(x)<y)bottom.set(x,y);}
  for(const[x,y]of bottom){n++;for(let k=1;k<=4&&y+k<W;k++)if(isJeans(...px(x,y+k))){j++;break;}}return n?j/n:0;};
 const shirt=new Uint8Array(W*W);
 for(const c of comps){if(c.px.length<6||beret(c)||c.cy>=200)continue;
  if(c!==main){if(c.cy<main.y0||c.y1>main.y1+40||c.x1<main.x0-10||c.x0>main.x1+10)continue;
   if(c.y1-c.y0<=14&&belowIsJeans(c)>.45)continue;}
  for(const p of c.px)shirt[p]=1;}
 // Pliegues grises interiores: se suman a la polera si casi todo su entorno ya es polera.
 for(let it=0;it<3;it++){const add=[];for(let y=1;y<W-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(shirt[i])continue;const p=px(x,y);if(!isGray(...p)||lum(p[0],p[1],p[2])<60||nearJeans(px,x,y))continue;let n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(shirt[i+dy*W+dx])n++;if(n>=5)add.push(i);}for(const i of add)shirt[i]=1;}
 let sy0=W,sy1=0;for(let i=0;i<W*W;i++)if(shirt[i]){const y=i/W|0;sy0=Math.min(sy0,y);sy1=Math.max(sy1,y);}
 // Luminancias de la polera para mapear por cuantiles a la paleta de piel.
 const Ls=[];for(let i=0;i<W*W;i++)if(shirt[i])Ls.push(lum(d[i*4],d[i*4+1],d[i*4+2]));Ls.sort((a,b)=>a-b);
 const q=L=>{let lo=0,hi=Ls.length;while(lo<hi){const m=lo+hi>>1;if(Ls[m]<L)lo=m+1;else hi=m;}return lo/Math.max(1,Ls.length-1);};
 const skinAt=t=>{t=Math.min(1,Math.max(0,.1+t*.82));const k=Math.round(t*(pal.length-1));let r=0,g=0,b=0,n=0;for(let j=Math.max(0,k-6);j<=Math.min(pal.length-1,k+6);j++){r+=pal[j][0];g+=pal[j][1];b+=pal[j][2];n++;}return[r/n|0,g/n|0,b/n|0];};
 const put=(i,[r,g,b])=>{o[i*4]=r;o[i*4+1]=g;o[i*4+2]=b;};
 for(let i=0;i<W*W;i++)if(shirt[i])put(i,skinAt(q(lum(d[i*4],d[i*4+1],d[i*4+2]))));
 // Costuras (gris oscuro entre polera y piel) y contorno gris de la polera: pasan a tonos de piel oscura.
 const dark=skinAt(.12),mid=skinAt(0),line=[120,66,44],edge=[86,46,32],seam=new Uint8Array(W*W);
 for(let y=1;y<W-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(shirt[i])continue;const p=px(x,y);if(p[3]<=128||!isGray(...p)||nearJeans(px,x,y))continue;
  let ns=0,nk=0,nt=0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const j=i+dy*W+dx,Q=px(x+dx,y+dy);if(shirt[j])ns++;else if(isSkin(...Q))nk++;if(Q[3]<=128)nt++;}
  if(!ns)continue;const L=lum(p[0],p[1],p[2]);
  if(nt)put(i,L<70?edge:line);
  else if(nk||y<=sy0+4){put(i,L<70?mid:dark);seam[i]=1;}
  else if(y<sy1-3){put(i,dark);seam[i]=1;}}
 pulir(d,o,shirt,seam,sy0,sy1,put);
 anatomia(name,o,shirt,sy1,put);
 const isBody=(x,y)=>x>=0&&y>=0&&x<W&&y<W&&shirt[y*W+x];
 if(BACK.has(name))return{o,shirt};
 // Centro del cuello: centro de la barba (píxeles café rojizo justo sobre la polera).
 let bx=0,bn=0;for(let y=Math.max(0,sy0-26);y<sy0+2;y++)for(let x=0;x<W;x++){const[r,g,b,a]=px(x,y);if(a>200&&r>g&&g>b&&r-b>35&&lum(r,g,b)<150&&lum(r,g,b)>45&&!shirt[y*W+x]){bx+=x;bn++;}}
 const xc=bn?Math.round(bx/bn):128;
 const top=x=>{for(let y=sy0;y<=sy1;y++)if(isBody(x,y))return y;return -1;};
 const side=SIDE.has(name);
 // Cadena dorada en V bajo el cuello: eslabones claros y oscuros alternados, con una placa al centro.
 const gold=[[248,204,72],[196,140,34],[120,78,18]],hw=side?9:15,drop=side?6:10;
 let chainY=null;
 for(let x=xc-hw;x<=xc+hw;x++){const t=top(x);if(t<0)continue;const k=1-Math.abs(x-xc)/hw;const y=t+3+Math.round(Math.sqrt(Math.max(0,k))*drop);
  if(x===xc)chainY=y;
  if(isBody(x,y)){put(y*W+x,gold[(x&1)?1:0]);}
  if(isBody(x,y+1))put((y+1)*W+x,gold[2]);}
 if(chainY!=null)for(let dy=1;dy<=4;dy++)for(let dx=-1;dx<=1;dx++){const x=xc+dx,y=chainY+dy;if(!isBody(x,y))continue;put(y*W+x,dy===4||Math.abs(dx)===1&&dy>1?gold[2]:dx===0&&dy<3?gold[0]:gold[1]);}
 // Pelo en el pecho (color de la barba), ralo, y una línea hacia el ombligo.
 const hair=[[150,84,44],[118,62,32]];
 const mix=(i,c,a)=>put(i,[0,1,2].map(k=>Math.round(o[i*4+k]*(1-a)+c[k]*a)));
 const rnd=(()=>{let s=0;for(const ch of name)s=s*31+ch.charCodeAt(0)>>>0;return()=>(s=s*1664525+1013904223>>>0)/4294967296;})();
 const cy=(chainY||sy0+10)+7;
 if(!side){for(let dy=0;dy<9;dy++){const w=Math.round(7-Math.abs(dy-3)*1.3);for(let dx=-w;dx<=w;dx++){const x=xc+dx,y=cy+dy;if(isBody(x,y)&&rnd()<.5)mix(y*W+x,hair[rnd()<.5?0:1],.55);}}
  } const belly=sy1-9;
 for(let y=cy+10;y<belly-1;y++){if(rnd()<.6&&isBody(xc,y))mix(y*W+xc,hair[1],.6);if(rnd()<.25&&isBody(xc+1,y))mix(y*W+xc+1,hair[0],.45);}
 if(!side&&isBody(xc,belly)){put(belly*W+xc,line);if(isBody(xc,belly+1))put((belly+1)*W+xc,edge);}
 return{o,shirt};
}

/* Pulido del 7 de diciembre: cuello y brazos.
 * 1) Tono: el torso toma el matiz y la saturación de la piel de los brazos (se conserva su luminancia).
 * 2) Cuello: la línea del cuello de la polera y la parte baja del contorno del cuello (unas filas sobre y bajo
 *    esa línea, medida en la columna de la barba) se funden con la piel; queda una sombra suave bajo la barba.
 * 3) Mangas: las líneas donde terminaba la manga (tocan la ex manga y la piel del brazo, pero no el torso) se funden
 *    con la piel. El torso es, en cada fila, el tramo continuo de ex polera que contiene el centro del cuello;
 *    así el contorno entre brazo y torso se conserva. */
let qaPulido=null;
function pulir(d,o,shirt,seam,sy0,sy1,put){
 const A=i=>o[i*4+3],C=i=>[o[i*4],o[i*4+1],o[i*4+2]];
 const skinO=i=>A(i)>200&&isSkin(...C(i),255)&&!shirt[i];
 const near=(i,r,f)=>{const x=i%W,y=i/W|0;for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=W)continue;if(f(Y*W+X))return true;}return false;};
 const transp=i=>A(i)<=128;
 // 1) Tono.
 const avg=f=>{let r=0,g=0,b=0,n=0;for(let i=0;i<W*W;i++){const y=i/W|0;if(y<sy0||y>sy1||!f(i))continue;const c=C(i);r+=c[0];g+=c[1];b+=c[2];n++;}return n?[r/n,g/n,b/n]:null;};
 const arm=avg(skinO),tor=avg(i=>shirt[i]);
 if(arm&&tor){const la=lum(...arm),lt=lum(...tor),gain=[0,1,2].map(k=>Math.min(1.25,Math.max(.75,(arm[k]/la)/(tor[k]/lt))));
  for(let i=0;i<W*W;i++)if(shirt[i]){const c=C(i);put(i,c.map((v,k)=>Math.min(255,Math.round(v*gain[k]))));}}
 // 2) Cuello.
 const beard=c=>c[0]>c[1]&&c[1]>c[2]&&c[0]-c[2]>30;
 const smooth=list=>{const set=new Set(list);for(let pass=0;pass<3;pass++)for(const i of list){let r=0,g=0,b=0,n=0;const x=i%W,y=i/W|0;
   for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const j=(y+dy)*W+x+dx;if(A(j)<=200||(set.has(j)&&pass===0))continue;if((shirt[j]||skinO(j)||set.has(j))&&(set.has(j)&&pass>0||lum(...C(j))>=150)){const c=C(j);r+=c[0];g+=c[1];b+=c[2];n++;}}
   if(n)put(i,[r/n|0,g/n|0,b/n|0]);}};
 const D=i=>[d[i*4],d[i*4+1],d[i*4+2]];
 let bx=0,bn=0;for(let y=Math.max(0,sy0-26);y<sy0+2;y++)for(let x=0;x<W;x++){const i=y*W+x,c=D(i);if(d[i*4+3]>200&&beard(c)&&lum(...c)<150&&lum(...c)>45&&!shirt[i]){bx+=x;bn++;}}
 let xc=bn?Math.round(bx/bn):-1;
 if(xc<0){let s0=0,n0=0;const y=Math.min(W-1,sy0+12);for(let x=0;x<W;x++)if(shirt[y*W+x]){s0+=x;n0++;}xc=n0?Math.round(s0/n0):128;}
 // Fila de la línea del cuello: la fila justo sobre la ex polera en la columna central.
 let cb=-1;{let y=sy0;while(y<=sy1&&!shirt[y*W+xc])y++;if(y<=sy1)cb=y-1;}
 const neck=[];
 if(cb>0&&bn)for(let y=cb-3;y<=cb+1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(A(i)<=128||shirt[i]&&!seam[i]||near(i,1,transp))continue;
  const c=C(i);if(!seam[i]&&(lum(...c)>=200||skinO(i)&&lum(...c)>=150))continue;if(!near(i,2,j=>shirt[j]))continue;neck.push(i);}
 smooth(neck);for(const i of neck)shirt[i]=1;
 // Franja acanalada del cuello: se reemplaza por la textura del pecho 9 filas más abajo (o por la piel del cuello).
 let flat=0;
 if(cb>0){let L=xc,R=xc;const yr=cb-2,sk=x=>isSkin(...D(yr*W+x),d[(yr*W+x)*4+3]);
  if(sk(xc)){while(L>0&&sk(L-1))L--;while(R<W-1&&sk(R+1))R++;}
  const bodyAt=i=>shirt[i]||seam[i];
  const ref=x=>{let r=0,g=0,b=0,n=0;for(let y=cb+7;y<=cb+11;y++)for(let k=-1;k<=1;k++){const i=y*W+x+k;if(shirt[i]&&A(i)>200){const c=C(i);r+=c[0];g+=c[1];b+=c[2];n++;}}return n?[r/n,g/n,b/n]:null;};
  for(let y=cb-6;y<=cb+5;y++)for(let x=L-7;x<=R+7;x++){const i=y*W+x;if(!bodyAt(i)&&!(y>=cb-3&&lum(...C(i))<150&&near(i,2,bodyAt))||near(i,1,transp)||A(i)<=128)continue;const c0=D(i);if(isSkin(...c0,d[i*4+3])&&!shirt[i]&&lum(...c0)>=150)continue;
   let c=null;if(y<=cb-1){let r=0,g=0,b=0,n=0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const j=i+dy*W+dx;const q=D(j);if(d[j*4+3]>200&&isSkin(...q,255)&&lum(...q)>=150&&!shirt[j]){r+=q[0];g+=q[1];b+=q[2];n++;}}if(n)c=[r/n,g/n,b/n];}
   if(!c){const j=Math.min(W-1,y+9)*W+x;c=shirt[j]&&A(j)>200?C(j):ref(x);}if(!c)continue;put(i,c.map(v=>Math.round(v)));flat++;}}
 // Suavizado local de la unión cuello-pecho (borra la curva fina que dejaba el borde del cuello).
 if(cb>0){let L=xc,R=xc;const yr=cb-2,sk=x=>isSkin(...D(yr*W+x),d[(yr*W+x)*4+3]);if(sk(xc)){while(L>0&&sk(L-1))L--;while(R<W-1&&sk(R+1))R++;}
  const ok=i=>A(i)>200&&lum(...C(i))>=110&&!near(i,1,transp);const reg=[];
  for(let y=cb-4;y<=cb+3;y++)for(let x=L-8;x<=R+8;x++){const i=y*W+x;if(ok(i)&&(shirt[i]||lum(...D(i))>=110&&!beard(D(i))||isSkin(...D(i),255)))reg.push(i);}
  for(let pass=0;pass<2;pass++){const nv=reg.map(i=>{let r=0,g=0,b=0,n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const j=i+dy*W+dx;if(!ok(j))continue;const c=C(j);r+=c[0];g+=c[1];b+=c[2];n++;}return[r/n|0,g/n|0,b/n|0];});reg.forEach((i,k)=>put(i,nv[k]));}}
 // Sombra suave bajo la barba: el primer píxel de cuerpo de cada columna se oscurece un poco.
 for(let x=1;x<W-1;x++)for(let y=Math.max(1,sy0-6);y<=sy0+6;y++){const i=y*W+x;if(!shirt[i])continue;const u=C(i-W);if(A(i-W)>128&&!shirt[i-W]&&beard(u)){const c=C(i);put(i,c.map(v=>Math.round(v*.88)));}break;}
 // 3) Mangas: cada brazo descubierto (piel clara original bajo el cuello) se mide con su eje principal; la línea
 //    oscura que toca la ex polera en el extremo del brazo que mira al hombro es el borde de la manga.
 const lightSkin=i=>d[i*4+3]>200&&isSkin(...D(i),255)&&lum(...D(i))>=150&&!shirt[i];
 const vis=new Uint8Array(W*W),hem=[],arms=[];
 for(let s0=(cb+5)*W;s0<W*W;s0++){if(vis[s0]||!lightSkin(s0))continue;const comp=[],st=[s0];vis[s0]=1;
  while(st.length){const j=st.pop();comp.push(j);const x=j%W,y=j/W|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||X>=W||Y<=cb+4||Y>=W)continue;const k=Y*W+X;if(!vis[k]&&lightSkin(k)){vis[k]=1;st.push(k);}}}
  if(comp.length<60)continue;
  let mx=0,my=0;for(const j of comp){mx+=j%W;my+=j/W|0;}mx/=comp.length;my/=comp.length;
  let sxx=0,syy=0,sxy=0;for(const j of comp){const dx=j%W-mx,dy=(j/W|0)-my;sxx+=dx*dx;syy+=dy*dy;sxy+=dx*dy;}
  const ang=.5*Math.atan2(2*sxy,sxx-syy);let ax=Math.cos(ang),ay=Math.sin(ang);
  if(ax*(xc-mx)+ay*(sy0-my)<0){ax=-ax;ay=-ay;}
  let pmax=-1e9;for(const j of comp)pmax=Math.max(pmax,(j%W-mx)*ax+((j/W|0)-my)*ay);
  const set=new Set(comp);arms.push(comp.length);
  for(let y=cb+3;y<W-2;y++)for(let x=2;x<W-2;x++){const i=y*W+x;if(set.has(i)||A(i)<=128||near(i,1,transp)||lightSkin(i))continue;if(shirt[i]&&!seam[i])continue;
   const c=C(i);if(isJeans(...c,255)||(!seam[i]&&lum(...c)>=170))continue;
   // El borde de la manga cruza el brazo: la ex manga y el brazo quedan a lados opuestos a lo largo del eje.
   let ks=null,ss=null,dk=9,ds=9;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const j=i+dy*W+dx,r=dx*dx+dy*dy;if(set.has(j)&&r<dk){dk=r;ks=[dx,dy];}if(shirt[j]&&!seam[j]&&r<ds){ds=r;ss=[dx,dy];}}
   if(!ks||!ss)continue;const vx=ss[0]-ks[0],vy=ss[1]-ks[1],vl=Math.hypot(vx,vy);if(!vl)continue;
   if(Math.abs(vx*ax+vy*ay)/vl>=.7)hem.push(i);}}
 smooth(hem);
 if(hem.length){const hs=new Set(hem);
  // Distancia (en pasos) desde el borde de la manga, por la ex polera y por el brazo.
  const dist=new Int16Array(W*W).fill(-1);let fr=[...hem];for(const i of fr)dist[i]=0;
  for(let k=1;k<=9&&fr.length;k++){const nx=[];for(const i of fr){const x=i%W,y=i/W|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=(y+dy)*W+x+dx;if(dist[j]>=0||A(j)<=200)continue;if(shirt[j]||lightSkin(j)){dist[j]=k;nx.push(j);}}}fr=nx;}
  let a=[0,0,0],na=0,t=[0,0,0],nt=0;
  for(let i=0;i<W*W;i++){if(dist[i]<1||dist[i]>3)continue;const c=C(i);if(lightSkin(i)){a=a.map((v,k)=>v+c[k]);na++;}else if(shirt[i]){t=t.map((v,k)=>v+c[k]);nt++;}}
  if(na&&nt){const delta=[0,1,2].map(k=>a[k]/na-t[k]/nt);
   for(let i=0;i<W*W;i++){if(dist[i]<1||!shirt[i]||lightSkin(i))continue;const w=1-dist[i]/10;put(i,C(i).map((v,k)=>Math.max(0,Math.min(255,Math.round(v+delta[k]*w)))));}
   for(const i of hem)put(i,C(i).map((v,k)=>Math.max(0,Math.min(255,Math.round(v+delta[k]*.5)))));}}
 // Desenfoque final 3×3 sobre el borde y su vecindad inmediata, solo con tonos de piel claros.
 if(hem.length){const hs=new Set(hem),reg=new Set();for(const i of hem)for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const j=i+dy*W+dx;if(A(j)>200&&!near(j,1,transp)&&(hs.has(j)||shirt[j]||lightSkin(j)))reg.add(j);}
  const list=[...reg];for(let pass=0;pass<2;pass++){const nv=list.map(i=>{let r=0,g=0,b=0,n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const j=i+dy*W+dx;if(A(j)<=200||!(reg.has(j)||shirt[j]||lightSkin(j)))continue;const c=C(j);if(lum(...c)<140)continue;r+=c[0];g+=c[1];b+=c[2];n++;}return n?[r/n|0,g/n|0,b/n|0]:C(i);});list.forEach((i,k)=>put(i,nv[k]));}}
 for(const i of hem)shirt[i]=1;
 qaPulido={xc,cb,neck:neck.length,flat,arms,hem:hem.length};
}

/* Anatomía (7 de diciembre, a pedido: «aún el torso se ve como si fuera una polera color piel»).
 * 1) Se difumina el torso para borrar los pliegues de tela que quedaban de la polera.
 * 2) Sombreado cilíndrico hacia los costados, con sombras más cálidas (rojizas) que la luz.
 * 3) De frente o de tres cuartos: clavículas, contorno inferior de los pectorales, esternón, pezones y la «V» de la
 *    cadera hacia el cinturón. De lado: un pectoral, un pezón, la espalda en sombra y una línea de cadera.
 *    De espalda: columna y omóplatos. Todo se pinta solo sobre la ex polera, así los brazos no se tocan. */
const ANAT={pecho:.36,sombraPec:.8,sombraPec2:.9,clavicula:.9,costado:.15};
function anatomia(name,o,shirt,sy1,put){
 if(!qaPulido||qaPulido.cb<=0)return;
 const{xc,cb}=qaPulido,A=i=>o[i*4+3],C=i=>[o[i*4],o[i*4+1],o[i*4+2]];
 const body=(x,y)=>x>1&&y>1&&x<W-2&&y<W-2&&shirt[y*W+x]&&A(y*W+x)>200;
 const edge=i=>{const x=i%W,y=i/W|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(A((y+dy)*W+x+dx)<=128)return true;return false;};
 const span=y=>{let x=xc;if(!body(x,y)){x=-1;for(let k=1;k<14&&x<0;k++){if(body(xc+k,y))x=xc+k;else if(body(xc-k,y))x=xc-k;}if(x<0)return null;}let l=x,r=x;while(body(l-1,y))l--;while(body(r+1,y))r++;return[l,r];};
 // 1) Difuminado 5×5 (dos pasadas) solo dentro del torso; el contorno exterior no se toca.
 const reg=[];for(let i=0;i<W*W;i++)if(shirt[i]&&A(i)>200&&!edge(i))reg.push(i);
 const inReg=new Uint8Array(W*W);for(const i of reg)inReg[i]=1;
 for(let pass=0;pass<2;pass++){const nv=reg.map(i=>{let r=0,g=0,b=0,n=0;const x=i%W,y=i/W|0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const j=(y+dy)*W+x+dx;if(!inReg[j])continue;const c=C(j);r+=c[0];g+=c[1];b+=c[2];n++;}return[r/n|0,g/n|0,b/n|0];});reg.forEach((i,k)=>put(i,nv[k]));}
 // Mapa de factores de luz (1 = sin cambio); se aplica al final con sombras cálidas.
 const F=new Float32Array(W*W).fill(1);
 const mul=(x,y,f)=>{if(body(x,y))F[y*W+x]*=f;};
 const H=Math.max(20,sy1-cb),clamp=v=>Math.min(1,Math.max(0,v));
 const sp=span(cb+10);if(!sp)return;
 const nip=[];
 const line=(x0,y0,x1,y1,f,f2)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let k=0;k<=n;k++){const x=Math.round(x0+(x1-x0)*k/n),y=Math.round(y0+(y1-y0)*k/n);mul(x,y,f);if(f2)mul(x+(x1>x0?-1:1)*0,y+1,f2);}};
 if(BACK.has(name)){
  const mid=(sp[0]+sp[1])>>1,hw=(sp[1]-sp[0])/2;
  for(let y=cb+5;y<=sy1-3;y++){mul(mid,y,.92);mul(mid+1,y,.97);}
  for(const s of[-1,1]){const cx=mid+s*hw*.45,ry=H*.16,rx=hw*.3,cy=cb+H*.3;
   for(let y=cb;y<=sy1;y++)for(let x=sp[0];x<=sp[1];x++){const e=((x-cx)/rx)**2+((y-cy)/ry)**2;if(y>cy&&(x-cx)*s<rx*.2&&e>=1&&e<1.3)mul(x,y,e<1.15?.92:.96);}}
 }else if(SIDE.has(name)){
  const mid=(sp[0]+sp[1])/2,s=xc>=mid?1:-1,front=s>0?sp[1]:sp[0],Wd=sp[1]-sp[0];
  for(let y=cb;y<=sy1;y++){const r=span(y);if(!r)continue;for(let x=r[0];x<=r[1];x++){const u=s>0?(r[1]-x)/(r[1]-r[0]+1):(x-r[0])/(r[1]-r[0]+1);F[y*W+x]*=1-.16*clamp((u-.55)/.45)**1.4;}}
  const py=cb+Math.round(H*ANAT.pecho),rx=Wd*.32,ry=H*.19,pcx=front-s*Wd*.26,pcy=py-ry;
  for(let y=cb;y<=sy1;y++)for(let x=sp[0]-4;x<=sp[1]+4;x++){if((x-pcx)*s<-rx*.9)continue;const e=((x-pcx)/rx)**2+((y-pcy)/ry)**2;if(y>pcy&&e>=1&&e<1.4)mul(x,y,e<1.16?ANAT.sombraPec:ANAT.sombraPec2);}
  nip.push([front-s*4,py-3]);
  line(front-s*Math.round(Wd*.42),sy1-13,front-s*Math.round(Wd*.14),sy1-1,.88);
 }else{
  const dl=xc-sp[0],dr=sp[1]-xc;
  for(let y=cb;y<=sy1;y++){const r=span(y);if(!r)continue;for(let x=r[0];x<=r[1];x++){const u=x<xc?(xc-x)/(xc-r[0]+.5):(x-xc)/(r[1]-xc+.5);F[y*W+x]*=1-ANAT.costado*clamp((u-.62)/.38)**1.4;}}
  const py=cb+Math.round(H*ANAT.pecho);
  for(const s of[-1,1]){const dd=s<0?dl:dr;if(dd<8)continue;
   // Clavícula: sube un poco hacia el hombro; luz arriba y sombra abajo.
   for(let t=.2;t<=.82;t+=1/dd){const x=xc+s*Math.round(t*dd),y=cb+5-Math.round(t*2);mul(x,y,1.06);mul(x,y+1,ANAT.clavicula);}
   const rx=dd*.5,ry=H*.2,pcx=xc+s*dd*.5,pcy=py-ry;
   for(let y=cb;y<=sy1;y++)for(let x=Math.min(xc,xc+s*dd);x<=Math.max(xc,xc+s*dd);x++){const e=((x-pcx)/rx)**2+((y-pcy)/ry)**2;if(y>pcy&&e>=1&&e<1.4)mul(x,y,e<1.16?ANAT.sombraPec:ANAT.sombraPec2);else if(e<.8&&y<pcy)mul(x,y,1.04);}
   nip.push([Math.round(pcx+s*rx*.12),py-3]);
   line(xc+s*Math.round(dd*.66),sy1-13,xc+s*Math.round(dd*.24),sy1-1,.88);}
  for(let y=cb+8;y<=py+1;y++)mul(xc,y,.94);
 }
 // Se aplica la luz: en la sombra el azul y el verde bajan más que el rojo (piel cálida).
 for(let i=0;i<W*W;i++){const f=F[i];if(f===1||!shirt[i])continue;const c=C(i);
  put(i,f<1?[c[0]*f,c[1]*f**1.18,c[2]*f**1.35].map(v=>Math.round(v)):c.map(v=>Math.min(255,Math.round(v*f))));}
 // Pezones: 2×2, café rosado, solo si caen enteros dentro del torso.
 for(const[x,y]of nip){if(![[0,0],[1,0],[0,1],[1,1]].every(([a,b])=>body(x+a,y+b)&&!edge((y+b)*W+x+a)))continue;
  for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]]){const i=(y+b)*W+x+a,c=C(i),k=b===0?[.86,.7,.66]:[.78,.6,.56];put(i,c.map((v,q)=>Math.round(v*k[q])));}}
}

/* Adelgazar (7 de diciembre, a pedido: «Ruzio se ve un poco gordo, él no es así»).
 * Todo lo que está bajo el cuello se angosta horizontalmente (factor FLACO; FLACO_LADO en las vistas de lado, por la panza; centrado en el ancla x=128); la cabeza
 * no cambia, así la boca del lipsync sigue en su lugar. El factor sube de 1 a FLACO entre la línea del cuello y
 * 10 filas más abajo, de modo que los hombros quedan anchos y la cintura más fina. Muestreo por vecino más cercano. */
const FLACO=.88,FLACO_LADO=.84;
function adelgazar(o,cb,fl=FLACO){const out=Buffer.alloc(W*W*4),c=128;
 for(let y=0;y<W;y++){const t=Math.min(1,Math.max(0,(y-(cb-1))/10)),k=1+(fl-1)*t;
  for(let x=0;x<W;x++){const sx=Math.round(c+(x-c)/k);if(sx<0||sx>=W)continue;const i=(y*W+x)*4,j=(y*W+sx)*4;for(let q=0;q<4;q++)out[i+q]=o[j+q];}}
 return out;}

const pal=skinPalette(read(path.join(src,'frente.png')));
if(debug)fs.mkdirSync(debug,{recursive:true});
const done=new Map();
for(const n of[...base,...extra]){const d=read(path.join(src,n+'.png'));const o=adelgazar(sinPolera(n,d,pal).o,qaPulido&&qaPulido.cb>0?qaPulido.cb:100,SIDE.has(n)?FLACO_LADO:FLACO);write(o,path.join(dst,n+'.png'));done.set(n,o);if(debug)console.log(n,JSON.stringify(qaPulido));
 if(debug)write(o,path.join(debug,n+'.png'),'crop=200:170:28:36,scale=400:340:flags=neighbor');}
for(const m of mirrors)write(done.get(m.derivedFrom),path.join(dst,m.name+'.png'),'hflip');
// Láminas: 4 columnas × 6 filas en el orden del manifest; la reflejada usa los mismos cuadros espejados.
const grid=(files,out,vf)=>{const inputs=files.flatMap(f=>['-i',f]);const rows=[];let g='';
 for(let r=0;r<6;r++){g+=[0,1,2,3].map(c=>`[${r*4+c}]${vf?vf+',':''}format=rgba[c${r*4+c}]`).join(';')+';';g+=[0,1,2,3].map(c=>`[c${r*4+c}]`).join('')+`hstack=4[r${r}];`;rows.push(`[r${r}]`);}
 g+=rows.join('')+'vstack=6';execFileSync('ffmpeg',['-v','error','-y',...inputs,'-filter_complex',g,'-frames:v','1','-pix_fmt','rgba',out]);};
const files=base.map(n=>path.join(dst,n+'.png'));
grid(files,path.join(pack,'laminas/ruzio_urbano.png'));
grid(files,path.join(pack,'laminas/ruzio_urbano_reflejada.png'),'hflip');
console.log(JSON.stringify({base:base.length,extra,mirrors:mirrors.length}));

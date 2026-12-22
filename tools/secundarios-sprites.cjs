/* Dibuja a los personajes secundarios en el mismo estilo de los amigos (96 x 160, contorno oscuro, 3 o 4 tonos por material).
 * Los cuerpos parten de los sprites del juego (assets/<id>.png) con otra ropa; las cabezas se pintan aquí, píxel a píxel.
 * Salida: assets/secundarios/<id>.png. El recuadro visible y la boca de cada uno van en src/secundarios.js.
 * Uso: node tools/secundarios-sprites.cjs   (solo hace falta al cambiar un dibujo) */
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('./browser.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'assets','secundarios');
function pintar(bases){
 const W=96,H=160,INK='#07040a';
 const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),str=(r,g,b)=>'#'+[r,g,b].map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
 const lum=c=>{const[r,g,b]=hex(c);return r*.3+g*.59+b*.11;};
 class Capa{
  constructor(){this.p=new Array(W*H).fill(null);}
  at(x,y){return x<0||y<0||x>=W||y>=H?null:this.p[y*W+x];}
  set(x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<W&&y<H)this.p[y*W+x]=c;return this;}
  R(c,x,y,w,h){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)this.set(i,j,c);return this;}
  // Polígono relleno; con «solo» pinta nada más que sobre los colores indicados.
  P(c,pts,solo){for(let y=0;y<H;y++)for(let x=0;x<W;x++){let k=false;const px=x+.5,py=y+.5;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const[a,b]=pts[i],[d,e]=pts[j];if((b>py)!==(e>py)&&px<(d-a)*(py-b)/(e-b)+a)k=!k;}if(k&&(!solo||solo.includes(this.at(x,y))))this.set(x,y,c);}return this;}
  E(c,cx,cy,rx,ry,solo){for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<=1&&(!solo||solo.includes(this.at(x,y))))this.set(x,y,c);return this;}
  L(c,...pts){for(let k=0;k<pts.length-1;k++){const[a,b]=pts[k],[d,e]=pts[k+1],n=Math.max(Math.abs(d-a),Math.abs(e-b),1);for(let i=0;i<=n;i++)this.set(a+(d-a)*i/n,b+(e-b)*i/n,c);}return this;}
  D(c,s){for(const q of s.split(' ')){const[x,y]=q.split(',').map(Number);this.set(x,y,c);}return this;}
  borrar(f){for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=this.at(x,y);if(c&&f(x,y,c))this.set(x,y,null);}return this;}
  cambiar(f){for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=this.at(x,y);if(c){const n=f(x,y,c);if(n!==undefined)this.set(x,y,n);}}return this;}
  contorno(c=INK){const add=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!this.at(x,y)&&(this.at(x-1,y)||this.at(x+1,y)||this.at(x,y-1)||this.at(x,y+1)))add.push([x,y]);for(const[x,y]of add)this.set(x,y,c);return this;}
  sobre(o){for(let i=0;i<W*H;i++)if(o.p[i])this.p[i]=o.p[i];return this;}
  mover(dx,dy){const q=new Capa();for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=this.at(x,y);if(c)q.set(x+dx,y+dy,c);}return q;}
 }
 const base=id=>{const c=new Capa();c.p=[...bases[id]];return c;};
 // Cambia una tela por otra según su luminosidad: tramos [límite, color] de oscuro a claro.
 const tela=ramp=>c=>{const l=lum(c);for(const[lim,col]of ramp)if(l<=lim)return col;return ramp.at(-1)[1];};
 const esPiel=c=>{const[r,g,b]=hex(c);return r>150&&r-g>35&&g-b>18&&g>60;};
 // Ojo: párpado, blanco, iris y brillo. «m» mira al centro (1) o al otro lado (-1).
 const ojo=(q,x,y,m,iris='#2a1712',w=6)=>{q.R('#1a0d0c',x,y,w,1);q.R('#f6f2ea',x+(m>0?0:1),y+1,w-1,2);q.R(iris,x+2,y+1,2,2);q.set(x+2+(m>0?0:1),y+1,'#0c0608');q.set(x+(m>0?w-1:0),y+1,'#a45a3a');};
 const F={};
 // Remate común: quita píxeles sueltos, oscurece restos claros del borde y completa el contorno donde falte.
 const limpiar=q=>{const n4=(x,y)=>[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>q.at(x+a,y+b)),osc=c=>c&&lum(c)<16;
  const ver=new Uint8Array(W*H),grupos=[];for(let i=0;i<W*H;i++){if(!q.p[i]||ver[i])continue;const g=[i];ver[i]=1;for(let k=0;k<g.length;k++){const x=g[k]%W,y=g[k]/W|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,j=Y*W+X;if(X>=0&&Y>=0&&X<W&&Y<H&&q.p[j]&&!ver[j]){ver[j]=1;g.push(j);}}}grupos.push(g);}
  grupos.sort((a,b)=>b.length-a.length).slice(1).forEach(g=>g.forEach(i=>{q.p[i]=null;}));
  const add=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!q.at(x,y)&&n4(x,y).some(c=>c&&!osc(c)))add.push([x,y]);for(const[x,y]of add)q.set(x,y,INK);};
 const PIEL={a:'#fdbd88',b:'#fba970',c:'#e88a54',d:'#c4683c',e:'#8f4427'};

 // ---- Vecino Clandestino: unos 50 años, cara ancha, volumen ochentero, patillas canosas y camisa calipso abierta.
 F.vecino=()=>{
  const c=base('tobi'),S=tela([[22,INK],[70,'#123b48'],[150,'#1f5f6e'],[185,'#2f7f8c'],[205,'#3f98a3'],[228,'#46a3ad'],[256,'#d9e6dc']]),T=tela([[14,INK],[34,'#2b1d18'],[52,'#4a3327'],[80,'#6a4a37']]);
  c.borrar((x,y,k)=>y<42||(y<49&&x>34&&x<63&&!(hex(k)[1]>hex(k)[0]+6)));
  c.cambiar((x,y,k)=>{const[r,g]=hex(k);if(esPiel(k)&&y>94)return;if(y<97&&(g>=r-2||y<94))return S(k);if(y>=94&&y<141)return T(k);if(y>=141)return tela([[14,INK],[40,'#3a2216'],[70,'#6e4326'],[256,'#a06a3c']])(k);});
  // Escote abierto con polera interior y cadenita.
  c.P(PIEL.b,[[39,40],[57,40],[56,48],[49,60],[47,60],[41,48]]);c.P(PIEL.c,[[39,40],[57,40],[56,47],[40,47]]);c.P(PIEL.c,[[52,46],[57,44],[49,60],[48,60]]);
  c.L(PIEL.d,[45,52],[47,56]).L(PIEL.d,[50,52],[49,55]);c.D('#e6c25a','42,50 43,52 44,53 45,54 46,55 47,55 48,55 49,54 50,53 51,52 52,50').set(47,56,'#fff0b0');
  c.L(INK,[39,47],[48,61]).L(INK,[57,47],[49,61]);
  for(const s of [-1,1]){const x=v=>s<0?v:96-v;c.P('#4fb0b8',[[x(35),42],[x(39),41],[x(42),52],[x(38),56],[x(33),48]]);c.L(INK,[x(s<0?35:36),42],[x(s<0?32:33),48],[x(s<0?37:38),56],[x(s<0?41:42),52]);}
  const h=new Capa(),HA='#3a2a22',HB='#563d30',HC='#785742',HD='#9d7a5a';
  h.P(HA,[[30,36],[28,28],[27,19],[29,12],[34,7],[41,4],[50,3],[59,5],[65,9],[69,16],[69,25],[66,35]]);
  h.E(PIEL.b,31,28,3,5).E(PIEL.b,65,28,3,5).E(PIEL.d,31.5,28.5,1.4,3).E(PIEL.d,64.5,28.5,1.4,3);
  h.P(PIEL.b,[[34,16],[62,16],[63,31],[63,38],[59,44],[53,48],[43,48],[37,44],[33,38],[33,31]]);
  h.P(PIEL.c,[[60,18],[63,18],[63,38],[59,44],[53,48],[43,48],[38,44.5],[44,46],[52,45.5],[57,42],[60,36]]);
  h.P(PIEL.a,[[41,18],[54,18],[53,21],[42,21]]).E(PIEL.a,38,34,3,2.4).E(PIEL.a,57,34,2.6,2.2);
  // Volumen del pelo con mechones hacia un lado.
  h.P(HB,[[32,22],[30,15],[34,9],[42,5],[51,5],[60,7],[65,13],[66,22],[63,21],[60,16],[52,14],[45,17],[38,16],[35,21]]);
  for(const[a,b,d,e,k]of[[33,16,40,8,HC],[37,15,46,7,HC],[42,15,52,7,HC],[48,13,57,8,HC],[54,13,62,11,HC],[35,12,41,7,HD],[44,10,50,6,HD],[53,9,58,7,HD],[31,20,33,13,HC],[63,14,66,20,HC]])h.L(k,[a,b],[d,e]);
  for(const[a,b,d,e]of[[36,16,43,9],[40,16,48,9],[46,15,54,9],[52,13,60,10],[58,14,64,14]])h.L(HA,[a,b],[d,e]);
  h.P(HA,[[33,17],[36,17],[35,24],[33,24]]).P(HA,[[61,17],[63,17],[63,24],[62,24]]);
  h.R('#8b8078',33,23,2,9).R('#5c4d45',35,24,1,6).R('#8b8078',62,23,2,9).R('#5c4d45',61,24,1,6).D('#b9aea4','33,25 34,28 62,26 63,29');
  // Cejas, ojos con bolsas, nariz ancha y media sonrisa.
  h.P(HA,[[37,24],[40,23],[45,25],[45,26.5],[40,25.5],[37,26]]).P(HA,[[51,25],[56,23],[59,24],[59,26],[56,25.5],[51,26.5]]);ojo(h,38,27,1);ojo(h,52,27,-1);
  h.L(PIEL.c,[38,31],[43,31]).L(PIEL.c,[53,31],[58,31]);h.L(PIEL.c,[40,20],[55,20]);
  h.P(PIEL.c,[[49,27],[51,27],[53,35],[50,36]]).P(PIEL.a,[[47,28],[49,28],[49,34],[46,34]]);h.L(PIEL.e,[45,36],[46,36]).L(PIEL.e,[51,36],[52,36]).L(PIEL.d,[47,37],[50,37]);h.set(44,35,PIEL.d).set(53,35,PIEL.d);
  h.L(PIEL.d,[42,36],[40,40]).L(PIEL.d,[55,36],[57,40]);h.R('#6e2a1f',44,41,9,1).set(53,40,'#6e2a1f').set(43,41,PIEL.d);h.R('#c9785c',45,42,7,1);h.L(PIEL.d,[45,45],[52,45]);
  h.contorno();return{capa:c.sobre(h),boca:[48.5,42,7]};};

 // ---- La Vieja Califa: moño gris, lentes al borde de la nariz, chal y delantal de almacén.
 F.califa=()=>{
  const c=base('cote');c.borrar((x,y,k)=>y<45||(y<70&&(x<37||x>58)&&lum(k)<44&&hex(k)[0]<60&&!(x<28||x>70)));
  const S=tela([[14,INK],[40,'#26302b'],[62,'#3c4a42'],[80,'#54655a'],[256,'#64776a']]);
  c.cambiar((x,y,k)=>{if(esPiel(k)&&y>74)return;if(y<98&&hex(k)[0]>hex(k)[1]*1.9)return S(k);if(y<98)return lum(k)>200?'#e9e2c9':INK;return tela([[16,INK],[30,'#2b2530'],[256,'#453c4a']])(k);});
  // Falda larga, medias y zapatos cómodos.
  c.P('#4a3f52',[[28,92],[68,92],[72,130],[70,134],[26,134],[24,130]]);c.P('#372e3e',[[28,92],[33,92],[30,134],[26,134],[24,130]]);c.P('#372e3e',[[64,92],[68,92],[72,130],[70,134],[64,134]]);for(const x of[37,46,55])c.L('#372e3e',[x,100],[x-1,133]);
  c.R(null,20,135,56,25);for(const x of[35,51]){c.R('#b98a6c',x,135,9,8);c.R('#96694f',x,135,2,8);c.P('#5c3a2a',[[x-3,146],[x,142],[x+9,142],[x+11,146],[x+11,150],[x-3,150]]);c.L('#8a5b40',[x,143],[x+7,143]);c.R('#2c1a14',x-3,150,14,1);}
  // Delantal con bolsillo, pechera y tiras.
  c.P('#d8cba6',[[37,62],[59,62],[61,80],[66,98],[66,122],[30,122],[30,98],[35,80]]);c.P('#b9a87f',[[61,82],[66,98],[66,122],[61,122]]);c.P('#b9a87f',[[30,119],[66,119],[66,122],[30,122]]);c.P('#c8b98f',[[30,82],[66,82],[65,85],[31,85]]);
  c.R('#c8b98f',39,96,18,13).R('#a08d63',39,96,18,1).L('#a08d63',[39,96],[39,108],[57,108],[57,96]).L('#a08d63',[48,97],[48,108]);for(const[x,y]of[[35,68],[52,72],[43,78],[34,92],[62,104],[35,112],[58,115],[46,115]])c.D('#b5574a',`${x},${y} ${x+1},${y+1} ${x+1},${y-1} ${x+2},${y}`).set(x+1,y,'#efd07a');
  c.L('#8d7a52',[30,86],[30,122],[66,122],[66,86]);
  // Chal tejido sobre los hombros.
  const chal=[[36,44],[60,44],[68,50],[75,60],[74,67],[62,69],[50,76],[46,76],[34,69],[22,67],[21,60],[28,50]];c.P(INK,chal.map(([x,y])=>[x+(x<48?-1:1),y+(y>60?1:0)]));c.P('#7c5a78',chal);c.P('#5f4360',[[60,44],[68,50],[75,60],[74,67],[62,69],[66,60]],['#7c5a78']);for(let y=48;y<76;y+=4)for(let x=20+(y/4%2)*2;x<76;x+=4)if(['#7c5a78','#5f4360'].includes(c.at(x,y))){c.set(x,y,'#9d7898');c.set(x+1,y+1,'#4d3550');}
  c.P('#e9dfce',[[41,44],[55,44],[48,56]]).P('#d59a78',[[42,42],[54,42],[53,47],[48,51],[43,47]]);c.R('#e6c25a',46,57,4,4).set(47,58,'#fff0b0').L(INK,[40,46],[47,57]).L(INK,[56,46],[50,57]);
  const h=new Capa(),A='#8e8a88',B='#b4b0ac',C='#d6d2cc',D='#67625f',Q={a:'#f3bf98',b:'#e3a57c',c:'#c98660',d:'#a5633f',e:'#7a4129'};
  h.E(A,48,7,9,6).E(B,47,6,7,4).L(C,[42,5],[47,3],[52,5]).L(D,[42,9],[47,7],[54,9]);h.L('#7a3d35',[37,8],[41,9]).L('#7a3d35',[55,5],[60,3]);
  h.P(A,[[31,34],[29,25],[31,16],[37,11],[48,9],[59,11],[65,16],[67,25],[65,34]]);
  h.E(Q.b,32,29,2.6,4.4).E(Q.b,64,29,2.6,4.4).set(32,34,'#e6c25a').set(63,34,'#e6c25a').set(32,35,'#fff0b0').set(63,35,'#fff0b0');
  h.P(Q.b,[[35,18],[61,18],[62,32],[60,39],[55,45],[51,47],[45,47],[41,45],[36,39],[34,32]]);h.P(Q.c,[[59,20],[62,20],[62,32],[60,39],[55,45],[51,47],[45,47],[42,45.5],[51,44],[56,39],[59,32]]);h.E(Q.a,39,34,2.6,2.2).E(Q.a,56,34,2.4,2);
  // Pelo tirante hacia el moño, partido al medio.
  h.P(B,[[33,26],[32,19],[37,13],[47,11],[47,14],[40,18],[36,22],[35,27]]).P(B,[[63,26],[64,19],[59,13],[49,11],[49,14],[56,18],[60,22],[61,27]]);
  for(const s of[-1,1])for(const[a,b,d,e,k]of[[34,21,45,12,C],[35,23,46,14,A],[33,25,41,14,D],[37,19,47,12,C]])h.L(k,[s<0?a:96-a,b],[s<0?d:96-d,e]);
  // Arrugas, cejas finas, lentes redondos y mirada pilla.
  h.L(Q.c,[42,21],[54,21]).L(Q.c,[44,23],[52,23]);h.L(D,[38,25],[41,24],[44,25]).L(D,[52,25],[55,24],[58,25]);
  ojo(h,39,27,1,'#4b3a2a',5);ojo(h,52,27,-1,'#4b3a2a',5);for(const x of[37,50]){h.L('#b8923c',[x+1,26],[x+7,26]).L('#b8923c',[x,27],[x,31]).L('#b8923c',[x+8,27],[x+8,31]).L('#b8923c',[x+1,32],[x+7,32]);}h.L('#b8923c',[46,29],[49,29]);h.D('#f4e6b0','38,27 51,27');
  h.L(Q.d,[34,30],[36,31]).L(Q.d,[60,31],[62,30]);h.P(Q.c,[[48,29],[50,30],[51,35],[48,36]]).L(Q.a,[46,31],[46,34]).L(Q.e,[45,36],[46,36]).L(Q.e,[50,36],[51,36]).L(Q.d,[47,37],[49,37]);
  h.L(Q.d,[42,36],[40,39],[41,42]).L(Q.d,[55,36],[57,39],[56,42]);h.R('#8c3a3a',44,40,9,1).set(43,39,'#8c3a3a').set(53,39,'#8c3a3a').R('#c06a60',45,41,7,1);h.L(Q.d,[46,44],[51,44]).D(Q.d,'44,42 53,42 48,42');h.D('#6b3a28','54,37');
  h.contorno();return{capa:c.sobre(h).mover(0,4),boca:[48.5,45,7]};};

 // ---- Repartidor: jockey y mangas moradas, polera blanca con racimo de uvas.
 F.repartidor=()=>{
  const c=base('pulga');c.borrar((x,y,k)=>y<46||(y<49&&x>36&&x<58&&lum(k)<60));
  const B=tela([[14,INK],[22,'#8f8aa0'],[34,'#c3c0cc'],[45,'#ecebee'],[256,'#fbfaf8']]),M=tela([[14,INK],[22,'#3a1c46'],[34,'#54296a'],[45,'#74408e'],[256,'#8a54a5']]);
  c.cambiar((x,y,k)=>{if(esPiel(k)&&(y>69||y<52))return;const dentro=x>32&&x<62;if(y<92)return(dentro||y<53&&x>30&&x<64?B:M)(k);if(y<141)return tela([[16,INK],[50,'#1c2740'],[80,'#2c3d62'],[256,'#3b5180']])(k);return tela([[14,INK],[70,'#6b6775'],[130,'#c9c6cf'],[256,'#f4f2f0']])(k);});
  c.R('#fba970',40,40,16,9).R('#d07346',40,40,16,5).P('#fba970',[[41,48],[55,48],[52,51],[44,51]]);c.L('#74408e',[39,49],[43,52],[52,52],[57,49]).L('#54296a',[43,53],[52,53]);
  // Racimo de uvas del uniforme y banano cruzado.
  for(const[x,y]of[[43,64],[47,64],[51,64],[45,67],[49,67],[47,70]]){c.R('#5a2d73',x-1,y-1,3,3).set(x,y-1,'#a873c4').set(x-1,y-1,'#8a54a5');}c.L('#4b7a35',[48,62],[48,60]).P('#69a04a',[[49,60],[54,58],[53,62],[49,62]]);
  c.R('#1d1a26',58,86,9,10).R('#3a3548',59,87,7,8).R('#c8a24a',61,90,3,2);
  const h=new Capa(),Q=PIEL;
  h.E(Q.b,32,29,2.8,4.5).E(Q.b,64,29,2.8,4.5).E(Q.d,32.5,29.5,1.3,2.6).E(Q.d,63.5,29.5,1.3,2.6);
  h.P('#2a1c18',[[33,17],[63,17],[63,29],[61,30],[35,30],[33,29]]);h.P(Q.b,[[36,19],[60,19],[61,33],[58,41],[53,46],[43,46],[38,41],[35,33]]);h.P(Q.c,[[58,20],[60,20],[61,33],[58,41],[53,46],[43,46],[40,43],[50,44],[55,40],[58,33]]);h.E(Q.a,39,35,2.4,2).E(Q.a,56,35,2.2,1.8);
  h.P('#2a1c18',[[33,18],[37,18],[36,27],[34,29]]).P('#2a1c18',[[59,18],[63,18],[62,29],[60,27]]);
  // Jockey con visera y racimo.
  h.P('#74408e',[[32,20],[32,13],[36,8],[43,5],[53,5],[60,8],[64,13],[64,20]]);h.P('#54296a',[[58,7],[64,13],[64,20],[59,20]]);h.P('#8a54a5',[[36,11],[41,7],[47,6],[45,9],[39,13]]);h.L('#54296a',[48,5],[48,12]).L('#54296a',[38,8],[36,18]);h.R('#fbfaf8',42,9,12,8).D('#74408e','42,9 53,9 42,16 53,16');for(const[x,y]of[[45,12],[47,12],[49,12],[46,14],[48,14],[47,15]])h.R('#5a2d73',x,y,2,1);h.L('#69a04a',[48,10],[50,10]);
  h.P('#54296a',[[30,19],[66,19],[68,23],[62,22],[48,21],[34,22],[28,23]]);h.L('#8a54a5',[31,19],[65,19]);h.L('#3a1c46',[33,22],[63,22]);
  h.P(Q.d,[[36,23],[60,23],[60,24],[36,24]]);h.R('#2a1c18',38,26,7,1).R('#2a1c18',51,26,7,1).D('#2a1c18','39,25 40,25 55,25 56,25');ojo(h,39,28,1);ojo(h,51,28,-1);
  h.P(Q.c,[[48,29],[50,30],[51,35],[48,36]]).L(Q.a,[47,30],[47,34]).L(Q.e,[45,36],[46,36]).L(Q.e,[50,36],[51,36]);
  // Bigote incipiente y sonrisa de «firme aquí».
  h.L('#a8623e',[44,38],[52,38]).D('#6e4030','45,38 47,38 49,38 51,38');h.R('#5c1f1a',43,40,11,3).R('#fbfaf5',44,40,9,2).D(Q.b,'43,42 53,42');h.L(Q.d,[42,37],[41,40]).L(Q.d,[54,37],[55,40]);h.D('#6e4030','47,45 48,45 49,45 48,44');
  h.contorno();return{capa:c.sobre(h),boca:[48.5,41,8]};};

 // ---- Conductor elegante: terno oscuro, lentes de sol y peinado a la gomina.
 F.elegante=()=>{
  const c=base('marcelo');c.borrar((x,y,k)=>y<42||(y<48&&x>36&&x<60&&hex(k)[2]<hex(k)[0]+20));
  const T=tela([[14,INK],[60,'#15161d'],[125,'#1f212b'],[175,'#2b2e3b'],[205,'#363a4a'],[256,'#41465a']]);
  c.cambiar((x,y,k)=>{if(esPiel(k)&&y>90)return;const[r,,b]=hex(k);if(x>69&&y>48&&y<84&&lum(k)>235)return INK;if(y<98&&b>r+25)return T(k);if(y>=84&&y<142)return tela([[14,INK],[45,'#15161d'],[62,'#1f212b'],[256,'#2b2e3b']])(k);});
  c.R('#e6e9f0',18,94,8,3).R('#e6e9f0',71,94,8,3);
  // Chaqueta: solapas, camisa, corbata, pañuelo y botones.
  c.P('#2b2e3b',[[29,84],[68,84],[69,104],[52,107],[48,98],[45,107],[28,104]]);c.L(INK,[28,104],[45,107],[48,96]).L(INK,[69,104],[52,107]);c.P('#f3f4f8',[[38,42],[58,42],[56,50],[49,82],[47,82],[40,50]]);c.P('#c5cad8',[[53,46],[58,44],[49,82],[48,82]]);
  c.P('#7d1f2d',[[45,47],[51,47],[50,51],[52,70],[48,79],[45,70],[46,51]]);c.P('#54121d',[[49,51],[51,55],[52,70],[48,79]]);c.L('#a83446',[46,56],[50,60]).L('#a83446',[46,64],[51,68]);c.L('#e6c25a',[46,62],[50,62]);
  for(const s of[-1,1]){const x=v=>s<0?v:96.5-v;c.P('#41465a',[[x(38),43],[x(33),50],[x(34),60],[x(38),61],[x(37),64],[x(47),86],[x(47),80],[x(41),52]]);c.L(INK,[x(33),50],[x(34),60],[x(38),61],[x(37),64],[x(47),86]).L(INK,[x(39),44],[x(41),54],[x(47),82]);}
  c.L(INK,[48,86],[48,98]);c.D('#8c91a6','50,88 51,88 50,89 51,89 50,94 51,94 50,95 51,95');c.P('#f3f4f8',[[58,62],[66,61],[65,58],[63,60],[61,57],[59,60]]);c.L(INK,[57,63],[66,62]);c.L('#15161d',[31,92],[39,93]).L('#15161d',[58,93],[66,92]);
  const h=new Capa(),Q={a:'#f7bd92',b:'#e9a274',c:'#cf8054',d:'#a65c38',e:'#743a22'},P0='#120f12',P1='#241f24',P2='#4a434c';
  h.E(Q.b,32.5,28,2.6,4.4).E(Q.b,63.5,28,2.6,4.4).E(Q.d,33,28.5,1.2,2.6).E(Q.d,63,28.5,1.2,2.6);
  h.P(P0,[[33,28],[32,18],[34,12],[40,8],[49,6],[58,8],[63,13],[64,19],[63,28]]);h.P(Q.b,[[36,16],[60,16],[61,32],[59,40],[53,46],[43,46],[37,40],[35,32]]);h.P(Q.c,[[58,18],[60,18],[61,32],[59,40],[53,46],[43,46],[40,43],[50,44],[56,39],[58,32]]);h.E(Q.a,48,19,6,1.6);
  h.P(P1,[[34,20],[34,14],[40,10],[50,8],[59,10],[62,15],[62,20],[58,16],[48,14],[38,16],[35,22]]);for(const[a,b,d,e]of[[37,15,44,10],[42,14,50,9],[48,13,55,10],[54,13,59,12]])h.L(P2,[a,b],[d,e]);h.R(P0,34,20,2,8).R(P0,61,20,2,8);
  // Lentes de sol con reflejo, mandíbula marcada y barba al ras.
  h.L(P0,[38,24],[44,23]).L(P0,[52,23],[58,24]);h.R('#0a0a0f',35,25,27,2);h.P('#0a0a0f',[[36,25],[47,25],[46,31],[44,32],[39,32],[37,30]]).P('#0a0a0f',[[50,25],[61,25],[60,30],[58,32],[53,32],[51,31]]);h.L('#5f7f9c',[39,27],[41,27]).L('#33485c',[39,28],[42,30]).L('#5f7f9c',[53,27],[55,27]).L('#33485c',[53,28],[56,30]);
  h.P(Q.c,[[48,30],[50,31],[51,35],[48,36]]).L(Q.a,[47,31],[47,34]).L(Q.e,[45,36],[46,36]).L(Q.e,[50,36],[51,36]).L(Q.d,[47,37],[49,37]);h.L('#5b2a22',[44,40],[52,40]).set(53,39,'#5b2a22').L('#c07a5c',[46,41],[51,41]);
  for(let y=36;y<46;y++)for(let x=35;x<62;x++)if((x+y)%2&&[Q.b,Q.c].includes(h.at(x,y))&&(y>42||x<39||x>57))h.set(x,y,'#a9704f');h.L(Q.d,[47,44],[50,44]);
  h.contorno();return{capa:c.sobre(h),boca:[48.5,40,7]};};

 // ---- Don Mario: unos 60 años, melena ondulada canosa, barba gris, polera sin mangas, short rojo y zapatillas blancas.
 F.mario=()=>{
  const c=base('ruzio'),Q={a:'#e0a981',b:'#cd9068',c:'#ad704b',d:'#875034',e:'#5e3421'},K=tela([[16,INK],[110,Q.d],[165,Q.c],[190,Q.b],[256,Q.a]]);
  c.borrar((x,y)=>y<46);
  c.cambiar((x,y,k)=>{if(y<94&&hex(k)[0]>150)return K(k);if(y>=69&&(x<27||x>69)&&y<112)return lum(k)<16?INK:hex(k)[0]>100?K(k):'#7b4a2c';if(y<98){const v=lum(k);return v<8?INK:v<20?'#5f6469':v<30?'#8b9197':v<37?'#9ba1a7':'#a9afb5';}});
  // Torso sin mangas: se pinta la polera de nuevo, con los hombros y brazos al aire.
  c.P(Q.b,[[36,47],[24,50],[19,56],[15,68],[14,80],[25,80],[28,72],[29,60],[33,50]]);c.P(Q.b,[[60,47],[72,50],[77,56],[81,68],[82,80],[71,80],[68,72],[67,60],[63,50]]);
  c.P(Q.a,[[25,52],[21,57],[18,67],[20,68],[24,58]]).P(Q.c,[[28,58],[29,60],[28,72],[25,80],[24,80],[26,70]]).P(Q.c,[[78,60],[81,68],[82,80],[79,80],[79,70]]).P(Q.c,[[67,60],[70,62],[72,76],[71,80],[68,72]]);
  c.L(INK,[35,47],[24,50],[18,56],[14,68],[13,79]).L(INK,[61,47],[72,50],[78,56],[82,68],[82,79]);
  const G='#979da3',GO='#777d84',GC='#b0b6bb';c.P(G,[[34,47],[40,47],[43,53],[53,53],[56,47],[62,47],[64,58],[69,70],[71,86],[70,97],[27,97],[25,86],[28,70],[32,58]]);c.P(GO,[[34,47],[36,47],[34,60],[31,72],[30,97],[27,97],[25,86],[28,70],[32,58]]).P(GO,[[66,64],[69,70],[71,86],[70,97],[66,97]]).P(GC,[[42,60],[50,58],[56,62],[52,64],[45,65]]);
  c.L(GO,[36,76],[44,80]).L(GO,[60,74],[53,79]).L(GO,[34,88],[45,91],[60,89]).L(GO,[38,66],[42,69]);c.L(INK,[33,48],[31,60],[27,72],[25,86],[26,97]).L(INK,[63,48],[65,58],[69,71],[71,86],[70,97]);c.L(GO,[40,48],[43,54],[53,54],[56,48]);c.L('#5f6469',[27,97],[70,97]);
  c.P(Q.c,[[40,44],[56,44],[55,49],[52,52],[44,52],[41,49]]).P(Q.b,[[43,50],[53,50],[52,53],[44,53]]);
  // Short rojo, piernas, calcetines y zapatillas.
  c.R(null,20,112,60,48);c.cambiar((x,y,k)=>y>=98&&y<112&&x>=27&&x<=70&&!esPiel(k)?tela([[14,INK],[34,'#8f1c25'],[52,'#b62a33'],[256,'#d13a42']])(k):undefined);
  c.P('#c8323a',[[27,98],[70,98],[72,121],[52,121],[49,110],[46,121],[25,121]]).P('#96202a',[[27,98],[31,98],[29,121],[25,121]]).P('#96202a',[[67,98],[70,98],[72,121],[67,121]]).L('#dc4a50',[37,103],[34,115]).L('#dc4a50',[38,104],[35,116]).L('#96202a',[49,98],[49,110]).L('#96202a',[27,119],[46,119]).L('#96202a',[52,119],[71,119]);c.L('#f3efe6',[47,98],[46,104]).L('#f3efe6',[51,98],[52,103]);
  c.L(INK,[27,98],[24,121],[46,121],[49,111],[52,121],[72,121],[70,98]);
  for(const[x,s]of[[29,-1],[55,1]]){c.P(Q.b,[[x,122],[x+13,122],[x+12,132],[x+11,140],[x+2,140],[x+1,132]]);c.P(Q.c,s<0?[[x,122],[x+3,122],[x+4,140],[x+2,140],[x+1,132]]:[[x+10,122],[x+13,122],[x+12,132],[x+11,140],[x+9,140]]);c.L(Q.c,[x+4,126],[x+8,127]).D(Q.d,`${x+5},131 ${x+8},134 ${x+4},136`).E(Q.a,x+6.5,133,2,3);
   c.L(INK,[x-1,122],[x,132],[x+1,141]).L(INK,[x+13,122],[x+12,132],[x+11,141]);c.R('#f0ede6',x+2,138,9,4).L('#c8323a',[x+2,139],[x+10,139]);
   const z=s<0?[[x-6,147],[x-2,143],[x+3,141],[x+11,141],[x+13,150],[x-6,150]]:[[x,150],[x+2,141],[x+10,141],[x+15,143],[x+19,147],[x+19,150]];c.P('#f4f2ee',z).P('#c9c5bf',s<0?[[x-6,148],[x+13,148],[x+13,150],[x-6,150]]:[[x,148],[x+19,148],[x+19,150],[x,150]]);c.L('#9aa0a8',[x+(s<0?0:6),143],[x+(s<0?4:10),145]).L('#9aa0a8',[x+(s<0?2:4),145],[x+(s<0?6:8),146]);}
  const pies=new Capa();for(let y=121;y<160;y++)for(let x=0;x<W;x++){const k=c.at(x,y);if(k)pies.set(x,y,k);}c.sobre(pies.contorno());
  const h=new Capa(),A='#3f352f',B='#5f524a',C='#8d837b',D='#bdb6ae',b0='#45423f',b1='#64605b',b2='#8f8b86';
  // Melena: masa ondulada que cae hasta los hombros.
  h.P(A,[[48,5],[39,6],[32,11],[28,19],[28,28],[25,35],[26,43],[23,51],[25,60],[30,64],[35,60],[37,50],[59,50],[61,60],[66,64],[71,60],[73,51],[70,43],[71,35],[68,28],[68,19],[64,11],[57,6]]);
  h.P(Q.b,[[36,16],[60,16],[61,32],[58,42],[48,48],[38,42],[35,32]]).P(Q.c,[[57,17],[60,17],[61,32],[59,38],[57,34]]).E(Q.a,48,19,6,2).E(Q.a,40,32,2,1.6).E(Q.a,55,32,1.8,1.5);
  h.P(A,[[48,9],[40,10],[34,16],[33,30],[36,32],[37,23],[41,17],[48,13],[55,17],[59,23],[60,32],[63,30],[62,16],[56,10]]);
  const onda=(x,y0,y1,k,f,a=1.6)=>{for(let y=y0;y<=y1;y++){const xx=Math.round(x+Math.sin(y*.42+f)*a);if([A,B,C,D].includes(h.at(xx,y)))h.set(xx,y,k);}};
  for(const[x,y0,y1,k,f]of[[30,18,60,C,0],[32,14,62,B,1],[34,12,58,D,2],[28,28,58,B,2.6],[26,38,56,C,1.4],[36,46,56,B,.5],[66,18,60,C,.6],[64,14,62,B,1.8],[62,12,58,D,2.8],[68,28,58,B,0],[70,38,56,C,2.2],[60,46,56,B,1.1]])onda(x,y0,y1,k,f);
  h.L(C,[47,7],[39,10],[34,16]).L(B,[46,9],[39,13],[36,19]).L(D,[44,7],[37,10]).L(C,[49,7],[57,10],[62,16]).L(B,[50,9],[57,13],[60,19]).L(D,[53,7],[59,11]).L('#2a231f',[48,6],[48,13]);
  h.L(Q.c,[42,20],[54,20]).L(Q.c,[43,22],[53,22]);h.P(b0,[[38,25],[44,24],[45,26],[38,27]]).P(b0,[[52,24],[58,25],[58,27],[51,26]]);h.D(b2,'40,25 43,25 54,25 57,26');ojo(h,39,27,1);ojo(h,52,27,-1);h.L(Q.d,[36,29],[37,31]).L(Q.d,[59,31],[60,29]).L(Q.c,[39,31],[44,31]).L(Q.c,[52,31],[57,31]);
  h.P(Q.c,[[48,28],[50,29],[52,34],[48,35]]).L(Q.a,[47,29],[47,33]).L(Q.e,[45,35],[46,35]).L(Q.e,[51,35],[52,35]);
  h.P(b1,[[35,32],[38,35],[43,36],[48,35],[53,36],[58,35],[61,32],[61,42],[57,49],[51,54],[45,54],[39,49],[35,42]]);h.P(b0,[[57,40],[61,36],[61,42],[57,49],[51,54],[47,54],[54,47]]);h.P(b0,[[41,38],[46,36.5],[51,36.5],[56,38],[55,40],[42,40]]);
  for(let y=36;y<54;y+=2)for(let x=35+(y%4?1:3);x<61;x+=4)if([b0,b1].includes(h.at(x,y))){h.set(x,y,(x*7+y*3)%5<2?'#aaa59f':b2);h.set(x,y+1,b2);}
  h.R('#5a231c',45,41,8,2).R('#b0644c',45,43,8,1);
  h.contorno();return{capa:c.sobre(h),boca:[48.5,42,7]};};

 const res={};for(const id in F){const{capa,boca}=F[id]();limpiar(capa);let x0=W,y0=H,x1=0,y1=0;const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),im=g.createImageData(W,H),cols=new Set();capa.p.forEach((c,i)=>{if(!c)return;const x=i%W,y=i/W|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);cols.add(c);const[r,q,b]=hex(c);im.data.set([r,q,b,255],i*4);});g.putImageData(im,0,0);res[id]={png:cv.toDataURL().split(',')[1],boca,recuadro:{x:x0,y:y0,w:x1-x0+1,h:y1-y0+1},colores:cols.size};}
 return res;
}
(async()=>{const b=await chromium.launch();try{const p=await b.newPage();
 const png={};for(const id of['marcelo','ruzio','pulga','tobi','cote'])png[id]='data:image/png;base64,'+fs.readFileSync(path.join(root,'assets',id+'.png')).toString('base64');
 const bases=await p.evaluate(async png=>{const r={};for(const id in png){const i=new Image();i.src=png[id];await i.decode();const c=document.createElement('canvas');c.width=96;c.height=160;const g=c.getContext('2d');g.drawImage(i,0,0);const d=g.getImageData(0,0,96,160).data;r[id]=[];for(let k=0;k<d.length;k+=4)r[id].push(d[k+3]>99?'#'+[d[k],d[k+1],d[k+2]].map(v=>v.toString(16).padStart(2,'0')).join(''):null);}return r;},png);
 const res=await p.evaluate(`(${pintar})(${JSON.stringify(bases)})`);fs.mkdirSync(out,{recursive:true});
 for(const id in res){fs.writeFileSync(path.join(out,id+'.png'),Buffer.from(res[id].png,'base64'));console.log(id,JSON.stringify(res[id].recuadro),res[id].colores+' colores');}
 // El enmascarado y el invitado usan el arte que ya existía en ../personajes_16bit_detallados: si está, se vuelve a exportar limpio.
 const arte=path.resolve(root,'..','personajes_16bit_detallados','Negroni','nativos_128x224');
 for(const[id,f]of[['enmascarado','anonimo'],['invitado','capucha']]){const file=path.join(arte,'Negroni_'+f+'_128x224.png');if(!fs.existsSync(file))continue;
  const u=await p.evaluate(async u=>{const i=new Image();i.src=u;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);return c.toDataURL();},'data:image/png;base64,'+fs.readFileSync(file).toString('base64'));fs.writeFileSync(path.join(out,id+'.png'),Buffer.from(u.split(',')[1],'base64'));}
 // Los recuadros y bocas de cada uno se copian en src/secundarios.js; aquí se avisa si dejaron de calzar.
 const src=fs.readFileSync(path.join(root,'src','secundarios.js'),'utf8');for(const id in res){const{x,y,w,h}=res[id].recuadro,linea=`${id}:{b:{x:${x},y:${y},w:${w},h:${h}},boca:[${res[id].boca}]`;if(!src.includes(linea))console.log('Actualizar src/secundarios.js: '+linea);}
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});

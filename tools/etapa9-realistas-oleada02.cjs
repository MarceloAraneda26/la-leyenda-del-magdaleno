/* Empaqueta y revisa referencias fotográficas; no retoca los PNG generados. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {pathToFileURL}=require('node:url'),{chromium}=require('./browser.cjs');
const root=path.resolve(__dirname,'../prototipo/etapa9-realistas-v1/marcelo');
const wave=path.join(root,'oleada-02');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
const save=(p,d)=>fs.writeFileSync(p,JSON.stringify(d,null,2)+'\n');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').toUpperCase();
const css=`*{box-sizing:border-box}body{margin:0;background:#101a28;color:#edf3fa;font:16px system-ui,sans-serif}main{max-width:1420px;margin:auto;padding:28px 22px}h1{font-size:clamp(29px,4vw,45px);margin:9px 0 14px}h2{margin:36px 0 15px;font-size:24px}p{line-height:1.65;color:#c5d3e2;max-width:1000px}.kicker{color:#8be4ce;font-size:12px;font-weight:800;letter-spacing:2px}nav{display:flex;flex-wrap:wrap;gap:12px;margin:24px 0}a{color:#9de7d6}nav a{padding:11px 15px;border:1px solid #48617b;border-radius:9px;text-decoration:none}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}.compare{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;max-width:850px}figure{margin:0;background:#1b2a40;border:1px solid #3b4e66;border-radius:12px;overflow:hidden}figure img{width:100%;aspect-ratio:2/3;display:block;object-fit:contain;background:#dce3e8}.compare img{aspect-ratio:1/1}figcaption{padding:13px;line-height:1.5;font-size:14px}figcaption strong{display:block;color:#fff}.small{font-size:13px}footer{margin-top:32px;border-top:1px solid #3b4e66;padding-top:15px}@media(max-width:1000px){.grid{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-width:650px){main{padding:23px 13px}.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.compare{grid-template-columns:1fr}figcaption{padding:10px;font-size:12px}nav a{flex:1 1 42%;text-align:center}}`;
function card(i){return `<figure><a href="${esc(i.file)}" target="_blank" rel="noopener"><img src="${esc(i.file)}" alt="Marcelo: ${esc(i.title)}"></a><figcaption><strong>${esc(i.title)}</strong>${i.crop==='medio_cuerpo'?'Plano medio':'Pose individual'} · <a href="${esc(i.file)}" download>PNG original</a>${/perfil/.test(i.id)?'<br>Ángulo generado a partir de las referencias disponibles.':''}</figcaption></figure>`;}
function gallery(items,combined){
 const back=combined?'':'<a href="../index.html">Las dos oleadas</a>';
 const ref=combined?'oleada-01/referencias/marcelo_cara.jpg':'referencias/marcelo_cara.jpg';
 const base=combined?'oleada-01/01_rostro_base.png':'../oleada-01/01_rostro_base.png';
 return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Marcelo · ${combined?'15 modelos realistas':'Oleada 2 · 11 poses'}</title><style>${css}</style></head><body><main><p class="kicker">ETAPA 9 · REFERENCIAS FOTORREALISTAS · LOCAL</p><h1>Marcelo · ${combined?'las dos oleadas':'nuevos ángulos y acciones'}</h1><p>${combined?'15 imágenes: retrato, looks elegante y urbano, sentado, ángulos y acciones.':'11 tomas nuevas: tres cuartos, dos perfiles, espalda, caminar, correr, bailar, gafas y acciones con notebook.'} La foto original del rostro tiene prioridad sobre todas las imágenes generadas.</p><nav>${back}<a href="#poses">Ver poses</a><a href="${combined?'oleada-02/':''}vista_general.png">Lámina de la oleada 2</a><a href="LEEME.txt">Referencias y uso</a><a href="manifest.json">Datos y prompts</a></nav><h2>Rostro de referencia</h2><section class="compare"><figure><a href="${ref}" target="_blank"><img src="${ref}" alt="Foto original de Marcelo"></a><figcaption><strong>Foto original</strong>Referencia principal de identidad.</figcaption></figure><figure><a href="${base}" target="_blank"><img src="${base}" alt="Retrato base generado de Marcelo"></a><figcaption><strong>Retrato base · oleada 1</strong>Comparación visual, sin gafas.</figcaption></figure></section><h2 id="poses">${items.length} imágenes individuales</h2><section class="grid">${items.map(card).join('')}</section><footer><p class="small">Son fotografías generadas de poses, no modelos 3D ni ciclos animados. Los perfiles y la espalda son interpretaciones a partir de las referencias disponibles. La transparencia original se conserva, incluidos bordes suaves y halos del generador. La revisión del parecido es visual, no una verificación biométrica. Todo permanece en local.</p></footer></main></body></html>`;
}
(async()=>{
 const m2=read(path.join(wave,'manifest.json'));
 if(m2.images.length!==11)throw Error('Se esperan 11 imágenes nuevas.');
 const m1=read(path.join(root,'oleada-01/manifest.json'));
 for(const i of m2.images){
  const dest=path.join(wave,i.file);
  if(fs.existsSync(dest)){if(hash(dest)!==hash(i.generationSource))throw Error('Ya existe una versión distinta: '+dest);}
  else fs.copyFileSync(i.generationSource,dest);
 }
 const previous=read(path.join(wave,'referencias/hashes-oleada-01.json'));
 const preserved=previous.map(i=>({file:i.Path||i.path,unchanged:hash(i.Path||i.path)===(i.Hash||i.hash).toUpperCase()}));
 if(preserved.some(i=>!i.unchanged))throw Error('La oleada 1 fue alterada.');
 const all=[...m1.images.map(i=>({...i,wave:1,file:'oleada-01/'+i.file})),...m2.images.map(i=>({...i,wave:2,file:'oleada-02/'+i.file}))];
 const combined={version:1,date:'2026-12-01',character:'Marcelo',type:'photorealistic_reference_poses',tool:'image_gen integrado',imageCount:all.length,mainFaceReference:'oleada-01/referencias/marcelo_cara.jpg',identityPriority:m2.identityPriority,limitations:m2.limitations,images:all};
 save(path.join(root,'manifest.json'),combined);
 fs.writeFileSync(path.join(wave,'index.html'),gallery(m2.images,false));
 fs.writeFileSync(path.join(root,'index.html'),gallery(all,true));
 const note=`MARCELO · MODELOS FOTORREALISTAS · 1 DE DICIEMBRE DE 2026\n\n15 imágenes en dos oleadas. Abrir index.html para verlas.\n\nOLEADA 1: retrato base, elegante de frente, sentado con notebook y urbano de frente.\nOLEADA 2: tres cuartos, perfil mirando a la derecha, perfil mirando a la izquierda, espalda, caminando, corriendo, bailando, gafas de sol, bajándose las gafas, mostrando notebook y cuenta regresiva.\n\nIDENTIDAD\nLa foto para_capcut/marcelo_cara.jpg se incluyó como referencia principal en cada generación. Se conservaron como prioridad la forma de la cara, ojos, cejas, nariz, barba conectada, raya del pelo, tono y textura de piel, edad y contextura. No se usaron Marcelo2.png ni Marcelo3.png. Los perfiles se apoyan en recortes de Marcelo.png: no son fotografías reales independientes de cada ángulo y no permiten verificar rasgos ocultos.\n\nVESTUARIO\nElegante: traje, camisa abierta, pantalón y zapatos negros; hebilla plateada; sin corbata. Urbano: polerón negro, jockey negro, cadena plateada, jeans oscuros y zapatillas negras. Gafas de sol solo en las variantes indicadas.\n\nTIPO DE RECURSO\nSon fotografías generadas y poses para referencia, composición y futura animación. NO son modelos 3D ni ciclos de caminar, correr o bailar. Cada archivo contiene una sola pose. La vista de espalda no muestra el rostro; las gafas ocultan los ojos en la variante con lentes.\n\nTRANSPARENCIA\nLos PNG de cuerpo incluyen el alfa original, con bordes suaves y halos semitransparentes del generador. No se umbralizó ni retocó el alfa o el rostro. Las láminas de contacto tienen un fondo claro solo para revisión.\n\nARCHIVOS\nCada oleada conserva sus prompts y referencias. manifest.json reúne la procedencia y las indicaciones de generación. oleada-02/revision-tecnica.json documenta dimensiones, alfa, carga de la galería y conservación de los archivos de la oleada 1.\n\nGenerado con image_gen integrado. Todo local, sin publicación ni cambios en el juego. La comprobación de parecido es visual, no biométrica.\n`;
 fs.writeFileSync(path.join(root,'LEEME.txt'),note);
 fs.writeFileSync(path.join(wave,'LEEME.txt'),note.replace('15 imágenes en dos oleadas. Abrir index.html para verlas.','Esta carpeta contiene las 11 imágenes de la oleada 2. La carpeta superior reúne las 15 imágenes de ambas oleadas. Abrir index.html para verlas.'));
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 try{
  const page=await browser.newPage();
  const input=all.map(i=>({...i,data:'data:image/png;base64,'+fs.readFileSync(path.join(root,i.file)).toString('base64')}));
  const result=await page.evaluate(async input=>{
   const imgs=await Promise.all(input.map(async f=>{const img=new Image();img.src=f.data;await img.decode();return{...f,img};}));
   const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
   const metadata=[];
   for(const f of imgs){const c=canvas(f.img.width,f.img.height),g=c.getContext('2d');g.drawImage(f.img,0,0);const d=g.getImageData(0,0,c.width,c.height).data;let zero=0,soft=0,opaque=0;for(let n=3;n<d.length;n+=4){if(d[n]===0)zero++;else if(d[n]===255)opaque++;else soft++;}metadata.push({id:f.id,file:f.file,width:c.width,height:c.height,alphaZero:zero,alphaSoft:soft,alphaOpaque:opaque});}
   const fresh=imgs.filter(i=>i.wave===2),c=canvas(1440,1615),g=c.getContext('2d');g.fillStyle='#142032';g.fillRect(0,0,c.width,c.height);g.fillStyle='#8be4ce';g.font='bold 26px system-ui';g.fillText('MARCELO · OLEADA 2 · 11 POSES FOTORREALISTAS',24,42);g.font='17px system-ui';g.fillStyle='#c5d3e2';g.fillText('Rostro original como referencia principal · Poses individuales para la etapa 9',24,72);
   fresh.forEach((f,n)=>{const x=18+(n%4)*356,y=100+Math.floor(n/4)*500,w=338,h=448;g.fillStyle='#dce3e8';g.fillRect(x,y,w,h);const k=Math.min((w-8)/f.img.width,(h-8)/f.img.height);g.drawImage(f.img,x+(w-f.img.width*k)/2,y+(h-f.img.height*k)/2,f.img.width*k,f.img.height*k);g.fillStyle='#f0f5fa';g.font='15px system-ui';const short=f.title.replace('perfil mirando a la ','perfil ').replace('El hacker · ','');g.fillText(f.id.slice(0,2)+' · '+short,x+3,y+h+25,w-6);});
   return{metadata,board:c.toDataURL().split(',')[1]};
  },input);
  for(const i of result.metadata){if(i.width<1000||i.height<1000||i.alphaOpaque+i.alphaSoft<1000)throw Error('Imagen vacía o demasiado pequeña: '+i.file);if(i.id!=='01_rostro_base'&&i.alphaZero===0)throw Error('Falta transparencia: '+i.file);}
  fs.writeFileSync(path.join(wave,'vista_general.png'),Buffer.from(result.board,'base64'));
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const galleries=[];
  for(const f of [path.join(root,'index.html'),path.join(wave,'index.html')]){
   await page.setViewportSize({width:1300,height:900});await page.goto(pathToFileURL(f).href);
   const desktop=await page.evaluate(async()=>{await Promise.all([...document.images].map(i=>i.decode()));return{loaded:document.images.length,overflow:document.documentElement.scrollWidth>innerWidth+1};});
   await page.setViewportSize({width:390,height:844});const mobile=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+1}));
   galleries.push({file:path.relative(root,f),desktop,mobile});
  }
  if(errors.length||galleries.some(g=>g.desktop.overflow||g.mobile.overflow))throw Error(JSON.stringify({galleries,errors}));
  save(path.join(wave,'revision-tecnica.json'),{date:'2026-12-01',images:result.metadata,galleries,errors,wave1Preserved:preserved,visualReview:m2.visualReview,limitations:m2.limitations});
  console.log(JSON.stringify({images:all.length,newImages:m2.images.length,galleries,preserved:preserved.every(p=>p.unchanged),alphaOriginalPreserved:true}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

/* Contactos y revisión técnica de la oleada fotorrealista de Marcelo. No retoca las imágenes. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require('./browser.cjs');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'prototipo/etapa9-realistas-v1/marcelo/oleada-01');
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'});try{
  const page=await b.newPage(),files=['referencias/marcelo_cara.jpg','01_rostro_base.png','02_elegante_frente.png','03_sentado_notebook.png','04_urbano_frente.png'];
  const input=files.map(file=>({file,data:'data:image/'+(file.endsWith('.jpg')?'jpeg':'png')+';base64,'+fs.readFileSync(path.join(dir,file)).toString('base64')}));
  const result=await page.evaluate(async input=>{
   const images=await Promise.all(input.map(async f=>{const i=new Image();i.src=f.data;await i.decode();return{...f,img:i};}));
   const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
   const compare=canvas(1240,700),g=compare.getContext('2d');g.fillStyle='#172437';g.fillRect(0,0,1240,700);g.fillStyle='#f1f3f8';g.font='bold 23px system-ui';g.fillText('MARCELO · REFERENCIA Y BASE FOTORREALISTA',25,37);
   [0,1].forEach((n,i)=>{g.fillStyle='#e5e9ed';g.fillRect(20+i*610,60,600,600);g.drawImage(images[n].img,20+i*610,60,600,600);g.fillStyle='#c6d9e9';g.font='17px system-ui';g.fillText(i?'Base generada · sin gafas':'Foto de referencia principal',25+i*610,688);});
   const board=canvas(1440,820),h=board.getContext('2d');h.fillStyle='#142032';h.fillRect(0,0,1440,820);h.fillStyle='#84e4d1';h.font='bold 25px system-ui';h.fillText('MARCELO · OLEADA 1 · MODELOS FOTORREALISTAS',24,38);
   const titles=['Rostro base','Elegante · frente','Sentado · notebook','Urbano · frente'];
   for(let j=0;j<4;j++){const i=images[j+1].img,x=16+j*356,y=65,w=340,H=700;h.fillStyle='#dbe2e8';h.fillRect(x,y,w,H);const k=Math.min(w/i.width,H/i.height);h.drawImage(i,x+(w-i.width*k)/2,y+(H-i.height*k)/2,i.width*k,i.height*k);h.fillStyle='#edf2f8';h.font='18px system-ui';h.fillText(titles[j],x+5,797);}
   const metadata=[];for(const f of images.slice(1)){const c=canvas(f.img.width,f.img.height),q=c.getContext('2d');q.drawImage(f.img,0,0);const d=q.getImageData(0,0,c.width,c.height).data;let transparent=0,visible=0;for(let n=3;n<d.length;n+=4){transparent+=d[n]===0;visible+=d[n]>0;}metadata.push({file:f.file,width:c.width,height:c.height,transparentPixels:transparent,visiblePixels:visible});}
   return{compare:compare.toDataURL().split(',')[1],board:board.toDataURL().split(',')[1],metadata};
  },input);
  fs.writeFileSync(path.join(dir,'comparacion_rostro.png'),Buffer.from(result.compare,'base64'));fs.writeFileSync(path.join(dir,'vista_general.png'),Buffer.from(result.board,'base64'));
  const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize({width:1200,height:900});await page.goto(pathToFileURL(path.join(dir,'index.html')).href);
  const rendering=await page.evaluate(async()=>{await Promise.all([...document.images].map(i=>i.decode()));return{loaded:document.images.length,overflow:document.documentElement.scrollWidth>innerWidth+1};});
  await page.setViewportSize({width:390,height:844});const mobile=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+1}));
  if(errors.length||rendering.overflow||mobile.overflow)throw new Error(JSON.stringify({errors,rendering,mobile}));
  fs.writeFileSync(path.join(dir,'revision-tecnica.json'),JSON.stringify({date:'2026-11-30',images:result.metadata,rendering,mobile,errors,identityReview:'Comparación visual orientativa; pendiente de revisión del usuario. No es una verificación biométrica.'},null,2));
  console.log(JSON.stringify({images:result.metadata,rendering,mobile,errors}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

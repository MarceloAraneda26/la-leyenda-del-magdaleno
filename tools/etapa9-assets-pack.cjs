/* Importa las láminas generadas: recorte por celdas, alpha binaria, escala común y anclas.
 * No dibuja identidades nuevas, no cambia las caras ni sustituye los originales de generación. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {chromium}=require('./browser.cjs'),{characters,commonFrames}=require('./etapa9-assets-config.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'prototipo/etapa9-assets-v1');
const partial=process.argv.includes('--partial');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const mirrorIndices=[1,2,4,5,6,7,8,9,10,11,17];
function leftName(name){return name.includes('derecha')?name.replace('derecha','izquierda'):name.startsWith('caminar_')||name.startsWith('correr_')?name.replace('_','_izquierda_'):name+'_izquierda';}
function write(file,data){const dest=path.join(out,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,Buffer.from(data,'base64'));}
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'}),catalog=[],checks=[];
 try{
  const page=await browser.newPage();
  for(const character of characters)for(const [look,costume] of Object.entries(character.looks)){
   const key=character.id+'_'+look,file=path.join(out,'originales',key+'.png');
   if(!fs.existsSync(file)){if(partial)continue;throw new Error('Falta la lámina '+key);}
   const names=[...commonFrames,...character.actions].map(f=>f[0]);
   const imported=await page.evaluate(async({base64,names,mirrors,label})=>{
    const image=new Image();image.src='data:image/png;base64,'+base64;await image.decode();
    if(Math.abs(image.width/image.height-2/3)>.02)throw new Error('La proporción no corresponde a 4 × 6 celdas: '+label);
    const frame=256,anchor={x:128,y:232},tiles=[],bounds=[],rawBounds=[];
    const box=(data,w=frame,h=frame)=>{let x0=w,y0=h,x1=-1,y1=-1,n=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(data[(y*w+x)*4+3]){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);n++;}}return{x:x0,y:y0,w:x1-x0+1,h:y1-y0+1,pixels:n};};
    const mask=(g,c)=>{const d=g.getImageData(0,0,c.width,c.height);for(let a=3;a<d.data.length;a+=4){const alpha=d.data[a]>=128?255:0;d.data[a]=alpha;if(!alpha)d.data[a-3]=d.data[a-2]=d.data[a-1]=0;}g.putImageData(d,0,0);return box(d.data,c.width,c.height);};
    // Conversión de importación habitual para pixel art: los originales conservan su alpha sin cambios.
    // El umbral elimina el halo semitransparente que no pertenece a la silueta del personaje.
    for(let i=0;i<24;i++){
     const c=document.createElement('canvas');c.width=c.height=frame;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;
     const sx=Math.round(i%4*image.width/4),sy=Math.round(Math.floor(i/4)*image.height/6),ex=Math.round((i%4+1)*image.width/4),ey=Math.round((Math.floor(i/4)+1)*image.height/6);
     g.drawImage(image,sx,sy,ex-sx,ey-sy,0,0,frame,frame);let b=mask(g,c);
     // Algunas suelas sobresalen unos píxeles en el margen vacío inferior de la cuadrícula.
     // Recuperar ese margen de la fuente evita cortar los zapatos, sin inventar píxeles.
     if(b.y>0&&b.y+b.h===256&&ey+Math.ceil(image.height/6*8/256)<=image.height){
      c.height=264;g.imageSmoothingEnabled=false;g.drawImage(image,sx,sy,ex-sx,ey-sy+image.height/6*8/256,0,0,256,264);b=mask(g,c);
     }
     if(b.pixels<100)throw new Error('Celda vacía: '+label+' '+names[i]);rawBounds.push(b);tiles.push(c);
    }
    const reference=rawBounds[0],scale=Math.min(1,192/reference.h,220/Math.max(...rawBounds.map(b=>b.w)));
    const atlas=document.createElement('canvas');atlas.width=1024;atlas.height=1536;const ag=atlas.getContext('2d');ag.imageSmoothingEnabled=false;
    const left=document.createElement('canvas');left.width=1024;left.height=1536;const lg=left.getContext('2d');lg.imageSmoothingEnabled=false;
    const files=[],frames=[],warnings=[];
    for(let i=0;i<24;i++){
     const c=document.createElement('canvas');c.width=c.height=frame;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;
     const s=Math.round(256*scale),x=anchor.x-Math.round(128*scale),y=anchor.y-Math.round((rawBounds[i].y+rawBounds[i].h)*scale);g.drawImage(tiles[i],x,y,s,Math.round(tiles[i].height*scale));
     const b=box(g.getImageData(0,0,frame,frame).data);bounds.push(b);
     if(b.x<2||b.y<2||b.x+b.w>254||b.y+b.h>254)warnings.push({frame:names[i],reason:'La silueta está cerca del borde de exportación.'});
     if(rawBounds[i].x===0||rawBounds[i].y===0||rawBounds[i].x+rawBounds[i].w>=256||rawBounds[i].y+rawBounds[i].h>=tiles[i].height)warnings.push({frame:names[i],reason:'Revisar el borde de la celda original de generación.'});
     const x0=i%4*256,y0=Math.floor(i/4)*256;ag.drawImage(c,x0,y0);lg.save();lg.translate(x0+256,y0);lg.scale(-1,1);lg.drawImage(c,0,0);lg.restore();
     files.push({name:names[i],data:c.toDataURL().split(',')[1],bounds:b});
     frames.push({name:names[i],x:x0,y:y0,w:256,h:256,anchor:{...anchor},bounds:b});
     if(mirrors.includes(i)){
      const flipped=document.createElement('canvas');flipped.width=flipped.height=frame;const fg=flipped.getContext('2d');fg.imageSmoothingEnabled=false;fg.translate(256,0);fg.scale(-1,1);fg.drawImage(c,0,0);
      files.push({name:names[i].includes('derecha')?names[i].replace('derecha','izquierda'):names[i].startsWith('caminar_')||names[i].startsWith('correr_')?names[i].replace('_','_izquierda_'):names[i]+'_izquierda',data:flipped.toDataURL().split(',')[1],derivedFrom:names[i],flipX:true});
     }
    }
    const preview=document.createElement('canvas');preview.width=640;preview.height=1040;const pg=preview.getContext('2d');pg.imageSmoothingEnabled=false;
    pg.fillStyle='#14202d';pg.fillRect(0,0,640,1040);pg.font='bold 19px system-ui';pg.fillStyle='#f1e5c8';pg.fillText(label,16,28);
    for(let i=0;i<24;i++){
     const x=i%4*160,y=44+Math.floor(i/4)*164;
     for(let yy=0;yy<144;yy+=12)for(let xx=0;xx<160;xx+=12){pg.fillStyle=((xx/12|0)+(yy/12|0))%2?'#273747':'#223140';pg.fillRect(x+xx,y+yy,12,12);}
     pg.drawImage(atlas,i%4*256,Math.floor(i/4)*256,256,256,x+8,y,144,144);pg.font='10px monospace';pg.fillStyle='#d4dfeb';pg.fillText((i+1)+'. '+names[i].replaceAll('_',' '),x+4,y+157,152);
    }
    return{width:image.width,height:image.height,files,frames,atlas:atlas.toDataURL().split(',')[1],leftAtlas:left.toDataURL().split(',')[1],preview:preview.toDataURL().split(',')[1],scale,bodyHeight:Math.round(reference.h*scale),warnings};
   },{base64:fs.readFileSync(file).toString('base64'),names,mirrors:mirrorIndices,label:character.name+' · '+character.role+' · '+look});
   for(const sprite of imported.files)write(`sprites/${character.id}/${look}/${sprite.name}.png`,sprite.data);
   write('laminas/'+key+'.png',imported.atlas);write('laminas/'+key+'_reflejada.png',imported.leftAtlas);write('previews/'+key+'.png',imported.preview);
   const frames=imported.frames.map((f,i)=>({...f,sourceCell:i+1,file:`sprites/${character.id}/${look}/${f.name}.png`,description:[...commonFrames,...character.actions][i][1]}));
   const entry={id:character.id,name:character.name,role:character.role,color:character.color,look,costume,object:character.object,source:'originales/'+key+'.png',sourceHash:sha(file),reference:'referencias/'+character.id+'.png',atlas:'laminas/'+key+'.png',mirroredAtlas:'laminas/'+key+'_reflejada.png',preview:'previews/'+key+'.png',bodyHeight:imported.bodyHeight,frameSize:256,anchor:{x:128,y:232},frames,
    mirroredFrames:imported.files.filter(f=>f.flipX).map(f=>({name:f.name,file:`sprites/${character.id}/${look}/${f.name}.png`,derivedFrom:f.derivedFrom,flipX:true})),
    animations:{caminar_derecha:{frames:[4,5,6,7],durations:[140,100,140,100],loop:true},caminar_izquierda:{frames:[4,5,6,7],durations:[140,100,140,100],loop:true,flipX:true},correr_derecha:{frames:[8,9,10,11],durations:[80,70,80,70],loop:true},correr_izquierda:{frames:[8,9,10,11],durations:[80,70,80,70],loop:true,flipX:true},baile:{frames:[12,13,14,15],durations:[160,160,160,160],loop:true}},warnings:imported.warnings};
   catalog.push(entry);checks.push({sheet:key,frames:frames.length,mirrored:entry.mirroredFrames.length,sourceSize:[imported.width,imported.height],scale:imported.scale,bodyHeight:imported.bodyHeight,warnings:imported.warnings});
   console.log(key+': '+frames.length+' cuadros + '+entry.mirroredFrames.length+' orientaciones reflejadas.');
  }
  if(!partial)assert.equal(catalog.length,13);
  const manifest={version:1,date:'2026-11-30',sourceDocument:'../ETAPA_9.md',generator:'image_gen (herramienta integrada)',frameSize:256,anchor:{x:128,y:232},pixelImport:{alphaThreshold:128,resize:'nearest-neighbor',sourceFilesUnchanged:true,footAlignment:'Ancla común por cuadro',cellBleedBottom:8},glassesVariants:'Las variantes con y sin gafas son poses frontales independientes. Los ciclos conservan los accesorios propios de cada vestuario.',mirroredViews:'Las orientaciones izquierdas se obtienen por reflexión; no son nuevas vistas generadas. También reflejan los accesorios asimétricos.',characters:catalog};
  fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2));fs.writeFileSync(path.join(out,'manifest.js'),'window.ETAPA9_ASSETS='+JSON.stringify(manifest)+';\n');
  fs.writeFileSync(path.join(out,'qa-importacion.json'),JSON.stringify({passed:!checks.some(c=>c.warnings.length),partial,sheets:catalog.length,baseFrames:catalog.length*24,exportedSprites:catalog.reduce((n,c)=>n+c.frames.length+c.mirroredFrames.length,0),checks},null,2));
  // Vista del reparto: dos filas de vestuario, sin incrustar nombres en los PNG de uso jugable.
  const cover=await page.evaluate(async({catalog})=>{
   const c=document.createElement('canvas');c.width=1400;c.height=680;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#0e1929';g.fillRect(0,0,c.width,c.height);g.fillStyle='#ff76b9';g.font='bold 26px system-ui';g.fillText('LA LEYENDA DEL MAGDALENO · ETAPA 9',28,36);g.fillStyle='#72e4d2';g.font='16px system-ui';g.fillText('Modelos de personajes · Elegante / Urbano',28,62);
   const ids=['marcelo','ruzio','pulga','tobi','pallo','cote','negroni'];
   for(const [i,id]of ids.entries())for(const [j,look]of ['elegante','urbano'].entries()){
    const e=catalog.find(e=>e.id===id&&e.look===look),x=15+i*198,y=85+j*285;
    g.fillStyle='#1b2c40';g.fillRect(x,y,186,270);
    if(e){const im=new Image();im.src=e.base64;await im.decode();g.drawImage(im,0,0,256,256,x-11,y-15,208,208);g.fillStyle=e.color==='#15151c'?'#bcc9dc':e.color;g.font='bold 19px system-ui';g.fillText(e.name,x+12,y+207);g.fillStyle='#e4e8ee';g.font='11px system-ui';g.fillText(e.role,x+12,y+228);g.fillStyle='#9eb4c9';g.fillText(look.toUpperCase(),x+12,y+247);}
    else{g.fillStyle='#9eb4c9';g.font='13px system-ui';g.fillText('Solo elegante',x+28,y+130);}
   }return c.toDataURL().split(',')[1];
  },{catalog:catalog.map(c=>({id:c.id,name:c.name,role:c.role,color:c.color,look:c.look,base64:'data:image/png;base64,'+fs.readFileSync(path.join(out,c.frames[0].file)).toString('base64')}))});
  write('previews/reparto.png',cover);
  console.log(JSON.stringify({sheets:catalog.length,frames:catalog.length*24,sprites:catalog.reduce((n,c)=>n+c.frames.length+c.mirroredFrames.length,0),warnings:checks.filter(c=>c.warnings.length).map(c=>({sheet:c.sheet,warnings:c.warnings}))}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

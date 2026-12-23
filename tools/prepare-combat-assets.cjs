/* Empaquetado técnico: recortar la cuadrícula generada y alinear los pies.
 * Conserva los originales y el alpha; no retoca caras ni dibuja nuevas poses.
 * Usa corregidos/<id>.png (tools/fix-combat-assets.cjs) cuando existe; si no, originales/<id>.png. */
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('./browser.cjs');
const root=path.resolve(__dirname,'..'),pack=path.join(root,'prototipo','combate-assets-v1'),base=process.env.MAGDALENO_TEST_URL||'http://127.0.0.1:4173';
const names=['guardia','jab_preparacion','jab_impacto','jab_recuperacion','cruzado_preparacion','cruzado_impacto','cruzado_recuperacion','guardia_2','patada_carga','patada_rodilla','patada_extension','patada_impacto','patada_recoger','patada_apoyar','guardia_3','reaccion'];
const ids=['marcelo','ruzio','pulga','tobi','pallo'];
const seq={guardia:{frames:[0],durations:[600],label:'Guardia'},jab:{frames:[0,1,2,3,0],durations:[30,70,45,145,50],impact:120,label:'Puñetazo directo'},cruzado:{frames:[0,4,5,6,7],durations:[30,120,50,150,60],impact:170,label:'Puñetazo cruzado'},patada:{frames:[7,8,9,10,11,12,13,14],durations:[30,60,100,60,55,65,90,90],impact:250,label:'Patada frontal'},reaccion:{frames:[15,14],durations:[180,150],label:'Reacción'}};
(async()=>{const browser=await chromium.launch({headless:true,channel:'chrome'});const report=[],manifest={version:1,status:'integrado_etapa7_local',frame:{width:256,height:256,bodyHeight:160},animations:seq,characters:{}};
 try{const page=await browser.newPage();await page.goto(base+'/prototipo/');
 for(const id of ids){const fixed=path.join(pack,'corregidos',id+'.png'),folder=fs.existsSync(fixed)?'corregidos':'originales',source=path.join(pack,folder,id+'.png');if(!fs.existsSync(source)){if(process.argv.includes('--partial'))continue;throw new Error('Falta la lámina original de '+id);}
  const result=await page.evaluate(async({id,names,url})=>{
   const img=new Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(new Error('No se pudo abrir '+id));img.src=url;});
   // Hasta tres píxeles transparentes de margen permiten dividir exportaciones de tamaño impar.
   const cw=Math.ceil(img.width/4),ch=Math.ceil(img.height/4),raw=document.createElement('canvas');raw.width=cw*4;raw.height=ch*4;const rg=raw.getContext('2d',{willReadFrequently:true});rg.drawImage(img,0,0);const boxes=[];
   for(let frame=0;frame<16;frame++){
    const x=frame%4*cw,y=Math.floor(frame/4)*ch,data=rg.getImageData(x,y,cw,ch).data;let minX=cw,minY=ch,maxX=-1,maxY=-1,opaque=0;
    for(let yy=0;yy<ch;yy++)for(let xx=0;xx<cw;xx++)if(data[(yy*cw+xx)*4+3]>16){minX=Math.min(minX,xx);minY=Math.min(minY,yy);maxX=Math.max(maxX,xx);maxY=Math.max(maxY,yy);opaque++;}
    if(maxX<0)throw new Error('Cuadro vacío: '+id+' '+frame);
    if(opaque/(cw*ch)>.65)throw new Error('El fondo no parece transparente: '+id+' '+frame);
    const foot=[];for(let yy=Math.max(minY,maxY-Math.max(4,Math.round(ch*.018)));yy<=maxY;yy++)for(let xx=minX;xx<=maxX;xx++)if(data[(yy*cw+xx)*4+3]>100)foot.push(xx);
    foot.sort((a,b)=>a-b);const footX=foot.length?foot[Math.floor(foot.length/2)]:(minX+maxX)/2;
    boxes.push({frame,name:names[frame],minX,minY,maxX,maxY,width:maxX-minX+1,height:maxY-minY+1,footX,sourceFootY:maxY,opaque,sourceClipped:minX===0||minY===0||maxX===cw-1||maxY===ch-1});
   }
   const heights=[boxes[0].height,boxes[7].height,boxes[14].height].sort((a,b)=>a-b),scale=160/heights[1],frames=[],atlases={};
   for(const direction of ['derecha','izquierda']){
    const atlas=document.createElement('canvas');atlas.width=1024;atlas.height=1024;const ag=atlas.getContext('2d');ag.imageSmoothingEnabled=false;
    for(const b of boxes){const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d');g.imageSmoothingEnabled=false;const tx=112-b.footX*scale,ty=224-b.sourceFootY*scale;
     if(direction==='izquierda'){g.translate(256,0);g.scale(-1,1);}
     g.drawImage(img,b.frame%4*cw,Math.floor(b.frame/4)*ch,cw,ch,Math.round(tx),Math.round(ty),cw*scale,ch*scale);
     const left=(b.minX-b.footX)*scale+112,right=(b.maxX-b.footX)*scale+112,top=(b.minY-b.sourceFootY)*scale+224;
     if(left<1||right>254||top<1)throw new Error('Una pose no cabe en el cuadro final: '+id+' '+b.frame);
     ag.drawImage(c,b.frame%4*256,Math.floor(b.frame/4)*256);frames.push({index:b.frame,name:b.name,direction,path:`sprites/${id}/${direction}/${String(b.frame).padStart(2,'0')}_${b.name}.png`,data:c.toDataURL('image/png').split(',')[1]});
    }
    atlases[direction]=atlas.toDataURL('image/png').split(',')[1];
   }
   return{width:img.width,height:img.height,cell:{width:cw,height:ch},scale,boxes,frames,atlases};
  },{id,names,url:base+'/prototipo/combate-assets-v1/'+folder+'/'+id+'.png'});
  for(const frame of result.frames){const dest=path.join(pack,frame.path);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,Buffer.from(frame.data,'base64'));}
  fs.mkdirSync(path.join(pack,'laminas'),{recursive:true});for(const [direction,b64]of Object.entries(result.atlases))fs.writeFileSync(path.join(pack,'laminas',id+'_'+direction+'.png'),Buffer.from(b64,'base64'));
  manifest.characters[id]={name:id[0].toUpperCase()+id.slice(1),original:'originales/'+id+'.png',source:folder+'/'+id+'.png',atlases:{derecha:'laminas/'+id+'_derecha.png',izquierda:'laminas/'+id+'_izquierda.png'},columns:4,rows:4,anchor:{derecha:{x:112,y:224},izquierda:{x:144,y:224}},frames:result.frames.map(({data,...rest})=>rest)};
  report.push({id,source:{width:result.width,height:result.height,cell:result.cell},scale:result.scale,alpha:true,frames:result.boxes,exported:result.frames.length});
 }
 fs.writeFileSync(path.join(pack,'manifest.json'),JSON.stringify(manifest,null,2));fs.writeFileSync(path.join(pack,'manifest.js'),'window.MAGDALENO_COMBAT_ASSETS='+JSON.stringify(manifest)+';\n');fs.writeFileSync(path.join(pack,'verificacion.json'),JSON.stringify({characters:report.length,frames:report.reduce((n,r)=>n+r.exported,0),reports:report},null,2));
 console.log(JSON.stringify({characters:report.length,frames:report.reduce((n,r)=>n+r.exported,0),sourceEdgeWarnings:report.flatMap(r=>r.frames.filter(f=>f.sourceClipped).map(f=>({id:r.id,frame:f.frame}))),folder:pack}));
 require('./prepare-laminas-webp.cjs')();
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});


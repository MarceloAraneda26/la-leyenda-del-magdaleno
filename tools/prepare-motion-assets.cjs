/* Empaqueta la lámina de movimiento v2: cuadrícula, alpha, escala y anclas. No modifica el original. */
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('./browser.cjs');
const root=path.resolve(__dirname,'..'),pack=path.join(root,'prototipo','movimiento-v2'),base=process.env.MAGDALENO_TEST_URL||'http://127.0.0.1:4173',rivals=process.argv.includes('--rivals'),powers=process.argv.includes('--powers');
(async()=>{const browser=await chromium.launch({headless:true,channel:'chrome'});try{const page=await browser.newPage();await page.goto(base+'/prototipo/');
 const result=await page.evaluate(async({rivals,powers})=>{const img=new Image();img.src='movimiento-v2/'+(powers?'poderes-original.png':rivals?'rivales-original.png':'original.png');await img.decode();const rows=powers?4:6,cw=Math.ceil(img.width/4),ch=Math.ceil(img.height/rows),ids=powers?['marcelo_poder','ruzio_poder','pulga_poder','tobi_poder']:rivals?['metalero','pokemon','cuico','emo','otaku','flaite']:['marcelo','ruzio','pulga','tobi','pallo','pallo_curacion'],files=[],sets={};
  for(let row=0;row<rows;row++){const cells=[],boxes=[];
   for(let col=0;col<4;col++){const c=document.createElement('canvas');c.width=cw;c.height=ch;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,col*cw,row*ch,cw,ch,0,0,cw,ch);const d=g.getImageData(0,0,cw,ch),points=[];
    for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const i=(y*cw+x)*4;d.data[i+3]=d.data[i+3]>=128?255:0;if(d.data[i+3])points.push([x,y]);}g.putImageData(d,0,0);
    const minY=Math.min(...points.map(p=>p[1])),maxY=Math.max(...points.map(p=>p[1])),head=points.filter(p=>p[1]<minY+(maxY-minY)*.18),headX=head.reduce((n,p)=>n+p[0],0)/head.length;
    if(minY<2||maxY>=ch-1)throw new Error('Una figura toca el borde: '+ids[row]);cells.push(c);boxes.push({minY,maxY,headX,height:maxY-minY+1});}
   const height=powers?boxes[0].height:boxes.map(b=>b.height).sort((a,b)=>a-b)[2],scale=160/height;sets[ids[row]]={};
   for(const dir of ['derecha','izquierda']){const atlas=document.createElement('canvas');atlas.width=1024;atlas.height=256;const ag=atlas.getContext('2d');ag.imageSmoothingEnabled=false;
    cells.forEach((cell,col)=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.imageSmoothingEnabled=false;if(dir==='izquierda'){g.translate(256,0);g.scale(-1,1);}const b=boxes[col];g.drawImage(cell,Math.round(152-b.headX*scale),Math.round(224-b.maxY*scale),cw*scale,ch*scale);ag.drawImage(c,col*256,0);files.push({path:`sprites/${ids[row]}_${dir}_${col}.png`,data:c.toDataURL().split(',')[1]});});
    const file=`laminas/${ids[row]}_${dir}.png`;files.push({path:file,data:atlas.toDataURL().split(',')[1]});sets[ids[row]][dir]=file;}
  }return{files,sets};},{rivals,powers});
 for(const f of result.files){const dest=path.join(pack,f.path);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,Buffer.from(f.data,'base64'));}
 const old=path.join(pack,'manifest.json'),manifest=fs.existsSync(old)?JSON.parse(fs.readFileSync(old,'utf8')):{version:2,date:'2026-11-17',tool:'image_gen',frame:256,bodyHeight:160,columns:4,anchor:{derecha:{x:112,y:224},izquierda:{x:144,y:224}},sets:{}};
 if(powers)manifest.powers=Object.fromEntries(Object.entries(result.sets).map(([id,v])=>[id.replace('_poder',''),v]));else if(rivals)manifest.rivals=result.sets;else Object.assign(manifest.sets,result.sets);
 fs.writeFileSync(path.join(pack,'manifest.json'),JSON.stringify(manifest,null,2));fs.writeFileSync(path.join(pack,'manifest.js'),'window.MAGDALENO_MOTION_V2='+JSON.stringify(manifest)+';\n');console.log(JSON.stringify({sets:Object.keys(result.sets).length,files:result.files.length,folder:pack}));
 require('./prepare-laminas-webp.cjs')();
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});

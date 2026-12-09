'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{pathToFileURL}=require('node:url');
const {chromium}=require('./browser.cjs');
const root=path.resolve(__dirname,'..'),pack=path.join(root,'prototipo/etapa9-assets-v1'),out=path.join(root,'qa/etapa9-assets-2026-11-30');fs.mkdirSync(out,{recursive:true});
const manifest=JSON.parse(fs.readFileSync(path.join(pack,'manifest.json'),'utf8')),imports=JSON.parse(fs.readFileSync(path.join(pack,'qa-importacion.json'),'utf8'));
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
assert.equal(manifest.characters.length,13);assert.equal(new Set(manifest.characters.map(c=>c.id)).size,7);assert(!imports.partial);assert(imports.passed,JSON.stringify(imports.checks.filter(c=>c.warnings.length)));
let total=0;const sprites=[],looks=[];
for(const c of manifest.characters){
 assert.equal(c.frames.length,24);assert.equal(c.mirroredFrames.length,11);assert.equal(sha(path.join(pack,c.source)),c.sourceHash);
 for(const f of [...c.frames,...c.mirroredFrames]){
  const file=path.join(pack,f.file),buf=fs.readFileSync(file);assert.equal(buf.readUInt32BE(16),256);assert.equal(buf.readUInt32BE(20),256);total++;
  if(!f.flipX)sprites.push({label:c.id+'/'+c.look+'/'+f.name,base64:buf.toString('base64')});
 }
 for(const anim of ['caminar_derecha','correr_derecha','baile'])assert(new Set(c.animations[anim].frames.map(i=>sha(path.join(pack,c.frames[i].file)))).size>=3,c.id+' '+anim+': no hay variación suficiente');
 assert.notEqual(sha(path.join(pack,c.frames[18].file)),sha(path.join(pack,c.frames[19].file)),'Las gafas no tienen variante: '+c.id);
 // Coté: sus modelos se generaron con el sprite de pelo corto, que el juego cambió por el de pelo suelto el 30 de noviembre.
 // Se conserva esa referencia (la de assets/cote.png hasta 0.10.11); los modelos de la etapa 9 ya están aprobados así.
 if(c.id==='cote')assert.equal(sha(path.join(pack,c.reference)),'6518972ca2a411fa952fdbd9ffc4d4a3f407472bbe6c5a12b36f0aa62e8e8bcf','Se cambió la referencia de cote');
 else if(c.id!=='negroni')assert(fs.readFileSync(path.join(root,'assets',c.id+'.png')).equals(fs.readFileSync(path.join(pack,c.reference))),'Se cambió la referencia de '+c.id);
 looks.push({id:c.id,look:c.look});
}
assert.equal(total,455);
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'}),errors=[];
 try{
  const page=await browser.newPage({viewport:{width:1280,height:960}});page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  // Inspección de los píxeles exportados, independiente de los límites guardados en el manifest.
  const pixels=await page.evaluate(async sprites=>{let checked=0;for(const s of sprites){const im=new Image();im.src='data:image/png;base64,'+s.base64;await im.decode();const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.drawImage(im,0,0);const d=g.getImageData(0,0,256,256).data;let zero=0,solid=0,partial=0,edge=0;
   for(let n=0;n<65536;n++){const a=d[n*4+3];zero+=a===0;solid+=a===255;partial+=a!==0&&a!==255;const x=n%256,y=n/256|0;if(a&&(x===0||x===255||y===0||y===255))edge++;}
   if(!zero||solid<100||partial||edge)throw new Error(s.label+': transparencia o borde incorrectos '+JSON.stringify({zero,solid,partial,edge}));checked++;
  }return{checked};},sprites);
  await page.goto('http://127.0.0.1:4173/prototipo/etapa9-assets-v1/');await page.waitForFunction(()=>window.etapa9AssetsQA?.state().loaded>0);
  const rendering=[];
  for(const e of looks){await page.evaluate(e=>etapa9AssetsQA.select(e.id,e.look),e);await page.locator('#action').selectOption('caminar');await page.locator('#direction').selectOption('left');
   const a=await page.evaluate(()=>document.getElementById('preview').toDataURL());await page.waitForTimeout(180);const b=await page.evaluate(()=>document.getElementById('preview').toDataURL());assert.notEqual(a,b,'La animación no avanza: '+e.id+'/'+e.look);
   rendering.push(await page.evaluate(()=>etapa9AssetsQA.state()));
  }
  await page.evaluate(()=>etapa9AssetsQA.select('cote','elegante'));await page.locator('#action').selectOption('quitar_gafas');await page.locator('#freeze').click();await page.screenshot({path:path.join(out,'visor-escritorio.png'),fullPage:true});
  const viewports=[];
  for(const v of [{width:320,height:740},{width:390,height:844},{width:844,height:390}]){await page.setViewportSize(v);await page.waitForTimeout(70);const s=await page.evaluate(()=>etapa9AssetsQA.state());assert(!s.overflow,'Desborde en '+v.width+'x'+v.height);viewports.push({viewport:v,...s});if(v.width===390)await page.screenshot({path:path.join(out,'visor-movil.png'),fullPage:true});}
  await page.locator('#action').selectOption('caminar');await page.locator('#play').click();assert(await page.evaluate(()=>etapa9AssetsQA.state().playing&&!etapa9AssetsQA.state().frozen),'Reproducir no libera el cuadro congelado.');
  await page.goto(pathToFileURL(path.join(pack,'index.html')).href);await page.waitForFunction(()=>window.etapa9AssetsQA?.state().loaded>0);assert(!await page.evaluate(()=>etapa9AssetsQA.state().overflow));
  const reduced=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),rp=await reduced.newPage();await rp.goto('http://127.0.0.1:4173/prototipo/etapa9-assets-v1/');await rp.waitForFunction(()=>window.etapa9AssetsQA?.state().loaded>0);assert.equal(await rp.evaluate(()=>etapa9AssetsQA.state().playing),false);await reduced.close();
  assert.deepEqual(errors,[]);const report={passed:true,date:'2026-11-30',sheets:13,baseFrames:312,mirrors:143,sprites:total,pixelChecks:pixels.checked,rendering,viewports,opensFromLocalFiles:true,reducedMotionStartsPaused:true,errors};fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({passed:true,sheets:13,sprites:total,pixelChecks:pixels.checked,viewports:viewports.map(v=>v.viewport),localFiles:true,errors}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

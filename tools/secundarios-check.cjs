/* Personajes secundarios: archivos, recuadros, listado sin conexión, etapas que los usan y secreto del enmascarado. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {chromium}=require('./browser.cjs'),prime=require('./campaign-fixture.cjs');
const root=path.resolve(__dirname,'..'),base=process.env.MAGDALENO_TEST_URL||'http://127.0.0.1:4173',read=f=>fs.readFileSync(path.join(root,f),'utf8');
const box={window:{}};vm.runInNewContext(read('src/secundarios.js'),box);const S=box.window.Magdaleno.secundarios,sw=read('sw.js');
for(const id in S){assert(fs.existsSync(path.join(root,'assets/secundarios',id+'.png')),'Falta la imagen de '+id);assert(sw.includes(`'./assets/secundarios/${id}.png'`),'sw.js no guarda a '+id);}
assert(sw.includes("'./src/secundarios.js'"));
for(const f of ['src/secundarios.js','sw.js','etapa2.html','etapa3.html','etapa4.html','prototipo/etapa6.html','prototipo/etapa8.html'])assert(!/negroni/i.test(read(f)),f+' adelanta quién es el enmascarado.');
(async()=>{const b=await chromium.launch({headless:true,channel:'chrome'}),errors=[];try{
 await Promise.all([['etapa2.html',1,['vecino']],['etapa3.html',2,['califa']],['etapa4.html',3,['mario']],['prototipo/etapa6.html',null,['repartidor','elegante']],['prototipo/etapa8.html',null,['enmascarado']]].map(async([url,done,ids])=>{
  const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true}),p=await c.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(url+': '+e.message));p.on('response',r=>{if(r.status()>=400)errors.push(url+': '+r.status()+' '+r.url());});
  if(done!=null)await prime(p,done);await p.goto(base+'/'+url+'?qa=1&libre=1');await p.waitForFunction(ids=>ids.every(id=>window.Magdaleno?.images?.[id]),ids);
  // El recuadro declarado calza con los píxeles visibles.
  const real=await p.evaluate(ids=>ids.map(id=>{const i=Magdaleno.images[id],c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const g=c.getContext('2d');g.drawImage(i,0,0);const d=g.getImageData(0,0,c.width,c.height).data;let x0=999,y0=999,x1=0,y1=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>99){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}return{x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};}),ids);
  ids.forEach((id,i)=>assert.deepEqual(real[i],{...S[id].b},'El recuadro de '+id+' no calza con su dibujo.'));await c.close();}));
 assert.deepEqual(errors,[]);console.log('Personajes secundarios: imágenes, recuadros, etapas, modo sin conexión y secreto correctos.');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});

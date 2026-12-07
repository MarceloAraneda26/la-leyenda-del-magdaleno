'use strict';
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('./browser.cjs'),{characters,prompt}=require('./etapa9-assets-config.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'prototipo/etapa9-assets-v1');
(async()=>{
 for(const name of ['originales','referencias','prompts','sprites','laminas','previews'])fs.mkdirSync(path.join(out,name),{recursive:true});
 for(const c of characters){
  if(c.id!=='negroni'){
   const source=path.join(root,'assets',c.id+'.png'),target=path.join(out,'referencias',c.id+'.png');
   if(!fs.existsSync(target))fs.copyFileSync(source,target,fs.constants.COPYFILE_EXCL);
   else if(!fs.readFileSync(source).equals(fs.readFileSync(target)))throw new Error('La referencia existente es diferente: '+target);
  }
  for(const [look,outfit] of Object.entries(c.looks))fs.writeFileSync(path.join(out,'prompts',c.id+'_'+look+'.txt'),prompt(c,outfit));
 }
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 try{
  const page=await browser.newPage();await page.goto('http://127.0.0.1:4173/prototipo/etapa8.html?qa=1&libre=1');
  await page.waitForFunction(()=>window.Escenas?.negroni);
  const image=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=48;c.height=88;const g=c.getContext('2d');g.imageSmoothingEnabled=false;Escenas.negroni(g,24,82,80,{bob:0});return c.toDataURL().split(',')[1];});
  fs.writeFileSync(path.join(out,'referencias/negroni.png'),Buffer.from(image,'base64'));
 }finally{await browser.close();}
 fs.writeFileSync(path.join(out,'especificacion.json'),JSON.stringify({version:1,date:'2026-11-30',style:'Pixel art 2D del juego',source:'prototipo/ETAPA_9.md',frameSize:256,anchor:{x:128,y:232},columns:4,rows:6,characters},null,2));
 console.log(JSON.stringify({folder:out,characters:characters.length,sheets:characters.reduce((n,c)=>n+Object.keys(c.looks).length,0)}));
})().catch(e=>{console.error(e);process.exitCode=1;});

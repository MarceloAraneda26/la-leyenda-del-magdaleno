/* Archivos de prototipo/ que necesitan las etapas 5 a 8 para jugarse (la etapa 9 y el material de revisión quedan fuera).
 * Se calcula desde las páginas: sus scripts y estilos locales, y las láminas que piden los manifiestos de movimiento y combate.
 * Lo usan tools/build-web.cjs (qué se publica) y tools/aventura-produccion-check.cjs (que sw.js tenga la misma lista). */
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'..'),proto=path.join(root,'prototipo');
const PAGES=['etapa5.html','etapa6.html','etapa7.html','etapa8.html'];
const MANIFESTS={'movimiento-v2/manifest.js':'MAGDALENO_MOTION_V2','combate-assets-v1/manifest.js':'MAGDALENO_COMBAT_ASSETS'};

// Rutas .png de las láminas que usa el juego (atlases y láminas de cada manifiesto, no originales ni corregidos).
function manifestImages(file,name){
 const box={window:{}};vm.runInNewContext(fs.readFileSync(path.join(proto,file),'utf8'),box);const data=box.window[name],found=new Set();
 (function walk(v,key){if(typeof v==='string'){if(/^laminas\/[^/]+\.png$/.test(v))found.add(path.posix.join(path.posix.dirname(file),v));return;}
  if(v&&typeof v==='object')for(const[k,x]of Object.entries(v))walk(x,k);})(data);
 return[...found];
}

function aventuraFiles(){
 const files=new Set(PAGES);
 for(const page of PAGES){
  const html=fs.readFileSync(path.join(proto,page),'utf8');
  for(const[,ref]of html.matchAll(/(?:src|href)="([^"#?]+)/g)){
   if(/^(https?:|\.\.\/|mailto:)/.test(ref)||!/\.(js|css)$/.test(ref))continue;files.add(ref);
  }
 }
 for(const[file,name]of Object.entries(MANIFESTS))for(const img of manifestImages(file,name))files.add(img);
 // La etapa 8 dibuja a los rivales con cuadros sueltos: movimiento-v2/sprites/<tribu>_<lado>_<0-3>.png (etapa8.js, carga de imágenes).
 const box={window:{}};vm.runInNewContext(fs.readFileSync(path.join(proto,'movimiento-v2/manifest.js'),'utf8'),box);
 for(const kind of Object.keys(box.window.MAGDALENO_MOTION_V2.rivals))for(const d of['derecha','izquierda'])for(let f=0;f<4;f++)files.add(`movimiento-v2/sprites/${kind}_${d}_${f}.png`);
 const list=[...files].sort();
 for(const f of list)if(!fs.existsSync(path.join(proto,f)))throw new Error('Falta prototipo/'+f);
 if(list.some(f=>/etapa9/.test(f)))throw new Error('La etapa 9 no se publica todavía.');
 return list.map(f=>'prototipo/'+f);
}
// Etapa 9 (videoclip secreto): página, scripts, estilo, la canción del guion y los modelos que usa el montaje
// (la misma regla que allSprites() en prototipo/etapa9.js). Solo entra al paquete si M.etapa9Publica es true.
function guion9(){const box={window:{}};vm.runInNewContext(fs.readFileSync(path.join(proto,'etapa9-guion.js'),'utf8'),box);return box.window.Etapa9Guion;}
function etapa9Files(){
 const G=guion9(),files=new Set(['etapa9.html']);
 for(const[,ref]of fs.readFileSync(path.join(proto,'etapa9.html'),'utf8').matchAll(/(?:src|href)="([^"#?]+)/g))if(!/^(https?:|\.\.\/)/.test(ref)&&/\.(js|css)$/.test(ref))files.add(ref);
 files.add(G.audio);
 const key=(id,look,pose)=>`etapa9-assets-v1/sprites/${id}/${look}/${pose}.png`;
 for(const s of G.tomas)for(const[id,look,pose,,,,,extra]of s.cast||[])for(const alt of[pose,extra&&extra.anda,extra&&extra.luego].filter(Boolean).join('|').split('|')){
  if(/^baile/.test(alt))for(let i=0;i<4;i++)files.add(key(id,look,'baile_'+i));
  else if(/^caminar(_izquierda)?$/.test(alt))for(let i=0;i<4;i++)files.add(key(id,look,alt+'_'+i));
  else if(alt==='adios')for(let i=0;i<3;i++)files.add(key(id,look,'adios_'+i));
  else files.add(key(id,look,alt));}
 const list=[...files].sort();for(const f of list)if(!fs.existsSync(path.join(proto,f)))throw new Error('Falta prototipo/'+f);
 return list.map(f=>'prototipo/'+f);
}
// Interruptor de publicación de la etapa 9: M.etapa9Publica en src/data.js.
const etapa9Publica=()=>/^M\.etapa9Publica=true;/m.test(fs.readFileSync(path.join(root,'src/data.js'),'utf8'));
// La canción real ya está: el guion no apunta a la pista de prueba.
const etapa9ConCancion=()=>{const G=guion9();return G.pistaDePrueba!==true&&!/pista-prueba/.test(G.audio);};
module.exports=aventuraFiles;Object.assign(module.exports,{etapa9Files,etapa9Publica,etapa9ConCancion,guion9});
if(require.main===module){const l=process.argv[2]==='9'?etapa9Files():aventuraFiles();console.log(l.join('\n'));console.error(l.length+' archivos, '+(l.reduce((s,f)=>s+fs.statSync(path.join(root,f)).size,0)/1048576).toFixed(1)+' MB');}

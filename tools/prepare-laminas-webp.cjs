/* Láminas livianas de las etapas 5, 7 y 8: WebP sin pérdida y un solo lado por personaje.
 * El lado izquierdo de cada lámina PNG es el espejo exacto del derecho, cuadro por cuadro; aquí se comprueba píxel por píxel
 * y, si alguna vez dejara de serlo, la herramienta se detiene en vez de perder un dibujo. El juego voltea al dibujar.
 * Los PNG originales no se modifican. Anota las rutas en los manifiestos (campo «livianas»), de donde las toman
 * etapa7-sprites.js, etapa8.js, movimiento-v2/swim.js y tools/aventura-archivos.cjs. Necesita ffmpeg con libwebp.
 * Uso: node tools/prepare-laminas-webp.cjs   (después: node tools/aventura-sw.cjs) */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{execFileSync}=require('node:child_process');
const proto=path.join(__dirname,'..','prototipo'),F=256;
const PACKS=[{dir:'combate-assets-v1',name:'MAGDALENO_COMBAT_ASSETS',groups:m=>({combate:Object.fromEntries(Object.entries(m.characters).map(([id,c])=>[id,c.atlases]))})},
 {dir:'movimiento-v2',name:'MAGDALENO_MOTION_V2',groups:m=>({sets:m.sets,rivals:m.rivals,powers:m.powers,swim:m.swim})}];
const ffmpeg=args=>execFileSync('ffmpeg',['-v','error','-y',...args],{maxBuffer:1<<28});
const pixels=file=>ffmpeg(['-i',file,'-f','rawvideo','-pix_fmt','rgba','-']);
// Dos píxeles son iguales si coinciden en color y alfa; bajo un alfa cero el color no se ve.
const same=(a,i,b,j)=>a[i+3]===b[j+3]&&(!a[i+3]||a[i]===b[j]&&a[i+1]===b[j+1]&&a[i+2]===b[j+2]);
function main(){let before=0,after=0,count=0;
 for(const pack of PACKS){const dir=path.join(proto,pack.dir),js=path.join(dir,'manifest.js'),box={window:{}};vm.runInNewContext(fs.readFileSync(js,'utf8'),box);const m=box.window[pack.name],livianas={};
  for(const [group,sets]of Object.entries(pack.groups(m)))for(const [id,sides]of Object.entries(sets)){
   const right=path.join(dir,sides.derecha),a=pixels(right),b=pixels(path.join(dir,sides.izquierda)),w=fs.readFileSync(right).readUInt32BE(16),h=a.length/4/w;if(b.length!==a.length)throw new Error('Tamaños distintos: '+id);
   for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!same(a,(y*w+x)*4,b,(y*w+(Math.floor(x/F)*2+1)*F-1-x)*4))throw new Error(`${pack.dir} ${id}: el lado izquierdo no es espejo exacto del derecho (${x},${y}).`);
   const file=sides.derecha.replace(/_derecha\.png$/,'.webp'),out=path.join(dir,file);ffmpeg(['-i',right,'-c:v','libwebp','-pix_fmt','bgra','-lossless','1','-compression_level','6','-quality','100',out]);
   const c=pixels(out);if(c.length!==a.length)throw new Error('El WebP cambió de tamaño: '+file);for(let i=0;i<a.length;i+=4)if(!same(a,i,c,i))throw new Error('El WebP no es idéntico al PNG: '+file);
   (livianas[group]||={})[id]=file;before+=fs.statSync(right).size+fs.statSync(path.join(dir,sides.izquierda)).size;after+=fs.statSync(out).size;count++;}
  // Solo se agrega el campo: el resto del manifiesto queda como estaba.
  const put=(file,spaces)=>{if(!fs.existsSync(file))return;const s=fs.readFileSync(file,'utf8'),i=s.indexOf('{'),j=s.lastIndexOf('}')+1,data=JSON.parse(s.slice(i,j));data.livianas=livianas;fs.writeFileSync(file,s.slice(0,i)+JSON.stringify(data,null,spaces)+s.slice(j));};
  put(js);put(path.join(dir,'manifest.json'),2);}
 console.log(`${count} láminas livianas idénticas al PNG: de ${(before/1024).toFixed(0)} KB (dos lados) a ${(after/1024).toFixed(0)} KB.`);}
module.exports=main;if(require.main===module)main();

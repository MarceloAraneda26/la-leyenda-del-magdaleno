'use strict';
// Etapa 9: vuelve a aplicar las correcciones a mano sobre los sprites importados (solo local, usa ffmpeg).
// Correr después de tools/etapa9-assets-pack.cjs, que regenera sprites y láminas desde los originales.
// Cada archivo de prototipo/etapa9-assets-v1/correcciones/ se llama <personaje>_<look>_<pose>.png (256x256) y
// reemplaza el sprite, su celda en la lámina y, si la pose tiene versión reflejada, la celda de la lámina reflejada.
// Corrección actual: Pulga en 'cantar_pecho' (elegante y urbano) sin el marco de anteojos que dejó la generación.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const pack=path.resolve(__dirname,'../prototipo/etapa9-assets-v1'),dir=path.join(pack,'correcciones');
const manifest=JSON.parse(fs.readFileSync(path.join(pack,'manifest.json'),'utf8'));
const leer=(file,flip)=>execFileSync('ffmpeg',['-v','error','-i',file,...(flip?['-vf','hflip']:[]),'-f','rawvideo','-pix_fmt','rgba','-'],{maxBuffer:1<<28});
const tam=file=>{const b=fs.readFileSync(file);return[b.readUInt32BE(16),b.readUInt32BE(20)];};
function celda(lamina,sprite,x,y,flip){const [W,H]=tam(lamina),L=leer(lamina),S=leer(sprite,flip);
 for(let r=0;r<256;r++)S.copy(L,((y+r)*W+x)*4,r*256*4,(r+1)*256*4);
 const tmp=lamina+'.tmp.png';execFileSync('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-i','-',tmp],{input:L});fs.renameSync(tmp,lamina);}
for(const f of fs.existsSync(dir)?fs.readdirSync(dir).filter(f=>f.endsWith('.png')):[]){
 const [id,look,...resto]=f.slice(0,-4).split('_'),pose=resto.join('_'),c=manifest.characters.find(c=>c.id===id&&c.look===look);
 if(!c)throw new Error('Sin personaje para '+f);const fr=c.frames.find(x=>x.name===pose);if(!fr)throw new Error('Sin pose para '+f);
 const src=path.join(dir,f);fs.copyFileSync(src,path.join(pack,fr.file));celda(path.join(pack,c.atlas),src,fr.x,fr.y,false);
 // En la lámina reflejada la celda queda en la misma posición, volteada.
 if(c.mirroredFrames.some(m=>m.derivedFrom===pose))console.log('  (tiene versión reflejada aparte; revisar)');
 celda(path.join(pack,c.mirroredAtlas),src,fr.x,fr.y,true);
 console.log('corregido',id,look,pose);
}

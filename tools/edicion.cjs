/* Marca de cada publicación. El paquete la lleva en sw.js y en sus páginas, para que el service worker sepa si una página de la red
 * es de la misma publicación que su copia guardada, aunque no haya cambiado el número de versión. En local queda vacía. */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
// Depende de sw.js y de todo lo que guarda: cambiar solo un documento no obliga a descargar el juego otra vez.
const lista=sw=>[...new Set([...sw.matchAll(/'\.\/([^']+)'/g)].map(m=>m[1]))].sort(),huella=bytes=>crypto.createHash('sha256').update(bytes).digest('hex').slice(0,12);
function calcula(dir){const sw=fs.readFileSync(path.join(dir,'sw.js'),'utf8'),h=crypto.createHash('sha256').update(sw);
 for(const f of lista(sw))h.update(f).update(fs.readFileSync(path.join(dir,f)));return h.digest('hex').slice(0,10);}
function marca(nombre,texto,id,huellas={}){const antes=texto;
 if(nombre==='sw.js')texto=texto.replace("const EDICION='';",`const EDICION='${id}';`).replace('const HUELLAS={};',()=>`const HUELLAS=${JSON.stringify(huellas)};`);else if(nombre.endsWith('.html'))texto=texto.replace(/<html\b/,`<html data-edicion="${id}"`);
 if(texto===antes)throw new Error('No se pudo marcar '+nombre);return texto;}
function marcaPaquete(dir){const id=calcula(dir),sw=fs.readFileSync(path.join(dir,'sw.js'),'utf8'),archivos=lista(sw),huellas={};
 for(const f of archivos){const p=path.join(dir,f);if(f.endsWith('.html'))fs.writeFileSync(p,marca(f,fs.readFileSync(p,'utf8'),id));huellas[f]=huella(fs.readFileSync(p));}
 fs.writeFileSync(path.join(dir,'sw.js'),marca('sw.js',sw,id,huellas));return id;}
module.exports={calcula,marca,marcaPaquete,lista,huella};

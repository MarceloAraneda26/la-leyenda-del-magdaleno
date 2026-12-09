/* Regenera en sw.js las listas AVENTURA (etapas 5 a 8) y ETAPA9 desde tools/aventura-archivos.cjs.
 * Usar después de cambiar páginas, manifiestos, guion o canción de esas etapas; aventura-produccion-check exige que calcen.
 * Uso: node tools/aventura-sw.cjs */
const fs=require('fs'),path=require('path'),aventura=require('./aventura-archivos.cjs');
const file=path.join(__dirname,'..','sw.js');
function actualizar(){
 let s=fs.readFileSync(file,'utf8');const before=s;
 const put=(name,list)=>{const re=new RegExp('const '+name+'=\\[[^\\]]*\\];');if(!re.test(s))throw new Error('sw.js no tiene la lista '+name);s=s.replace(re,()=>'const '+name+'=['+list.map(f=>"'./"+f+"'").join(',')+'];');};
 put('AVENTURA',aventura());
 // ETAPA9 queda vacía mientras la etapa 9 no esté publicada: sw.js se publica y sus rutas adelantarían la etapa secreta.
 put('ETAPA9',aventura.etapa9Publica()?aventura.etapa9Files():[]);
 if(s!==before)fs.writeFileSync(file,s);return s!==before;
}
module.exports=actualizar;
if(require.main===module)console.log(actualizar()?'sw.js actualizado':'sw.js ya estaba al día');

/* Paquete estático limpio: sin herramientas de desarrollo ni QA. */
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),output=path.resolve(process.argv[2]||path.join(root,'dist'));
if(output===root||!output.startsWith(path.dirname(root)+path.sep))throw new Error('El destino debe estar dentro del espacio del proyecto.');
fs.mkdirSync(output,{recursive:true});
const files=['index.html','etapa2.html','etapa2.css','ETAPA_2.md','etapa3.html','etapa3.css','ETAPA_3.md','etapa4.html','etapa4.css','ETAPA_4.md','animaciones.html','ANIMACIONES.md','ARMAS.md','styles.css','mobile.css','menu.css','story.css','manifest.webmanifest','sw.js','movil.html','trailer.html','TRAILER.md','README.md','ETAPAS.md','PUBLICAR.md','CAMBIOS.md','RECORRIDO.md','VERSION.json','ANALISIS_ANIMACIONES.md'];
for(const file of files)fs.copyFileSync(path.join(root,file),path.join(output,file));
for(const folder of ['src','assets','media','animaciones','auditoria_animaciones','auditoria_villanos'])fs.cpSync(path.join(root,folder),path.join(output,folder),{recursive:true});
// Etapas 5 a 8: solo los archivos con que se juegan. prototipo/ guarda además la etapa 9 y material de revisión, que no se publican.
const aventura=require('./aventura-archivos.cjs'),copy=file=>{const to=path.join(output,file);fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(path.join(root,file),to);};
for(const file of aventura())copy(file);
// Etapa 9: solo con M.etapa9Publica=true en src/data.js y con la canción del grupo (nunca con la pista de prueba).
// MAGDALENO_ETAPA9=simular la incluye igual, para las pruebas de tools/aventura-produccion-check.cjs; ese paquete no se publica.
const simular9=process.env.MAGDALENO_ETAPA9==='simular';
if(aventura.etapa9Publica()&&!aventura.etapa9ConCancion())throw new Error('La etapa 9 está marcada como publicada, pero el guion sigue con la pista de prueba (prototipo/etapa9-guion.js).');
if(aventura.etapa9Publica()||simular9){for(const file of aventura.etapa9Files())copy(file);
 if(simular9){const data=path.join(output,'src/data.js');fs.writeFileSync(data,fs.readFileSync(data,'utf8').replace(/^M\.etapa9Publica=false;/m,'M.etapa9Publica=true;'));}}
const edicion=require('./edicion.cjs').marcaPaquete(output);
fs.writeFileSync(path.join(output,'.nojekyll'),'');console.log('Web estática preparada en '+output+' (edición '+edicion+')');

/* Dependencia de desarrollo. El juego no necesita Playwright. */
const path=require('path'),os=require('os');
const candidates=[process.env.MAGDALENO_PLAYWRIGHT,'playwright',path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')].filter(Boolean);
let library;
for(const candidate of candidates){try{library=require(candidate);break}catch{}}
if(!library)throw new Error('Las pruebas necesitan Playwright. Instálalo en el entorno de desarrollo o define MAGDALENO_PLAYWRIGHT con su ruta.');
// MAGDALENO_MOTOR=webkit corre las mismas pruebas en el motor de Safari.
module.exports=process.env.MAGDALENO_MOTOR==='webkit'?require('./webkit.cjs')(library):library;

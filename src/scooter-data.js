/* Etapa 3 local: rumbo a Buenos Aires. Las semillas y los rescates sobreviven al reintento. */
(() => {'use strict';
const M=window.Magdaleno;
const S=window.Scooter={length:8400,downhillAt:4900,checkpoints:[0,1200,2400,3600,4900,6800],saveKey:'magdaleno_scooter_v1',saveVersion:3,rescueAt:[850,3150],viewScale:2.4};
S.names={...Object.fromEntries(M.order.map(id=>[id,M.heroes[id].name])),cote:'Coté'};
S.blocks=[{at:0,name:'EL VECINO · SIN STOCK'},{at:1200,name:'CALLES EN OBRAS'},{at:2400,name:'RUMBO A BUENOS AIRES'},{at:3600,name:'LA CIMA DEL BARRIO'},{at:4900,name:'LA BAJADA DE BUENOS AIRES'},{at:6800,name:'ÚLTIMAS CUADRAS · EL MUÑECO'}];
// Puntos de control de versiones anteriores, para llevar cada guardado al cruce equivalente.
S.oldCheckpoints={1:[0,700,1400,1680,2200,2600],2:[0,900,1800,2700,3500,4300,5200]};
S.kinds={hole:{name:'HOYO',hint:'SALTA O CAMBIA DE CARRIL',jump:27,reach:.43,span:2},cone:{name:'OBRAS',hint:'SALTA O ESQUIVA',jump:20,reach:.39,span:2},car:{name:'AUTO',hint:'CAMBIA DE CARRIL · NO SE SALTA',jump:Infinity,reach:.45,span:27}};
S.pickCompanions=(hero,seed)=>{const pool=[...M.order,'cote'].filter(id=>id!==hero),random=M.rng(seed);for(let i=pool.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}return pool.slice(0,2);};
S.makeObstacles=seed=>{const random=M.rng(seed^0x78b3),rows=[];let i=0;for(let at=150;at<S.length-80;at+=at<S.downhillAt?85:140){
 if(S.rescueAt.some(r=>Math.abs(at-r)<125))continue;
 const safe=Math.floor(random()*3)-1,blocked=[-1,0,1].filter(l=>l!==safe),double=at>=S.downhillAt?i%4!==3:i%3===2,lanes=double?blocked:[blocked[Math.floor(random()*2)]];
 for(const [j,lane]of lanes.entries())rows.push({id:'scooter-'+i+'-'+j,at,lane,kind:at>=S.downhillAt?'car':i%4===0?'hole':i%4===1?'cone':'car',color:Math.floor(random()*5),checked:false});i++;
 }return rows;};
// Plano de 62 a 72 m/s y bajada de 96 a 115 m/s (30-11: antes 50 a 58 y 78 a 95, y antes aún 35 a 41 y 58 a 78).
// En horizontal el lienzo mide 960 px de ancho: con el conductor al 24 % se ven unos 304 m hacia adelante (297 m en vertical, ver encuadre en scooter-render.js),
// cerca de 3,8 s en el plano y 2,4 s en la bajada a velocidad máxima. La racha suma hasta un 12 % (S.streakBonus).
// A 129 m/s el scooter avanza 2,15 m por paso, menos que la zona de choque de 4 m de hoyos y conos.
S.nominalSpeed=distance=>distance<S.downhillAt?62+Math.min(10,distance/500):96+Math.min(19,(distance-S.downhillAt)/50);
S.streakBonus=streak=>1+Math.min(streak||0,10)*.012;
S.vendor='La Vieja Califa acomoda su delantal. Parece una almacenera cualquiera, pero los mira como si ya supiera a qué vienen.\n«Magdaleno tengo. Plata no quiero: déjenme los tres scooters y hacemos trato».\nHace una pausa demasiado larga. Después acerca la botella.';
})();

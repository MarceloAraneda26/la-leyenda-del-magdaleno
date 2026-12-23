(() => {
 'use strict';const M=window.Magdaleno,S=window.Etapa7Sim,X=window.MagdalenoExtras,$=id=>document.getElementById(id),KEY='magdaleno_etapa7_prototipo_v1';
 const canvas=$('game'),held=new Map(),keys=new Set(),keyMap={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',KeyZ:'attack',Space:'attack'};
 let cine=null,hero='marcelo',saved=null,checkpoint=null,sim=S.create(),drawer=null,mode='loading',dialog=null,pendingUlt=false,last=0,acc=0,toastLife=0,stats={remates:0,cote:0},revealTimer=0;
 const A=window.Etapa7Audio;
 try{const q=JSON.parse(localStorage.getItem(KEY));if([1,2,3].includes(q?.schema)&&M.order.includes(q.hero)&&Number.isInteger(q.wave)&&q.wave>=1&&q.wave<=S.C.waves.length){saved=q;hero=q.hero;}}catch{}
 if(!saved&&M.campaignHero?.())hero=M.campaignHero();
 function clear(){held.clear();keys.clear();pendingUlt=false;document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'));}
 function setMode(next){mode=next;espera=null;$('wait').hidden=true;clear();clearTimeout(revealTimer);if(next!=='play'){$('toast').hidden=true;toastLife=0;hideRadio();}for(const id of ['title','paused','dialog','lost','end'])$(id).hidden=id!==next;$('hud').hidden=!['play','paused','dialog','lost','end'].includes(next);$('controls').hidden=next!=='play';$('pause').disabled=next!=='play';requestAnimationFrame(()=>drawer?.resize());}
 function markCheckpoint(){checkpoint={schema:3,hero,wave:sim.wave,boss:sim.wave===S.C.waves.length&&!!sim.boss&&sim.boss!=='done',supportIds:[...sim.supportIds],totals:{time:sim.time,kos:sim.kos,playerHits:sim.playerHits,allyHits:sim.allyHits,remates:stats.remates,cote:stats.cote,partial:sim.partialStats}};}
 function restoreStats(){const t=checkpoint?.totals||{};stats={remates:Math.max(0,Number.isFinite(t.remates)?t.remates:0),cote:Math.max(0,Number.isFinite(t.cote)?t.cote:0)};}
 // Continuar y repetir vuelven al inicio de la oleada, incluidos sus acumulados.
 function save(){if(!checkpoint||checkpoint.wave!==sim.wave||sim.finished)markCheckpoint();saved={...checkpoint,completed:sim.finished};try{localStorage.setItem(KEY,JSON.stringify(saved));}catch{}}
 function select(id){hero=id;document.querySelectorAll('.hero').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.hero===hero)));}
 // Coté por radio: avisos breves con prioridad; uno importante reemplaza al que se está leyendo.
 const GATE=['por la izquierda','por arriba','por la derecha','por abajo'],TRIBE={flaite:['flaite','flaites'],cuico:['cuico','cuicos'],emo:['emo','emos'],otaku:['otaku','otakus'],pokemon:['pokemón','pokemones'],metalero:['metalero','metaleros']};
 // Primera vez que aparece una tribu: quién es y un consejo. Después: «llegaron más…».
 const CALL={flaite:['Ahí vienen flaites, {g}. Son los más rápidos.','Llegaron más flaites, {g}.'],cuico:['Cuicos {g}. Vienen en grupo, no te dejes encerrar.','Ahí vienen más cuicos, {g}.'],emo:['Emos entrando {g}. Pegan poco, pero se mueven rápido.','Llegaron más emos, {g}.'],otaku:['Otakus {g}. Espera que terminen de posar y ahí les pegas.','Ahí vienen más otakus, {g}.'],pokemon:['Pokemones {g}. Son frágiles: con un combo salen.','Llegaron más pokemones, {g}.'],metalero:['Metaleros {g}. Aguantan harto, usa la patada.','Ojo, llegaron más metaleros, {g}. Esos pegan fuerte.']};
 const NUM=['','uno','dos','tres','cuatro','cinco'];let marks=0,talk={emb:0,agua:0},demo=false;let radio={line:'',life:0,pri:0,queue:[],said:{}};
 function cote(line,pri=1,key){if(mode!=='play')return;if(key){if(radio.said[key]>sim.time)return;radio.said[key]=sim.time+20;}const item={line,pri};if(radio.life>0&&pri<=radio.pri){if(radio.queue.length<2)radio.queue.push(item);return;}showRadio(item);}
 function showRadio(item){radio.line=item.line;radio.pri=item.pri;radio.life=Math.min(5.5,2.2+item.line.split(' ').length*.2);$('cote-line').textContent=item.line;$('cote-radio').hidden=false;$('status').textContent='Coté: '+item.line;}
 function tickRadio(dt){if(radio.life<=0)return;radio.life-=dt;if(radio.life<=0){const next=radio.queue.shift();if(next)showRadio(next);else{$('cote-radio').hidden=true;radio.pri=0;}}}
 function hideRadio(){radio={line:'',life:0,pri:0,queue:[],said:radio.said};$('cote-radio').hidden=true;}
 function dirName(v){return Math.abs(v.x)>=Math.abs(v.y)?(v.x<0?'por la izquierda':'por la derecha'):(v.y<0?'hacia arriba':'hacia abajo');}
 function toast(message){$('toast').textContent=message;$('toast').hidden=false;$('status').textContent=message;toastLife=2.6;}
 // Las conversaciones son cinemáticas (src/cinematica.js): personajes en escena, cámara y boca animada.
 function conversation(lines,done){dialog={lines,done,index:0,cine:!!cine};setMode('dialog');if(cine)cine.start(lines.map(l=>l[2]).filter(Boolean).concat(hero,'cote',...sim.supportIds),{lead:hero,place:'Plaza de Parral',blur:false,background:plaza,extras:rivals});showLine();$('next').focus();}
 function showLine(){const [speaker,line,id]=dialog.lines[dialog.index],name=speaker==='hero'?M.heroes[hero].name:speaker;$('speaker').textContent=name;$('status').textContent=name+': '+line;A?.sfx('dialogo');
  $('line').textContent=line;if(dialog.cine)cine.say(id||'voz',line,{name});}
 function advance(){if(!dialog)return;if(++dialog.index<dialog.lines.length){showLine();return;}const done=dialog.done;if(dialog.cine)cine.stop();dialog=null;done();}
 function skip(){if(!dialog)return;dialog.index=dialog.lines.length-1;advance();}
 // Las láminas de los tres que pelean se piden al elegir protagonista y siguen bajando durante la conversación.
 // Los dos compañeros se sortean por adelantado para saber cuáles pedir. Si aún faltan al empezar, la plaza espera.
 let turno=null,espera=null;const SP=window.Etapa7Sprites;
 function lineup(){if(turno?.hero!==hero)turno=S.create(hero);SP?.prepare([hero,...turno.supportIds]);}
 function play(after){const team=[hero,...sim.supportIds],s=sim;
  if(SP&&!SP.ready(team)){setMode('loading');const e=espera={desde:performance.now(),pausar:false};$('wait').hidden=false;$('status').textContent=$('wait-line').textContent;
   // Si durante la espera se cambió de aplicación o se giró el teléfono, la pelea parte en pausa, igual que si hubiera pasado peleando.
   SP.prepare(team).then(()=>{if(espera!==e||mode!=='loading'||sim!==s)return;play(after);if(e.pausar||document.hidden)pause();});return;}
  setMode('play');canvas.focus();reflect();if(after)after();}
 function start(resume=false){X.partida(!!(resume&&saved));sim=resume?S.create(hero,saved):turno?.hero===hero?turno:S.create(hero);turno=null;SP?.prepare([hero,...sim.supportIds]);acc=0;checkpoint=resume?saved:null;restoreStats();markCheckpoint();toastLife=0;$('toast').hidden=true;
  if(resume){play(()=>toast(sim.boss?'Retomas en la pelea con el Campeón':`Retomas desde el inicio de la oleada ${sim.wave}`));return;}
  reflect();const [s0,s1]=sim.supportIds,nm=id=>M.heroes[id].name,HERO={marcelo:'Mira el weon… son harto más de los que calculé.',ruzio:'Chale. Ese barril no se va a ganar solo.',pulga:'Pero weon… ¿todos esos vienen por nosotros?',tobi:'¡Yaaaa la cagooo! Bueno, ya estamos aquí.',pallo:'La wea po weon. Ya, uno por uno y nadie sale herido.'};
  conversation([['Animador · por el parlante','¡Bienvenidos a la última junta de la plaza! Cinco oleadas, puños y patadas.','animador'],['Animador · por el parlante','El grupo que quede en pie se lleva el Corazón de Roble.','animador'],[nm(hero),HERO[hero],hero],
   [nm(s0),'Te cubro por este lado. No vas a pelear solo.',s0],[nm(s1),'Yo voy por el otro. Rompemos la guardia y los sacamos de la junta.',s1],['Coté','Yo miro desde la orilla. Les aviso quién entra y por dónde, y les marco al más peligroso.','cote'],['Coté','¡Vamos, que se puede!','cote']],
   ()=>{save();play();});
 }
 // Fondo de la cinemática: la plaza sin luchadores (el lienzo dibuja en modo vista previa) y las tribus esperando atrás.
 const RIV=[['flaite',.2,.5],['cuico',.3,.47],['metalero',.7,.47],['emo',.8,.5],['otaku',.26,.55],['pokemon',.75,.55]];
 function plaza(g,W,H,cam){g.imageSmoothingEnabled=true;g.drawImage(canvas,W/2-cam.x*W*cam.z,H/2-cam.y*H*cam.z,W*cam.z,H*cam.z);g.imageSmoothingEnabled=false;}
 function rivals(g,W,H,cam,t,P){if(!window.Etapa7Sprites||sim.finished)return;const pinta=g=>{for(const [type,x,y] of RIV){const p=P(x,y),k=.19*H*cam.z/120;g.save();g.translate(p.x,p.y);g.scale(k,k);g.fillStyle='#0003';g.beginPath();g.ellipse(0,2,22,6,0,0,Math.PI*2);g.fill();window.Etapa7Sprites.drawRival(g,{type,face:x<.5?1:-1,attackAge:-1,stun:0,moving:false,walkPhase:0,combo:0},t,120);g.restore();}};if(cam.z>1.25)M.Cinematica.difuso(g,W,H,2,1,pinta);else pinta(g);}
 function reflect(){const p=sim.player;$('hero-name').textContent=M.heroes[hero].name;$('health').textContent=`RESISTENCIA ${Math.ceil(p.hp)}`;$('health').setAttribute('aria-label',`${Math.ceil(p.hp)} de 100 de resistencia`);$('energy').value=p.energy;$('objective').textContent=sim.boss&&sim.wave===S.C.waves.length?`${sim.boss==='done'?'CAMPEÓN DERROTADO':sim.bossLives===1?'EL CAMPEÓN · 2ª VUELTA':'EL CAMPEÓN'} · FUERA ${sim.kos}`:`OLEADA ${sim.wave}/${S.C.waves.length} · FUERA ${sim.kos}`;$('team').textContent='APOYO: '+sim.supportIds.map(id=>M.heroes[id].name).join(' + ')+' · Coté';$('ultimate').disabled=p.energy<100||p.ultAge>=0;$('ultimate').querySelector('small').textContent=p.energy>=100?'REMATE':`${Math.floor(p.energy)}%`;}
 function update(dt){if(mode!=='play')return;const down=d=>[...keys].some(k=>keyMap[k]===d)||[...held.values()].includes(d),vida=sim.player.hp;S.step(sim,demo?demoBot(sim):{left:down('left'),right:down('right'),up:down('up'),down:down('down'),attack:down('attack'),ultimate:pendingUlt},dt);pendingUlt=false;A?.events(sim);X.tick(dt);if(sim.player.hp<vida)X.vibrar('golpe');
  for(const event of sim.events){
   if(event==='power-start'){stats.remates++;X.vibrar('poder');}
   if(event==='agua')X.sumar('pileta');
   if(event==='cote')stats.cote++;
   if(event==='wave-start')toast(`¡Oleada ${sim.wave}!`);
   if(event==='checkpoint'){markCheckpoint();save();toast(`Oleada superada · siguiente: ${sim.wave}`);}
   if(event==='cote'){const v=sim.escape||{x:1,y:0};cote(`Te están rodeando. Sal ${dirName(v)}, yo los distraigo.`,3);}
   if(event==='call'){const c=sim.call,list=CALL[c.type],first=!radio.said['tribu-'+c.type];radio.said['tribu-'+c.type]=1;let line=(first?list[0]:list[1]).replace('{g}',GATE[c.gate]);if(c.n>=3&&!first)line+=' Son '+NUM[c.n]+'.';cote(line,2);}
   if(event==='mark'){const m=sim.mark,[one]=TRIBE[m.type];stats.cote++;cote(m.behind?`¡Atrás tuyo! Te marqué al ${one}.`:(marks++%2?`Te marqué al ${one}: con la marca le pegas más fuerte.`:`El ${one} marcado es el más peligroso. A ese pégale primero.`),2);}
   if(event==='ally-rest'){const a=sim.allies.find(q=>q.rest>3.9);if(a)cote(`${M.heroes[a.id].name} quedó en la banca un rato. Cúbrelo.`,1,'banca-'+a.id);}
   if(event==='checkpoint'){const left=S.C.waves.length-sim.wave+1;cote(left===1?'Bien. Queda la última: vienen de todas las tribus.':`Oleada lista. Respiren, quedan ${NUM[left]||left}.`,2);}
   if(event==='out'&&!sim.boss&&sim.phase==='fight'&&sim.spawned===S.C.waves[sim.wave-1]-0&&sim.enemies.length===1)cote('Queda uno. Termínalo.',1);
   if(event==='wave-start'&&sim.wave===2&&!talk.agua)cote('Un dato: si los empujas fuerte contra la pileta, se van al agua.',1);
   if(event==='agua'){toast('¡AL AGUA!');if(!talk.agua++)cote('¡Al agua! Empújalos fuerte contra la pileta y se van solos.',2);}
   if(event==='campeon-intro'){hideRadio();markCheckpoint();save();talk.emb=0;bossIntro();}
   if(event==='campeon'){toast('¡EL CAMPEÓN!');cote('Es pesado: los golpes casi no lo mueven. Esquiva la embestida y deja que choque.',2);}
   if(event==='embestida-aviso')cote(talk.emb++?(talk.emb%2?'¡Otra embestida! Hazte a un lado.':'Baja la cabeza… ¡sal de la línea!'):'Va a embestir. Sal de la línea roja.',3);
   if(event==='embestida-golpe')cote('Te pilló. Cuando baje la cabeza, muévete de lado.',2,'pillo');
   if(event==='choque'){const b=sim.enemies.find(e=>e.boss),wall=b?.charge.wall;toast('¡CHOCÓ!');cote(wall==='pileta'?'¡Chocó con la pileta! Está aturdido: empújalo al agua o sácalo.':'¡Chocó con la orilla! Está aturdido: ¡sácalo de la junta!',3);}
   if(event==='campeon-vuelve'){toast('¡FUERA! …pero se levanta');cote('Salió, pero vuelve enojado y con dos flaites. Primero ellos, después él.',3);}
   if(event==='campeon-enojado')toast('¡EL CAMPEÓN, ENOJADO!');
   if(event==='campeon-fuera'){toast(sim.bossWater?'¡EL CAMPEÓN, AL AGUA!':'¡EL CAMPEÓN, FUERA!');cote('¡Lo lograron! El invicto ya no es invicto.',3);}
   if(event==='finish')hideRadio();
   if(event==='ally-heal')toast('Pallo: te recupera resistencia');
   if(event==='out')toast('¡FUERA DE LA JUNTA!');
   if(event==='lost'){save();setMode('lost');$('retry').focus();X.derrota({seguir:()=>$('retry').focus()});}
   if(event==='finish'){save();M.aventura?.complete(7,hero);finale();}
  }
  // Al perder o al abrirse una conversación, los avisos de la pelea ya no van: quedaban encima del panel.
  if(mode!=='play'){reflect();return;}
  {const p=sim.player;if(p.hp<35)cote(`Estás bajo de resistencia. Aléjate un poco y deja que ${M.heroes[sim.supportIds[0]].name} pelee.`,2,'bajo');if(p.energy>=100&&p.ultAge<0)cote('Tienes el remate listo. Úsalo cuando estén juntos.',1,'remate');radio.said.remate=Math.max(radio.said.remate||0,sim.time+35);}
  tickRadio(dt);
  if(toastLife>0){toastLife-=dt;if(toastLife<=0)$('toast').hidden=true;}reflect();
 }
 // Entrega del Corazón de Roble y de la página (narrativa, etapa 7). Solo hablan los que están en la plaza.
 function bossIntro(){const nm=id=>M.heroes[id].name,A='Animador · por el parlante',HERO={marcelo:'Calculo que pesa como dos de nosotros. Sin contar el cinturón.',ruzio:'Chale. Ese tiene que ser el tío del metalero.',pulga:'Pero weon… ¿y ese de dónde salió?',tobi:'¡Yaaaa la cagooo! Es gigante.',pallo:'Tranquilos. Grande no significa invencible.'};
  conversation([[A,'¡Momento, momento! Nadie se lleva el Corazón de Roble sin pasar por el campeón de la plaza.','animador'],[A,'¡Treinta y dos juntas sin pisar el pasto! ¡Con ustedes… EL CAMPEÓN!','animador'],[nm(hero),HERO[hero],hero],
   ['Coté','Es pesado: los golpes casi no lo mueven. Pero cuando embiste, va en línea recta.','cote'],['Coté','Si choca con la pileta o con la orilla, queda aturdido. Ahí es cuando lo sacan.','cote'],[nm(sim.supportIds[0]),'Entonces lo hacemos chocar. Yo lo distraigo.',sim.supportIds[0]]],()=>play());}
 function finale(){const team=[hero,...sim.supportIds],nm=id=>M.heroes[id].name,has=id=>team.includes(id),other=(...avoid)=>nm(team.find(t=>!avoid.includes(t))||hero);
  const A='Animador · por el parlante',L=(n,t)=>[n,t,n==='Animador · por el parlante'?'animador':M.Cinematica?M.Cinematica.idOf(n):n];
  const lines=[L(A,sim.bossWater?'¡El campeón se fue al agua! ¡Tenemos ganadores! El Corazón de Roble es de ustedes.':'¡Cayó el campeón! ¡Tenemos ganadores! El Corazón de Roble es de ustedes.'),L(nm(sim.supportIds[0]),'¡El barril es nuestro! Y esta vez lo ganamos juntos.'),L(A,'Adentro venía guardada esta página. El roble le da el carácter, pero la mezcla todavía tiene que madurar.'),
   L(has('ruzio')?'Ruzio':other(sim.supportIds[0],'marcelo'),'¿Cuánto tiempo?'),L(A,'Aquí lo anotaron. La letra no se entiende mucho.')];
  if(has('marcelo'))lines.push(L('Chelo','Esa parte se puede optimizar.'),L(has('pallo')?'Pallo':other('marcelo'),'No digas eso.'));else lines.push(L(has('pallo')?'Pallo':other(),'Entonces hay que tenerle paciencia.'));
  lines.push(L('Coté','Descansen ahora. Para lo que viene, los necesito enteros.'));conversation(lines,showEnd);}
 // Cierre del torneo: primero la ceremonia en la plaza y después la tarjeta con los resultados.
 function showEnd(){X.cerrar({tiempo:sim.time});const names=sim.supportIds.map(id=>M.heroes[id].name),secs=Math.round(sim.time);
  $('champions').textContent=M.heroes[hero].name+', '+names.join(' y ')+', con Coté en la esquina.';
  const rows=[['RIVALES FUERA',sim.kos],['GOLPES',sim.playerHits||0],['REMATES',stats.remates],['AYUDAS DE COTÉ',stats.cote],['TIEMPO',Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')]];
  X.mostrar($('stats').parentElement,$('stats').nextElementSibling);
  $('stats').replaceChildren(...rows.map(([k,v])=>{const d=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;d.append(dt,dd);return d;}));
  $('result-context').hidden=!sim.partialStats;
  $('to-formula').href=M.aventura?M.aventura.href('etapa8.html',hero):'etapa8.html';setMode('end');watch(3500);}
 function reveal(){clearTimeout(revealTimer);$('end-card').hidden=false;$('show-results').hidden=true;$('to-formula').focus();}
 function watch(ms=0){$('end-card').hidden=true;$('show-results').hidden=false;$('show-results').focus();clearTimeout(revealTimer);if(ms)revealTimer=setTimeout(reveal,ms);}
 function pause(){clear();if(espera)espera.pausar=true;if(mode==='play'){save();setMode('paused');$('resume').focus();}}
 function retry(){hideRadio();if(!checkpoint||checkpoint.wave!==sim.wave)markCheckpoint();sim=S.create(hero,checkpoint);restoreStats();acc=0;play();}
 function frame(ms){const dt=Math.min(.1,(ms-last)/1000||0);last=ms;if(mode==='play'){acc+=dt;let count=0;while(acc>=1/60&&count++<7){update(1/60);acc-=1/60;if(mode!=='play'){acc=0;break;}}}else acc=0;drawer?.draw(sim,dt,mode==='dialog'&&dialog?.cine?'preview':mode);A?.music(mode,sim);requestAnimationFrame(frame);}
 for(const id of M.order){const b=document.createElement('button');b.type='button';b.className='hero';b.dataset.hero=id;b.setAttribute('aria-pressed',String(id===hero));const img=document.createElement('img');img.src='../assets/'+id+'.png';img.alt='';const name=document.createElement('span');name.textContent=M.heroes[id].name;b.append(img,name);b.onclick=()=>{select(id);lineup();};$('heroes').append(b);}
 $('start').onclick=()=>start();$('continue').onclick=()=>{hero=saved.hero;select(hero);start(true);};$('pause').onclick=pause;$('resume').onclick=()=>play();$('restart').onclick=retry;$('retry').onclick=retry;$('next').onclick=advance;$('skip').onclick=skip;const toMenu=()=>{save();$('continue').hidden=false;setMode('title');lineup();$('start').focus();};$('menu').onclick=$('lost-menu').onclick=toMenu;
 // Quien venía saltando la conversación a toques no sale al menú sin querer: el botón atiende después de un momento.
 $('wait-menu').onclick=()=>{if(espera&&performance.now()-espera.desde>600)toMenu();};$('show-results').onclick=reveal;$('watch').onclick=()=>watch();
 A?.onChange(on=>{$('sound').setAttribute('aria-pressed',String(on));$('sound').setAttribute('aria-label',on?'Silenciar sonido':'Activar sonido');$('sound').querySelector('span').textContent='SONIDO: '+(on?'SÍ':'NO');});$('sound').onclick=()=>A?.toggle();
 $('again').onclick=()=>{$('continue').hidden=true;setMode('title');lineup();$('start').focus();};
 for(const button of [...document.querySelectorAll('[data-direction]'),$('attack')]){
  const action=button.dataset.direction||'attack';button.addEventListener('pointerdown',e=>{if(mode!=='play')return;e.preventDefault();held.set(e.pointerId,action);button.classList.add('held');button.setPointerCapture(e.pointerId);});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,e=>{held.delete(e.pointerId);if(![...held.values()].includes(action))button.classList.remove('held');});
 }
 $('attack').addEventListener('click',e=>{if(e.detail===0&&mode==='play'){keys.add('KeyZ');setTimeout(()=>keys.delete('KeyZ'),100);}});
 $('ultimate').addEventListener('pointerdown',e=>{if(mode==='play'&&!$('ultimate').disabled){e.preventDefault();pendingUlt=true;}});$('ultimate').addEventListener('click',e=>{if(e.detail===0&&mode==='play')pendingUlt=true;});
 window.addEventListener('keydown',e=>{if(e.code==='KeyM'&&!e.repeat&&!e.target.closest('input,textarea')){A?.toggle();return;}if(e.code==='Escape'){if(mode==='play')pause();else if(mode==='paused')play();else if(espera)$('wait-menu').click();return;}if(e.target.closest('button,a'))return;if(mode==='dialog'&&['Enter','Space'].includes(e.code)){e.preventDefault();if(!e.repeat)advance();return;}if(mode!=='play')return;if(keyMap[e.code]){e.preventDefault();keys.add(e.code);}if(e.code==='KeyV'&&!e.repeat)pendingUlt=true;});
 window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('pagehide',()=>{if(['play','paused'].includes(mode))save();});window.addEventListener('resize',()=>{pause();drawer?.resize();});new ResizeObserver(()=>drawer?.resize()).observe(canvas.parentElement);
 async function load(){try{await Promise.all([...[...M.order,'cote'].map(id=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{M.images[id]=img;resolve();};img.onerror=()=>reject(new Error('No se pudo cargar el personaje '+id+'.'));img.src='../assets/'+id+'.png';})),window.Etapa7Sprites?window.Etapa7Sprites.load():Promise.resolve(false)]);drawer=window.Etapa7Draw.make(canvas);drawer.resize();
  if(M.Cinematica)cine=M.Cinematica.hook({stage:canvas.parentElement,dialog:$('dialog'),next:$('next'),skip:$('skip'),images:M.images,bounds:M.assetBounds});$('start').disabled=false;$('start').textContent='ENTRAR A LA JUNTA →';$('continue').hidden=!saved||saved.completed;setMode('title');reflect();
  // Con una partida guardada lo más probable es continuarla: se adelanta ese equipo.
  if(saved&&!saved.completed&&Array.isArray(saved.supportIds))SP?.prepare([saved.hero,...saved.supportIds]);else lineup();}catch(e){$('load-error').textContent=e.message;$('load-error').hidden=false;$('start').textContent='NO SE PUDO CARGAR';}}
 // Modo demostración (solo con ?qa=1): un bot juega dentro del bucle normal, para capturas y video.
 function demoBot(s){const p=s.player,boss=s.enemies.find(e=>e.boss);if(boss&&boss.charge.state!=='idle'){const ch=boss.charge,rx=p.x-boss.x,ry=p.y-boss.y,side=(rx*ch.dy-ry*ch.dx)>=0?1:-1;let ux=ch.dy*side,uy=-ch.dx*side;if(S.ellipse(p.x+ux*80,p.y+uy*80)>.93){ux=-ux;uy=-uy;}return{left:ux<-.3,right:ux>.3,up:uy<-.3,down:uy>.3};}if(boss&&!(boss.dazed>0)&&!s.enemies.some(e=>!e.boss)){const dx=p.x-boss.x,dy=p.y-boss.y,d=Math.hypot(dx,dy)||1;let ux=0,uy=0;if(d<170){ux=dx/d;uy=dy/d;if(S.ellipse(p.x+ux*60,p.y+uy*60)>.9){ux=-dy/d;uy=dx/d;}}return{left:ux<-.3,right:ux>.3,up:uy<-.3,down:uy>.3};}const targets=s.enemies.filter(e=>e.age>.7&&!(e.boss&&!(e.dazed>0)&&s.enemies.some(q=>!q.boss))).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));if(!targets.length)return{};const e=targets[0],dx=e.x-p.x,dy=e.y-p.y;let ux=e.x-(dx>=0?55:-55)-p.x,uy=dy;const fx=560-p.x,fy=390-p.y,d=Math.hypot(fx,fy),n=Math.hypot(ux,uy)||1;if(d<210&&(fx*ux+fy*uy)/n>0&&(fx*ux+fy*uy)/n<n&&Math.abs(fx*uy-fy*ux)/n<110){const sign=(ux*fy-uy*fx)>0?-1:1;ux=-fy/(d||1)*sign*120;uy=fx/(d||1)*sign*120;}return{left:ux<-12,right:ux>12,up:uy<-12,down:uy>12,attack:Math.abs(dy)<47&&Math.hypot(dx,dy)<113,ultimate:p.energy>=100&&targets.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<170)};}
 if(new URLSearchParams(location.search).has('qa'))window.etapa7QA={demo:on=>{demo=!!on;},snapshot:()=>({mode,hero,sim:JSON.parse(JSON.stringify(sim)),view:{...drawer?.view},held:held.size}),advance,start,pause,preview:()=>setMode('preview'),state:()=>sim,step:(input,n=1)=>{for(let i=0;i<n;i++)S.step(sim,input,1/60);reflect();return sim;}};
 load();requestAnimationFrame(frame);
})();

/* Etapa 6 · Textos. Base: Narrativa_Segunda_Aventura/ETAPA_6_NARRATIVA_v01.md.
 * Hablantes: id de amigo, 'hero' (quien conduce), 'cote', 'repartidor', 'repartidor-tel', 'repartidor-audio', 'elegante' o 'voz'. */
(() => {
 'use strict';
 const D={
  names:{cote:'Coté',repartidor:'Repartidor','repartidor-tel':'Repartidor, por teléfono','repartidor-audio':'Repartidor, por audio',elegante:'Conductor del auto elegante',voz:'Voz desconocida'},
  intro:[['marcelo','Tenemos el agua. Ahora falta algo que no implique meterse al río.'],['pallo','La base de uva. El cuaderno dejó un contacto.'],['repartidor-tel','Me queda una caja. Voy terminando la ruta.'],['pulga','¿Nos la puede guardar?'],['repartidor-tel','Guardada está. En el furgón. Que va andando.'],['ruzio','Ya, bajemos. Yo conozco un camino.'],['cote','Primero que todos tengan sus cosas. La toalla se queda afuera.'],['tobi','Yaaaa la cagooo…']],
  // Comentarios durante la conducción: aparecen de a uno y no detienen la partida.
  radio:{
   mapa:[['marcelo','El mapa dice que por aquí llegamos antes.'],['pulga','El mapa también dice que esto es una calle.']],
   panaderia:[['ruzio','Por detrás hay una salida.'],['pallo','Hay una panadería, Ruzio.'],['ruzio','Antes había una salida.']],
   parada1:[['pallo','Se detuvo a entregar. Acérquense sin chocarlo.']],
   parada2:[['repartidor-audio','Estoy en la esquina. No en esa esquina. En la otra.'],['cote','Ese. Sigan a ese. Después discutimos las esquinas.']],
   conos:[['pulga','¿Ese auto está reservando con conos un espacio que todavía usa otra persona?']],
   amplificador:[['ruzio','Esa van lleva un amplificador amarrado por fuera.']],
   luces:[['tobi','¿Y esas luces? Parece cumpleaños.']],
   'van-espera':[['repartidor-audio','Los espero un poquito. Un poquito.']],
   ruido:[['ruzio','Chale. Ese ruido no lo hacía.']],
   despacio:[['pulga','Despacio. Esa es toda la base que tenemos.']],
   persecucion:[['pallo','Protejan la caja. Vamos al estacionamiento junto a la plaza.'],['cote','Son tres: un auto elegante, una van con parlante y uno que zigzaguea. Les voy avisando.']],
   reservado:[['elegante','Ese carril estaba reservado.'],['pulga','Pero weon… ¡es una calle!'],['cote','Se va a cruzar adelante. Frena un poco y déjalo pasar.']],
   parlante:[['ruzio','Ese parlante está mal amarrado.'],['pallo','Nos está cerrando el paso.'],['ruzio','Por eso. Si se cae, no vamos a pasar.']],
   amp:[['ruzio','Ahí está. Se le cayó. Esquívenlo.']],
   siguiendo:[['tobi','¿Ese nos viene siguiendo?'],['cote','Hace cuatro cuadras. Frena encima, no le den la cola.'],['tobi','Tiene mala señal el mapa, entonces.']],
   atajo:[['ruzio','Este sí lo conozco. Entrada de servicio, a la derecha.'],['pulga','Esa frase ya la usamos hoy.'],['ruzio','Este tiene salida.'],['cote','Ojo: adentro hay una zanja con una rampa de tablones. Entren rápido y la saltan.']],
   salto:[['ruzio','¡Agárrense!'],['pulga','¡Pero weon!']],
   zanja:[['cote','Muy lento para la rampa. Saquen el furgón de la zanja, despacio.']],
   tren:[['cote','Suena la campana del cruce: viene el tren. Si pasan ahora, los dejamos atrás.'],['pulga','¿Ahora ahora?']],
   'tren-bien':[['cote','¡Pasaron! Los tres quedaron del otro lado del tren.'],['ruzio','Chale, pasamos raspando.']],
   'tren-espera':[['cote','Bajaron las barreras. Aguanten unos segundos y cuiden la caja.'],['tobi','Yo la tengo.']],
   'tren-sigue':[['cote','Ya pasó el tren. Ahora sí, vamos.']],
   pasamos:[['tobi','¡Pasamos!'],['ruzio','Les dije.'],['pallo','Ya. Esta te la damos.']],
   oscuro:[['voz','Se están demorando.'],['marcelo','¿Ese nos está ayudando?'],['pallo','Después lo pensamos. Ahora aprovecha.'],['cote','Barrera abierta. Pasen ahora.'],['pulga','¿Y si es una trampa?'],['cote','Entonces pasen rápido.']],
   lote:[['pallo','Entramos. Estaciona en el espacio marcado, despacio.']],
   tobi:[['tobi','¡Tengo la caja! La llevo como guagua.']],
   pallo:[['pallo','Revisé la carga. Aguanta.']],
   cote:[['cote','Auto encima. Lo distraigo, aprovechen de alejarse.']]
  },
  driver:{marcelo:[['marcelo','Yo manejo y navego. Pulga, léeme el siguiente aviso.'],['pulga','Dice: «gire donde no está la panadería».']],
   ruzio:[['ruzio','Ese ruido es la correa. No… es la puerta. No… es Tobi.']],
   pulga:[['pulga','Voy tranquilo. Mientras nadie me reserve un carril, voy tranquilo.']],
   tobi:[['tobi','Por ahí cabemos.'],['pallo','Tobi, el furgón es más ancho que tu bicicleta.']],
   pallo:[['pallo','Cinco personas dándome indicaciones. Encantador. Sigo la ruta más despejada.']]},
  compra:[['repartidor','La última. Después de esta cierro.'],['pallo','Coincide con el sello del cuaderno. Pago yo.'],['ruzio','¿Y de Magdaleno no le queda nada?'],['repartidor','Si quedara, ustedes no andarían buscando esto.'],['ruzio','Chale.'],['pulga','Despacio. Esa es toda la base que tenemos.'],['tobi','La llevo como guagua.'],['tobi','Ya, sin la palmada.'],['pallo','Ahora tenemos dos componentes. Todavía falta el barril.'],['marcelo','Una cosa a la vez. Dejemos esto a salvo.'],['pallo','Busquemos dónde estacionar cerca de la plaza. Ahí revisamos la página siguiente con calma.'],['pulga','¿Por qué todos están mirando para acá?'],['repartidor','Porque también querían la última.']],
  llegada:[['tobi','Igual llegamos bien.'],['ruzio','Bien es una palabra grande.'],['cote','Ya estamos todos. Dejen las cosas y respiren un poco.'],['pallo','Hacía tiempo que no viajábamos así de apretados.'],['pulga','Ahora me acuerdo por qué.']],
  transicion:[['pallo','¿Te suena este barril?'],['repartidor-audio','El Corazón de Roble. Lo entregaron como premio en la junta de la plaza.'],['pulga','¿Y no podemos comprar otro barril?'],['repartidor-audio','Otro sí. Ese, no.'],['marcelo','Ya, fácil. Ganamos el torneo.'],['pallo','La wea po weon.'],['elegante','Nos vemos adentro. El barril sí me lo llevo yo.'],['ruzio','Por lo menos ahí no hay que estacionar.'],['cote','El encargo queda guardado. Entra uno y dos lo acompañan. Yo me quedo cerca.']],
  fallo:[['marcelo','Mira el weon… el desvío era antes.'],['ruzio','Chale. Ese ruido no lo hacía.'],['pulga','Pero weon… ¿quién puso ese cono ahí?'],['tobi','Yaaaa la cagooo. Yo juraba que cabía.'],['pallo','La wea po weon. Ya, revisemos qué quedó suelto.'],['cote','Estamos todos. Nos ordenamos y seguimos.']]
 };
 window.Etapa6Data=D;
})();

/* Etapa 8 · Textos. Base: Narrativa_Segunda_Aventura/NARRATIVA_ETAPAS_5_A_8_v01.md, secciones 7 a 10.
 * Hablantes: id de amigo, 'hero' (protagonista elegido), 'cote', 'enmascarado', 'rival', 'negroni' (solo en la revelación).
 * La identidad del enmascarado no aparece antes de la revelación del epílogo. */
(() => {
 'use strict';
 const D={
  names:{cote:'Coté',enmascarado:'Enmascarado',rival:'Rival de la junta',negroni:'Negroni',voz:'Voz desde la entrada'},
  // Cierre del torneo y primer intento: la mezcla apurada sale mal y se convierte en herramienta.
  prologo:[['marcelo','Ya. Agua Clara, base de uva y el Corazón de Roble. Conecto el notebook y apuramos la crianza.'],['pallo','La página dice que madura con tiempo. No con un notebook.'],['marcelo','La barra dice «años». Le subo la velocidad.'],
   ['ruzio','Chale. El barril está vibrando.'],['pulga','Pero weon… ¿por qué está azul?'],['rival','¡Ese barril es mío!'],['tobi','Yaaaa la cagooo. Eso dejó viendo el mapa desde afuera.'],
   ['pallo','No salió Magdaleno. Salió un problema.'],['cote','Entonces que el problema trabaje para nosotros. Nadie se lo toma.'],['ruzio','Tengo un dispensador de riego. Ahí cabe.'],
   ['marcelo','El cuaderno marca otra dirección: una bodega. Dice «Tiempo Embotellado».'],['pulga','¿Y esa figura con capucha en la entrada?'],['cote','No sé quién es. Entramos juntos y salimos juntos.']],
  radio:{
   inicio:[['cote','Llaves, puertas y nadie se separa. Yo les voy avisando lo que veo.']],
   'sala-emo':[['pulga','Columnas. Buen lugar para esconderse… para todos.']],
   'sala-metal':[['ruzio','Ese escenario está mal armado. Igual que la van de ayer.']],
   'sala-tiempo':[['pallo','Aquí guardan el Tiempo Embotellado. No toquen nada más.']],
   'rival-flaite':[['cote','Llegaron flaites. Vienen rápido y por los lados.']],'rival-pokemon':[['cote','Pokemones. Amagan: no te creas el primer paso.']],
   'rival-emo':[['cote','Un emo. Apenas lo toque la fórmula se va a esconder detrás de una columna.']],'rival-otaku':[['cote','Otaku. Cuando posa, interrúmpelo; si termina la pose, pega fuerte.']],
   'rival-cuico':[['cote','Ahí vienen cuicos. Tiran tarjetas desde lejos: acércate.']],'rival-metalero':[['cote','Metalero. Es pesado, necesita harta fórmula.'],['tobi','Igual que yo.']],
   'formula-baja':[['cote','Te queda poca fórmula. Busquen bidones azules o dejen descansar el dispensador.']],
   'sin-formula':[['cote','Depósito vacío. Si no disparas un rato, se recupera un poco.']],
   'animo-bajo':[['cote','Busca una empanada y respira. Nadie se queda atrás.']],
   azul:[['marcelo','Llave azul. Abre la puerta del patio.']],roja:[['pulga','Llave roja. La puerta del escenario.']],
   tiempo:[['pallo','El Tiempo Embotellado. La mezcla cambia de color… pero todavía no huele bien.'],['hero','Falta algo. La última casilla del cuaderno sigue vacía.']],
   'cerrada:azul':[['hero','Cerrada. Falta la llave azul.']],'cerrada:roja':[['hero','Cerrada. Falta la llave roja.']],'cerrada:tiempo':[['hero','Esa puerta no abre sin el Tiempo Embotellado.']],
   'ayuda:marcelo':[['marcelo','Pulso del notebook. Mareo para todos los cercanos.']],'ayuda:ruzio':[['ruzio','Ajusté la bomba. Depósito lleno.']],'ayuda:pulga':[['pulga','Ya me tienen cansado. ¡Clavada!']],
   'ayuda:tobi':[['tobi','¡Barril va!']],'ayuda:pallo':[['pallo','Respira. Te dejo mejor.']],cote:[['cote','Te los freno un rato. Apunta tranquilo.']]},
  ayudas:{marcelo:'Pulso: marea a los rivales cercanos.',ruzio:'Recarga: llena el depósito.',pulga:'Clavada: marea mucho a los que están encima.',tobi:'Barril: lanza un barril que sienta al primero.',pallo:'Cura: recupera ánimo.'},
  jefe:[['enmascarado','Para llegar hasta aquí se dieron más vueltas que antes.'],['pulga','¿Antes de qué?'],['enmascarado','De cuando todavía llegaban todos a las juntas.'],['hero','¿Te conocemos?'],
   ['enmascarado','Tengo lo que les falta. No se los voy a pasar así no más. Campeonato de fiesta: cinco pruebas.'],['pallo','Con elixir de utilería, ¿cierto?'],['enmascarado','Elixir de mentira. Orgullo de verdad.'],['cote','Ya. Lo hacemos juntos.']],
  provoca:{marcelo:'¿Vas a intentar optimizar esto también?',ruzio:'¿Seguro que no hay una salida por detrás?',pulga:'Tranquilo. Nadie te está provocando.',tobi:'No es de fuerza. Aunque igual podrías levantar la mesa.',pallo:'¿Lo vas a revisar dos veces, doctor?'},
  retos:{
   alseco:{intro:[['enmascarado','Al seco. Una botella de elixir, de corrido, sin perder el ritmo.'],['tobi','Eso es fácil.'],['enmascarado','Al ritmo, dije. Y las burbujas rojas son mías: no las toquen.']],win:[['enmascarado','Nada mal. Siguiente.']]},
   decabeza:{intro:[['enmascarado','De cabeza. La sala da vueltas; ustedes no.'],['ruzio','Yo ya estaba dando vueltas.'],['enmascarado','Y a veces les voy a pedir lo contrario. Pongan atención.']],win:[['pulga','Ni me mareé. Casi.']]},
   africano:{intro:[['enmascarado','Ahora este vaso.'],['pulga','Pero weon… ¿y ese vaso?'],['enmascarado','La prueba es de precisión.'],['ruzio','Es un vaso serio.'],['cote','Va a correr viento. Si te da hipo, corriges y sigues.']],win:[['tobi','¡Pop! Así se hace.']]},
   brindis:{intro:[['enmascarado','El brindis imposible: el orden de los nombres importa. Y yo hablo mucho.'],['marcelo','¿Cuántas rondas?'],['enmascarado','Tres. En la última, nadie se queda en su puesto.']],win:[['marcelo','Orden perfecto. Te faltó hablar más fuerte.']]},
   ultima:{intro:[['enmascarado','La última ronda no la gana uno solo.'],['cote','Por fin una prueba con sentido.'],['enmascarado','Y cuando aparezca mi máscara, nadie se mueve.']],win:[['enmascarado','Así era. Todos a la vez.']]},
   fallo:[['enmascarado','Otra vez. Como en las juntas: nadie se va hasta que sale bien.'],['cote','Respira. Lo repetimos.']]},
  victoria:[['enmascarado','Ganaron. Esto es suyo.'],['pallo','Esencia… dice la etiqueta. Y abajo, con plumón: «Listerine».'],['pulga','Pero weon. ¿Todo esto por ese frasco?'],
   ['pallo','Por lo que tiene adentro. No se pongan creativos con los frascos de la casa.'],['ruzio','Yo iba a preguntar no más.'],['enmascarado','Ahora la fórmula está completa.'],['marcelo','Oye, por último dinos cómo te llamai.'],['enmascarado','Guárdenme un puesto.']],
  epilogo:[['cote','Ya. Cada uno pone lo suyo. Despacio, que esta vez no hay apuro.'],['ruzio','El Agua Clara. De la playita.'],['pulga','La base de uva. Entera, sin un rasguño.'],['tobi','El Corazón de Roble. Sin palmada.'],
   ['marcelo','El Tiempo Embotellado. No apuré nada, lo juro.'],['pallo','Y la esencia. Con cuidado.']],
  prueba:[['ruzio','Chale… quedó igual.'],['pulga','Igual, igual.'],['tobi','Yaaaa la cagooo.'],['pallo','Esta vez sí.'],['marcelo','Como la botella de Don Mario. La de verdad.'],['pulga','¿Y el favor que le debemos a la Vieja Califa?'],['cote','Ese queda para otra junta.']],
  llega:[['voz','¿De verdad iban a empezar sin mí?']],
  revelacion:[['marcelo','Mira el weon… ¡Negroni!'],['cote','¡Podrías haber avisado que venías!'],['negroni','Quería darles una sorpresa.'],['pallo','Te quedó grande la sorpresa.'],
   ['negroni','Supe que andaban buscando la fórmula. Y hace rato que quería volver a juntarme con ustedes.'],['negroni','Les abrí la barrera en Parral, les hablé de las juntas, les pedí un puesto…'],['negroni','Pensé que me iban a cachar al tiro.'],
   ['pulga','¡Andabai con máscara y otra voz, po!'],['tobi','Ya, toma esta silla.'],['cote','Hazte un espacio. Ahora sí estamos todos.'],['negroni','¿Quedó bueno?'],['ruzio','Siéntate.']],
  cierre:'La receta estaba completa. La junta también.'
 };
 window.Etapa8Data=D;
})();

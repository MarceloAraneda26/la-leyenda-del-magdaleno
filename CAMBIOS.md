# Cambios de versión

## 0.12.3: Señal débil · 23 de diciembre de 2026

- **Con mala señal el juego abre igual.** Si ya se guardó en el equipo y la red no responde en 3 segundos, usa la copia guardada. Antes esperaba sin límite: en la prueba, más de un minuto sin abrir; ahora, unos 3,4 segundos.
- Sin conexión también abre antes donde el sistema demora en avisar que no hay red.
- Con buena señal nada cambia: se sigue viendo siempre lo último publicado. Cada publicación lleva una marca (`tools/edicion.cjs`, la pone `tools/build-web.cjs`) y cada página recuerda de cuál salió, así nunca se combina con archivos guardados de otra mientras haya red, aunque no cambie el número de versión.
- La copia guardada ya no puede quedar con archivos de otra publicación: el paquete lleva la huella de cada archivo y solo se guarda lo que coincide.
- Prueba nueva `tools/senal-check.cjs`: red que no contesta, red que se corta a medio archivo, señal que vuelve, publicación nueva, archivos atrasados al instalar, página abandonada, almacenamiento con fallas y service worker reiniciado.
- Las pruebas pueden correr en el motor de Safari con `MAGDALENO_MOTOR=webkit` (`tools/webkit.cjs`).

## 0.12.2: Arreglos para iPhone y iPad · 23 de diciembre de 2026

Revisión del código contra lo que Safari admite. Son correcciones deducidas del código y de su documentación: falta confirmarlas en un equipo real.

- **Botones que se mantienen apretados:** ya no debería aparecer la lupa ni el menú «Copiar» sobre los controles en ninguna etapa.
- **Sonido:** se retoma después de una llamada o de cambiar de aplicación. Antes la etapa podía quedar muda. La pregunta de sonido recuerda revisar el modo silencio.
- **Etapas 5 a 8:** deslizar hacia abajo ya no hace rebotar la página, que en Safari podía recargar la etapa.
- **Etapa 8, brindis:** las caras que no cuentan se ven grises también en Safari, donde salían a color.
- **Etapa 7:** el fondo de la conversación se ve desenfocado también en Safari.
- **Flechas de los botones:** son dibujos, porque como carácter el iPhone las muestra como emoji.
- **App instalada:** se quita el estilo de barra de estado que dejaba una franja vacía al pie. Quien ya la instaló verá el arreglo solo si borra el ícono y lo agrega de nuevo, pero eso borra el avance guardado en la app: conviene hacerlo al terminar la campaña.
- **INSTALAR** da en iPhone y iPad la indicación correcta (Compartir) y avisa que la app parte con el avance en cero. En pantallas chicas el aviso ahora queda a la vista, también en Android. `movil.html` explica además que Safari puede borrar el avance tras siete días sin jugar.
- Prueba nueva `tools/safari-check.cjs`: imita en Chrome las diferencias de Safari en las ocho etapas.

## 0.12.1: Etapa 5 más liviana · 22 de diciembre de 2026

- **Etapa 5:** de 0,86 a 0,35 MB. Las cinco láminas de nado pasan a WebP sin pérdida y un solo lado; el otro se arma en espejo al cargar. El dibujo es idéntico, píxel por píxel, hacia los dos lados.
- Si falla la descarga de una lámina de nado, se pide otra vez.
- `tools/peso-check.cjs` cubre también la etapa 5: peso, dibujo hacia los dos lados, reintento y partida sin conexión.

## 0.12.0: En vertical, menús iguales y etapas 7 y 8 más livianas · 22 de diciembre de 2026

- **Las ocho etapas se juegan con el teléfono en vertical.** Las etapas 1 a 4 ya no piden girarlo. Cada una acomoda la cámara, el marcador y los botones, y deja ver los obstáculos con la misma anticipación que en horizontal o más. Girar a mitad de partida la deja en pausa y la conserva. El juego instalado tampoco fuerza la horizontal.
- **Conversaciones en vertical.** Los grupos grandes van en dos filas para que se vean todas las caras, y el retrato de quien no está en la escena sale solo mientras habla.
- **Un mismo estilo de menús.** Portadas, cabecera, pausa, derrota, cierre y opciones comparten `menu.css`; cada etapa conserva su color. El menú con las ocho etapas se abre desde cualquiera.
- **Etapa 7:** de 7,87 a 1,67 MB. **Etapa 8:** de 1,65 a 0,67 MB, con un dibujo menos costoso. Las láminas pasan a WebP sin pérdida y un solo lado: el otro se dibuja en espejo.
- **Correcciones.** Los amigos ya no se duplican al volver a la portada de la etapa 4. La pelea de la etapa 7 no parte sola si se cambió de aplicación durante la carga. La etapa 8 reintenta la carga si falla la red. En pantallas bajas los botones de cierre se ven sin deslizar. En el teléfono los avisos ya no nombran teclas.
- La guía de controles (`movil.html`) cubre las ocho etapas.
- Pruebas nuevas: `vertical-etapa1-check`, `vertical-etapas23-check`, `vertical-etapa4-check`, `menus-check` y `peso-check`, en `tools/`.

## Para volver a jugar: medallas, ventajas, modo tranquilo y control · 22 de diciembre de 2026

Tercera tanda de mejoras de la auditoría del 21 de diciembre.

- **Medallas.** Cada etapa entrega bronce por terminarla, y plata u oro según sus metas (no caer, los 6 desvíos, las 6 páginas, la carga con 85 %). El cierre muestra la medalla, el tiempo, el récord y qué falta para la siguiente. La mejor queda marcada en el menú de etapas. Una partida guardada antes de este cambio recibe bronce.
- **Ventaja de cada amigo en las etapas 2 y 5.** Chelo recarga antes el ánimo de Coté y ve más lejos en la poza; Ruzio resiste más; Pulga salta más alto y recarga antes el impulso; Tobi pierde menos ritmo; Pallo recupera vida cada 15 segundos sin golpes. Se lee al elegirlo.
- **Modo tranquilo.** Mitad de daño o dos vidas más, según la etapa. Se ofrece una sola vez, tras tres derrotas, y se cambia en «opciones» de la portada. Llega hasta la medalla de plata.
- **Control de consola en las ocho etapas:** menús, conversaciones, partida y pausa. Vibran los golpes y las definitivas, en el control o en el teléfono, y se puede apagar en «opciones».
- **Fondos de las etapas 2, 3 y 4.** Seis tipos de fachada, cordillera y edificios lejanos, árboles, cables y faroles con luz.
- **Etapa 1 más grande.** En un monitor de 1920 × 1080 el cuadro pasa de 43 % a 76 % de la pantalla.
- Código en `src/extras.js`, `src/mando.js` y `src/fachadas.js`. Pruebas en `tools/extras-check.cjs` y `tools/mando-check.cjs`.

## La definitiva se ve completa antes de cada conversación · 22 de diciembre de 2026

- En la etapa 1, al soltar a un amigo con la definitiva, la conversación aparecía justo en el golpe y el efecto no se alcanzaba a ver. Ahora espera a que terminen el gesto y el efecto. Lo mismo a mitad y al final de los dos jefes.
- Tocar rápido SEGUIR en las conversaciones ya no deja su texto marcado.
- Prueba en `tools/definitiva-check.cjs`.

## Lanzar el arma y agacharse en la etapa 4 · 22 de diciembre de 2026

- **Lanzar (X o botón nuevo):** en la calle hacia los arcades cada amigo lanza su arma con las reglas de la etapa 1: 3 tiros al partir, 5 como máximo. Cada tiro vale dos golpes, así que una vieja sapa se va con uno.
- **Latas:** doce en el camino, una antes o dentro de cada pelea y otra al comenzar cada tramo. Cada una da un tiro; con los cinco completos quedan en el suelo.
- **Agacharse (↓ o botón AGACHA):** los chismes pasan por encima. Los pasteros igual pegan. Los chismes ahora salen a la altura de la boca de la vieja sapa.
- **Tiros guardados:** la cuenta se guarda en cada tramo; al volver tras una caída hay al menos 3. Las partidas guardadas antes de este cambio siguen sirviendo.
- **Celular:** siete botones en la calle. El de la definitiva muestra la energía (antes su texto se salía) y los avisos van arriba para no tapar la pelea.
- Lo que comparten las etapas 1 y 4 quedó en `src/lanzar.js`. Prueba en `tools/etapa4-distancia-check.cjs`.

## Lanzar el arma y agacharse en la etapa 1 · 22 de diciembre de 2026

- **Lanzar (X o botón nuevo):** cada amigo lanza el arma que ya usa. Se parte con 3 tiros, se llevan hasta 5 y cada lata del camino devuelve uno. Cada tiro quita 20, el doble que un golpe, no da energía y alcanza cerca de media pantalla. No sirve para romper el nudo de los rescates.
- **Tiros guardados:** la cuenta se guarda en el punto de control; al volver tras una caída hay al menos 3.
- **Agacharse (↓ o botón AGACHA):** esquiva los papeles y avisos que vuelan a la altura de la mano. Se puede avanzar, golpear y lanzar agachado. En una plataforma, el mismo botón sigue sirviendo para bajar.
- **Pasadas bajas:** una por zona (andamio, baranda y tronco), con dos latas debajo. También se pueden saltar por encima.
- Los papeles de las facturas y correos ahora vuelan rectos a la altura del pecho, para que agacharse los esquive.
- El botón de comenzar espera a que estén cargados todos los archivos: con una conexión lenta se podía partir antes y la partida fallaba.
- Las poses salen de las piezas de cada personaje; no hay imágenes nuevas. Código en `src/distancia.js`, prueba en `tools/distancia-check.cjs`.

## Pregunta «¿Dónde vas a jugar?» · 22 de diciembre de 2026

- La primera vez se pregunta si se juega en **teléfono o tablet** o en **computador**, justo antes de la pregunta de sonido. Lo que detecta el navegador va destacado, así que casi siempre basta con aceptar.
- La respuesta decide los controles y las instrucciones de las ocho etapas. Antes solo mandaba la detección, que se equivoca en notebooks con pantalla táctil y tablets con teclado.
- En la portada de cada etapa queda «Controles de teléfono · cambiar» (o «de computador»), por si alguien se equivoca.
- `src/equipo.js` aplica la elección en un solo lugar: reemplaza las consultas de puntero del navegador en `matchMedia` y en los estilos. Las etapas no cambiaron su código.
- `tools/inicio-check.cjs` prueba las elecciones cruzadas (teléfono en un computador y al revés) en las ocho etapas.

## Publicado el 21 de diciembre: etapa 5 más larga y personajes secundarios nuevos · 21 de diciembre de 2026

Segunda tanda de mejoras de la auditoría del 21 de diciembre.

- **La etapa 5 dura casi el triple.** Una ruta perfecta pasó de unos 30 a unos 80 segundos (cerca de 110 con pausas). El comienzo es el mismo y después vienen tres tramos nuevos, cada uno con su explicación al entrar:
  - *El bosque de huiros:* las algas frenan y el IMPULSO las corta. Hay dos buzos.
  - *Los troncos de la balsa:* cuatro troncos suben y bajan; hay que esperar el momento de pasar.
  - *La poza oscura:* se ve solo alrededor de quien nada, y COTÉ alumbra mientras dura su ayuda.
- **Salida con persecución.** Al tomar el Agua Clara despierta un último buzo, que sigue al jugador hasta la bandera. Una corriente a favor ayuda a escapar.
- **Páginas del cuaderno.** Hay seis, optativas y fuera del camino corto. Se cuentan en el marcador y en el cierre.
- **Cinco puntos de descanso** en vez de dos. Las partidas guardadas antes siguen sirviendo, pero el Agua Clara ahora está más adelante.
- **Buzos redibujados**, con aletas que baten, tanque y máscara.
- **Personajes secundarios con cuerpo entero**, en el estilo de los amigos: Vecino Clandestino (etapa 2), Vieja Califa (etapa 3), Don Mario (etapa 4), Repartidor y conductor elegante (etapa 6). Antes eran retratos de bloques. Ahora aparecen en escena con el grupo y mueven la boca al hablar.
- **Enmascarado y revelación de la etapa 8** con el arte que ya existía en `personajes_16bit_detallados`. En la revelación, la máscara que se ve es la misma que llevaba puesta. Los archivos se llaman `enmascarado` e `invitado`, sin nombrar a la persona.
- Los dibujos se generan con `tools/secundarios-sprites.cjs` y sus datos están en `src/secundarios.js`.
- Pruebas: `tools/etapa5-check.cjs` recorre la etapa completa con los cinco amigos, con y sin páginas, y `tools/secundarios-check.cjs` es nueva.

## Publicado el 21 de diciembre: sonido, comienzos y controles más claros · 21 de diciembre de 2026

Primera tanda de mejoras de la auditoría del 21 de diciembre.

- **Pregunta de sonido.** La primera vez que se abre el juego aparece «¿Jugar con sonido?» (`src/sonido.js`), en cualquiera de las ocho etapas. Se responde una vez y se puede cambiar con el botón de sonido o la tecla M. Antes el sonido partía apagado y nada lo avisaba.
- **La etapa 5 ya suena.** Tiene música propia, brazadas, burbujas, impulso, choque con el buzo, puntos de regreso y premio, además del botón de sonido.
- **Etapa 8, comienzo con calma.** Durante los primeros 4 segundos (y al reintentar) nadie ataca. Al comienzo de la bodega sale un solo rival de práctica, de frente y con la mitad del daño, hasta marearlo o por 25 segundos. Sin moverse, antes se perdía a los 9 segundos; ahora, a los 29.
- **Etapa 8, rivales cercanos.** Se detienen a un paso (1,3 casillas en vez de 0,7), así se ven de cuerpo entero y no tapan la pantalla. El alcance de sus golpes se ajustó para que puedan pegar desde ahí.
- **Etapas 5 a 8 en computador.** Se ocultan la cruceta y la palanca, y el juego llega hasta el borde inferior. Las acciones quedan chicas en una esquina, con su tecla y el tiempo que falta para volver a usarlas.
- **Instrucciones según el equipo.** En pantalla táctil la portada explica los botones; en computador, las teclas.
- **«Saltar conversación» en todas las etapas.** Se agregó en las etapas 1, 2, 3, 4, 5 y 7. El botón mide 44 px de alto y también funciona con el teclado.
- **Textos de 12 px como mínimo** en menús, marcadores y botones. Los subtítulos de las conversaciones ya no se achican en celular horizontal (15 px como mínimo) ni pasan por debajo de SEGUIR.
- Prueba nueva `tools/inicio-check.cjs` para todo lo anterior. Las pruebas que juegan como una persona nueva dejan contestada la pregunta con `tools/sin-pregunta.cjs`.

## Sin publicar: pruebas más estables · 12 de diciembre de 2026

- `tools/etapa6-check.cjs` fallaba a veces en la persecución («No se abrió la barrera o no se cerró el portón»). El piloto automático corría por tramos y, entre uno y otro, el juego seguía en tiempo real sin conductor. Además, tras la derrota forzada el reintento deja 60 de integridad y el piloto llegaba a 0 según dónde quedaran los perseguidores. Ahora el piloto corre dentro de la página sin pausas, la integridad se repone para ese tramo (que revisa la barrera y el portón, no la supervivencia) y, si falla, el mensaje muestra el estado del juego. Pasó 15 veces seguidas, con tres corridas en paralelo.
- `etapa5-check`, `etapa7-check`, `etapa7-refinement-check`, `combat-assets-check`, `motion-assets-check` y los `prepare-*` buscaban el servidor en el puerto 4189; ahora usan el 4173 de `tools/server.cjs`, como las demás pruebas. Se puede cambiar con `MAGDALENO_TEST_URL`.
- Las 39 pruebas de `tools/*check*.cjs` pasan con el servidor local.

## Sin publicar: retos de la etapa 8 jugables con el dedo · 12 de diciembre de 2026

Jugadores contaron que los retos de beber, como «El africano», no se podían completar en el celular. Se revisó cada reto con toques reales en 393 × 852 (vertical) y 844 × 390 (horizontal). Aparecieron dos causas:

- **En horizontal, el africano no recibía el dedo.** `etapa5.css` deja la barra de controles sin `pointer-events` y solo reactiva los botones. La barra deslizable es un `div`, así que en horizontal ningún toque llegaba al reto y siempre se perdía. Ahora la barra recibe el dedo.
- **Con el dedo, el indicador del africano llegaba tarde.** Seguía al dedo con unos 110 ms de retraso, que se sumaban a la reacción de la persona. Frente a una zona que al final se mueve rápido, eso lo hacía casi imposible. En un modelo de jugador con 0,18 s de reacción (60 partidas), el dedo ganaba 4 y el teclado 59. Ahora el indicador sigue al dedo en unos 33 ms y el dedo gana 57, a la par del teclado o algo por debajo; con 0,25 s, el dedo gana 1 y el teclado 8. La meta (llenar el vaso en 24 s), la zona que se achica, las ráfagas y el hipo no cambian.

Entrada simplificada, con un solo gesto por reto y zonas grandes:

- **Al seco:** se toca en cualquier parte de la pantalla del reto, además del botón TOCA. La ventana de tiempo sigue siendo la misma.
- **De cabeza:** se toca la pantalla del lado donde quedó lo que se nombra (arriba, abajo, izquierda o derecha de la sala). En celular horizontal se oculta la cruceta, porque quedaba encima de la sala y un toque «abajo» podía caer en ▲.
- **El africano:** se deja el dedo en cualquier parte de la pantalla y se desliza de lado a lado; la posición del dedo coincide con la barra dibujada. La barra de abajo sigue funcionando y siempre muestra dónde está el indicador.
- **El brindis y La última ronda:** siguen con los botones de los amigos (60 × 72 px en vertical), porque tocar la cara en pantalla daría la respuesta.
- La tarjeta «Cómo se juega» y el «Tu control» de la cuenta regresiva describen el gesto táctil de cada reto.
- En celular horizontal, durante un reto, ya no aparece el aviso flotante, que tapaba la parte de abajo de la sala; el aviso superior dice lo mismo. «De cabeza» ahora dice «lo opuesto al SUELO» (antes, «a el SUELO»).

Prueba nueva `tools/etapa8-tactil-check.cjs`: juega los cinco retos solo con toques reales del navegador (CDP), en vertical y horizontal, con los controles de abajo y con la zona grande de la pantalla. Antes de cada toque revisa que el control se vea, mida al menos 44 px y que el dedo caiga sobre él. Antes del cambio fallaba el africano en horizontal; ahora pasan las 15 combinaciones. Capturas en `qa/etapa8/tactil/`.

## Sin publicar: nombres de la mesa del epílogo sin montarse · 11 de diciembre de 2026

- En la mesa del epílogo de la etapa 8, en pantallas anchas, los nombres de los componentes se montaban unos sobre otros («BASE DE UVACORAZÓN DE ROBLE…»). Ahora se mide cada nombre: si no cabe en su espacio pasa a dos líneas y, si tampoco cabe, se usan los nombres cortos escalonados. Los cinco van siempre con el mismo tamaño de letra. En celular se ven igual que antes.

## Sin publicar: botón local oculto en el final de la etapa 8 · 10 de diciembre de 2026

- En el sitio publicado, el final de la etapa 8 mostraba «VER LAS ETAPAS LOCALES», que lleva a una página que no existe fuera del servidor local. El código lo ocultaba, pero la regla `.link-button{display:flex!important}` de `etapa6.css` le ganaba al atributo `hidden`. Ahora `.link-button[hidden]` se oculta siempre.
- `tools/aventura-produccion-check.cjs` revisa si los botones del final se ven de verdad (estilo calculado) y no solo el atributo.

## Sin publicar: retos de la etapa 8 más fáciles de entender · 9 de diciembre de 2026

Algunos jugadores comentaron que los retos del enmascarado, como «El africano», cuestan entenderlos. La dificultad y la duración de cada reto son las mismas: metas, tiempos, trampas y semillas no cambian. Una prueba comparó con la versión publicada, con varias semillas, los tres modos de juego (bien, mal y sin jugar), y el resultado y el tiempo coinciden cuadro a cuadro.

- **Antes de cada reto, tarjeta «Cómo se juega».** Reemplaza el cartel que se mostraba 2 segundos y avanzaba solo. Dice la meta con cifras (por ejemplo, «acertar 18 de 24»), el control según el aparato (botón o teclas) y la trampa del reto. Incluye una demostración animada en la que se ve qué toca el jugador de ejemplo, con otra semilla para no adelantar el orden real. Espera a que el jugador toque «¡LISTO! EMPEZAR» (o Enter o Espacio). En computador va en dos columnas y en celular vertical, en una.
- **Aviso superior con marcador.** Además de la instrucción del momento, muestra cuánto falta y cuántos errores quedan: «Aciertos 5 de 18 · errores 1 (máx. 3)», «Vaso 51 % · quedan 21 s», etc. Se pone rosado cuando aparece una trampa o una variante: burbuja roja, AL REVÉS, vuelta de la sala, ráfaga, hipo, botones barajados, máscara o turno doble.
- **Respuesta inmediata en pantalla.** «¡PERFECTO!», «¡BIEN!», «FUERA DE TIEMPO», «SE PASÓ», «¡ERA TRAMPA!» o «¡ERA LA MÁSCARA!». Si fue un error, muestra lo correcto: la flecha que correspondía en «De cabeza» y el amigo que tocaba en «La última ronda».
- **El africano:** la barra táctil de abajo ahora muestra la zona verde y la posición del indicador, que antes quedaba fija al centro. El indicador dice «TÚ» y cambia a rojo fuera de la zona. Hay un vaso grande con el porcentaje y una flecha que sube o baja. La ráfaga dice hacia qué lado va a empujar la zona. La barra bajó un poco para que el aviso superior no la tape.
- **Otros retos:** en «Al seco», el círculo dice «TOCA AQUÍ» y las burbujas rojas muestran «¡NO!» al acercarse. En «El brindis», cada cara lleva su lugar (1.º, 2.º…), las distracciones dicen «NO CUENTA», la casilla que sigue parpadea y los botones se marcan en rosado cuando cambian de lugar. En «La última ronda», los turnos dobles marcan 1.º y 2.º.
- **Controles:** en computador, bajo los botones del reto se lee qué teclas usar. Durante «¡PREPARADOS!» el control del reto brilla y se lee «Tu control: …».
- **Al fallar:** la tarjeta dice por qué se perdió («Llegaste a 4 errores y el máximo es 3», «El vaso llegó a 40 % en 24 s», «En el lugar 3 iba Tobi y tocaste a Pallo») y da un consejo concreto. Tiene el botón «VER CÓMO SE JUEGA» para repasar la tarjeta antes de reintentar. La pausa también recuerda cómo se juega el reto en curso.
- `tools/etapa8-check.cjs` revisa que cada reto tenga su tarjeta completa, que la tarjeta espere al jugador, que cada fallo tenga motivo y consejo, y que en celular el botón para empezar se vea y mida al menos 44 px.
- Capturas del antes y el después en `qa/etapa8/retos-claros/` (`antes_*` y `despues_*`).

## Sin publicar: videoclip de la etapa 9 en Drive · 9 de diciembre de 2026

- El final de la etapa 8 tiene el botón «▶ VER EL VIDEOCLIP», que abre en otra pestaña el video final en Google Drive. Solo lo pueden ver las personas con quienes se comparte el archivo, como lectores y sin descarga. El botón aparece al terminar la campaña o si ya estaba desbloqueada, también en el sitio publicado.
- El video no se sube al repositorio, que es público, ni se inserta dentro de la página: con acceso restringido, Safari y Chrome bloquean la sesión de Google dentro de un marco.
- `tools/aventura-produccion-check.cjs` revisa que el botón esté visible, apunte a Drive y abra en otra pestaña.

## Sin publicar: etapa 9 lista para publicarse cuando esté la canción · 9 de diciembre de 2026

- Interruptor `M.etapa9Publica` en `src/data.js` (hoy `false`): con `true`, el menú y el final de la etapa 8 llevan a la etapa 9 y el armado suma sus archivos. Sin la canción del grupo, el armado se detiene.
- `tools/etapa9-cancion.cjs` pone la grabación en el videoclip, recalcula el lipsync y sugiere el pulso; `tools/aventura-sw.cjs` regenera las listas de `sw.js`.
- `tools/aventura-produccion-check.cjs` revisa además un paquete simulado con la etapa 9 publicada; `tools/etapa9-assets-check.cjs` vuelve a pasar.
- Pasos en `prototipo/ETAPA_9.md`, «Publicar la etapa 9» (archivo local: la etapa 9 y su diseño no se suben al repositorio hasta publicarla).

## 0.11.0: La fórmula imposible (etapas 5 a 8) en el sitio publicado · 8 de diciembre de 2026

- La campaña tiene ocho etapas en cualquier dirección, no solo en el servidor local. Al terminar la etapa 4 aparece el botón para seguir a La Balsa.
- El paquete publicado lleva solo los archivos con que se juegan las etapas 5 a 8: 137 archivos y 9,6 MB, con páginas, scripts, estilos, láminas de movimiento y combate, y los cuadros de los rivales de la etapa 8. La lista sale de `tools/aventura-archivos.cjs`. La etapa 9, el menú de revisión de `prototipo/` y el material de trabajo (láminas de revisión, zips y versiones realistas) no se publican.
- Sin conexión: el service worker guarda en segundo plano las etapas 5 a 8 después de instalar, para no demorar la primera carga, y también las guarda al jugarlas.
- Textos: las páginas 5 a 8 ya no dicen «Prueba local» ni «PRUEBAS LOCALES», el encabezado y los botones de menú vuelven al menú principal, y los avisos de error piden recargar la página en vez de abrir el servidor local.
- Etapa 9 secreta: sigue solo en el servidor local. En el sitio publicado, terminar la etapa 8 deja guardado el desbloqueo, pero no muestra la pista ni el botón de etapas locales.
- Prueba nueva `tools/aventura-produccion-check.cjs`: arma el paquete, lo sirve como dominio externo y revisa el menú de ocho etapas sin la secreta, cada etapa en escritorio y celular sin archivos faltantes, la lista sin conexión y el final de la etapa 8.

## 0.10.12: etapas más largas, Coté de apoyo, cinemáticas y recuerdos escolares nuevos · 7 de diciembre de 2026

- Etapa 3: el recorrido pasa de 5200 a 8400 m y dura unos 3 minutos limpios (antes 2 minutos y 28). Los scooters van de 32 a 39 m/s en el plano y de 58 a 78 m/s en la bajada (antes 25 a 30 y 46 a 62). La calle se dibuja a 2,4 píxeles por metro (antes 1,6), así que el avance se ve cerca del doble de rápido. Las zonas de choque conservan su tamaño en pantalla.
- Etapa 3: rescates a los 850 y 3150 m, cruces en 0, 1200, 2400, 3600, 4900 y 6800 m, y bajada desde los 4900 m, que ahora dura unos 46 segundos (antes 29). En el plano hay una fila de obstáculos cada 85 m (antes 112), una cada 2 a 2,7 segundos. Los guardados de versiones anteriores siguen en el cruce equivalente.
- Etapa 1: la Ciudad de los Pendientes suma 18 columnas y hay cinco pendientes más entre las tres zonas. Enemigos, proyectiles, peligros y jefes tienen un 15 % más de resistencia y daño. Después de caer a un hoyo, la protección dura 1,6 segundos (antes 1), para no volver a caer de inmediato si hay un enemigo al borde. La partida simulada pasa de unos 132 a 157 segundos; el bot sin ayudas muere en 2 de 5 partidas (antes ninguna).
- Etapa 2: el recorrido pasa de 2100 a 2500 m, la niebla avanza más rápido y las filas de obstáculos van cada 45 m (antes 48). Una carrera limpia tarda unos 120 segundos (antes 102). Los guardados anteriores se llevan al cruce equivalente.
- Etapa 4: cada tramo tiene tres oleadas (antes dos) y la calle mide 6900 (antes 5600). Los pasteros pegan 14 (antes 12), atacan más seguido y caminan un poco más rápido; los chismes quitan 9 (antes 8). En el PONG, que sigue a 5 puntos, Don Mario mueve la paleta un 5 % más rápido.
- Etapa 3, ajuste del 30 de noviembre para que el scooter se sienta rápido:
  - el plano va de 35 a 41 m/s (antes 32 a 39) y una carrera limpia dura unos 172 segundos (antes 179);
  - las casas avanzan casi tres veces más rápido, hay una vereda con bolardos en primer plano y estelas que crecen con la velocidad;
  - las ruedas giran y el conductor se inclina al acelerar y al frenar.
- Etapa 3, segundo y tercer ajuste del 30 de noviembre, porque seguía lenta:
  - el plano va de 62 a 72 m/s y la bajada de 96 a 115 m/s; una carrera limpia dura cerca de un minuto y medio (94 a 105 segundos);
  - racha de filas limpias: hasta un 12 % más de velocidad, con rótulo y barra sobre el conductor; un golpe la corta;
  - el conductor va más atrás en la pantalla (24 %) para ver más camino, el freno es más fuerte (40 %) y el rodar suena más agudo a mayor velocidad;
  - la prueba de la etapa 3 acepta ahora entre 80 y 140 segundos de recorrido (antes 170 a 230).
- Etapa 4, 7 de diciembre: en los recuerdos, los amigos usan la cabeza de su versión escolar de 16 años (assets/escolares, generadas con su foto y su sprite, sin barba), dibujada a escala fija por pixel y apoyada por el cuello. Coté conserva su pelo largo sobre los hombros. Si una imagen escolar no carga, se usa como respaldo la cabeza afeitada del sprite adulto. Las seis imágenes quedan en el caché sin conexión.
- Etapa 4, 7 de diciembre: los amigos con uniforme (y Coté con su falda) usan también el cuerpo completo de su versión escolar. El sprite se separa en tronco con cabeza, brazos y piernas, medidos en la propia imagen, y se anima por piezas: piernas que se levantan por turno, brazos que giran en el hombro (arriba, extendido, abrazo) y los extras de cada recuerdo (cuello ortopédico de Pallo, venda en la mano de Chelo). Coté sostiene el asta del estandarte con la mano y Chelo abraza a Pita contra el pecho. Compañeros, compañeras, profesores, chinas y huasos de la cueca se dibujan en la misma grilla de pixeles que los sprites (sombreado, contorno de 1 pixel, cabeza grande con ojos con brillo y peinado según la semilla) y se animan por las mismas piezas. Las compañeras usan blazer y falda burdeo. Tobi de huaso lleva la cabeza de su sprite escolar con manta, botas y sombrero.
- Etapa 4, 7 de diciembre: cuerpos escolares redibujados con proporciones de niño. Cabeza más grande, tronco con hombros redondeados, contorno oscuro como los sprites, brazos junto al cuerpo (ya no se abren como alas al caminar) y piernas que se levantan por turno. Los compañeros y profesores genéricos tienen cara redondeada con orejas, flequillo y ojos con brillo.
- Etapa 4, 7 de diciembre: los recuerdos de la huincha corren en cámara lenta y el que se mira se agranda y queda centrado, para que se alcancen a ver los golpes y las caídas. El contador de recuerdos pasó a la esquina superior derecha.
- Etapa 4, 7 de diciembre: nuevo recuerdo, el rescate de Pita, la perrita de Chelo, con Pallo y Ruzio (siete recuerdos en total): la encuentran cachorra en una cajita debajo de un banco de la plaza. Pita está dibujada según sus fotos de cachorra. Los comentarios de la huincha son texto base por revisar.
- Coté, 30 de noviembre: pelo largo, ondulado y suelto, con la parte de arriba tomada, según su lámina de polera rosada. Cambia el sprite de las etapas 1 a 3 y, en el recuerdo escolar de la etapa 4, dos mechones caen sobre los hombros. La cara no cambia.
- Marcelo, 3 de diciembre: en pantalla pasa a llamarse «Chelo» en todo el juego (selección de protagonista, indicadores, diálogos de las etapas 5 y 7, ayuda del scooter, recuerdo y créditos de la etapa 4, y videoclip secreto). En el código y en los guardados sigue siendo `marcelo`, así que las partidas guardadas no cambian. La prueba de humo busca ahora el botón «Elegir a Chelo».
- Coté, 5 de diciembre: deja de gritar y pasa a animar y avisar, como guía del grupo.
  - Etapa 2: su frase es «¡VAMOS, NO PAREN!» y el botón se llama ÁNIMO (antes GRITO y «CORREEEE!!»). La mecánica no cambia.
  - Etapa 3: su ayuda se llama ABRE CAMINO y avisa «Auto adelante. Lo desvío, ustedes sigan.».
  - Etapa 4: dice cuántos rivales vienen encima y los aleja.
  - Etapas 5, 6 y 8: frases de aviso en vez de «CORREEEE!!». En la etapa 6 avisa quiénes persiguen y cuándo frenar. En la bodega de la etapa 8 es ella quien presenta a cada tribu rival y avisa la fórmula baja.
  - Etapa 7 (plaza): ayuda táctica por radio. Avisa qué tribu entra y por dónde («Llegaron más flaites, por la izquierda.»), marca al rival más peligroso y saca al protagonista cuando lo rodean. Las oleadas ahora llegan en grupos por tribu. Detalle en `prototipo/ETAPA_7.md`.
- Cinemáticas en todos los diálogos, 5 de diciembre (estilo aprobado con la prueba de la plaza):
  - motor común `src/cinematica.js`: quienes hablan aparecen en escena con su sprite del juego, la cámara pasa del plano general al plano medio o a un plano de dos, la boca se mueve con la letra que suena y el texto sale como subtítulo entre barras de cine;
  - quien no tiene sprite de cuerpo (Vecino Clandestino, Camanchaca, Vieja Califa, Don Mario, repartidor) aparece con su retrato en plano de busto a la derecha y el grupo se corre a la izquierda; las voces de parlante o teléfono quedan en off;
  - se usa en las etapas 1 (`src/game.js`), 2 y 3 (`src/story.js`), 4 (`src/etapa4.js`) y 5 a 8 (`prototipo/etapa5.js` a `etapa8.js`); en las escenas pintadas de las etapas 6 y 8 el fondo se ve nítido y quien habla queda chico en una esquina;
  - el cuadro de diálogo de cada etapa sigue existiendo (botones, teclado, lectores de pantalla y pruebas), solo queda invisible mientras dura la cinemática. Con «reducir movimiento» la cámara corta en vez de deslizarse;
  - la plaza de la etapa 7 deja `prototipo/cinematica.js` y usa el motor común; `src/cinematica.js` queda en el caché sin conexión.
- Videos de revisión, 5 de diciembre: `tools/video-gameplay.cjs` graba en 1080p (PNG sin pérdida, 1920 × 1080, CRF 16) y `tools/etapa9-video-hd.cjs` graba el videoclip secreto en 1080p.
- Etapas 6 a 8 más variadas, 6 de diciembre (estaban repetitivas y les faltaban momentos memorables):
  - Etapa 6 (persecución): paso a nivel con barreras, campana y un tren de nueve carros que cruza la avenida. Si se pasa con menos de 1,3 s de aviso sale «¡JUSTO!» en cámara lenta y los perseguidores quedan del otro lado; si no alcanza, hay que esperar a que pase el tren. En el callejón hay una rampa que hace saltar la camioneta («¡VUELAAA!») y una zanja que la frena si no se toma el salto. Se corrigió que el portón del sitio no cerrara cuando un rival quedaba detenido en él.
  - Etapa 7 (plaza): al despejar la quinta oleada entra El Campeón, con presentación cinemática. Los golpes casi no lo mueven, pero embiste en línea recta después de un aviso en el suelo (carril rojo). Si choca con la pileta o con la orilla queda aturdido, y solo ahí se le puede sacar. La primera vez vuelve a entrar enojado, embiste más seguido y trae dos flaites de refuerzo. También se puede tirar a los rivales al agua de la pileta con un empujón fuerte del protagonista («¡AL AGUA!»). Coté avisa cada embestida y cada choque. Si se pierde contra El Campeón, se retoma en su pelea.
  - Etapa 8 (retos):
    - «Al seco» tiene tres tramos (calma, síncopa y un remate rápido), burbujas rojas trampa y racha de aciertos.
    - «De cabeza» pasa a 12 preguntas, con preguntas AL REVÉS y vueltas completas de la sala.
    - En «El africano» la zona se achica y hay ráfagas avisadas e hipo.
    - «El brindis imposible» tiene tres rondas (4, 5 y 6 nombres); en la última los amigos cambian de lugar en los botones.
    - «La última ronda» suma turnos dobles (dos amigos en orden) y la máscara, que pide no tocar a nadie.
- Etapa 9 (videoclip), 7 de diciembre: Ruzio sale sin polera en su ropa urbana, con cadena dorada, pelo en el pecho, jeans, cinturón blanco y boina. Los cuadros con polera quedan en `prototipo/etapa9-assets-v1/respaldos/ruzio_urbano_con_polera_20261207/` y el cambio se rehace con `node tools/etapa9-ruzio-sin-polera.cjs`, que también regenera las vistas reflejadas y las láminas. Ese mismo día se pulió: el cuello acanalado de la polera y el contorno bajo la barba se funden con la piel del pecho, los bordes de las mangas se borran en los brazos con una transición de tono, el torso toma el matiz de los brazos y un trozo de cinturón ya no se confunde con polera. Después se adelgazó: todo el cuerpo bajo el cuello se angosta un 12 % (16 % en las vistas de lado, por la panza), con la cabeza igual para no mover el lipsync; se quitó además la sombra bajo los pectorales. Como el torso todavía parecía una polera color piel, se le agregó anatomía (función anatomia()): se difuminan los pliegues de tela y se pintan sombreado lateral cálido, clavículas, contorno de pectorales, pezones, esternón y la «V» de la cadera; de lado, un pectoral y la espalda en sombra; de espalda, columna y omóplatos.
- Pruebas actualizadas con los largos, cruces, y duraciones nuevos. La prueba de guardado de la etapa 3 revisa también la migración desde la versión 2.
- Pruebas de celular, 7 de diciembre: en el servidor local el menú suma las etapas 5 a 8 y en teléfonos chicos (320 × 568) el botón Comenzar queda bajo el borde. Ahí la prueba desplaza el título hasta el botón antes de medirlo; con el sitio publicado sigue exigiendo que se vea sin desplazar.

## 0.10.11: acompañantes en la botella falsa y favor pendiente · 10 de noviembre de 2026

- Al descubrir la botella falsa están los dos acompañantes que el protagonista rescató en la etapa 3. Si no hay registro de esa partida, o se eligió otro protagonista, se completa con amigos fijos.
- Uno lamenta haber cambiado los scooters, con su frase de siempre, y el otro pregunta por el favor. El protagonista responde que quedó pendiente.
- Los acompañantes se pierden en la camanchaca junto con la botella.
- Los créditos terminan con «…Y LA VIEJA CALIFA TODAVÍA ESPERA SU FAVOR».
- Prueba nueva: `tools/etapa4-companions-check.cjs`.

## 0.10.10: cuerpos escolares propios · 10 de noviembre de 2026

- En los recuerdos de colegio cada amigo tiene su contextura, según su ficha y su sprite: Marcelo robusto, Tobi de hombros anchos, Ruzio redondeado, Pallo intermedio y Pulga delgado. Cambian el ancho del tronco y los hombros, y el grosor de brazos y piernas.
- Las manos y el cuello toman el tono de piel de la cara de cada uno. Ruzio lleva sus pulseras.
- Coté y los compañeros genéricos no cambian. Las estaturas siguen como estaban.

## 0.10.9: Don Mario más canoso y con el pelo ondulado · 10 de noviembre de 2026

- El pelo de Don Mario tiene más canas, menos volumen y ondas en vez de rizos: cae hasta los hombros con hebras que serpentean.
- La barba se aclaró un poco para acompañar las canas.

## 0.10.8: nuevo aspecto de Don Mario · 9 de noviembre de 2026

- Don Mario tiene unos 60 años, melena larga, crespa y abultada, castaño oscuro con canas, partida al medio y cayendo sobre los hombros, y barba gris oscura con bigote.
- Polera gris sin mangas, short rojo y zapatillas blancas, con contorno oscuro y sombreado como los enemigos y los amigos.
- El retrato del diálogo se ajustó para que la melena quepa. La botella sigue pasando de su mano a la del protagonista.

## 0.10.7: caras de escolares sin barba · 9 de noviembre de 2026

- En los seis recuerdos de colegio los amigos mantienen su cara de adulto, pero sin barba ni bigote. Se rellenan con el tono de piel de cada uno y se dibuja una boca simple donde quedaba tapada.
- Coté no cambia. El protagonista que camina por la huincha sigue con su aspecto de adulto.

## 0.10.6: arte de enemigos y ciudad · 9 de noviembre de 2026

- Pasteros y viejas sapas con contorno oscuro y sombreado, como los sprites de los amigos. Brazos con mano y brazo de atrás visible.
- El pastero echa el brazo atrás antes del golpe y lo lanza al frente con líneas de impulso. La vieja sapa levanta el papel del chisme antes de lanzarlo, mueve la boca al hablar y lleva lentes, rulos y cartera.
- Cada tramo tiene nombre y lugares propios: El Barrio (almacén, paradero y auto), La Plaza (árboles, banca, letrero y kiosco) y La Avenida (fuente de soda y schop con letreros de neón). Las casas cambian de color por tramo.
- Faroles con luz, postes con cables y un brillo rosado en el horizonte que crece al acercarse a los arcades.
- El indicador de tramo y el aviso de punto de control muestran el nombre del tramo.
- Prueba de capturas en `tools/etapa4-art-check.cjs`.

## 0.10.5: entrega, brindis y créditos · 9 de noviembre de 2026

- Al ganar el PONG, Don Mario extiende el brazo y le pasa la botella al protagonista, que la levanta: «EL ÚLTIMO MAGDALENO».
- En la mesa, cada amigo toma su vaso, lo levanta y saltan juntos con el «¡SALUD!», entre papel picado.
- Créditos con los cinco amigos y Coté, las cuatro etapas, los personajes que aparecen y el protagonista de la partida. Se pueden saltar con «SALTAR CRÉDITOS →», Enter, E o espacio.
- La campaña se registra como completada al llegar a la mesa, antes de los créditos. La pantalla final indica «Campaña completada: 4 de 4 etapas» y el protagonista.
- Las pruebas de recorrido y guardado cubren la entrega, el brindis, los créditos y su salto.

## 0.10.4: PONG más grande en celular · 9 de noviembre de 2026

- En pantallas táctiles el campo del PONG ocupa casi todo el lienzo (700 de ancho en vez de 540). En un celular de 844×390 la pelota pasa de unos 9 a 13 píxeles y en uno de 568×320, de 7 a 10,5. La pelota deja una estela suave para seguirla mejor.
- Las velocidades se ajustan al tamaño del campo, así que el partido dura lo mismo que en escritorio. El escritorio no cambia.
- El aviso inicial muestra ▲ ▼ en celular y queda fuera del área de juego.
- Prueba nueva en `tools/etapa4-pong-check.cjs`: tamaño visible, botones y aviso sin tapar el juego, victoria y revancha desde 0 a 0.

## 0.10.3: combate con armas y definitivas en la etapa 4 · 9 de noviembre de 2026

- En el camino a los arcades, cada protagonista pelea con su arma de la etapa 1 (PC notebook, martillo de campo, regla de profesor, taladro minero o fonendoscopio). El golpe solo cuenta donde llega el arma, como en la etapa 1.
- Nueva barra de energía: sube con el tiempo, con cada golpe y con cada enemigo que huye. Llena, activa la definitiva propia con V o con el botón ★ en celular: Pulso de Emergencia aturde, Martillo del Cerro avanza por el suelo hacia ambos lados, Clavada del Desquite y Coloso de la Ruta golpean alrededor, y Sutura Arcana golpea hacia adelante y cura.
- Las ayudas del equipo ahora son distintas: Marcelo aturde, Ruzio golpea el suelo, Pulga remata, Tobi empuja, Pallo cura si falta vida y Coté espanta con su grito.
- La vieja sapa levanta el brazo con un «!» medio segundo antes de lanzar el chisme.
- Prueba nueva en `tools/etapa4-combat-check.cjs`.

## 0.10.2: huincha con pausa en cada recuerdo · 8 de noviembre de 2026

- En el primer pase, el protagonista se detiene frente a cada recuerdo. La escena corre completa, con su momento importante, y recién entonces aparece «SEGUIR →» (también con Enter, E o espacio). El recuerdo propio dura un poco más.
- El contador cuenta recuerdos completados y el guardado se hace al completar cada uno.
- Los recuerdos ya vistos se pueden volver a mirar caminando, sin detenerse.

## 0.10.1: guardado y encuadres de la etapa 4 · 8 de noviembre de 2026

- La etapa 4 guarda el avance al pasar cada recuerdo, al entrar a cada parte y en cada tramo de la calle. El menú ofrece «CONTINUAR» con el protagonista y la parte guardados. Empezar de nuevo pide confirmación. El guardado es propio de la etapa y no toca las partidas de las etapas anteriores.
- El PONG se retoma desde el inicio del partido, 0 a 0.
- El salto de Marcelo sobre la reja queda completo dentro del cuadro del recuerdo, y el retrato de Don Mario muestra todo su pelo.
- En celular, el comentario de la huincha pasa a la esquina inferior derecha y ya no tapa al protagonista ni el recuerdo.

## 0.10.0: etapa 4 · 8 de noviembre de 2026

- Nueva etapa 4, «Los recuerdos y el último Magdaleno», en `etapa4.html`: botella falsa, huincha con un recuerdo escolar por amigo, regreso con reflexión, camino a los arcades contra pasteros y viejas sapas, PONG contra Don Mario y final compartiendo el Magdaleno.
- El recuerdo del protagonista va al final de la huincha y cada comentario cambia según quién mira. Frente a cada recuerdo se camina más lento para alcanzar a leer.
- Tres tramos con puntos de control, ayudas por turno del equipo y el grito de Coté. Revancha ilimitada en el PONG.
- La campaña pasa a cuatro etapas: el cierre de la etapa 3 ofrece seguir a la 4 y la etapa 4 completa la campaña. Al terminarla, el menú de la etapa permite ir directo a cada parte.
- Controles de teclado y táctiles, aviso para girar el celular, pausa con Esc o P y recursos incluidos en la caché sin conexión.
- La etapa no guarda la partida a mitad de camino: al salir se vuelve a empezar desde la botella.
- Prueba de recorrido en `tools/etapa4-check.cjs`.

## 0.9.4: Vecino Clandestino · 7 de noviembre de 2026

- El botillero se presenta como «Vecino Clandestino».
- Retrato actualizado: unos 50 años, contextura robusta, peinado ochentero y camisa entreabierta.

## 0.9.3: conversaciones de cierre · 7 de noviembre de 2026

- Etapa 2: conversación bajo el acoplado, respuesta a la camanchaca, encuentro con el botillero de El Vecino y preparación de la salida en scooters.
- Etapa 3: presentación y negociación con la Vieja Califa antes de aceptar el trueque; conversación posterior con los dos acompañantes sorteados antes del recibo y «Continuará…».
- Retratos, nombres, contador de frases, botón SEGUIR y avance con Enter o espacio. Entradas suaves, lectura en vertical u horizontal y respeto a movimiento reducido.
- La acción queda detenida durante las charlas. No se puede comerciar antes de conversar ni desbloquear la etapa 3 antes del cierre de la 2 en una partida nueva.
- Guardado de la frase actual y repetición voluntaria de las conversaciones sin volver a comprar. Compatibilidad con partidas terminadas de versiones anteriores y recursos offline.
- Prueba narrativa dedicada en `tools/story-check.cjs`, además de las regresiones de campaña y de las etapas.

## 0.9.2: campaña lineal · 7 de noviembre de 2026

- Completar la etapa 1 desbloquea la 2; completar la 2 desbloquea la 3. El cierre del trueque completa la campaña.
- Menú de progreso con etapas disponibles y bloqueadas. Los enlaces directos y el inicio del motor respetan el mismo requisito.
- Registro de desbloqueos independiente de los puntos de control: repetir una etapa anterior no vuelve a bloquear las siguientes.
- Reconocimiento de partidas anteriores válidas, sin reescribirlas; respaldo en la sesión si no se puede guardar permanentemente. Actualización entre pestañas.
- Recursos de campaña incluidos en la caché sin conexión y en el paquete de publicación.
- Prueba dedicada de progresión, bloqueo, migraciones, pantallas móviles y funcionamiento sin conexión en `tools/campaign-check.cjs`. Las pruebas de etapas aisladas declaran sus etapas previas como completadas mediante una preparación exclusiva de las herramientas.

## 0.9.1: correcciones del QA de producción · 6 de noviembre de 2026

- Etapa 1 más liviana: los dos jefes pasan de 1,18 MB a 82 KB en total, reducidos a 512 px y con sus límites recalculados.
- Despertador: su pulso sale desde el primer salto, de modo que quedarse quieto golpeando ya no lo vence sin daño.
- Bajada de Buenos Aires: tres de cada cuatro filas bloquean dos carriles. Quedarse quieto deja de ser una estrategia viable y los errores normales se siguen perdonando.
- Etapa 3 sin deformación en pantallas altas (tablets y ventanas 4:3), suelo completo en la escena final y aviso «NECESITA UNA MANO» fuera del escenario, para no tapar las caras.
- Empezar de cero pide un segundo toque si hay avance guardado; el logo pausa la partida en lugar de salir sin aviso; el sonido recuerda la elección.
- Una ventana angosta de computador ya no pide girar el celular ni muestra controles táctiles.
- Modales accesibles en pantallas bajas: «Volver a elegir protagonista» ya no queda bajo el borde.
- Guía única para las tres etapas (movil.html), en lugar de un Markdown sin formato; el tráiler avisa cuando no hay conexión e incluye el mini tráiler de la etapa 2.
- Textos: sin «· E» en pantallas táctiles y «Usa el GRITO», válido para teclado y táctil. Enlaces a evidencias locales retirados de ETAPAS.md. Ícono de iPhone en la etapa 3.
- Pendientes las pruebas humanas y en teléfonos físicos. El balance se calibró con jugadores simulados.

## 0.9.0: tres etapas y cierre de Buenos Aires · 6 de noviembre de 2026

- Incluye la etapa 3 completa: scooters, dos rescates aleatorios, seis ayudas automáticas y cierre con la Vieja Califa.
- Integra la cámara frontal corregida de la etapa 2, mayor escala de Coté y su nueva frase «CORREEEE!!».
- Actualiza ambos mini tráilers de la etapa 2 con esos cambios y conserva el desenlace oculto.
- Caché y referencias de recursos 0.9.0. Se conservan los guardados de las primeras etapas y se migran los de la primera versión local de scooters.
- Preparación y publicación mediante el flujo existente de GitHub Pages, autorizadas por el usuario. Las pruebas humanas en teléfonos físicos siguen pendientes.

## Etapa 3 · cierre local 2 · 6 de noviembre de 2026

- Recorrido de 5200 m, unos 2 minutos y 28 segundos limpios, con dificultad orientada a intermedia y seis puntos de control.
- Seis ayudas automáticas según la personalidad del amigo rescatado, con recuperación propia y sin botones nuevos.
- Los acompañantes siguen la trayectoria recorrida al cambiar de carril y saltar. Sonidos suaves de rodadura y freno.
- La Vieja Califa lleva ropa común de almacenera y mantiene una mirada inquietante. Después del trueque entrega el recibo «Ahora me deben un favor»; cierre «Continuará…».
- Formato de guardado 2 y migración de las partidas locales previas, sin modificar los guardados de las etapas 1 y 2.
- Cinco campañas completas, seis ayudas y seis tamaños emulados comprobados. Pendientes las pruebas humanas y en teléfonos físicos. Sin despliegue a producción.

## Etapa 3 preparada en local: scooters y Buenos Aires · 6 de noviembre de 2026

- Recorrido lateral jugable de 2600 m desde la falta de stock en El Vecino hasta El Muñeco, con bajada final, autos, hoyos y obras.
- Dos compañeros sorteados entre los otros cinco del grupo, con Coté incluida. Dos paradas para liberarlos; cada uno acompaña en su propio scooter. El sorteo y los rescates se mantienen al reintentar.
- Cambios de carril, salto con el scooter y freno mantenido. Los autos no se pueden saltar. Tres golpes hacen volver al último cruce.
- La Vieja Califa propone entregar los tres scooters por el Coñac Magdaleno. Se puede aceptar el trueque y conservar el cierre al continuar.
- Guardado independiente, controles táctiles, pausa al girar/salir, recursos offline y continuación desde la etapa 2. Primera versión local, sin publicación; arte de la vendedora provisional y balance humano pendiente.
- Postura de scooter corregida: codos debajo de los hombros, dos brazos visibles delante del torso y puños cerrados sobre el manillar. El agarre se conserva en la bajada, el salto y la reacción a un golpe.

## Corrección preparada: carrera hacia la cámara y escala de Coté · 6 de noviembre de 2026

- La calle, las fachadas y los obstáculos se alejan hacia el horizonte, coherentes con una cámara que retrocede delante del corredor. Antes se acercaban desde el fondo y daban la impresión de avanzar hacia arriba.
- Se reserva suelo delante de los pies para anticipar los obstáculos que entran por abajo; la colisión coincide con su paso por los pies. Los avisos, carriles y reglas conservan sus tiempos.
- Coté pasa de aproximadamente el 41 % del tamaño del protagonista en el tráiler vertical al 88 %, con espacio para los brazos y las ondas del grito.
- Ambas exportaciones de 10 segundos se regeneraron sin mostrar el cierre. La corrección está en los archivos locales y aún no se ha desplegado.
- La frase de Coté cambia a «CORREEEE!!» en el juego y en ambos formatos del mini tráiler.
- Prueba de cámara en cuatro formatos, cinco carreras completas y controles táctiles en seis tamaños emulados. Pendiente validar la comodidad con personas en teléfonos físicos.

## 0.8.3: letreros de Parral y mini tráiler · 6 de noviembre de 2026

- El letrero de cada botillería se mantiene sobre su fachada. Antes, al acercarse, se estiraba como una barra verde sobre la calle.
- Mini tráiler de 10 segundos de la etapa 2, horizontal y vertical, sin mostrar el cierre.

## 0.8.2: la camanchaca aprieta · 6 de noviembre de 2026

- La niebla avanza más rápido y acelera durante la carrera. Los cruces recuperan la resistencia, pero ya no la alejan: sin el grito de Coté, alcanza al jugador.
- Personas durmiendo también en la calle central, donde no se pueden saltar. Quedarse en el centro saltando ya no termina la carrera.
- Escena final a mayor tamaño en celular horizontal, con el suelo hasta los bordes y las ruedas del acoplado unidas al chasis.
- En celular, el menú de Parral muestra los controles táctiles y el botón de inicio se ve sin desplazar en 320×568 y 360×640.
- El menú ya no dice «Corre hacia la cámara», porque los obstáculos llegan desde el fondo junto con la niebla.
- `runner-check` comprueba que esquivar sin gritar y saltar sin cambiar de carril pierdan, y que esquivar y gritar gane.
- Caché 0.8.2 y mismo esquema de guardado. Balance simulado con bots; queda pendiente la prueba con personas y en teléfonos físicos.

## 0.8.1: el acoplado y el carácter de Coté

- El refugio final está bajo un semirremolque articulado, con bogie trasero, enganche y tractocamión diferenciado. Los seis amigos se reúnen bajo el chasis del acoplado.
- Coté usa «¡POR LA MIERDA!» al incorporarse y al frenar la camanchaca. Después del grito, sus frases de apoyo muestran su lado dulce y protector.
- Las intervenciones de Coté ceden ante los avisos de obstáculos y peligro.
- Los tres carriles, el salto y la ayuda de Coté quedan confirmados. Se conserva el guardado de ambas etapas.

## 0.8.0: la camanchaca de Parral · 5 de noviembre de 2026

- Nuevo final de la etapa 1: el licor se agotó, el Matahombres cerró y los cinco bajan a Parral. Se retiran la botella, los vasos y el brindis de esa escena.
- Etapa 2 jugable con cámara frontal, carrera automática por tres carriles y elección de los cinco protagonistas.
- Hoyos, caca de perro y personas durmiendo que se esquivan; las botillerías intermedias tienen las cortinas cerradas.
- Coté se incorpora con su sprite de referencia. Su grito hace retroceder la camanchaca y la frena seis segundos, con recuperación de 22 segundos.
- Cuatro cruces de control, pausa, reintento y guardado independiente. Se conserva la partida de la etapa 1.
- Reencuentro de los seis bajo un camión, frente a «El Vecino». La compra del licor queda pendiente para la etapa 3.
- Caché 0.8.0 con recursos de ambas etapas. Controles y orientación comprobados en Chrome con emulación táctil; queda pendiente probar el balance y teléfonos físicos.

## 0.7.1: patrulleros humanoides

- Los siete objetos pequeños se convierten en esbirros humanoides de masilla: máscaras agrietadas, hombros, puños, rodillas y botas. Miden de 86 a 96 píxeles frente a los 94 píxeles visibles del protagonista.
- Cada tipo conserva su tema mediante emblemas y accesorios: factura, teléfono, carpeta, moneda, correo, reloj y despertador.
- Marcha articulada, guardia, preparación, golpe/lanzamiento, recuperación y reacción al daño. Los proyectiles salen de la mano al extender el brazo; el puño de la Carpeta solo daña durante el contacto activo.
- Cajas de colisión adaptadas al cuerpo. Los patrulleros de papel caminan y se detienen antes de los bordes de las plataformas; los disparos siguen bloqueados fuera de pantalla.
- Caché compartida y limitada de posturas para reutilizar los sprites articulados y reducir el dibujo repetido en celular.
- Tráiler narrado capturado de nuevo con los diseños nuevos en ambos formatos, conservando la narración, la mezcla y las guardas del desenlace.
- Caché offline 0.7.1 y esquema de guardado 1: la actualización conserva el progreso.

## Tráiler narrado · 3 de noviembre de 2026

- Nuevo montaje de 45 segundos para la locución aportada: voz a velocidad natural, con sus pausas completas.
- Fondo musical a 0,92× conservando el tono, con entrada/salida suave y reducción automática bajo la voz.
- Exportaciones Full HD 1920×1080 y 1080×1920 a 30 fps, audio estéreo de 48 kHz y subtítulos sincronizados con la narración.
- Se conservan las guardas por cuadro para no mostrar el desenlace, la recompensa ni la localización final. El juego sigue en 0.7.0.

## 0.7.0: el celular es la plataforma principal

- Partida horizontal que usa todo el ancho disponible, con HUD compacto y controles junto a los pulgares. El menú admite vertical; girar o salir de la aplicación pausa la partida.
- Cámara vertical que acompaña los saltos y las rutas altas. Los emisores consideran también las zonas reservadas a los controles.
- Cinco controles permanentes con iconos: izquierda, derecha, salto, arma y definitiva. AYUDAR aparece cerca de interacciones; BAJAR aparece sobre plataformas y funciona con un toque.
- Un pequeño margen al soltar el salto permite tocar después ARMA con el mismo pulgar. Las pulsaciones del arma tienen un buffer de 0,14 s para no perder una orden al terminar la recuperación.
- Ayuda inicial breve y botón de instalación con indicaciones cuando el navegador no ofrece su propio diálogo.
- Corregido GUARD-001: si el navegador rechaza el guardado, ya no se anuncia éxito. La pausa aclara que la partida está solo en memoria.
- Jefes en WebP sin pérdida: 1 181 626 bytes en lugar de 1 726 237 (31,5 % menos). Se conservan los PNG originales y sus dimensiones.
- Se omite decoración completamente fuera de pantalla y se limita el redibujado del menú/diálogo/pausa móvil a cuatro veces por segundo. La física y la partida mantienen su paso de 60 Hz.
- Caché offline 0.7.0 y mismo esquema de guardado 1. La actualización desde 0.6.4 conserva la partida.
- El build publica también ETAPAS.md y PUBLICAR.md para resolver los enlaces del README.

Las pruebas táctiles usan Chrome emulado. La comodidad, audio y rendimiento en Android/iPhone físicos siguen pendientes de una prueba en esos dispositivos.

## 0.6.4: cámara y pantalla (etapa 1 de la auditoría)

- Facturas, Correos y Teléfonos solo cargan, avisan y disparan cuando se ven en pantalla. En celular vertical se respeta el recorte de la escena; antes podían atacar desde fuera de la vista (MOV-001).
- En escritorio el juego, la cabecera y la barra de controles caben sin desplazar en 1366x768 (UI-002).
- En celulares bajos en vertical (320x568, 360x640) el menú se compacta y «SALIR DE AVENTURA» se ve sin desplazar (UI-001).
- En horizontal bajo ya no hay desplazamiento vertical: lo causaba el texto oculto para lectores de pantalla (UI-003).

## 0.6.3: correcciones rápidas

- En celular vertical, las indicaciones («E · AYUDAR A…», «DESPEJA A LOS ENEMIGOS») y los avisos se muestran en texto legible sobre la escena, en lugar de dibujarse a 6 o 7 px dentro del lienzo.
- La barra del celular vuelve a mostrar los desvíos visitados, junto a los puntos.
- Tocar cualquier parte del cuadro de diálogo avanza a la línea siguiente.
- La definitiva explica el motivo correcto cuando no se puede usar: falta de energía, estar en el aire o recuperarse de un golpe.
- La Carpeta Mordedora ya no vibra cuando está quieta en su lugar.
- Tráiler capturado de nuevo con las armas del ataque básico.

## 0.6.2: celular en vertical más limpio

- En vertical, la partida muestra un recorte más cercano del escenario: la escena se ve un 45 % más grande y la cámara deja más espacio por delante del protagonista.
- El marcador interno del lienzo queda fuera del recorte; la barra superior muestra vida, energía, amigos y puntos.
- Durante la partida y los diálogos se ocultan los textos de ayuda y los enlaces CELULAR, TRÁILER y GUÍA. Vuelven en el menú y en la pausa.
- Botones táctiles más grandes en vertical (64 × 58 y 68 × 58 px).
- En celulares angostos, la cabecera muestra solo la marca M para no ocupar dos líneas.
- Los aliados ya no quedan flotando: cada uno busca su propio suelo.
- Horizontal y escritorio no cambian, salvo el arreglo de los aliados.

## 0.6.1: armas personalizadas

- Marcelo usa un PC notebook con pantalla y teclado.
- Pulga usa una regla de profesor con graduaciones.
- Tobi usa un taladro minero con broca de acero.
- Pallo usa un fonendoscopio con tubo flexible.
- PNG transparentes individuales en `assets/armas/`, exportados desde los dibujos del juego.
- Se revisaron el agarre y el barrido del daño en ambos sentidos.

## 0.6: armas para el ataque básico

- Llave tecnológica de Marcelo, martillo de campo de Ruzio, bastón de cancha de Pulga, bomba de bicicleta de Tobi y bastón médico arcano de Pallo.
- Armas visibles al caminar y saltar, sujetas a la mano y con la palma delante del mango.
- Ataque con preparación, barrido y recuperación; el daño sigue la trayectoria dibujada de la herramienta.
- Se mantienen 10 de daño, costo cero de energía, 0,30 s por ejecución y 0,32 s entre ataques. Cada objetivo recibe un solo golpe por ejecución.
- El botón táctil se llama ARMA. El visor muestra el ataque básico real, también hacia la izquierda.
- Pruebas de agarre, barrido, dirección, alcance, daño único, campañas y controles móviles.

La prueba automatizada de campaña sigue la ruta principal; los guardias de desvíos no son objetivos de esa ruta. Las pruebas de plataformas opcionales se mantienen separadas. [Diseño de las cinco armas](ARMAS.md).

## 0.5: definitivas corregidas

Aplica el plan de [ANALISIS_ANIMACIONES.md](ANALISIS_ANIMACIONES.md).

- Base común nueva en `src/powers.js`: cada definitiva es una secuencia de poses clave con preparación, acción, impacto y recuperación, interpolada con aceleración y frenado.
- El daño ocurre en el instante de impacto propio de cada poder, no en un porcentaje común.
- Martillo, balón y dispositivo se dibujan con la misma transformación de la mano: no pueden separarse de ella. Pasan por detrás de la cabeza por orden de capas.
- Ruzio levanta el martillo por detrás, lo descarga con aceleración y la cabeza toca el suelo en el mismo paso del daño. La onda nace en el punto de contacto y alcanza a cada objetivo según su distancia.
- Pulga salta de verdad: su posición física sube hasta 110 px, se adapta al espacio libre sobre la cabeza y el daño ocurre al aterrizar, con el balón contra el suelo.
- Tobi se agacha, crece por pasos de 1/16 con aceleración y frenado, levanta ambos brazos, salta y golpea al aterrizar.
- Marcelo sujeta el dispositivo, la pantalla se carga y el pulso nace del aparato. La otra mano queda en la cadera.
- Pallo se concentra, apunta y el hechizo nace de su palma. Si cura, el hilo vuelve en verde con la vida recuperada; si no acierta, vuelve en gris.
- Efectos y sonidos propios por poder, estela del golpe y pausa de impacto breve en los golpes pesados.
- Las ayudas de rescate reutilizan la misma secuencia y herramienta; Tobi empuja el bloque.
- Vista de animaciones con «Definitiva» real, avance cuadro a cuadro, velocidad hasta 0,1×, ambos sentidos y marcadores de agarre e impacto.
- Auditoría automática con criterios de aceptación y secuencias nuevas en `auditoria_animaciones`.

Cambian los tiempos de impacto: Marcelo 0,42 s, Ruzio 0,56 s, Pulga 0,92 s, Tobi 0,92 s y Pallo 0,44 s. La clavada de Pulga golpea más tarde que antes (0,65 s), porque ahora espera el aterrizaje. Daño, radio, costo y duración total se mantienen. El esquema de guardado sigue siendo 1.

El tráiler se capturó de nuevo con las definitivas corregidas, en horizontal y vertical, con el mismo montaje, textos y música, y sin desenlace.

## 0.4.1: revisión de animaciones y tráiler sin desenlace

- Análisis de brechas de los poderes, con secuencias y mediciones obtenidas del motor real.
- Plan de corrección de agarres, poses propias y sincronización del impacto. Las animaciones todavía conservan su implementación anterior.
- Retirada del desenlace del tráiler, tanto en horizontal como en vertical. El montaje conserva el misterio de la búsqueda.
- Protección en el generador para rechazar cuadros de la celebración, la prueba final y su localización.

## 0.4: celular y tráiler

- Selector de personajes y diálogos adaptados a pantallas verticales y horizontales.
- Botones táctiles con etiquetas y estado pulsado; entrada simultánea para moverse, saltar y golpear.
- Controles fuera del escenario: debajo en vertical y a los lados en celulares horizontales.
- Indicadores móviles legibles de vida, energía y amigos reunidos; aviso de definitiva lista.
- Pausa al cambiar de orientación y pantalla completa cuando el navegador la admite.
- Manifest, iconos e instalación opcional; recursos del juego disponibles sin conexión después de la primera carga compatible.
- Tráiler de 30 segundos en 1920×1080 y 1080×1920, con música chiptune original, reproductor y subtítulos opcionales.
- Configuración de Vercel y GitHub Pages, y exportación de web estática.

El esquema de guardado sigue siendo 1. Se verificaron seis tamaños en emulación táctil de Chrome, entrada con tres dedos, pausa, recarga sin conexión y las cinco campañas. No se ha realizado una prueba en teléfonos físicos.

## 0.3: recorridos, peligros y ayudas

- Seis desvíos opcionales: azoteas y pasaje en ciudad, paradero y cerco en carretera, mirador y pinos en montaña.
- Escalones y encuentros adicionales que diferencian los recorridos.
- Latas de recompensa en las rutas altas y contador de desvíos visitados.
- Descarga eléctrica, vehículo y rocas con aviso previo; se detienen al pausar.
- Abajo + Espacio para descender de las plataformas de madera, con botón táctil de bajada.
- Un segundo de ayuda visible de cada aliado antes de abrir su obstáculo.
- Tres melodías de zona con armonía, arpegios y percusión, y variaciones durante ambas fases de los jefes.
- Avisos de salto y descenso al encontrar los primeros escalones y plataformas.

Se mantiene el esquema de guardado 1 y la longitud de las zonas. Las partidas anteriores pueden continuar; el guardado sigue ocurriendo en los puntos de control.

### Verificación

- Los cinco protagonistas completaron partidas automatizadas con daño activo, sin teletransporte ni invulnerabilidad.
- Los seis desvíos se recorrieron y abandonaron con cada personaje usando movimiento y salto normales; se aislaron enemigos y peligros para comprobar la geometría.
- Avisos inofensivos, daño activo y pausa de los tres tipos de peligro.
- Pasos cerrados durante la ayuda y abiertos al terminarla, para los cinco aliados.
- Bajar de plataformas con teclado y con dos dedos en emulación táctil de Chrome.
- Melodías distintas en las tres zonas y aceleración en la segunda fase de los jefes.

Estas pruebas aceleran el reloj y omiten las esperas de diálogo. Quedan para una sesión humana el balance y el ritmo, y para un dispositivo físico la comodidad táctil.

## 0.2: aspecto visual y animaciones

- Marcha con caderas, rodillas, tobillos, hombros y codos articulados.
- Puñetazo con preparación, impacto y recuperación.
- Poses de subida y caída, amortiguación visual del aterrizaje y pequeñas partículas de apoyo.
- Sombras discretas bajo los personajes y marcador del protagonista cuando viaja con aliados.
- Fachadas más detalladas, ventanales, persianas, postes y luz de calle por capas.
- Carretera con aspecto más rural, paraderos y cercos; bosque y montañas con más detalle.
- Materiales diferenciados para vereda, carretera, piedra, vegetación y madera.
- Resistencia visible brevemente en los enemigos golpeados y cifra del impacto.
- Atlas de 20 poses por amigo y 23 para Tobi, con metadatos actualizados.
- Vista de animaciones independiente: reposo, marcha, salto, golpe, preparación y celebración.

Los rostros y la ropa proceden de los mismos PNG. La distribución del nivel, las colisiones, la salud y los costos de energía conservan sus valores. El guardado utiliza el mismo esquema de la versión 0.1.

### Verificación

- Prueba de entrada real de teclado, salto, pausa y definitiva.
- Campaña automatizada con cada uno de los cinco personajes.
- Recorrido de plataformas en las tres zonas.
- Partida adicional de Marcelo con controles normales y daño activo, sin teletransporte ni invulnerabilidad.
- Vista de animaciones en escritorio, pantalla compacta y archivo local.

La partida automatizada omite la espera en diálogos y acelera el reloj; su duración no representa el tiempo esperado para una primera partida humana.

## 0.1: primera versión jugable

Selector de cinco protagonistas, tres zonas, cuatro rescates, siete enemigos, ambos jefes con segunda fase, definitivas, latas, fichas, guardado, diálogos y final.

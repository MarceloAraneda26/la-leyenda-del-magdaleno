/* Personajes secundarios con sprite propio (assets/secundarios, dibujados con tools/secundarios-sprites.cjs).
 * Cada etapa carga solo los que usa: con su imagen en M.images aparecen de cuerpo entero en las conversaciones,
 * y su retrato sale del mismo dibujo. «b» es el recuadro visible; «boca» es [centro x, fila, ancho] en píxeles de la imagen. */
(() => {
 'use strict';
 const M=window.Magdaleno=window.Magdaleno||{};
 const S=M.secundarios={
  vecino:{b:{x:11,y:2,w:73,h:150},boca:[48.5,42,7],alto:1},
  califa:{b:{x:14,y:4,w:68,h:152},boca:[48.5,45,7],alto:.92},
  repartidor:{b:{x:21,y:4,w:53,h:148},boca:[48.5,41,8],alto:.98},
  elegante:{b:{x:11,y:5,w:74,h:147},boca:[48.5,40,7],alto:1.02},
  mario:{b:{x:12,y:4,w:71,h:147},boca:[48.5,42,7],alto:1},
  // Con máscara no se le mueve la boca.
  enmascarado:{b:{x:18,y:8,w:91,h:208},alto:1.04},
  invitado:{b:{x:19,y:8,w:90,h:208},boca:[65,50,8],alto:1.02}
 };
 M.assetBounds=M.assetBounds||{};for(const id in S)M.assetBounds[id]=S[id].b;
 // Ruta de la imagen de cualquier personaje, principal o secundario.
 M.rutaSprite=(id,base='')=>base+'assets/'+(S[id]?'secundarios/':'')+id+'.png';
})();

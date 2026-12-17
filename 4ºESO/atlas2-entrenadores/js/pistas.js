/* Atlas II · Escuela de Entrenadores — Pistas deportivas vistas desde arriba (SVG).
   Unidades: 1 unidad = 10 cm. Cada deporte registra su pista con las mismas reglas,
   así voleibol, balonmano, pádel y fútbol sala se añaden sin tocar el motor. */
(function (g) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  var PISTAS = {};

  /* ---------- Baloncesto (28 × 15 m) ---------- */
  PISTAS.baloncesto = {
    nombre: 'Pista de baloncesto',
    ancho: 280, alto: 150,
    canastas: { izq: [16, 75], dcha: [264, 75] },
    dibujar: function (g) {
      var L = { fill: 'none', stroke: '#fff', 'stroke-width': 0.8 };
      el('rect', { x: 0, y: 0, width: 280, height: 150, fill: '#e9c48f' }, g);
      // vetas del parqué, muy suaves
      for (var i = 10; i < 150; i += 10) el('line', { x1: 0, y1: i, x2: 280, y2: i, stroke: '#dcb27a', 'stroke-width': 0.3 }, g);
      [0, 1].forEach(function (lado) {
        var s = lado ? -1 : 1, bx = lado ? 280 : 0;
        // zona (5,8 × 4,9 m)
        el('rect', { x: lado ? 280 - 58 : 0, y: 50.5, width: 58, height: 49, fill: '#c9733f', opacity: 0.55 }, g);
        el('rect', { x: lado ? 280 - 58 : 0, y: 50.5, width: 58, height: 49 }, g).setAttribute('style', 'fill:none;stroke:#fff;stroke-width:.8');
        // círculo de tiros libres
        el('circle', Object.assign({ cx: bx + s * 58, cy: 75, r: 18 }, L), g);
        // triple (6,75 m) con rectas a 0,9 m de la banda
        var cx = bx + s * 15.75, r = 67.5, yTop = 9, yBot = 141;
        var dx = Math.sqrt(r * r - Math.pow(75 - yTop, 2));
        el('path', Object.assign({ d: 'M' + bx + ' ' + yTop + ' L' + (cx + s * dx) + ' ' + yTop +
          ' A' + r + ' ' + r + ' 0 0 ' + (lado ? 0 : 1) + ' ' + (cx + s * dx) + ' ' + yBot + ' L' + bx + ' ' + yBot }, L), g);
        // tablero y aro
        el('line', { x1: bx + s * 12, y1: 66, x2: bx + s * 12, y2: 84, stroke: '#333', 'stroke-width': 1.2 }, g);
        el('circle', { cx: cx, cy: 75, r: 2.3, fill: 'none', stroke: '#e4572e', 'stroke-width': 0.9 }, g);
      });
      el('line', Object.assign({ x1: 140, y1: 0, x2: 140, y2: 150 }, L), g);
      el('circle', Object.assign({ cx: 140, cy: 75, r: 18 }, L), g);
      el('rect', Object.assign({ x: 0, y: 0, width: 280, height: 150 }, L, { 'stroke-width': 1.2 }), g);
    }
  };

  /* Ventanas de visualización: pista completa o media pista (lado derecho). */
  function viewBox(deporte, vista) {
    var p = PISTAS[deporte], m = 8;
    if (vista === 'media') return [p.ancho / 2 - m, -m, p.ancho / 2 + 2 * m, p.alto + 2 * m];
    return [-m, -m, p.ancho + 2 * m, p.alto + 2 * m];
  }

  g.Atlas2Pistas = { PISTAS: PISTAS, el: el, NS: NS, viewBox: viewBox };
})(window);

/* Atlas II · Motor de representación y animación de ejercicios.
   Un ejercicio se describe con actores (posiciones iniciales) y una lista de pasos.
   Cada paso contiene acciones que ocurren a la vez:
     ['m', id, x, y]            desplazamiento (si lleva el balón y no lo pasa → bote)
     ['m', id, x, y, vx, vy]    desplazamiento curvo (pasa por el punto de control vx,vy)
     ['b', id, x, y]            desplazamiento para bloquear (termina en «T»)
     ['p', de, a]               pase (el balón llega al receptor, aunque se mueva)
     ['t', id, 'dcha'|'izq']    lanzamiento a canasta
     ['r', id]                  rebote / recogida del balón suelto
   El motor calcula el estado al final de cada paso, así que la animación sigue la lógica
   del ejercicio (quién tiene el balón, desde dónde se pasa, quién lanza). */
(function (g) {
  'use strict';
  var P = g.Atlas2Pistas, el = P.el;

  var COLORES = {
    atq: { fill: '#dc0614', text: '#fff', nombre: 'Atacante' },
    def: { fill: '#174ea6', text: '#fff', nombre: 'Defensor' },
    ver: { fill: '#137a4a', text: '#fff', nombre: 'Tercer equipo' },
    com: { fill: '#f2c200', text: '#111', nombre: 'Comodín' }
  };
  var TRAZO = {
    sin: { stroke: '#111', dash: '', nombre: 'Desplazamiento sin balón' },
    bote: { stroke: '#6b21a8', dash: '', nombre: 'Desplazamiento con balón (bote)' },
    pase: { stroke: '#174ea6', dash: '3 2', nombre: 'Pase' },
    tiro: { stroke: '#e4572e', dash: '1 1.6', nombre: 'Lanzamiento' },
    bloq: { stroke: '#111', dash: '', nombre: 'Bloqueo' }
  };

  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  function bez(a, c, b, t) { var u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; }
  function clamp(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }

  /* ---------- Cálculo de estados ---------- */
  function compilar(ej) {
    var a = ej.animacion, pista = P.PISTAS[ej.deporte];
    var pos = {}, tipos = {};
    a.actores.forEach(function (x) { pos[x.id] = [x.x, x.y]; tipos[x.id] = x; });
    var balon = { con: a.balon || null, en: null };
    var pasos = [];
    a.pasos.forEach(function (paso, i) {
      var ini = JSON.parse(JSON.stringify(pos)), fin = JSON.parse(JSON.stringify(pos));
      var movs = {}, accBalon = null;
      paso.acciones.forEach(function (ac) {
        var t = ac[0];
        if (t === 'm' || t === 'b') {
          if (!(ac[1] in pos)) throw new Error('Paso ' + (i + 1) + ': no existe el jugador ' + ac[1]);
          fin[ac[1]] = [ac[2], ac[3]];
          movs[ac[1]] = { tipo: t, via: ac.length > 5 ? [ac[4], ac[5]] : null };
        } else if (t === 'p' || t === 't' || t === 'r') {
          if (accBalon) throw new Error('Paso ' + (i + 1) + ': solo puede haber una acción de balón por paso');
          accBalon = { tipo: t, de: t === 'r' ? null : ac[1], a: t === 'p' ? ac[2] : t === 'r' ? ac[1] : null, lado: ac[2] };
          if (t === 'p' && balon.con !== ac[1]) throw new Error('Paso ' + (i + 1) + ': ' + ac[1] + ' pasa sin tener el balón');
          if (t === 't' && balon.con !== ac[1]) throw new Error('Paso ' + (i + 1) + ': ' + ac[1] + ' lanza sin tener el balón');
        }
      });
      var balonIni = { con: balon.con, en: balon.en ? balon.en.slice() : null };
      if (accBalon) {
        if (accBalon.tipo === 'p') balon = { con: accBalon.a, en: null };
        else if (accBalon.tipo === 't') balon = { con: null, en: pista.canastas[accBalon.lado].slice() };
        else balon = { con: accBalon.a, en: null };
      }
      // Bote: quien empieza el paso con balón, se desplaza y no lo pasa
      for (var id in movs) {
        movs[id].bote = balonIni.con === id && movs[id].tipo === 'm' && !(accBalon && accBalon.tipo === 'p' && accBalon.de === id);
      }
      pasos.push({ texto: paso.texto, ini: ini, fin: fin, movs: movs, balon: accBalon, balonIni: balonIni });
      pos = fin;
    });
    return { pasos: pasos, tipos: tipos, pista: pista, balonFinal: balon };
  }

  function posEn(c, k, id, t) {
    var p = c.pasos[k], m = p.movs[id];
    if (!m) return p.ini[id];
    var e = ease(clamp(t));
    return m.via ? bez(p.ini[id], m.via, p.fin[id], e) : lerp(p.ini[id], p.fin[id], e);
  }

  /* Posición del balón y escala (para sugerir altura en pases y lanzamientos). */
  function balonEn(c, k, t) {
    var p = c.pasos[k], b = p.balon, bi = p.balonIni;
    function conJ(id, tt) { var q = posEn(c, k, id, tt); return [q[0] + 3.2, q[1] - 3.2]; }
    if (!b) return { p: bi.con ? conJ(bi.con, t) : bi.en, s: 1, v: !!(bi.con || bi.en) };
    if (b.tipo === 'p') {
      if (t < 0.3) return { p: conJ(b.de, t), s: 1, v: true };
      if (t < 0.8) { var u = (t - 0.3) / 0.5; return { p: lerp(conJ(b.de, 0.3), conJ(b.a, 0.8), u), s: 1 + 0.35 * Math.sin(Math.PI * u), v: true }; }
      return { p: conJ(b.a, t), s: 1, v: true };
    }
    if (b.tipo === 't') {
      var aro = c.pista.canastas[b.lado];
      if (t < 0.55) return { p: conJ(b.de, t), s: 1, v: true };
      var w = (t - 0.55) / 0.45;
      return { p: lerp(conJ(b.de, 0.55), aro, w), s: 1 + 0.9 * Math.sin(Math.PI * w), v: true };
    }
    // rebote
    var desde = bi.en || (bi.con ? conJ(bi.con, 0) : conJ(b.a, 0));
    if (t < 0.6) return { p: lerp(desde, conJ(b.a, 0.6), t / 0.6), s: 1 + 0.25 * Math.sin(Math.PI * t / 0.6), v: true };
    return { p: conJ(b.a, t), s: 1, v: true };
  }

  /* ---------- Trayectorias ---------- */
  function zigzag(pts) {
    var out = [pts[0]], dist = 0, paso = 2.2, lado = 1;
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
      if (!len) continue;
      var nx = -dy / len, ny = dx / len;
      dist += len;
      if (dist >= paso && i < pts.length - 3) { out.push([b[0] + nx * 1.6 * lado, b[1] + ny * 1.6 * lado]); lado = -lado; dist = 0; }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }
  function muestras(c, k, id, t0, t1) {
    var r = [], n = 40;
    for (var i = 0; i <= n; i++) r.push(posEn(c, k, id, t0 + (t1 - t0) * i / n));
    return r;
  }
  function recortar(pts, ini, fin) {
    // acorta la línea para que no tape la ficha del jugador
    function corta(a, b, d) { var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [a[0] + dx / l * d, a[1] + dy / l * d]; }
    var p = pts.slice();
    if (p.length > 1 && ini) p[0] = corta(p[0], p[1], ini);
    if (p.length > 1 && fin) p[p.length - 1] = corta(p[p.length - 1], p[p.length - 2], fin);
    return p;
  }
  function d(pts) { return 'M' + pts.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' L'); }

  function trayectoriasPaso(c, k) {
    var p = c.pasos[k], lista = [];
    for (var id in p.movs) {
      var m = p.movs[id], pts = muestras(c, k, id, 0, 1);
      if (Math.hypot(pts[0][0] - pts[40][0], pts[0][1] - pts[40][1]) < 1) continue;
      var tipo = m.tipo === 'b' ? 'bloq' : m.bote ? 'bote' : 'sin';
      pts = recortar(pts, 6, 6.5);
      lista.push({ tipo: tipo, pts: tipo === 'bote' ? zigzag(pts) : pts, fin: pts[pts.length - 1], ant: pts[pts.length - 2] });
    }
    var b = p.balon;
    if (b && b.tipo === 'p') {
      var a = posEn(c, k, b.de, 0.3), z = posEn(c, k, b.a, 0.8);
      var pp = recortar([a, z], 6, 7); lista.push({ tipo: 'pase', pts: pp, fin: pp[1], ant: pp[0] });
    } else if (b && b.tipo === 't') {
      var s = posEn(c, k, b.de, 0.55), aro = c.pista.canastas[b.lado];
      var pt = recortar([s, aro], 6, 2.5); lista.push({ tipo: 'tiro', pts: pt, fin: pt[1], ant: pt[0] });
    } else if (b && b.tipo === 'r' && p.balonIni.en) {
      var pr = recortar([p.balonIni.en, posEn(c, k, b.a, 0.6)], 2.5, 7); lista.push({ tipo: 'pase', pts: pr, fin: pr[1], ant: pr[0], rebote: true });
    }
    return lista;
  }

  function dibujarTrazo(gp, tr) {
    var st = TRAZO[tr.tipo];
    el('path', { d: d(tr.pts), fill: 'none', stroke: st.stroke, 'stroke-width': tr.tipo === 'tiro' ? 1.5 : 0.9, 'stroke-dasharray': st.dash, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gp);
    var a = tr.ant, b = tr.fin, ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    if (tr.tipo === 'bloq') {
      var nx = -Math.sin(ang) * 3, ny = Math.cos(ang) * 3;
      el('line', { x1: b[0] + nx, y1: b[1] + ny, x2: b[0] - nx, y2: b[1] - ny, stroke: st.stroke, 'stroke-width': 1.4 }, gp);
    } else {
      var L = 3, W = 1.7;
      var p1 = [b[0] - L * Math.cos(ang) + W * Math.sin(ang), b[1] - L * Math.sin(ang) - W * Math.cos(ang)];
      var p2 = [b[0] - L * Math.cos(ang) - W * Math.sin(ang), b[1] - L * Math.sin(ang) + W * Math.cos(ang)];
      el('path', { d: 'M' + b.join(' ') + ' L' + p1.join(' ') + ' L' + p2.join(' ') + 'Z', fill: st.stroke }, gp);
    }
  }

  /* ---------- Escena ---------- */
  function crearEscena(svg, ej, c) {
    var a = ej.animacion;
    el('title', {}, svg).textContent = ej.nombre + ' · representación gráfica';
    var pista = el('g', {}, svg); c.pista.dibujar(pista);
    var zonas = el('g', {}, svg);
    (a.zonas || []).forEach(function (z) {
      el('rect', { x: z.x, y: z.y, width: z.w, height: z.h, fill: 'rgba(255,255,255,.16)', stroke: '#111', 'stroke-width': 0.6, 'stroke-dasharray': '4 2' }, zonas);
      if (z.texto) { var t = el('text', { x: z.x + 2, y: z.y + z.h - 2.5, 'font-size': 5, 'font-family': 'Arial', 'font-weight': 700, fill: '#111' }, zonas); t.textContent = z.texto; }
    });
    var conos = el('g', {}, svg);
    (a.conos || []).forEach(function (q) {
      el('path', { d: 'M' + q[0] + ' ' + (q[1] - 3) + ' L' + (q[0] + 2.6) + ' ' + (q[1] + 2) + ' L' + (q[0] - 2.6) + ' ' + (q[1] + 2) + 'Z', fill: '#f97316', stroke: '#7c2d12', 'stroke-width': 0.4 }, conos);
    });
    var tray = el('g', { class: 'a2-tray' }, svg);
    var jug = el('g', {}, svg), fichas = {};
    a.actores.forEach(function (x) {
      var col = COLORES[x.equipo] || COLORES.com, gg = el('g', {}, jug);
      el('circle', { r: 5.3, fill: col.fill, stroke: '#fff', 'stroke-width': 0.9 }, gg);
      var t = el('text', { 'text-anchor': 'middle', y: 2.2, 'font-size': 6, 'font-family': 'Arial', 'font-weight': 700, fill: col.text }, gg);
      t.textContent = x.num;
      el('title', {}, gg).textContent = col.nombre + ' ' + x.num;
      fichas[x.id] = gg;
    });
    var bal = el('g', {}, svg);
    var sombra = el('ellipse', { rx: 2.4, ry: 1.2, fill: 'rgba(0,0,0,.25)' }, bal);
    var bola = el('circle', { r: 2.4, fill: '#f28c28', stroke: '#5b2a06', 'stroke-width': 0.5 }, bal);
    return { tray: tray, fichas: fichas, bal: bal, sombra: sombra, bola: bola };
  }

  function pintar(esc, c, k, t, opc) {
    var p = c.pasos[k];
    for (var id in esc.fichas) {
      var q = posEn(c, k, id, t);
      esc.fichas[id].setAttribute('transform', 'translate(' + q[0].toFixed(2) + ' ' + q[1].toFixed(2) + ')');
    }
    var b = balonEn(c, k, t);
    esc.bal.style.display = b.v ? '' : 'none';
    if (b.v) {
      esc.bola.setAttribute('cx', b.p[0]); esc.bola.setAttribute('cy', b.p[1] - (b.s - 1) * 4);
      esc.bola.setAttribute('r', 2.4 * b.s);
      esc.sombra.setAttribute('cx', b.p[0]); esc.sombra.setAttribute('cy', b.p[1] + 1);
    }
    // trayectorias: pasos anteriores atenuados, paso actual destacado
    if (esc._trK !== k || esc._trOn !== opc.tray || esc._trAll !== opc.todas) {
      while (esc.tray.firstChild) esc.tray.removeChild(esc.tray.firstChild);
      if (opc.tray) {
        var hasta = opc.todas ? c.pasos.length - 1 : k;
        for (var i = 0; i <= hasta; i++) {
          var gp = el('g', { opacity: i === k ? 1 : 0.3 }, esc.tray);
          trayectoriasPaso(c, i).forEach(function (tr) { dibujarTrazo(gp, tr); });
        }
      }
      esc._trK = k; esc._trOn = opc.tray; esc._trAll = opc.todas;
    }
  }

  /* ---------- Representación estática (miniaturas e impresión) ---------- */
  function estatico(cont, ej) {
    var c = compilar(ej), vb = P.viewBox(ej.deporte, ej.animacion.vista);
    var svg = el('svg', { viewBox: vb.join(' '), role: 'img', 'aria-label': 'Esquema de ' + ej.nombre, class: 'a2-svg' });
    cont.appendChild(svg);
    var esc = crearEscena(svg, ej, c);
    pintar(esc, c, 0, 0, { tray: true, todas: true });
    return svg;
  }

  /* ---------- Reproductor con controles ---------- */
  function reproductor(cont, ej) {
    var c = compilar(ej), n = c.pasos.length;
    cont.innerHTML = '';
    cont.classList.add('a2-player');
    var lienzo = document.createElement('div'); lienzo.className = 'a2-lienzo'; cont.appendChild(lienzo);
    var svg = el('svg', { viewBox: P.viewBox(ej.deporte, ej.animacion.vista).join(' '), role: 'img', 'aria-label': 'Animación de ' + ej.nombre, class: 'a2-svg' });
    lienzo.appendChild(svg);
    var esc = crearEscena(svg, ej, c);

    var barra = document.createElement('div'); barra.className = 'a2-controles';
    barra.innerHTML =
      '<button type="button" data-a="play" class="a2-btn a2-main" aria-label="Reproducir">▶ Reproducir</button>' +
      '<button type="button" data-a="prev" class="a2-btn" aria-label="Paso anterior">◀ Paso</button>' +
      '<button type="button" data-a="next" class="a2-btn" aria-label="Paso siguiente">Paso ▶</button>' +
      '<button type="button" data-a="reset" class="a2-btn" aria-label="Reiniciar">⟲ Reiniciar</button>' +
      '<label class="a2-vel">Velocidad <select data-a="vel"><option value="0.5">0,5×</option><option value="0.75">0,75×</option><option value="1" selected>1×</option><option value="1.5">1,5×</option><option value="2">2×</option></select></label>' +
      '<label class="a2-chk"><input type="checkbox" data-a="tray" checked> Trayectorias</label>' +
      '<label class="a2-chk"><input type="checkbox" data-a="todas"> Ver todo el recorrido</label>';
    cont.appendChild(barra);
    var puntos = document.createElement('div'); puntos.className = 'a2-pasos'; cont.appendChild(puntos);
    for (var i = 0; i < n; i++) {
      var bt = document.createElement('button'); bt.type = 'button'; bt.textContent = i + 1; bt.dataset.k = i;
      bt.setAttribute('aria-label', 'Ir al paso ' + (i + 1)); puntos.appendChild(bt);
    }
    var texto = document.createElement('p'); texto.className = 'a2-texto'; texto.setAttribute('aria-live', 'polite'); cont.appendChild(texto);

    var st = { k: 0, t: 0, play: false, soloPaso: false, vel: 1, tray: true, todas: false, last: 0, fin: false };
    var DUR = 1900, raf = 0;
    var bPlay = barra.querySelector('[data-a=play]');

    function ui() {
      bPlay.textContent = st.play ? '⏸ Pausa' : (st.fin ? '▶ Repetir' : '▶ Reproducir');
      bPlay.setAttribute('aria-label', st.play ? 'Pausar' : 'Reproducir');
      [].forEach.call(puntos.children, function (b, i) { b.className = i < st.k || (i === st.k && st.fin) ? 'hecho' : i === st.k ? 'actual' : ''; });
      texto.innerHTML = '<b>Paso ' + (st.k + 1) + ' de ' + n + '.</b> ' + c.pasos[st.k].texto;
    }
    function draw() { pintar(esc, c, st.k, st.t, st); }
    function frame(ts) {
      if (!st.play) return;
      var dt = Math.min(ts - (st.last || ts), 60); st.last = ts;
      st.t += dt * st.vel / DUR;
      if (st.t >= 1) {
        if (st.soloPaso || st.k === n - 1) {
          st.t = 1; st.play = false; st.fin = st.k === n - 1; draw(); ui(); return;
        }
        st.k++; st.t = 0; ui();
      }
      draw(); raf = requestAnimationFrame(frame);
    }
    function play(solo) {
      if (st.fin) { st.k = 0; st.t = 0; st.fin = false; }
      if (st.t >= 1 && st.k < n - 1) { st.k++; st.t = 0; }
      st.play = true; st.soloPaso = !!solo; st.last = 0; ui(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    }
    function pausa() { st.play = false; cancelAnimationFrame(raf); ui(); }
    function ir(k, t) { pausa(); st.k = Math.max(0, Math.min(n - 1, k)); st.t = t; st.fin = st.k === n - 1 && t >= 1; draw(); ui(); }

    barra.addEventListener('click', function (e) {
      var a = e.target.dataset && e.target.dataset.a;
      if (a === 'play') st.play ? pausa() : play(false);
      else if (a === 'reset') ir(0, 0);
      else if (a === 'next') {
        // reproduce solo el paso siguiente (o termina el actual si aún no ha empezado a moverse)
        if (st.t === 0 && !st.play) { play(true); }
        else if (st.k < n - 1) { pausa(); st.k++; st.t = 0; st.fin = false; play(true); }
        else ir(n - 1, 1);
      } else if (a === 'prev') {
        if (st.t > 0 && st.t < 1) ir(st.k, 0); else ir(st.t >= 1 ? st.k : st.k - 1, 0);
      }
    });
    barra.addEventListener('change', function (e) {
      var a = e.target.dataset.a;
      if (a === 'vel') st.vel = parseFloat(e.target.value);
      if (a === 'tray') st.tray = e.target.checked;
      if (a === 'todas') st.todas = e.target.checked;
      draw();
    });
    puntos.addEventListener('click', function (e) { if (e.target.dataset.k) ir(+e.target.dataset.k, 0); });

    draw(); ui();
    return { destruir: function () { pausa(); cont.innerHTML = ''; }, estado: st, compilado: c };
  }

  function leyenda() {
    var h = '<div class="a2-leyenda" aria-label="Leyenda">';
    ['atq', 'def', 'ver', 'com'].forEach(function (k) { h += '<span><i class="a2-ficha" style="background:' + COLORES[k].fill + '"></i>' + COLORES[k].nombre + '</span>'; });
    ['sin', 'bote', 'pase', 'tiro', 'bloq'].forEach(function (k) {
      var s = TRAZO[k], line;
      if (k === 'bote') line = '<path d="M1 6 L5 3 L9 9 L13 3 L17 9 L21 6" stroke="' + s.stroke + '" fill="none" stroke-width="1.6"/>';
      else line = '<line x1="1" y1="6" x2="' + (k === 'bloq' ? 20 : 21) + '" y2="6" stroke="' + s.stroke + '" stroke-width="' + (k === 'tiro' ? 2.6 : 1.6) + '" stroke-dasharray="' + (s.dash ? s.dash.split(' ').map(function (v) { return v * 1.8; }).join(' ') : '') + '"/>' + (k === 'bloq' ? '<line x1="21" y1="1" x2="21" y2="11" stroke="#111" stroke-width="2"/>' : '');
      h += '<span><svg width="24" height="12" aria-hidden="true">' + line + '</svg>' + s.nombre + '</span>';
    });
    h += '<span><i class="a2-ficha" style="background:#f28c28;width:10px;height:10px"></i>Balón</span><span><svg width="12" height="12" aria-hidden="true"><path d="M6 1 L11 11 L1 11Z" fill="#f97316"/></svg>Cono</span></div>';
    return h;
  }

  g.Atlas2Motor = { compilar: compilar, reproductor: reproductor, estatico: estatico, leyenda: leyenda, COLORES: COLORES, TRAZO: TRAZO };
})(window);

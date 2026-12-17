/* Atlas II · Escuela de Entrenadores — interfaz del banco de ejercicios. */
(function () {
  'use strict';
  var DEPORTES = [
    { id: 'baloncesto', nombre: 'Baloncesto', icono: '🏀', activo: true },
    { id: 'voleibol', nombre: 'Voleibol', icono: '🏐', activo: false },
    { id: 'balonmano', nombre: 'Balonmano', icono: '🤾', activo: false },
    { id: 'padel', nombre: 'Pádel', icono: '🎾', activo: false },
    { id: 'futbolsala', nombre: 'Fútbol sala', icono: '⚽', activo: false }
  ];
  var CATEGORIAS = ['Técnica', 'Táctica', 'Condición física', 'Estrategia', 'Juegos globalizados', 'Ejercicios específicos', 'Cooperación y toma de decisiones'];
  var PROXIMAS = {
    pizarra: { t: 'Pizarra táctica', f: 'Fase 5', d: 'Diseñar variantes propias: elegir pista, colocar jugadores y material, dibujar trayectorias, crear la secuencia, deshacer/rehacer, guardar y exportar como imagen. Podrás partir de un ejercicio del banco.' },
    grupo: { t: 'Mi grupo', f: 'Fases 5-7', d: 'Espacio del grupo con las 10 fases del entrenador, las variantes (que no se darán por terminadas si solo cambia el nombre) y el reparto de funciones. Se guardará en la nube asociado al grupo y a cada alumno.' },
    sesion: { t: 'Planificador de sesiones', f: 'Fase 6', d: 'Calentamiento, parte principal, situaciones reales de juego y vuelta a la calma, con cálculo automático del tiempo total y límites que fija el profesor.' }
  };
  var BANCO = window.ATLAS2_BANCO || {};
  var M = window.Atlas2Motor;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var app = $('#app');
  var estado = { deporte: 'baloncesto', q: '', cat: '', nivel: '', jug: '' };
  var reproductorActual = null;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function sinTildes(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function nivelHTML(n) { var h = '<span class="nivel" aria-label="Nivel ' + n + ' de 4">'; for (var i = 1; i <= 4; i++) h += '<i class="' + (i <= n ? 'on' : '') + '"></i>'; return h + '</span>'; }
  function lista() { return BANCO[estado.deporte] || []; }

  /* ---------- Navegación por pestañas (hash) ---------- */
  function ruta() {
    var h = location.hash.replace(/^#\/?/, '').split('/');
    return { vista: h[0] || 'banco', arg: decodeURIComponent(h[1] || '') };
  }
  function marcarPestana(v) {
    [].forEach.call(document.querySelectorAll('nav.tabs button'), function (b) { b.setAttribute('aria-selected', b.dataset.v === v || (v === 'ficha' && b.dataset.v === 'banco')); });
  }
  function render() {
    if (reproductorActual) { reproductorActual.destruir(); reproductorActual = null; }
    var r = ruta();
    marcarPestana(r.vista);
    try {
      if (r.vista === 'ficha') return renderFicha(r.arg);
      if (PROXIMAS[r.vista]) return renderProximo(PROXIMAS[r.vista]);
      renderBanco();
    } catch (e) {
      console.error(e);
      app.innerHTML = '<div class="proximo" role="alert"><h2>Algo no ha ido bien</h2><p>No se ha podido mostrar esta parte del Atlas II. Recarga la página y, si se repite, avisa al profesor.</p><p style="font-size:12px;color:#666">Detalle técnico: ' + esc(e.message) + '</p></div>';
    }
  }

  /* ---------- Banco ---------- */
  function filtrar() {
    var q = sinTildes(estado.q.trim());
    return lista().filter(function (e) {
      if (estado.cat && e.categoria !== estado.cat) return false;
      if (estado.nivel && String(e.nivel) !== estado.nivel) return false;
      if (estado.jug) { var n = +estado.jug; if (n < e.min || n > e.max) return false; }
      if (q) {
        var txt = sinTildes([e.codigo, e.nombre, e.categoria, e.material, e.organizacion].concat(e.objetivos, e.desarrollo).join(' '));
        return q.split(/\s+/).every(function (w) { return txt.indexOf(w) >= 0; });
      }
      return true;
    });
  }
  function renderBanco() {
    var dep = DEPORTES.filter(function (d) { return d.id === estado.deporte; })[0];
    app.innerHTML =
      '<div class="deportes" role="group" aria-label="Deporte">' + DEPORTES.map(function (d) {
        return '<button type="button" data-dep="' + d.id + '" aria-pressed="' + (d.id === estado.deporte) + '"' + (d.activo ? '' : ' disabled') + '>' + d.icono + ' ' + d.nombre + (d.activo ? '' : ' <small>· próximamente</small>') + '</button>';
      }).join('') + '</div>' +
      '<p class="aviso"><b>Banco de consulta.</b> Estudia los ejercicios, mira cómo se mueven los jugadores y analiza sus objetivos. Tu grupo no podrá entregarlos tal cual: tendréis que diseñar <b>variantes propias</b> y justificar cada cambio.</p>' +
      '<form class="filtros" role="search" onsubmit="return false">' +
      '<div><label for="fq">Buscar</label><input id="fq" type="search" placeholder="Ej.: bloqueo, contraataque, pase…" value="' + esc(estado.q) + '"></div>' +
      '<div><label for="fc">Categoría</label><select id="fc"><option value="">Todas</option>' + CATEGORIAS.map(function (c) { return '<option' + (c === estado.cat ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></div>' +
      '<div><label for="fn">Dificultad</label><select id="fn"><option value="">Todas</option>' + [1, 2, 3, 4].map(function (n) { return '<option value="' + n + '"' + (String(n) === estado.nivel ? ' selected' : '') + '>Nivel ' + n + '</option>'; }).join('') + '</select></div>' +
      '<div><label for="fj">Jugadores disponibles</label><select id="fj"><option value="">Cualquiera</option>' + [2, 3, 4, 5, 6, 7, 8, 9, 10, 12].map(function (n) { return '<option' + (String(n) === estado.jug ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div>' +
      '<button type="button" class="limpiar" id="flimpiar">Limpiar</button></form>' +
      '<p class="contador" id="contador" aria-live="polite"></p><div class="grid" id="grid"></div>';
    pintarTarjetas();
    $('#fq').addEventListener('input', function (e) { estado.q = e.target.value; pintarTarjetas(); });
    $('#fc').addEventListener('change', function (e) { estado.cat = e.target.value; pintarTarjetas(); });
    $('#fn').addEventListener('change', function (e) { estado.nivel = e.target.value; pintarTarjetas(); });
    $('#fj').addEventListener('change', function (e) { estado.jug = e.target.value; pintarTarjetas(); });
    $('#flimpiar').addEventListener('click', function () { estado.q = estado.cat = estado.nivel = estado.jug = ''; renderBanco(); });
    app.querySelector('.deportes').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-dep]'); if (!b || b.disabled) return;
      estado.deporte = b.dataset.dep; renderBanco();
    });
    dep && (document.title = 'Atlas II · ' + dep.nombre);
  }
  function pintarTarjetas() {
    var res = filtrar(), grid = $('#grid');
    $('#contador').textContent = res.length + ' de ' + lista().length + ' ejercicios';
    grid.innerHTML = '';
    if (!res.length) { grid.innerHTML = '<div class="vacio">No hay ejercicios con esos filtros. Prueba a quitar alguno.</div>'; return; }
    res.forEach(function (e) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'card';
      b.setAttribute('aria-label', e.codigo + ' ' + e.nombre + '. Abrir ficha');
      b.innerHTML = '<div class="mini"></div><div class="cuerpo"><span class="cod">' + esc(e.codigo) + '</span><h3>' + esc(e.nombre) + '</h3>' +
        '<div class="meta"><span class="tag cat">' + esc(e.categoria) + '</span><span class="tag">' + nivelHTML(e.nivel) + ' Nivel ' + e.nivel + '</span>' +
        '<span class="tag">👥 ' + (e.min === e.max ? e.min : e.min + '-' + e.max) + '</span><span class="tag">⏱ ' + esc(e.duracion) + '</span></div></div>';
      try { M.estatico(b.querySelector('.mini'), e); } catch (err) { b.querySelector('.mini').textContent = 'Esquema no disponible'; console.error(e.codigo, err); }
      b.addEventListener('click', function () { location.hash = '#/ficha/' + encodeURIComponent(e.codigo); });
      grid.appendChild(b);
    });
  }

  /* ---------- Ficha ---------- */
  function renderFicha(cod) {
    var e = null;
    Object.keys(BANCO).forEach(function (k) { BANCO[k].forEach(function (x) { if (x.codigo === cod) e = x; }); });
    if (!e) { app.innerHTML = '<div class="vacio">No existe el ejercicio «' + esc(cod) + '». <a href="#/banco">Volver al banco</a></div>'; return; }
    document.title = 'Atlas II · ' + e.codigo + ' ' + e.nombre;
    function lst(a, tag) { return '<' + tag + '>' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</' + tag + '>'; }
    app.innerHTML =
      '<div class="ficha-top"><div><a href="#/banco">← Volver al banco</a><div class="cod" style="margin-top:10px;color:var(--red);font-weight:900;font-size:12px">' + esc(e.codigo) + ' · ' + esc(e.deporte.toUpperCase()) + '</div><h2>' + esc(e.nombre) + '</h2>' +
      '<div class="meta"><span class="tag cat">' + esc(e.categoria) + '</span><span class="tag">' + nivelHTML(e.nivel) + ' Nivel ' + e.nivel + ' de 4</span></div></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" type="button" disabled title="Disponible con la pizarra táctica (próxima entrega)">Crear variante a partir de este</button><button class="btn sec" type="button" id="imprimir">Imprimir ficha</button></div></div>' +
      '<div class="ficha"><div><div id="player"></div>' + M.leyenda() + '</div><div>' +
      '<div class="bloque"><h3>Datos</h3><div class="datos">' +
      '<div><b>Edad recomendada</b>' + esc(e.edad) + '</div><div><b>Participantes</b>' + (e.min === e.max ? e.min : e.min + ' a ' + e.max) + ' por grupo</div>' +
      '<div><b>Duración orientativa</b>' + esc(e.duracion) + '</div><div><b>Material</b>' + esc(e.material) + '</div></div></div>' +
      '<div class="bloque"><h3>Objetivos</h3>' + lst(e.objetivos, 'ul') + '</div>' +
      '</div></div>' +
      '<div class="ficha" style="margin-top:4px"><div>' +
      '<div class="bloque"><h3>Organización inicial</h3><p>' + esc(e.organizacion) + '</p></div>' +
      '<div class="bloque"><h3>Desarrollo</h3>' + lst(e.desarrollo, 'ol') + '</div></div><div>' +
      '<div class="bloque"><h3>Seguridad</h3>' + lst(e.seguridad, 'ul') + '</div>' +
      (e.fuente ? '<div class="bloque"><h3>Fuente</h3><p>' + esc(e.fuente) + '</p></div>' : '') +
      '</div></div>';
    reproductorActual = M.reproductor($('#player'), e);
    $('#imprimir').addEventListener('click', function () { window.print(); });
    window.scrollTo(0, 0);
  }

  function renderProximo(p) {
    app.innerHTML = '<div class="proximo"><h2>' + esc(p.t) + '</h2><p><b>En construcción · ' + esc(p.f) + '.</b></p><p>' + esc(p.d) + '</p><p><a href="#/banco">Ir al banco de ejercicios</a></p></div>';
  }

  document.querySelector('nav.tabs').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-v]'); if (b) location.hash = '#/' + b.dataset.v;
  });
  window.addEventListener('hashchange', render);
  render();
})();

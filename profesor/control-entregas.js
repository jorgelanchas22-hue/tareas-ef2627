/* ===== Control de entregas (panel del profesor) =====
   Lee registro_ef (visitas, escritura, salidas de la página, intentos de pegar)
   y justificantes_ef (códigos de entrega) de las tareas en modo continuo. Solo lectura. */
(function () {
  'use strict';
  var YEAR = '2026-2027';
  var db = firebase.database();
  var box = document.createElement('div');
  box.id = 'ctrlEntregas';
  box.style.cssText = 'margin:8px 0;font-size:13px;border:2px solid #111;background:#fafafa;padding:8px 10px';
  box.innerHTML = '<b>🛡️ Control de entregas</b> <span id="ceMsg" style="color:#666">justificantes, quién ha entrado, salidas de la página e intentos de pegar</span> ' +
    '<button id="ceVer" class="save">Ver</button>' +
    '<div id="ceBody" style="display:none;margin-top:10px">' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:end;margin-bottom:8px">' +
    '<label style="font-size:11px;font-weight:800">TAREA<br><select id="ceTarea" style="min-width:300px"></select></label>' +
    '<label style="font-size:11px;font-weight:800">GRUPO<br><select id="ceGrupo"><option value="">Todos</option></select></label>' +
    '<label style="font-size:11px;font-weight:800">BUSCAR CÓDIGO<br><input id="ceCod" placeholder="EF-XXXXX" style="width:140px"></label>' +
    '<button id="ceRef" class="save">Actualizar</button></div>' +
    '<div id="ceLeyenda" style="font-size:12px;color:#555;margin-bottom:6px">🔴 en rojo: ha intentado pegar texto, ha metido bloques grandes de golpe o ha salido 3 veces o más de la página. Salir de la página = cambiar de pestaña o de app, o minimizar.</div>' +
    '<div id="ceTabla" style="overflow:auto"></div></div>';
  var anchor = document.getElementById('summary');
  anchor.parentNode.insertBefore(box, anchor);

  var $ = function (id) { return document.getElementById(id); };
  var REG = {}, JUS = {}, LISTAS = {};
  var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var slug = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-'); };
  var fh = function (t) { return t ? new Date(t).toLocaleString('es-ES', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—'; };
  var mins = function (s) { s = s || 0; return s < 60 ? s + ' s' : Math.round(s / 60) + ' min'; };
  var bonito = function (id) { return id.replace(/^\d-?eso-?/, '').replace(/^eval(\d)-tarea(\d)-?/, '$1ª ev · T$2 · ').replace(/-/g, ' '); };

  $('ceVer').onclick = function () {
    var on = $('ceBody').style.display === 'none';
    $('ceBody').style.display = on ? '' : 'none'; $('ceVer').textContent = on ? 'Ocultar' : 'Ver';
    if (on) load();
  };
  $('ceRef').onclick = load;
  $('ceTarea').onchange = function () { fillGroups(); draw(); };
  $('ceGrupo').onchange = draw;
  $('ceCod').oninput = draw;

  function load() {
    $('ceMsg').textContent = 'cargando…';
    return Promise.all([
      db.ref('registro_ef/' + YEAR).once('value'),
      db.ref('justificantes_ef/' + YEAR).once('value'),
      db.ref('listas_grupos').once('value')
    ]).then(function (r) {
      REG = r[0].val() || {}; JUS = r[1].val() || {}; LISTAS = r[2].val() || {};
      var ids = Object.keys(REG).concat(Object.keys(JUS)).filter(function (x, i, a) { return x.charAt(0) !== '_' && a.indexOf(x) === i; }).sort();
      var prev = $('ceTarea').value;
      $('ceTarea').innerHTML = ids.length ? ids.map(function (id) { return '<option value="' + esc(id) + '">' + esc(bonito(id)) + '</option>'; }).join('') : '<option value="">(todavía no hay datos)</option>';
      if (prev && ids.indexOf(prev) >= 0) $('ceTarea').value = prev;
      $('ceMsg').textContent = 'actualizado ' + fh(Date.now());
      fillGroups(); draw();
    }).catch(function (e) { $('ceMsg').textContent = 'no se ha podido leer: ' + (e.code || e.message); });
  }
  function groupsOf(id) { var c = /^2/.test(id) ? '2' : '4'; return ['A', 'B', 'C'].map(function (l) { return c + l; }); }
  function fillGroups() {
    var id = $('ceTarea').value, prev = $('ceGrupo').value;
    $('ceGrupo').innerHTML = '<option value="">Todos</option>' + (id ? groupsOf(id) : []).map(function (g) { return '<option>' + g + '</option>'; }).join('');
    $('ceGrupo').value = prev;
  }
  function lista(g) { var a = LISTAS[g] || []; return Array.isArray(a) ? a.filter(Boolean) : Object.values(a); }

  function draw() {
    var id = $('ceTarea').value; if (!id) { $('ceTabla').innerHTML = ''; return; }
    var reg = REG[id] || {}, jus = JUS[id] || {}, gf = $('ceGrupo').value, cod = $('ceCod').value.trim().toUpperCase();
    var rows = {};
    groupsOf(id).forEach(function (g) { lista(g).forEach(function (n) { rows[slug(g) + '_' + slug(n)] = { grupo: g, nombre: n }; }); });
    Object.keys(reg).forEach(function (k) { rows[k] = Object.assign(rows[k] || {}, reg[k]); });
    Object.keys(jus).forEach(function (k) {
      var all = Object.values(jus[k] || {}).sort(function (a, b) { return (b.enviado || 0) - (a.enviado || 0); });
      if (!all.length) return;
      rows[k] = Object.assign(rows[k] || { grupo: all[0].grupo, nombre: all[0].nombre }, { just: all });
    });
    var list = Object.keys(rows).map(function (k) { return rows[k]; }).filter(function (r) {
      if (gf && r.grupo !== gf) return false;
      if (cod) return (r.just || []).some(function (j) { return String(j.codigo || '').indexOf(cod) >= 0; });
      return true;
    }).sort(function (a, b) { return (a.grupo + a.nombre).localeCompare(b.grupo + b.nombre, 'es'); });
    var tot = { dentro: 0, enviada: 0, nunca: 0, alerta: 0 };
    var html = list.map(function (r) {
      var j = (r.just || [])[0];
      var alerta = (r.pegados || 0) > 0 || (r.bloquesGrandes || 0) > 0 || (r.salidas || 0) >= 3;
      if (r.primeraVisita || r.ultimaVisita) tot.dentro++; else tot.nunca++;
      if (j) tot.enviada++; if (alerta) tot.alerta++;
      var partes = j && j.partes ? Object.values(j.partes).map(function (p) { return (p.completa ? '✓ ' : '⚠ ') + esc(p.titulo) + (p.completa ? '' : ' (' + p.hechas + '/' + p.total + ')'); }).join('<br>') : '';
      var estado = j ? '<b style="color:#137a4a">✓ Enviada</b><br>' + fh(j.enviado) + '<br><code style="font-size:13px">' + esc(j.codigo) + '</code>' + ((r.just || []).length > 1 ? '<br><small>' + r.just.length + ' envíos</small>' : '') :
        (r.primeraVisita ? '<b style="color:#a16207">Sin enviar</b>' : '<b style="color:#a11">No ha entrado</b>');
      return '<tr' + (alerta ? ' style="background:#fde8e8"' : '') + '><td>' + esc(r.grupo) + '</td><td><b>' + esc(r.nombre) + '</b></td><td>' + estado + '</td><td style="font-size:11px">' + partes + '</td>' +
        '<td>' + fh(r.primeraVisita) + '</td><td>' + fh(r.ultimaVisita) + '</td><td>' + fh(r.ultimaEscritura) + '</td>' +
        '<td>' + (r.salidas || 0) + (r.salidas ? ' · ' + mins(r.fueraSeg) + ' fuera' : '') + '</td>' +
        '<td' + (r.pegados ? ' style="color:#a11;font-weight:800"' : '') + '>' + (r.pegados || 0) + '</td>' +
        '<td' + (r.bloquesGrandes ? ' style="color:#a11;font-weight:800"' : '') + '>' + (r.bloquesGrandes || 0) + '</td></tr>';
    }).join('');
    $('ceTabla').innerHTML = '<div style="margin:4px 0 8px"><span class="chip">Han entrado: <b>' + tot.dentro + '</b></span> <span class="chip">Enviada: <b>' + tot.enviada + '</b></span> <span class="chip">No han entrado: <b>' + tot.nunca + '</b></span> <span class="chip">Con alertas: <b>' + tot.alerta + '</b></span></div>' +
      '<table style="min-width:1100px"><thead><tr><th>Grupo</th><th>Alumno/a</th><th>Entrega</th><th>Partes</th><th>1ª visita</th><th>Última visita</th><th>Última vez que escribió</th><th>Salidas de la página</th><th>Intentos de pegar</th><th>Bloques grandes</th></tr></thead><tbody>' +
      (html || '<tr><td colspan="10">Sin datos para este filtro.</td></tr>') + '</tbody></table>';
  }
})();

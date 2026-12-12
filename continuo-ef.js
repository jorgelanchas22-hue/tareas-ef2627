/* ===== Modo continuo de las tareas EF (2ª y 3ª evaluación, 2026-2027) =====
   Lo que pidió el alumnado:
   1) Sin pestañas: toda la tarea seguida, paso a paso, de arriba abajo.
   2) El botón de ENVIAR siempre a la vista (barra fija abajo).
   3) Garantía de que lo que escriben se guarda AL MOMENTO:
      - copia en el dispositivo en cada pulsación,
      - copia en el servidor (borradores_ef) al segundo de dejar de escribir,
      - y además se pulsan solos los "Guardar" parciales de la tarea, para que el profesor lo vea.
      La barra dice siempre si está guardado y a qué hora, o avisa en rojo si no se ha podido.
   Se carga al final de cada tarea:  <script src="../../continuo-ef.js"></script>
   (en las páginas comunes de 4.º, que están un nivel más arriba: <script src="../continuo-ef.js"></script>)
*/
(function () {
  'use strict';
  if (window.__efContinuo) return;
  window.__efContinuo = true;
  document.documentElement.setAttribute('data-ef-continuo', '1');

  var W = window, D = document, ANIO = '2026-2027';
  var params = new URLSearchParams(location.search);
  var EMBED = (function () { try { return W.parent !== W && !!W.parent.__efStack; } catch (e) { return false; } })();
  var IGNORE = /^(group|name|team|manual|studentGroup|studentNameSelect|studentNameManual|nameManual|role|course|curso|tema|aiTask)$/;

  /* ---------- estilos ---------- */
  var css = [
    '.tabs,#tabs,.stepnav,[data-next],[data-prev]{display:none!important}',
    params.get('alumno') ? '.roleBar{display:none!important}' : '',
    '.panel{display:block!important}',
    '.ef-step{display:flex;align-items:center;gap:10px;margin:34px 0 6px;padding:10px 14px;background:#111;color:#fff;font:800 15px Arial,sans-serif;letter-spacing:.3px;text-transform:uppercase}',
    '.ef-step b{background:#dc0614;color:#fff;padding:3px 9px;font-size:13px}',
    '.ef-step .ef-ok{margin-left:auto;font-size:12px;text-transform:none;letter-spacing:0;color:#9be3bd;display:none}',
    '.ef-step.done .ef-ok{display:inline}',
    '.ef-hide{display:none!important}',
    'body{padding-bottom:' + (EMBED ? '10px' : '96px') + '!important}',
    '#efBar{position:fixed;left:0;right:0;bottom:0;z-index:9999;display:flex;align-items:center;gap:12px;padding:10px 16px;background:#fff;border-top:4px solid #dc0614;box-shadow:0 -4px 14px rgba(0,0,0,.12);font:700 14px Arial,sans-serif}',
    '#efBar .st{flex:1;min-width:0;line-height:1.3}',
    '#efBar .pg{flex:0 0 230px;font:700 12px Arial,sans-serif;color:#111}',
    '#efBar .pg .tr{height:12px;background:#e5e7eb;margin-top:4px;overflow:hidden}',
    '#efBar .pg .fi{height:100%;width:0;background:#dc0614;transition:width .4s}',
    '#efBar .pg.full .fi{background:#137a4a}',
    '@media(max-width:600px){#efBar .pg{flex:1 1 100%;order:-1}}',
    '#efBar .st small{display:block;font-weight:400;color:#6b7280;font-size:12px}',
    '#efBar.ok .st{color:#137a4a}#efBar.wait .st{color:#a16207}#efBar.err{border-top-color:#a11;background:#fde8e8}#efBar.err .st{color:#a11}',
    '#efBar button{border:0;background:#dc0614;color:#fff;font:800 16px Arial,sans-serif;padding:14px 22px;cursor:pointer;white-space:nowrap;text-transform:uppercase}',
    '#efBar button:disabled{background:#9ca3af;cursor:default}',
    '#efBar.sent button{background:#137a4a}',
    '@media(max-width:600px){#efBar{flex-wrap:wrap}#efBar button{width:100%}}',
    '@media print{#efBar,.ef-step{display:none!important}}'
  ].join('\n');
  var style = D.createElement('style'); style.textContent = css; D.head.appendChild(style);

  /* ---------- identificación ---------- */
  var $ = function (id) { return D.getElementById(id); };
  function gEl() { return $('studentGroup') || $('group'); }
  function nEl() { return $('studentNameSelect') || $('name') || $('team'); } // en «Inventa un deporte» se entrega por equipo
  function who() {
    var g = gEl(), n = nEl(), m = $('manual') || $('studentNameManual');
    var name = n ? n.value : '';
    if ((!name || name === '__manual') && m) name = m.value;
    return { group: g ? g.value : '', name: (name || '').trim() };
  }
  function slug(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-'); }
  function taskKey() {
    var p = decodeURIComponent(location.pathname).replace(/^.*tareas-ef2627\//, '').replace(/index\.html$/, '').replace(/\.html$/, '');
    var t = params.get('tema'); if (t) p += '-' + t;
    return slug(p).replace(/^-|-$/g, '');
  }
  // Rellenar grupo y nombre con lo que llega del panel central (ver-tarea / página apilada)
  function prefill() {
    var g = params.get('grupo'), a = params.get('alumno');
    if (!g || !a) return;
    var ge = gEl(), ne = nEl(), tries = 0;
    if (ne && ne.tagName !== 'SELECT') ne = null;
    if (ge && !ge.value) { ge.value = g; ge.dispatchEvent(new Event('change', { bubbles: true })); }
    (function setName() {
      if (!ne || ne.value) return;
      var has = [].some.call(ne.options || [], function (o) { return o.value === a || o.text === a; });
      if (has) { ne.value = a; ne.dispatchEvent(new Event('change', { bubbles: true })); return; }
      if (++tries < 40) setTimeout(setName, 250);
    })();
  }

  /* ---------- convertir pestañas en pasos seguidos ---------- */
  var steps = [];
  function buildSteps() {
    var tabBtns = [].slice.call(D.querySelectorAll('.tabs [data-p]'));
    var labels = {}; tabBtns.forEach(function (b) { labels[b.dataset.p] = b.textContent.replace(/^\s*\d+\s*[·.]\s*/, '').trim(); });
    var panels = [].slice.call(D.querySelectorAll('section.panel, .panel[id]'));
    panels.forEach(function (p, i) {
      if (p.querySelector(':scope > .ef-step')) return;
      var h = D.createElement('div'); h.className = 'ef-step';
      h.innerHTML = '<b>Paso ' + (i + 1) + '</b><span></span><span class="ef-ok">✓ completado</span>';
      h.querySelector('span').textContent = labels[p.id] || '';
      p.insertBefore(h, p.firstChild);
      steps.push({ panel: p, head: h });
    });
    // La identificación, arriba del todo
    var g = gEl();
    if (g && panels.length) {
      var card = g.closest('.card') || g.parentNode;
      var first = panels[0];
      if (card && !first.contains(card)) first.parentNode.insertBefore(card, first);
    }
    // Los "Guardar ..." parciales ya no hacen falta: se pulsan solos
    saveButtons().forEach(function (b) { b.classList.add('ef-hide'); var nx = b.nextElementSibling; if (nx && /Msg$/.test(nx.id || '')) nx.classList.add('ef-hide'); });
  }

  /* ---------- botones ---------- */
  function saveButtons() {
    return [].slice.call(D.querySelectorAll('button')).filter(function (b) {
      var t = (b.textContent || '').trim();
      if (/entreg|enviar|final|imprimir|pdf|valoraci|corregir/i.test(t)) return false;
      return /^save[A-Z]/.test(b.id || '') || b.id === 'save' || /^savePart\(/.test(b.getAttribute('onclick') || '');
    });
  }
  function finalButtons() {
    var ids = ['finalBtn', 'submitBtn'];
    var list = ids.map($).filter(Boolean);
    if (!list.length) list = [].slice.call(D.querySelectorAll('form button[type=submit]'));
    return list;
  }

  /* ---------- progreso: pasos completos y respuestas hechas ---------- */
  function answerFields() {
    return [].slice.call(D.querySelectorAll('textarea,input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file]):not([type=button]):not([type=submit]),select')).filter(function (el) {
      return !IGNORE.test(el.id || '') && !el.closest('.ef-hide') && !el.closest('#viewProfe') && !el.closest('.roleBar') && !el.disabled && !el.readOnly && (el.offsetParent !== null || el.closest('.panel'));
    });
  }
  function progress() {
    var f = answerFields(), done = f.filter(function (el) { return String(el.value || '').trim() !== ''; }).length;
    var sd = steps.filter(function (x) { return x.head.classList.contains('done'); }).length;
    return { done: done, total: f.length, stepsDone: sd, steps: steps.length };
  }
  W.__efProgress = progress;

  /* ---------- estado y barra ---------- */
  var st = { dirty: false, saving: 0, lastOk: 0, err: '', sent: false, lastInput: 0 };
  var bar = null, barSt = null, barBtn = null;
  function hhmm(t) { return new Date(t).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); }
  function ensureBar() {
    if (EMBED || bar) return;
    bar = D.createElement('div'); bar.id = 'efBar';
    bar.innerHTML = '<div class="pg"><span></span><div class="tr"><div class="fi"></div></div></div><div class="st"></div><button type="button">📤 Enviar tarea</button>';
    D.body.appendChild(bar);
    barSt = bar.querySelector('.st'); barBtn = bar.querySelector('button');
    barBtn.onclick = function () {
      var n = emptyCount();
      if (n && !confirm('Te quedan ' + n + ' respuesta(s) sin escribir. Lo que llevas ya está guardado.\n\n¿Quieres ENVIAR la tarea así al profesor?')) return;
      sendAll();
    };
  }
  function statusText() {
    var w = who();
    if (st.sent) return ['sent ok', '✓ Tarea enviada al profesor', 'Puedes seguir mejorándola: si cambias algo, se guarda solo y vuelves a pulsar Enviar.'];
    if (!w.group || !w.name) return ['wait', (nEl() && nEl().id === 'team') ? 'Elige tu grupo y escribe el nombre de tu equipo arriba' : 'Elige tu grupo y tu nombre arriba', 'Hasta entonces no se puede guardar en el servidor (sí en este dispositivo).'];
    if (st.err) return ['err', '⚠ No se ha podido guardar en el servidor', 'Tus respuestas siguen copiadas en este dispositivo. Revisa la conexión y no cierres la página. (' + st.err + ')'];
    if (st.dirty || st.saving) return ['wait', '⏳ Guardando…', 'Copia ya hecha en este dispositivo.'];
    if (st.lastOk) return ['ok', '✓ Todo guardado · ' + hhmm(st.lastOk), 'Cada cambio se guarda solo al momento. Cuando termines, pulsa Enviar.'];
    return ['ok', '✓ Listo para empezar', 'Lo que escribas se guarda solo al momento.'];
  }
  function render() {
    var s = statusText();
    if (EMBED) { try { W.parent.__efStack.report(W, s, st, progress()); } catch (e) {} return; }
    ensureBar();
    bar.className = s[0]; barSt.innerHTML = '';
    barSt.appendChild(D.createTextNode(s[1]));
    var sm = D.createElement('small'); sm.textContent = s[2]; barSt.appendChild(sm);
    barBtn.textContent = st.sent ? '✓ Enviada · volver a enviar' : '📤 Enviar tarea';
    var p = progress(), pct = p.total ? Math.round(100 * p.done / p.total) : 0, pg = bar.querySelector('.pg');
    pg.className = 'pg' + (pct >= 100 ? ' full' : '');
    pg.querySelector('span').textContent = (p.steps ? 'Pasos ' + p.stepsDone + '/' + p.steps + ' · ' : '') + 'Hecho ' + pct + '%';
    pg.querySelector('.fi').style.width = pct + '%';
  }
  W.__efState = function () { return { s: statusText(), st: st }; };

  /* ---------- vigilar escrituras de Firebase de esta página ---------- */
  function hookFirebase() {
    try {
      var R = W.firebase && W.firebase.database && W.firebase.database.Reference && W.firebase.database.Reference.prototype;
      if (!R || R.__efContHook) return;
      R.__efContHook = true;
      ['set', 'update'].forEach(function (m) {
        var o = R[m];
        R[m] = function () {
          var path = ''; try { path = this.toString(); } catch (e) {}
          var tracked = !/presencia_ef|actividad_ef|chat|registro_ef|justificantes_ef/i.test(path);
          if (tracked) { st.saving++; render(); }
          var p = o.apply(this, arguments);
          if (tracked) Promise.resolve(p).then(function () {
            st.lastOk = Date.now(); st.err = '';
          }, function (e) {
            st.err = (e && (e.code || e.message)) || 'error';
          }).finally(function () { st.saving--; render(); });
          return p;
        };
      });
    } catch (e) {}
  }

  /* ---------- copia de todas las respuestas ---------- */
  function fields() {
    return [].slice.call(D.querySelectorAll('textarea,input,select')).filter(function (el) {
      if (IGNORE.test(el.id || '')) return false;
      var t = (el.type || '').toLowerCase();
      return ['file', 'password', 'hidden', 'button', 'submit', 'reset', 'image'].indexOf(t) < 0;
    });
  }
  function fkey(el) {
    if (el.id) return '#' + el.id;
    if (el.name) { var same = D.querySelectorAll('[name="' + CSS.escape(el.name) + '"]'); return '@' + el.name + ':' + [].indexOf.call(same, el); }
    return '%' + el.tagName + ':' + [].indexOf.call(D.querySelectorAll('textarea,input,select'), el);
  }
  function readVal(el) { var t = (el.type || '').toLowerCase(); return (t === 'checkbox' || t === 'radio') ? el.checked : el.value; }
  function snapshot() {
    var data = {};
    fields().forEach(function (el) { var v = readVal(el); if (v === true || (v !== false && String(v).trim() !== '')) data[fkey(el).replace(/[.#$\[\]\/]/g, '_')] = v; });
    try { if (W.state && typeof W.state === 'object') data.__state = JSON.stringify(W.state); } catch (e) {}
    try { if (typeof state !== 'undefined' && state && typeof state === 'object') data.__state = JSON.stringify(state); } catch (e) {}
    return data;
  }
  function localKey() { var w = who(); return 'efcont|' + taskKey() + '|' + w.group + '|' + w.name; }
  function db() {
    try { return W.firebase && W.firebase.apps && W.firebase.apps.length ? W.firebase.app().database() : null; } catch (e) { return null; }
  }
  function draftRef() {
    var w = who(), d = db();
    if (!d || !w.group || !w.name) return null;
    return d.ref('borradores_ef/' + ANIO + '/' + taskKey() + '/' + slug(w.group) + '_' + slug(w.name));
  }

  var timer = null;
  function onEdit(e) {
    if (!e.isTrusted || !e.target || !e.target.matches) return;
    if (!e.target.matches('textarea,input,select')) return;
    if (IGNORE.test(e.target.id || '')) { setTimeout(function () { restore(); render(); }, 600); return; }
    st.dirty = true; st.lastInput = Date.now();
    var panel = e.target.closest('.panel'); if (panel) panel.__efDirty = true;
    try { localStorage.setItem(localKey(), JSON.stringify({ at: Date.now(), data: snapshot() })); } catch (x) {}
    render();
    clearTimeout(timer); timer = setTimeout(flush, 900);
  }
  function quietClick(b) {
    var oa = W.alert; W.alert = function () {};
    try { b.click(); } catch (e) {} finally { setTimeout(function () { W.alert = oa; }, 50); }
  }
  function flush() {
    if (!st.dirty) return Promise.resolve();
    var w = who();
    if (!w.group || !w.name) { render(); return Promise.resolve(); }
    st.dirty = false;
    // 1) Guardados parciales propios de la tarea (lo que ve el profesor), solo del paso tocado
    steps.forEach(function (s) {
      if (!s.panel.__efDirty) return; s.panel.__efDirty = false;
      [].forEach.call(s.panel.querySelectorAll('button'), function (b) { if (saveButtons().indexOf(b) >= 0) quietClick(b); });
    });
    if (!steps.length) saveButtons().forEach(quietClick);
    // 2) Borrador completo en el servidor
    var r = draftRef();
    if (!r) { render(); return Promise.resolve(); }
    logWrite();
    return r.set({ grupo: w.group, nombre: w.name, tarea: taskKey(), datos: snapshot(), actualizado: Date.now() }).catch(function () {}).then(render);
  }
  W.__efFlush = flush;

  // Recuperar: primero lo del servidor (borrador), si no, la copia del dispositivo. Nunca pisa lo que ya hay.
  var restoring = false, restoredFor = '';
  function apply(data) {
    if (!data) return 0;
    var n = 0;
    if (data.__state && typeof state !== 'undefined' && state && state.answers) {
      try {
        var s = JSON.parse(data.__state), changed = false;
        Object.keys(s.answers || {}).forEach(function (k) { if (!String(state.answers[k] || '').trim() && s.answers[k]) { state.answers[k] = s.answers[k]; changed = true; } });
        Object.keys(s.rubric || {}).forEach(function (k) { if (state.rubric && state.rubric[k] === undefined) { state.rubric[k] = s.rubric[k]; changed = true; } });
        if (changed) { if (typeof save === 'function') save(); if (typeof renderAll === 'function') renderAll(); n++; }
      } catch (e) {}
    }
    fields().forEach(function (el) {
      var k = fkey(el).replace(/[.#$\[\]\/]/g, '_'), v = data[k];
      if (v === undefined || v === '' || v === false) return;
      var t = (el.type || '').toLowerCase();
      if (t === 'checkbox' || t === 'radio') { if (!el.checked && v === true) { el.checked = true; n++; } return; }
      if (String(el.value || '').trim() !== '' && !(el.tagName === 'SELECT' && !el.value)) return;
      if (el.tagName === 'SELECT' && ![].some.call(el.options, function (o) { return o.value === v; })) return;
      el.value = v; n++;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    return n;
  }
  function restore() {
    var w = who(); if (!w.group || !w.name) return;
    var id = w.group + '|' + w.name; if (restoring || restoredFor === id) return;
    restoring = true; restoredFor = id;
    setTimeout(function () { // dejar que la tarea cargue antes lo suyo
      var r = draftRef(), local = null;
      try { local = JSON.parse(localStorage.getItem(localKey()) || 'null'); } catch (e) {}
      var done = function (srv) {
        var a = srv && srv.datos, b = local && local.data;
        var newest = (srv && local && local.at > (srv.actualizado || 0)) ? [b, a] : [a, b];
        var n = apply(newest[0]) + apply(newest[1]);
        restoring = false;
        if (n) { st.dirty = true; flush(); }
        render();
      };
      if (r) r.once('value').then(function (s) { done(s.val()); }, function () { done(null); });
      else done(null);
    }, 2200);
  }


  /* ---------- REGISTRO para el profesor + bloqueo de pegar ----------
     registro_ef/AÑO/tarea/grupo_nombre: primera y última visita, última vez que escribió,
     salidas de la página (cuántas y segundos fuera), intentos de pegar y bloques grandes de texto. */
  var LOGID = (function () { try { if (EMBED && W.parent.__efStack.id) return W.parent.__efStack.id; } catch (e) {} return taskKey(); })();
  function leader() { if (!EMBED) return true; try { return W.parent.__efStack.leader(W); } catch (e) { return true; } }
  function stuKey() { var w = who(); return slug(w.group) + '_' + slug(w.name); }
  function TS() { try { return W.firebase.database.ServerValue.TIMESTAMP; } catch (e) { return Date.now(); } }
  function regRef() { var w = who(), d = db(); if (!d || !w.group || !w.name) return null; return d.ref('registro_ef/' + ANIO + '/' + LOGID + '/' + stuKey()); }
  var pend = {}, visitFor = '', lastWriteLog = 0;
  function bump(field, n) {
    n = n || 1; var r = regRef();
    if (!r) { pend[field] = (pend[field] || 0) + n; return; }
    r.child(field).transaction(function (v) { return (v || 0) + n; });
  }
  function visit() {
    var w = who(), r = regRef(); if (!r) return;
    var id = w.group + '|' + w.name; if (visitFor === id) return; visitFor = id;
    r.update({ grupo: w.group, nombre: w.name, tarea: LOGID, ultimaVisita: TS() });
    r.child('primeraVisita').transaction(function (v) { return v || Date.now(); });
    Object.keys(pend).forEach(function (k) { var n = pend[k]; delete pend[k]; bump(k, n); });
  }
  function logWrite() {
    if (Date.now() - lastWriteLog < 20000) return;
    var r = regRef(); if (!r) return; lastWriteLog = Date.now(); r.update({ ultimaEscritura: TS() });
  }
  // Salidas de la página (otra pestaña, otra app, minimizar). Solo cuenta una de las partes para no repetir.
  var hiddenAt = 0;
  D.addEventListener('visibilitychange', function () {
    if (!leader()) return;
    if (D.visibilityState === 'hidden') { hiddenAt = Date.now(); return; }
    if (!hiddenAt) return;
    var secs = Math.round((Date.now() - hiddenAt) / 1000); hiddenAt = 0;
    if (secs < 2) return;
    bump('salidas'); bump('fueraSeg', secs);
    var r = regRef(); if (r) r.update({ ultimaSalida: { vuelta: TS(), segundos: secs } });
  });
  // No se puede pegar ni arrastrar texto en las respuestas
  function toast(msg) {
    var t = D.getElementById('efToast');
    if (!t) { t = D.createElement('div'); t.id = 'efToast'; t.style.cssText = 'position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:100000;background:#a11;color:#fff;font:800 15px Arial,sans-serif;padding:14px 18px;max-width:92vw;box-shadow:0 6px 20px rgba(0,0,0,.3);text-align:center'; D.body.appendChild(t); }
    t.textContent = msg; t.style.display = 'block'; clearTimeout(t.__h); t.__h = setTimeout(function () { t.style.display = 'none'; }, 3500);
  }
  function answerTarget(t) { return t && t.matches && t.matches('textarea,input[type=text],input:not([type])') && !IGNORE.test(t.id || '') && !t.closest('#viewProfe') && !t.closest('.roleBar'); }
  function noPaste(e) {
    if (!answerTarget(e.target)) return;
    e.preventDefault(); bump('pegados');
    toast('✋ En esta tarea no se puede pegar texto. Escribe la respuesta con tus propias palabras.');
  }
  D.addEventListener('paste', noPaste, true);
  D.addEventListener('drop', noPaste, true);
  D.addEventListener('beforeinput', function (e) { if (/^insertFrom(Paste|Drop|PasteAsQuotation)$/.test(e.inputType || '')) noPaste(e); }, true);
  // Bloques grandes de texto de golpe (p. ej. teclados que pegan desde el portapapeles)
  var lens = new WeakMap();
  D.addEventListener('focusin', function (e) { if (answerTarget(e.target)) lens.set(e.target, String(e.target.value || '').length); }, true);
  D.addEventListener('input', function (e) {
    if (!e.isTrusted || !answerTarget(e.target)) return;
    var now = String(e.target.value || '').length, before = lens.has(e.target) ? lens.get(e.target) : now;
    if (now - before >= 120) bump('bloquesGrandes');
    lens.set(e.target, now);
  }, true);

  /* ---------- JUSTIFICANTE y aviso de fallo ---------- */
  function withTimeout(p, ms) { return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej(new Error('el servidor no responde (¿hay internet?)')); }, ms); })]); }
  function newCode() { var a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', c = ''; for (var i = 0; i < 5; i++) c += a[Math.floor(Math.random() * a.length)]; return 'EF-' + c; }
  function receipt(titulo, partes) {
    var d = db(), w = who();
    if (!d || !w.group || !w.name) return Promise.reject(new Error('no se ha podido conectar con el servidor'));
    var codigo = newCode(), hora = Date.now();
    var data = { grupo: w.group, nombre: w.name, tarea: LOGID, titulo: titulo, codigo: codigo, enviado: TS(), horaDispositivo: hora, partes: partes };
    return withTimeout(d.ref('justificantes_ef/' + ANIO + '/' + LOGID + '/' + stuKey() + '/' + codigo).set(data), 15000).then(function () {
      var r = regRef(); if (r) r.update({ enviado: TS(), codigo: codigo });
      return { codigo: codigo, hora: hora, who: w };
    });
  }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function modal(doc, kind, o) {
    var old = doc.getElementById('efModal'); if (old) old.remove();
    var m = doc.createElement('div'); m.id = 'efModal';
    m.style.cssText = 'position:fixed;inset:0;z-index:100001;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:14px;font-family:Arial,sans-serif';
    var html;
    if (kind === 'ok') {
      var partes = (o.partes || []).length > 1 ? '<div style="margin:12px 0 0;font-size:14px">' + o.partes.map(function (p) {
        return '<div>' + (p.completa ? '✓ ' : '⚠ ') + esc(p.titulo) + (p.completa ? '' : ' · <b style="color:#a16207">incompleta (' + p.hechas + ' de ' + p.total + ' respuestas)</b>') + '</div>';
      }).join('') + '</div>' : '';
      html = '<div style="background:#fff;max-width:520px;width:100%;border:5px solid #137a4a;padding:22px">' +
        '<div style="font:800 26px Arial;color:#137a4a">✅ TAREA ENVIADA</div><div style="color:#374151;margin:4px 0 14px">El servidor ha confirmado que tu tarea ha llegado al profesor.</div>' +
        '<table style="width:100%;border-collapse:collapse;font-size:15px">' +
        '<tr><td style="padding:5px 0;color:#6b7280">Alumno/a</td><td style="font-weight:800">' + esc(o.who.name) + '</td></tr>' +
        '<tr><td style="padding:5px 0;color:#6b7280">Grupo</td><td style="font-weight:800">' + esc(o.who.group) + '</td></tr>' +
        '<tr><td style="padding:5px 0;color:#6b7280">Tarea</td><td style="font-weight:800">' + esc(o.titulo) + '</td></tr>' +
        '<tr><td style="padding:5px 0;color:#6b7280">Fecha y hora</td><td style="font-weight:800">' + esc(new Date(o.hora).toLocaleString('es-ES')) + '</td></tr></table>' +
        '<div style="margin:16px 0 6px;text-align:center;border:3px dashed #111;padding:12px"><div style="font-size:12px;color:#6b7280;text-transform:uppercase;font-weight:800">Código de entrega</div><div style="font:800 34px monospace;letter-spacing:3px">' + esc(o.codigo) + '</div></div>' +
        partes +
        '<div style="background:#fff7e6;border-left:4px solid #a16207;padding:10px;margin-top:12px;font-size:14px">📸 <b>Haz una captura de pantalla de este justificante.</b> Si hay cualquier duda con tu entrega, enséñaselo al profesor.</div>' +
        '<button type="button" data-x style="margin-top:14px;width:100%;border:0;background:#137a4a;color:#fff;font:800 16px Arial;padding:13px;cursor:pointer">Cerrar</button></div>';
    } else {
      html = '<div style="background:#fff;max-width:520px;width:100%;border:5px solid #a11;padding:22px">' +
        '<div style="font:800 26px Arial;color:#a11">❌ LA TAREA NO SE HA ENVIADO</div>' +
        '<div style="margin:10px 0;font-size:15px">Motivo: <b>' + esc(o.err || 'error desconocido') + '</b></div>' +
        '<div style="font-size:15px;line-height:1.5">Lo que has escrito <b>sigue guardado en este dispositivo</b>. Comprueba la conexión a internet y pulsa <b>Reintentar</b>.<br>Si sigue fallando, <b>no cierres la página</b> y avisa al profesor.</div>' +
        '<div style="display:flex;gap:10px;margin-top:16px"><button type="button" data-r style="flex:1;border:0;background:#a11;color:#fff;font:800 16px Arial;padding:13px;cursor:pointer">🔄 Reintentar</button><button type="button" data-x style="border:2px solid #111;background:#fff;font:800 15px Arial;padding:11px 16px;cursor:pointer">Cerrar</button></div></div>';
    }
    m.innerHTML = html; doc.body.appendChild(m);
    m.querySelector('[data-x]').onclick = function () { m.remove(); };
    var r = m.querySelector('[data-r]'); if (r) r.onclick = function () { m.remove(); if (o.retry) o.retry(); };
  }
  W.__efReceipt = receipt; W.__efModal = modal; W.__efWho = who;

  /* ---------- ENVIAR ---------- */
  function sendAll(opts) {
    opts = opts || {};
    var w = who();
    if (!w.group || !w.name) {
      if (!opts.quiet) { alert('Antes de enviar, elige tu grupo y tu nombre arriba del todo.'); var g = gEl(); if (g) g.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      return Promise.resolve({ ok: false, err: 'falta elegir grupo y nombre' });
    }
    st.dirty = true; flush();
    var r = draftRef();
    var titulo = opts.titulo || (D.querySelector('h1') && D.querySelector('h1').textContent.trim()) || D.title;
    var fail = function (e) {
      var res = { ok: false, err: (e && e.message) || String(e || 'error') };
      if (!opts.noReceipt) modal(D, 'fail', { err: res.err, retry: function () { sendAll(opts); } });
      return res;
    };
    if (!r) return Promise.resolve(fail(new Error('no se ha podido conectar con el servidor')));
    return withTimeout(r.set({ grupo: w.group, nombre: w.name, tarea: taskKey(), datos: snapshot(), actualizado: Date.now(), enviadoPorAlumno: Date.now() }), 15000).then(function () {
      var fb = finalButtons()[0];
      if (fb) { try { fb.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {} fb.click(); }
      return new Promise(function (res) { setTimeout(res, fb ? 2500 : 200); });
    }).then(function () {
      if (st.err) throw new Error('el servidor ha rechazado una parte (' + st.err + ')');
      var p = progress();
      var parte = { titulo: titulo, completa: !finalButtons().length ? (p.done >= p.total) : !!st.sent, hechas: p.done, total: p.total };
      if (opts.noReceipt) return { ok: true, parte: parte };
      return receipt(titulo, [parte]).then(function (c) { modal(D, 'ok', { who: c.who, titulo: titulo, hora: c.hora, codigo: c.codigo, partes: [parte] }); render(); return { ok: true, parte: parte, codigo: c.codigo }; });
    }).catch(fail);
  }
  W.__efSend = sendAll;
  // Cuántas respuestas de escribir quedan vacías (para avisar antes de enviar)
  function emptyCount() {
    return [].slice.call(D.querySelectorAll('textarea')).filter(function (el) {
      return !IGNORE.test(el.id || '') && !el.closest('.ef-hide') && el.offsetParent !== null && !el.closest('#viewProfe') && String(el.value || '').trim() === '';
    }).length;
  }
  W.__efEmpty = emptyCount;

  // Detectar que la entrega final se ha hecho (mensajes de la propia tarea)
  function watchSent() {
    var targets = ['finalMsg', 'submitStatus', 'statusBox', 'saveMsg'].map($).filter(Boolean);
    var check = function () {
      var t = targets.map(function (x) { return x.textContent || ''; }).join(' ');
      var ok = /entregad|enviado correctamente|TAREA FINAL|Entrega guardada/i.test(t);
      if (ok !== st.sent) { st.sent = ok; render(); }
    };
    targets.forEach(function (x) { new MutationObserver(check).observe(x, { childList: true, subtree: true, characterData: true }); });
    check();
  }

  // Marcar pasos completos (todos sus campos de escribir con algo)
  function markSteps() {
    steps.forEach(function (s) {
      var fs = [].slice.call(s.panel.querySelectorAll('textarea,input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select')).filter(function (el) { return !IGNORE.test(el.id || '') && !el.closest('.ef-hide') && el.offsetParent !== null; });
      s.head.classList.toggle('done', fs.length > 0 && fs.every(function (el) { return String(el.value || '').trim() !== ''; }));
    });
  }

  /* ---------- arranque ---------- */
  function start() {
    hookFirebase();
    buildSteps();
    D.addEventListener('input', onEdit, true);
    D.addEventListener('change', onEdit, true);
    D.addEventListener('click', function (e) { // botones de rúbrica / opciones que no son campos
      var b = e.target.closest && e.target.closest('[data-crit],[data-val]');
      if (b && e.isTrusted) { st.dirty = true; clearTimeout(timer); timer = setTimeout(flush, 900); render(); }
    }, true);
    W.addEventListener('beforeunload', function (e) { if (st.dirty) { flush(); e.preventDefault(); e.returnValue = ''; } });
    W.addEventListener('pagehide', function () { if (st.dirty) flush(); });
    D.addEventListener('visibilitychange', function () { if (D.visibilityState === 'hidden') flush(); });
    prefill();
    var g = gEl(), n = nEl();
    [g, n, $('manual')].forEach(function (el) { if (el) el.addEventListener('change', function () { setTimeout(function () { restore(); render(); }, 400); }); });
    watchSent();
    setInterval(function () { markSteps(); render(); if (!who().name) return; visit(); restore(); }, 1500);
    setInterval(flush, 5000);
    render();
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();

/* ===== Tareas de 4.º ESO en una sola página (2ª y 3ª evaluación) =====
   Antes eran tres pestañas (briefing · actividad · fase avanzada). Ahora van una debajo de otra,
   con una sola barra abajo que dice si está todo guardado y un único botón ENVIAR.
   Uso:  efPila({ titulo:'4.º ESO · Estrategia Deportiva', pasos:[{titulo:'Briefing', src:'../briefing-4eso.html?tema=estrategia'}, ...] });
   Cada paso carga continuo-ef.js, que se da cuenta de que está dentro de esta página y no pinta su propia barra. */
(function () {
  'use strict';
  window.efPila = function (cfg) {
    var D = document, W = window, q = location.search.replace(/^\?/, '');
    var kids = [];
    var css = [
      '*{box-sizing:border-box}html,body{margin:0;font-family:Arial,sans-serif;color:#1f2937;background:#fff}',
      '.top{border-bottom:4px solid #dc0614;padding:12px 18px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-weight:700}',
      '.top a{background:#111;color:#fff;text-decoration:none;padding:9px 13px}',
      '.intro{max-width:1120px;margin:16px auto 0;padding:0 18px;color:#374151;font-size:14px;line-height:1.5}',
      '.paso{margin:26px 0 0}',
      '.paso h2{max-width:1120px;margin:0 auto;padding:12px 18px;background:#111;color:#fff;font:800 17px Arial,sans-serif;text-transform:uppercase;display:flex;gap:10px;align-items:center}',
      '.paso h2 b{background:#dc0614;padding:3px 9px;font-size:14px}',
      '.paso h2 i{margin-left:auto;font-style:normal;font-size:12px;text-transform:none;font-weight:700}',
      '.paso iframe{display:block;width:100%;border:0;min-height:300px;overflow:hidden}',
      'body{padding-bottom:110px}',
      '#efBar{position:fixed;left:0;right:0;bottom:0;z-index:9999;display:flex;align-items:center;gap:12px;padding:10px 16px;background:#fff;border-top:4px solid #dc0614;box-shadow:0 -4px 14px rgba(0,0,0,.12);font:700 14px Arial,sans-serif}',
      '#efBar .st{flex:1;min-width:0;line-height:1.3}#efBar .st small{display:block;font-weight:400;color:#6b7280;font-size:12px}',
      '#efBar .pg{flex:0 0 230px;font:700 12px Arial,sans-serif;color:#111}#efBar .pg .tr{height:12px;background:#e5e7eb;margin-top:4px;overflow:hidden}#efBar .pg .fi{height:100%;width:0;background:#dc0614;transition:width .4s}#efBar .pg.full .fi{background:#137a4a}',
      '@media(max-width:600px){#efBar .pg{flex:1 1 100%;order:-1}}',
      '#efBar.ok .st{color:#137a4a}#efBar.wait .st{color:#a16207}#efBar.err{border-top-color:#a11;background:#fde8e8}#efBar.err .st{color:#a11}',
      '#efBar button{border:0;background:#dc0614;color:#fff;font:800 16px Arial,sans-serif;padding:14px 22px;cursor:pointer;white-space:nowrap;text-transform:uppercase}',
      '#efBar.sent button{background:#137a4a}',
      '@media(max-width:600px){#efBar{flex-wrap:wrap}#efBar button{width:100%}}'
    ].join('\n');
    var s = D.createElement('style'); s.textContent = css; D.head.appendChild(s);
    D.title = cfg.titulo;
    D.body.innerHTML = '<div class="top"><span></span><a href="../../">← Panel central</a></div><div class="intro">Haz la tarea de arriba abajo. <b>Todo se guarda solo al momento</b>: mira la barra de abajo. Cuando termines, pulsa <b>Enviar tarea</b>.</div><div id="pasos"></div><div id="efBar" class="ok"><div class="pg"><span></span><div class="tr"><div class="fi"></div></div></div><div class="st"></div><button type="button">📤 Enviar tarea</button></div>';
    D.querySelector('.top span').textContent = cfg.titulo;
    var cont = D.getElementById('pasos');
    cfg.pasos.forEach(function (p, i) {
      var sec = D.createElement('section'); sec.className = 'paso';
      sec.innerHTML = '<h2><b>Paso ' + (i + 1) + '</b><span></span><i></i></h2>';
      sec.querySelector('span').textContent = p.titulo;
      var f = D.createElement('iframe'); f.setAttribute('scrolling', 'no'); f.title = p.titulo;
      f.src = p.src + (q ? (p.src.indexOf('?') >= 0 ? '&' : '?') + q : '');
      sec.appendChild(f); cont.appendChild(sec);
      kids.push({ f: f, head: sec.querySelector('i'), s: null, st: null });
    });
    // altura automática de cada paso
    setInterval(function () {
      kids.forEach(function (k) {
        try { var d = k.f.contentDocument; if (!d || !d.body) return; var h = Math.max(d.body.scrollHeight, d.documentElement.scrollHeight); if (Math.abs(h - k.f.offsetHeight) > 4) k.f.style.height = h + 'px'; } catch (e) {}
      });
    }, 400);

    var bar = D.getElementById('efBar'), barSt = bar.querySelector('.st'), btn = bar.querySelector('button');
    function hhmm(t) { return new Date(t).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); }
    function render() {
      var err = null, wait = null, id = null, last = 0, sent = kids.length > 0;
      kids.forEach(function (k) {
        if (!k.s) { sent = false; return; }
        var cls = k.s[0];
        if (/err/.test(cls)) err = err || k.s; else if (/wait/.test(cls)) { if (/grupo/.test(k.s[1])) id = id || k.s; else wait = wait || k.s; }
        if (!/sent/.test(cls)) sent = false;
        last = Math.max(last, (k.st && k.st.lastOk) || 0);
        var kp = (k.pr && k.pr.total) ? ' · ' + Math.round(100 * k.pr.done / k.pr.total) + '%' : '';
        k.head.textContent = (/sent/.test(cls) ? '✓ enviado' : (/err/.test(cls) ? '⚠ sin guardar' : (/wait/.test(cls) && !/grupo/.test(k.s[1]) ? 'guardando…' : (k.st && k.st.lastOk ? '✓ guardado' : '')))) + kp;
      });
      var out = err || id || wait || (sent ? ['sent ok', '✓ Tarea enviada al profesor', 'Si cambias algo, se guarda solo y puedes volver a enviar.'] : (last ? ['ok', '✓ Todo guardado · ' + hhmm(last), 'Cada cambio se guarda solo al momento. Cuando termines, pulsa Enviar.'] : ['ok', '✓ Listo para empezar', 'Lo que escribas se guarda solo al momento.']));
      bar.className = out[0]; barSt.innerHTML = ''; barSt.appendChild(D.createTextNode(out[1]));
      var sm = D.createElement('small'); sm.textContent = out[2]; barSt.appendChild(sm);
      btn.textContent = sent ? '✓ Enviada · volver a enviar' : '📤 Enviar tarea';
      // progreso de las tres partes juntas
      var d = 0, t = 0, partes = 0;
      kids.forEach(function (k) { if (!k.pr) return; d += k.pr.done; t += k.pr.total; if (k.pr.total && k.pr.done >= k.pr.total) partes++; });
      var pct = t ? Math.round(100 * d / t) : 0, pg = bar.querySelector('.pg');
      pg.className = 'pg' + (pct >= 100 ? ' full' : '');
      pg.querySelector('span').textContent = 'Partes ' + partes + '/' + kids.length + ' · Hecho ' + pct + '%';
      pg.querySelector('.fi').style.width = pct + '%';
    }
    var slug = function (x) { return String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-'); };
    W.__efStack = {
      id: slug(decodeURIComponent(location.pathname).replace(/^.*tareas-ef2627\//, '').replace(/index\.html$/, '').replace(/\.html$/, '')).replace(/^-|-$/g, ''),
      leader: function (win) { return !!kids[0] && kids[0].f.contentWindow === win; },
      report: function (win, s, st, pr) { kids.forEach(function (k) { if (k.f.contentWindow === win) { k.s = s; k.st = st; k.pr = pr; } }); render(); }
    };
    btn.onclick = function send() {
      var tool = null, sinNombre = false;
      kids.forEach(function (k) { try { var cw = k.f.contentWindow; if (!cw.__efSend) return; tool = tool || cw; var w = cw.__efWho(); if (!w.group || !w.name) sinNombre = true; } catch (e) {} });
      if (!tool) { alert('La página aún no ha terminado de cargar. Espera unos segundos y vuelve a pulsar Enviar.'); return; }
      if (sinNombre) { alert('Antes de enviar, elige tu grupo y tu nombre arriba del todo (en el paso 1).'); W.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      var n = 0; kids.forEach(function (k) { try { n += k.f.contentWindow.__efEmpty ? k.f.contentWindow.__efEmpty() : 0; } catch (e) {} });
      if (n && !confirm('Te quedan ' + n + ' respuesta(s) sin escribir. Lo que llevas ya está guardado.\n\n¿Quieres ENVIAR la tarea así al profesor?')) return;
      btn.disabled = true; btn.textContent = '⏳ Enviando…';
      var results = [], chain = Promise.resolve();
      kids.forEach(function (k) {
        chain = chain.then(function () {
          try { return k.f.contentWindow.__efSend ? k.f.contentWindow.__efSend({ noReceipt: true, quiet: true, titulo: k.f.title }) : { ok: false, err: 'una parte no ha cargado' }; }
          catch (e) { return { ok: false, err: 'una parte no ha cargado' }; }
        }).then(function (r) { results.push(r || { ok: false, err: 'una parte no ha respondido' }); });
      });
      chain.then(function () {
        var bad = results.filter(function (r) { return !r.ok; })[0];
        if (bad) throw new Error(bad.err);
        return tool.__efReceipt(cfg.titulo, results.map(function (r) { return r.parte; })).then(function (c) {
          tool.__efModal(D, 'ok', { who: c.who, titulo: cfg.titulo, hora: c.hora, codigo: c.codigo, partes: results.map(function (r) { return r.parte; }) });
        });
      }).catch(function (e) {
        tool.__efModal(D, 'fail', { err: (e && e.message) || String(e), retry: send });
      }).finally(function () { btn.disabled = false; render(); });
    };
    W.addEventListener('beforeunload', function () { kids.forEach(function (k) { try { k.f.contentWindow.__efFlush && k.f.contentWindow.__efFlush(); } catch (e) {} }); });
    render();
  };
})();

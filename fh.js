/* Fiscoli · utilidades comunes de las herramientas (todo en el navegador) */
(function () {
  'use strict';
  var F = window.FH = {};
  function fmt(n, min, max) { if (!isFinite(n)) n = 0; var neg = n < 0, x = Math.abs(n), f = Math.pow(10, max); x = Math.round(x * f) / f; var p = x.toFixed(max).split('.'), dec = p[1] || ''; while (dec.length > min && dec.charAt(dec.length - 1) === '0') dec = dec.slice(0, -1); var ent = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return (neg ? '−' : '') + ent + (dec ? ',' + dec : ''); }
  F.eur = function (n, d) { return d === 0 ? fmt(n, 0, 0) + ' €' : fmt(n, 2, 2) + ' €'; };
  F.num = function (n, d) { return fmt(n, 0, d == null ? 2 : d); };
  F.pct = function (n) { return F.num(n, 1) + ' %'; };
  F.v = function (id) { var e = document.getElementById(id); if (!e) return 0; if (e.type === 'checkbox') return e.checked; if (e.tagName === 'SELECT' && isNaN(parseFloat(e.value))) return e.value; var x = parseFloat(String(e.value).replace(',', '.')); return isFinite(x) ? x : 0; };
  F.s = function (id, t) { var e = document.getElementById(id); if (e) e.textContent = t; };
  F.h = function (id, t) { var e = document.getElementById(id); if (e) e.innerHTML = t; };
  F.ev = function (n, p) { try { if (window.__ev) window.__ev(n, p || {}); } catch (e) {} };
  F.date = function (d) { return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }); };
  F.addMonths = function (d, m) { var r = new Date(d.getTime()); var day = r.getDate(); r.setDate(1); r.setMonth(r.getMonth() + m); var last = new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate(); r.setDate(Math.min(day, last)); return r; };

  /* estado en la URL: compartir el mismo cálculo */
  F.load = function (ids) { var q = new URLSearchParams(location.search); ids.forEach(function (id) { if (!q.has(id)) return; var e = document.getElementById(id); if (!e) return; if (e.type === 'checkbox') e.checked = q.get(id) === '1'; else e.value = q.get(id); }); };
  F.link = function (ids) { var q = new URLSearchParams(); ids.forEach(function (id) { var e = document.getElementById(id); if (!e) return; q.set(id, e.type === 'checkbox' ? (e.checked ? '1' : '0') : e.value); }); return location.origin + location.pathname + '?' + q.toString(); };

  function flash(b, t) { var o = b.getAttribute('data-t') || b.textContent; b.setAttribute('data-t', o); b.textContent = t; setTimeout(function () { b.textContent = o; }, 1800); }
  function copy(text, b) {
    var done = function () { flash(b, 'Copiado'); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
    function fallback() { var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) {} t.remove(); }
  }
  /* cfg: {tool, ids, run, summary, message} */
  F.tool = function (cfg) {
    var tool = cfg.tool, ids = cfg.ids;
    F.load(ids);
    var first = true, t;
    function go() { cfg.run(); if (!first) { clearTimeout(t); t = setTimeout(function () { F.ev('herramienta_calculo', { herramienta: tool }); }, 1500); } first = false; }
    ids.forEach(function (id) { var e = document.getElementById(id); if (e) { e.addEventListener('input', go); e.addEventListener('change', go); } });
    go();
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b) return;
      var a = b.getAttribute('data-act');
      if (a === 'copiar') { copy(cfg.summary(), b); F.ev('herramienta_copiar', { herramienta: tool }); }
      if (a === 'mensaje') { var m = document.getElementById(b.getAttribute('data-src')); copy(m.value || m.textContent, b); F.ev('herramienta_mensaje', { herramienta: tool }); }
      if (a === 'compartir') {
        var url = F.link(ids);
        if (navigator.share) navigator.share({ title: document.title, text: cfg.summary(), url: url }).catch(function () {});
        else copy(url, b);
        F.ev('herramienta_compartir', { herramienta: tool });
      }
      if (a === 'pdf') { F.s('pr-date', F.date(new Date())); F.ev('herramienta_pdf', { herramienta: tool }); window.print(); }
    });
    document.querySelectorAll('a[data-prod]').forEach(function (a) { a.addEventListener('click', function () { F.ev('clic_producto', { producto: a.getAttribute('data-prod'), herramienta: tool }); }); });
  };
})();

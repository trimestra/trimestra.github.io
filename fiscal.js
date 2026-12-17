/* Fiscoli · motor de cálculo. Parámetros y fuentes:
   - IRPF: escala estatal + autonómica de referencia y mínimo personal de 5.550 € (Ley 35/2006, arts. 57 y 63).
   - Modelo 130: 20 % hasta el 4.º trimestre de 2026; 19 % desde 2027 si se factura menos de 250.000 € (Real Decreto-ley 43/2026, pendiente de convalidación).
   - Gastos de difícil justificación: 5 % con máximo de 2.000 € (regla general, la más prudente).
   - Cuota: tabla de 2027 (Real Decreto-ley 46/2026) con tipo del 31,6 % (MEI del 1 % en 2027). */
(function (g) {
  'use strict';
  var X = {};
  X.T = [[0,653.59,'Reducida 1'],[670.01,718.95,'Reducida 2'],[900.01,849.67,'Reducida 3'],[1166.70,950.98,'General 1'],[1300.01,960.78,'General 2'],[1500.01,960.78,'General 3'],[1700.01,1143.79,'General 4'],[1850.01,1209.15,'General 5'],[2030.01,1274.51,'General 6'],[2330.01,1356.21,'General 7'],[2760.01,1437.91,'General 8'],[3190.01,1519.61,'General 9'],[3620.01,1601.31,'General 10'],[4050.01,1732.03,'General 11'],[6000.01,1928.10,'General 12']];
  X.TIPO = .316; X.PLANA = 89.6; X.MIN = 5550; X.DJ = .05; X.DJMAX = 2000;
  X.P130 = function (d) { return d.getFullYear() >= 2027 ? .19 : .20; };
  var S = [[0,.19],[12450,.24],[20200,.30],[35200,.37],[60000,.45],[300000,.47]];
  X.tax = function (b) { var t = 0; for (var i = 0; i < S.length; i++) { var hi = i + 1 < S.length ? S[i + 1][0] : Infinity; if (b > S[i][0]) t += (Math.min(b, hi) - S[i][0]) * S[i][1]; } return t; };
  X.dj = function (an, pct, max) { return Math.min(max == null ? X.DJMAX : max, Math.max(0, an) * (pct == null ? X.DJ : pct)); };
  /* IRPF de un año a partir del beneficio anual (ingresos − gastos − cuota) */
  X.irpf = function (an, pct, max) { var b = Math.max(0, an - X.dj(an, pct, max)); return Math.max(0, X.tax(b) - X.tax(X.MIN)); };
  X.tramo = function (f, gas) { var r = Math.max(0, (f - gas) * .93), t = X.T[0]; X.T.forEach(function (x) { if (r >= x[0]) t = x; }); return t; };
  X.cuota = function (f, gas, plana) { return plana ? X.PLANA : X.tramo(f, gas)[1] * X.TIPO; };
  X.neto = function (f, gas, plana) { var c = X.cuota(f, gas, plana), i = X.irpf((f - gas - c) * 12) / 12; return { cuota: c, irpf: i, neto: f - gas - c - i, tramo: plana ? 'Tarifa plana' : X.tramo(f, gas)[2] }; };
  /* facturación mensual mínima para quedarse con un neto: primer importe que lo alcanza */
  X.inversa = function (n, gas, plana) { var f = n + gas; while (f < 1e6 && X.neto(f, gas, plana).neto < n - .004) f += f < 2e4 ? 1 : 50; var r = X.neto(f, gas, plana); r.f = f; return r; };
  /* modelos de un mes de actividad */
  X.mes = function (o, hoy) {
    var iva = o.iva > 0 ? o.fac * o.iva - o.gas * o.ivag : 0;
    var gasIrpf = o.iva > 0 ? o.gas : o.gas * (1 + o.ivag);          // sin derecho a deducir, el IVA soportado es más gasto
    var rend = o.fac - gasIrpf - o.cuo, an = rend * 12;
    var renta = X.irpf(an) / 12 - o.fac * o.ret;
    var p130 = o.ret > 0 ? 0 : X.P130(hoy) * Math.max(0, an - X.dj(an)) / 12;
    return { iva: Math.max(0, iva), p130: p130, extra: Math.max(0, renta - p130), irpf: Math.max(p130, renta, 0), rend: rend };
  };
  /* Dinero libre: solo cuenta el dinero que ya está en el banco */
  X.libre = function (o, hoy) {
    var m = X.mes(o, hoy), R = {};
    R.iva = m.iva * o.n;
    R.irpf = m.p130 * o.n + m.extra * Math.max(o.m, o.n);             // 130 del trimestre + lo que faltará en la renta
    R.imp = R.iva + R.irpf; R.falta = Math.max(0, R.imp - o.apa);
    R.fijo = o.gas * (1 + o.ivag) + o.per + o.cuo; R.vida = R.fijo * o.cov; R.prev = o.prev;
    R.libre = o.sal - R.falta - R.vida - R.prev;
    R.ahorro = o.fac * (1 + o.iva - o.ret) - m.iva - m.irpf - R.fijo;
    R.conPend = R.libre + o.pend; R.mes = m;
    return R;
  };
  X.compra = function (R, o, precio, negocio) {
    var dev = negocio && o.iva > 0 ? Math.min(precio * .21 / 1.21, Math.max(0, Math.min(R.iva, R.falta))) : 0, c = precio - dev, q = R.libre - c;
    var v = precio <= 0 ? 'nada' : q < -.005 ? 'no' : c > R.libre * .6 ? 'justo' : 'si';
    var meses = v === 'no' && R.ahorro > 0 ? Math.ceil(-q / R.ahorro - 1e-9) : v === 'no' ? Infinity : 0;
    return { coste: c, dev: dev, queda: q, v: v, meses: meses };
  };
  /* próximo 303/130 y meses del trimestre aún sin liquidar */
  X.plazo = function (y, q) { var d = q === 3 ? new Date(y + 1, 0, 30, 12) : new Date(y, [3, 6, 9][q], 20, 12); while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1); return d; };
  X.fechas = function (hoy) {
    var y = hoy.getFullYear(), mo = hoy.getMonth(), q = Math.floor(mo / 3), n = mo % 3 + 1, py = q ? y : y - 1, pq = q ? q - 1 : 3, pl = X.plazo(py, pq), fin = new Date(pl); fin.setHours(23, 59, 59);
    var pend = hoy <= fin;
    return { n: n + (pend ? 3 : 0), prox: pend ? pl : X.plazo(y, q), m: mo < 6 ? mo + 13 : mo + 1 };
  };
  g.FX = X; if (typeof module !== 'undefined') module.exports = X;
})(typeof window !== 'undefined' ? window : globalThis);

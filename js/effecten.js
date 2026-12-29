/*
 * Glitter en patronen. Elk vlak houdt zijn eigen kleur, het effect komt er in tinten van die kleur overheen.
 * Effecten.maak(kleuren, u) geeft een functie (k, effect, x, y) -> beeldpunt; u is de maat van het patroon.
 */
window.Effecten = (function () {
  "use strict";
  var NAMEN = ["Gewoon", "Glitter", "Stippen", "Strepen", "Sterren", "Regenboog"], SPIKKEL = [[255, 196, 226], [190, 220, 255], [255, 232, 140]];
  function pak(c) { return (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0; }
  function meng(c, d, f) { return pak(c.map(function (v, i) { return Math.round(v + (d[i] - v) * f); })); }
  function rgb(hex) { return [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16); }); }
  function helder(c) { return c[0] * .3 + c[1] * .59 + c[2] * .11; }
  function hsl(h, s, l) {
    return [0, 8, 4].map(function (n) { var k = (n + h / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); });
  }
  function tegel(T, teken) { // herhalend patroon: een in het midden, een op elke hoek
    var c = document.createElement("canvas"); c.width = c.height = T;
    var x = c.getContext("2d", { willReadFrequently: true });
    [[.5, .5], [0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (q) { x.beginPath(); teken(x, q[0] * T, q[1] * T); x.fill(); });
    var d = x.getImageData(0, 0, T, T).data, m = new Uint8Array(T * T);
    for (var i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 127 ? 1 : 0;
    return m;
  }
  function maak(kleuren, u) {
    var T2 = Math.round(34 * u), T4 = Math.round(46 * u), G = Math.max(2, Math.round(3 * u)), S = 12 * u, R = 460 * u;
    var stip = tegel(T2, function (x, X, Y) { x.arc(X, Y, 6.5 * u, 0, 7); });
    var ster = tegel(T4, function (x, X, Y) { for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5 - Math.PI / 2, r = (i % 2 ? 5 : 11) * u; x.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); } });
    var verf = kleuren.map(function (hex) {
      var c = rgb(hex), l = helder(c), wit = [255, 255, 255], zwart = [20, 24, 60];
      return { c: c, l: l, basis: pak(c), wit: meng(c, wit, .88), licht: meng(c, wit, .42), donker: meng(c, zwart, .2), op: l > 215 ? meng(c, zwart, .15) : meng(c, wit, .42), boog: null };
    });
    return function (k, e, x, y) {
      var v = verf[k];
      if (!e) return v.basis;
      if (e === 1) {
        var h = Math.imul(Math.imul((x / G) | 0, 73856093) ^ Math.imul((y / G) | 0, 19349663), 2654435761) >>> 24;
        if (v.l > 215 && h < 40) return pak(SPIKKEL[h % 3]);
        return h < 24 ? v.wit : v.l > 215 ? v.basis : h < 74 ? v.licht : h > 212 ? v.donker : v.basis;
      }
      if (e === 2) return stip[(y % T2) * T2 + x % T2] ? v.op : v.basis;
      if (e === 3) return ((x - y + 1e5 * S) / S | 0) % 2 ? v.op : v.basis;
      if (e === 4) return ster[(y % T4) * T4 + x % T4] ? v.op : v.basis;
      if (!v.boog) { v.boog = new Uint32Array(180); for (var i = 0; i < 180; i++) v.boog[i] = pak(hsl(i * 2, .88, Math.max(.4, Math.min(.8, v.l / 255 * .5 + .3)))); }
      return v.boog[((x + y * .6) / R * 180 | 0) % 180];
    };
  }
  // Schittering: een vierpuntige ster op (x, y).
  function schitter(ctx, x, y, r, kleur) {
    ctx.fillStyle = kleur; ctx.beginPath(); ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill();
  }
  function voorbeeld(c, hex, e) { // klein rondje voor op de knop
    var x = c.getContext("2d"), b = x.createImageData(c.width, c.height), d = new Uint32Array(b.data.buffer), op = maak([hex], e === 5 ? .2 : 1);
    for (var p = 0; p < d.length; p++) d[p] = op(0, e, p % c.width, (p / c.width) | 0);
    x.putImageData(b, 0, 0);
    if (e === 1) [[24, 28, 15], [62, 24, 9], [56, 62, 17]].forEach(function (q) { schitter(x, q[0], q[1], q[2], helder(rgb(hex)) > 215 ? "#e0a800" : "#fff"); });
  }
  return { namen: NAMEN, maak: maak, schitter: schitter, voorbeeld: voorbeeld, helder: function (hex) { return helder(rgb(hex)); } };
})();

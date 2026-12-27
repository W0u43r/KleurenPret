/*
 * Maakt van een plaat een kaart met genummerde vlakken.
 * sleutel: per beeldpunt een getal; aaneengesloten punten met hetzelfde getal vormen een vlak.
 */
window.Vlakken = (function () {
  "use strict";
  var W = 1200, H = 900, INKT = "#1d2433", FIJN = 2;

  function canvas(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }

  function componenten(sleutel, w, h) {
    var N = w * h, lab = new Int32Array(N).fill(-1), stapel = new Int32Array(N), n = 0;
    for (var s = 0; s < N; s++) {
      if (lab[s] >= 0) continue;
      var k = sleutel[s], top = 0; stapel[top++] = s; lab[s] = n;
      while (top) {
        var p = stapel[--top], x = p % w;
        if (x > 0 && lab[p - 1] < 0 && sleutel[p - 1] === k) { lab[p - 1] = n; stapel[top++] = p - 1; }
        if (x < w - 1 && lab[p + 1] < 0 && sleutel[p + 1] === k) { lab[p + 1] = n; stapel[top++] = p + 1; }
        if (p >= w && lab[p - w] < 0 && sleutel[p - w] === k) { lab[p - w] = n; stapel[top++] = p - w; }
        if (p < N - w && lab[p + w] < 0 && sleutel[p + w] === k) { lab[p + w] = n; stapel[top++] = p + w; }
      }
      n++;
    }
    return { lab: lab, n: n };
  }

  // Afstand tot de dichtstbijzijnde rand of inktlijn: het verste punt is de beste plek voor het nummer.
  function afstanden(lab, w, h, inkt) {
    var N = w * h, d = new Float32Array(N), D = 1.4142, x, y, p, v;
    for (y = 0, p = 0; y < h; y++) for (x = 0; x < w; x++, p++) {
      var l = lab[p];
      d[p] = (inkt && inkt[p]) || (x && lab[p - 1] !== l) || (x < w - 1 && lab[p + 1] !== l) || (y && lab[p - w] !== l) || (y < h - 1 && lab[p + w] !== l) ? 0 : 1e6;
    }
    for (y = 0, p = 0; y < h; y++) for (x = 0; x < w; x++, p++) {
      v = d[p]; if (!v) continue;
      v = Math.min(v, x ? d[p - 1] + 1 : 1, y ? d[p - w] + 1 : 1);
      if (x && y) v = Math.min(v, d[p - w - 1] + D);
      if (y && x < w - 1) v = Math.min(v, d[p - w + 1] + D);
      d[p] = v;
    }
    for (y = h - 1, p = N - 1; y >= 0; y--) for (x = w - 1; x >= 0; x--, p--) {
      v = d[p]; if (!v) continue;
      v = Math.min(v, x < w - 1 ? d[p + 1] + 1 : 1, y < h - 1 ? d[p + w] + 1 : 1);
      if (x < w - 1 && y < h - 1) v = Math.min(v, d[p + w + 1] + D);
      if (y < h - 1 && x) v = Math.min(v, d[p + w - 1] + D);
      d[p] = v;
    }
    return d;
  }

  /* Voegt vlakjes samen die te klein zijn om aan te tikken en geeft de definitieve vlakken terug. */
  function bouw(sleutel, w, h, kleurVan, inkt, minStraal, minOpp, familie) {
    var N = w * h, c, d, vl, p, i;
    for (var ronde = 0; ; ronde++) {
      c = componenten(sleutel, w, h);
      d = afstanden(c.lab, w, h, inkt);
      vl = [];
      for (i = 0; i < c.n; i++) vl.push({ n: 0, r: -1, x: 0, y: 0, x0: w, y0: h, x1: 0, y1: 0, s: 0 });
      for (p = 0; p < N; p++) {
        var v = vl[c.lab[p]], x = p % w, y = (p / w) | 0;
        v.n++; v.s = sleutel[p];
        if (d[p] > v.r) { v.r = d[p]; v.x = x; v.y = y; }
        if (x < v.x0) v.x0 = x; if (x > v.x1) v.x1 = x; if (y < v.y0) v.y0 = y; if (y > v.y1) v.y1 = y;
      }
      var klein = vl.map(function (v) { return v.r < minStraal || v.n < minOpp; });
      if (ronde >= 12 || klein.indexOf(true) < 0) break;
      var buren = vl.map(function (_, i) { return klein[i] ? new Map() : null; });
      var raak = function (a, b) {
        if (a === b) return;
        if (klein[a]) buren[a].set(b, (buren[a].get(b) || 0) + 1);
        if (klein[b]) buren[b].set(a, (buren[b].get(a) || 0) + 1);
      };
      for (p = 0; p < N; p++) {
        if (p % w < w - 1) raak(c.lab[p], c.lab[p + 1]);
        if (p < N - w) raak(c.lab[p], c.lab[p + w]);
      }
      // Een klein vlakje gaat op in de buur met de langste grens; liefst een groot vlak, anders een groter klein vlakje.
      var naar = vl.map(function (v, i) {
        if (!klein[i]) return -1;
        var best = -1, score = 0, f = familie && familie(v.s);
        if (familie && !Array.from(buren[i].keys()).some(function (b) { return familie(vl[b].s) === f && !(klein[b] && (vl[b].n < v.n || (vl[b].n === v.n && b < i))); })
          && Array.from(buren[i].keys()).some(function (b) { return familie(vl[b].s) === f; })) return -1; // wacht: kleinere stukjes van dezelfde vorm komen er eerst bij
        buren[i].forEach(function (g, b) {
          if (klein[b] && (vl[b].n < v.n || (vl[b].n === v.n && b < i))) return;
          var s = g * (klein[b] ? .2 : 1) * (familie && familie(vl[b].s) === familie(vl[i].s) ? 1e6 : 1); // altijd eerst binnen dezelfde vorm
          if (s > score) { score = s; best = b; }
        });
        return best;
      });
      for (p = 0; p < N; p++) { var q = naar[c.lab[p]]; if (q >= 0) sleutel[p] = vl[q].s; }
    }
    // beeldpunten per vlak achter elkaar zetten
    var start = new Uint32Array(vl.length + 1), pix = new Uint32Array(N);
    vl.forEach(function (v, i) { start[i + 1] = start[i] + v.n; v.k = kleurVan(v.s); });
    var pos = start.slice();
    for (p = 0; p < N; p++) pix[pos[c.lab[p]]++] = p;
    return { w: w, h: h, lab: c.lab, vlakken: vl, start: start, pix: pix };
  }

  // Tekent de vormen; kleur(i) geeft de vulling per kleurnummer.
  function teken(ctx, plaat, kleur) {
    ctx.lineJoin = ctx.lineCap = "round";
    plaat.vormen.forEach(function (v) {
      var pad = new Path2D(v.d);
      ctx.save();
      if (v.clip) ctx.clip(new Path2D(v.clip));
      if (v.s === "f") { ctx.fillStyle = kleur(v.k); ctx.fill(pad); }
      if (v.s === "z" || v.s === "w") { ctx.fillStyle = v.s === "z" ? INKT : "#fff"; ctx.fill(pad); }
      if (v.s === "f" || v.s === "l") { ctx.strokeStyle = INKT; ctx.lineWidth = v.b || 5; ctx.stroke(pad); }
      ctx.restore();
    });
  }

  /*
   * Niveau 2, 3 en 4: elk vlak wordt verdeeld in tinten, van licht (linksboven) naar schaduw.
   * De nieuwe sleutel is vorm * 8 + tint; GEWOON is de tint met de kleur van de tekening zelf.
   */
  var GEWOON = [0, 0, 1, 1, 3], TINTEN = [[1, 1, .45], [1, 1, 0], [1.5, .92, 0], [2.1, .78, 0]]; // [macht, donkerder, witter]
  var MEGA = [[1, 1, .62], [1, 1, .38], [1, 1, .18], [1, 1, 0], [1.3, .96, 0], [1.75, .87, 0], [2.3, .74, 0]];
  function tinten(sleutel, inkt, niveau) {
    var c = componenten(sleutel, W, H), d = afstanden(c.lab, W, H, inkt), p, i, N = W * H, B = 64;
    var vk = []; for (i = 0; i < c.n; i++) vk.push({ r: 0, x0: W, y0: H, x1: 0, y1: 0, n: 0, tel: new Uint32Array(B) });
    for (p = 0; p < N; p++) {
      var v = vk[c.lab[p]], x = p % W, y = (p / W) | 0;
      v.n++; if (d[p] > v.r) v.r = d[p];
      if (x < v.x0) v.x0 = x; if (x > v.x1) v.x1 = x; if (y < v.y0) v.y0 = y; if (y > v.y1) v.y1 = y;
    }
    function t(v, p) {
      var x = p % W, y = (p / W) | 0, b = v.x1 - v.x0 + 1, h = v.y1 - v.y0 + 1;
      if (b > 800 || v.n > 60000) return (y - v.y0 + 22 * Math.sin(x / 130 + v.y0) + 22) / (h + 44); // grote vlakken: golvende banen
      var dx = x - (v.x0 + b * .32), dy = y - (v.y0 + h * .25);
      return Math.min(.999, (Math.hypot(dx, dy) * (1 + .05 * Math.sin(5 * Math.atan2(dy, dx) + v.x0))) / (Math.hypot(b * .68, h * .75) * 1.06));
    }
    var minR = [0, 0, 22, 15, 15][niveau], delen = [0, 0, [0, .6], [.24, .52, .78], [.13, .27, .42, .58, .73, .87]][niveau];
    for (p = 0; p < N; p++) { v = vk[c.lab[p]]; if (v.r >= minR) v.tel[(t(v, p) * B) | 0]++; }
    vk.forEach(function (v) { // grenzen zo kiezen dat elke tint een vast deel van het vlak krijgt
      if (v.r < minR) return;
      var som = 0; v.grens = delen.map(function () { return 1; });
      for (var b = 0; b < B; b++) { delen.forEach(function (q, j) { if (som >= q * v.n && v.grens[j] === 1) v.grens[j] = b / B; }); som += v.tel[b]; }
      if (niveau === 2) v.grens[0] = 0;
    });
    var uit = new Uint16Array(N);
    for (p = 0; p < N; p++) {
      v = vk[c.lab[p]]; var tint = GEWOON[niveau];
      if (v.grens) { var q = t(v, p); tint = 0; v.grens.forEach(function (g) { if (q >= g) tint++; }); }
      uit[p] = sleutel[p] * 8 + tint;
    }
    return uit;
  }
  function tintKleur(hex, tint, niveau) {
    var f = (niveau === 4 ? MEGA : TINTEN)[tint]; // macht maakt schaduw voller van kleur in plaats van grauw
    return "#" + [1, 3, 5].map(function (i) {
      var v = parseInt(hex.substr(i, 2), 16);
      v = 255 * Math.pow(v / 255, f[0]) * f[1]; v += (255 - v) * f[2];
      return ("0" + Math.round(v).toString(16)).slice(-2);
    }).join("");
  }

  function getallen(c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }

  function vanTekening(plaat, niveau) {
    var c = canvas(W, H), ctx = c.getContext("2d", { willReadFrequently: true }), sleutel = new Uint16Array(W * H), p, data;
    plaat.vormen.forEach(function (v, i) {
      if (v.s !== "f") return;
      ctx.clearRect(0, 0, W, H); ctx.save();
      if (v.clip) ctx.clip(new Path2D(v.clip));
      ctx.fill(new Path2D(v.d)); ctx.restore();
      data = ctx.getImageData(0, 0, W, H).data;
      for (p = 0; p < W * H; p++) if (data[p * 4 + 3] > 127) sleutel[p] = i;
    });
    // lijnenlaag: wit vel met zwarte lijnen, daarna wit doorzichtig maken
    var L = canvas(W * FIJN, H * FIJN), lx = L.getContext("2d", { willReadFrequently: true });
    lx.scale(FIJN, FIJN); teken(lx, plaat, function () { return "#fff"; });
    var beeld = lx.getImageData(0, 0, L.width, L.height), b = beeld.data, inkt = new Uint8Array(W * H);
    for (p = 0; p < b.length; p += 4) {
      b[p + 3] = Math.min(255, (255 - b[p]) * 255 / (255 - 29)); b[p] = 29; b[p + 1] = 36; b[p + 2] = 51;
    }
    for (p = 0; p < W * H; p++) inkt[p] = b[((((p / W) | 0) * FIJN) * L.width + (p % W) * FIJN) * 4 + 3] > 120 ? 1 : 0;
    lx.putImageData(beeld, 0, 0);
    lx.fillStyle = "#fff";
    plaat.vormen.forEach(function (v) { if (v.s === "w") lx.fill(new Path2D(v.d)); });
    if (!(niveau > 1)) {
      var m = bouw(sleutel, W, H, function (s) { return plaat.vormen[s].k; }, inkt, 7, 0);
      m.lijnen = L; m.kleuren = plaat.kleuren.filter(function (_, k) { return m.vlakken.some(function (v) { return v.k === k; }); }); // zonder kleuren die nergens voorkomen
      m.vlakken.forEach(function (v) { v.k = m.kleuren.indexOf(plaat.kleuren[v.k]); });
      return m;
    }
    m = bouw(tinten(sleutel, inkt, niveau), W, H, function (s) { return plaat.vormen[s >> 3].k * 8 + (s & 7); }, inkt, 7, 0, function (s) { return s >> 3; });
    var orde = Array.from(new Set(m.vlakken.map(function (v) { return v.k; }))).sort(function (a, b) { return a - b; });
    m.vlakken.forEach(function (v) { v.k = orde.indexOf(v.k); });
    m.lijnen = L; m.dun = true; m.kleuren = orde.map(function (k) { return tintKleur(plaat.kleuren[k >> 3], k & 7, niveau); });
    if (niveau === 4) { // tinten die je niet uit elkaar kunt houden krijgen hetzelfde nummer
      var los = [], nr = m.kleuren.map(function (c) {
        var a = getallen(c), i = los.findIndex(function (d) { var b = getallen(d); return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 12; });
        return i < 0 ? los.push(c) - 1 : i;
      });
      m.vlakken.forEach(function (v) { v.k = nr[v.k]; }); m.kleuren = los;
    }
    return m;
  }

  function vanFoto(rec) {
    var m = bouw(new Uint8Array(rec.kaart), rec.w, rec.h, function (s) { return s; }, null, 0, 0);
    m.lijnen = null; m.dun = true; m.kleuren = rec.kleuren;
    return m;
  }

  return { canvas: canvas, bouw: bouw, teken: teken, vanTekening: vanTekening, vanFoto: vanFoto };
})();

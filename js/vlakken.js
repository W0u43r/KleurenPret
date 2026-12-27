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
  function bouw(sleutel, w, h, kleurVan, inkt, minStraal, minOpp) {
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
        var best = -1, score = 0;
        buren[i].forEach(function (g, b) {
          if (klein[b] && (vl[b].n < v.n || (vl[b].n === v.n && b < i))) return;
          var s = g * (klein[b] ? .2 : 1);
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

  function vanTekening(plaat) {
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
    var m = bouw(sleutel, W, H, function (s) { return plaat.vormen[s].k; }, inkt, 7, 0);
    m.lijnen = L; m.kleuren = plaat.kleuren;
    return m;
  }

  function vanFoto(rec) {
    var m = bouw(new Uint8Array(rec.kaart), rec.w, rec.h, function (s) { return s; }, null, 0, 0);
    m.lijnen = null; m.kleuren = rec.kleuren;
    return m;
  }

  return { canvas: canvas, bouw: bouw, teken: teken, vanTekening: vanTekening, vanFoto: vanFoto };
})();

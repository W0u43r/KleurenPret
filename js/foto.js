/* Maakt van een foto een kleurplaat. Alles gebeurt op het apparaat; de foto wordt nergens heen gestuurd. */
window.Foto = (function () {
  "use strict";
  /*
   * werk: breedte waarop de foto wordt verdeeld, groot: vergroting daarna, straal/opp: kleinste vlakje,
   * apart: hoe ver twee kleuren uit elkaar moeten liggen, glad: hoe vaak details worden vervaagd,
   * fel: extra verzadiging, licht: hoeveel een donkere foto wordt opgelicht. Meer kleuren = fijner en dichter bij de foto.
   */
  var NIVEAUS = {
    simpel: { kleuren: 12, werk: 400, groot: 3, straal: 3.8, opp: 170, apart: 60, glad: 3, fel: 1.15, licht: .8 },
    gewoon: { kleuren: 24, werk: 500, groot: 3, straal: 3, opp: 95, apart: 26, glad: 2, fel: 1.08, licht: .4 },
    veel: { kleuren: 48, werk: 750, groot: 2, straal: 3.3, opp: 85, apart: 9, glad: 2, fel: 1.03, licht: .2 },
    superveel: { kleuren: 80, werk: 800, groot: 2, straal: 3, opp: 65, apart: 5, glad: 1, fel: 1, licht: .1 },
    mega: { kleuren: 128, werk: 900, groot: 2, straal: 2.8, opp: 50, apart: 2.5, glad: 1, fel: 1, licht: 0 },
    ultra: { kleuren: 256, werk: 1200, groot: 2, straal: 2, opp: 22, apart: .8, glad: 1, fel: 1, licht: 0 } // 256 is het meeste dat in de kaart past (Uint8)
  };
  var adem = function () { return new Promise(function (r) { setTimeout(r, 15); }); };

  function lin(v) { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }
  function lab(r, g, b) {
    r = lin(r); g = lin(g); b = lin(b);
    var f = function (t) { return t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; };
    var x = f((.4124 * r + .3576 * g + .1805 * b) / .9505), y = f(.2126 * r + .7152 * g + .0722 * b), z = f((.0193 * r + .1192 * g + .9505 * b) / 1.089);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  }
  function hex(L, a, b) {
    var fy = (L + 16) / 116, g = function (t) { var c = t * t * t; return c > .008856 ? c : (t - 16 / 116) / 7.787; };
    var X = .9505 * g(fy + a / 500), Y = g(fy), Z = 1.089 * g(fy - b / 200);
    return "#" + [3.2406 * X - 1.5372 * Y - .4986 * Z, -.9689 * X + 1.8758 * Y + .0415 * Z, .0557 * X - .204 * Y + 1.057 * Z].map(function (v) {
      v = Math.max(0, Math.min(1, v)); v = v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055;
      return ("0" + Math.round(v * 255).toString(16)).slice(-2);
    }).join("");
  }

  function laad(bestand) {
    return new Promise(function (ok, fout) {
      var url = URL.createObjectURL(bestand), i = new Image();
      i.onload = function () { URL.revokeObjectURL(url); ok(i); };
      i.onerror = function () { URL.revokeObjectURL(url); fout(new Error("geen foto")); };
      i.src = url;
    });
  }

  // Vervaagt kleine details maar laat scherpe randen staan.
  function gladder(A, w, h) {
    var uit = new Float32Array(A.length), R = 3;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var p = (y * w + x) * 3, L = A[p], a = A[p + 1], b = A[p + 2], s = 0, sl = 0, sa = 0, sb = 0;
      for (var j = Math.max(0, y - R); j <= Math.min(h - 1, y + R); j++) for (var i = Math.max(0, x - R); i <= Math.min(w - 1, x + R); i++) {
        var q = (j * w + i) * 3, dl = A[q] - L, da = A[q + 1] - a, db = A[q + 2] - b, g = 1 / (1 + (dl * dl + da * da + db * db) / 90);
        g *= g; s += g; sl += g * A[q]; sa += g * A[q + 1]; sb += g * A[q + 2];
      }
      uit[p] = sl / s; uit[p + 1] = sa / s; uit[p + 2] = sb / s;
    }
    return uit;
  }

  function kiesKleuren(A, k, apart) {
    var pt = [], stap = Math.max(1, Math.floor(A.length / 3 / (k > 128 ? 16000 : 9000))), i, j;
    for (i = 0; i < A.length / 3; i += stap) pt.push([A[i * 3], A[i * 3 + 1], A[i * 3 + 2]]);
    var af = function (a, b) { var l = a[0] - b[0], m = a[1] - b[1], n = a[2] - b[2]; return .6 * l * l + 1.3 * (m * m + n * n); };
    var gem = [0, 0, 0]; pt.forEach(function (p) { for (j = 0; j < 3; j++) gem[j] += p[j] / pt.length; });
    // begin met kleuren die ver uit elkaar liggen, maar negeer losse uitschieters
    var c = [gem], d = pt.map(function () { return 1e9; });
    while (c.length < k) {
      var nieuw = c[c.length - 1];
      d = d.map(function (v, i) { return Math.min(v, af(pt[i], nieuw)); });
      var volg = d.map(function (_, i) { return i; }).sort(function (a, b) { return d[b] - d[a]; });
      c.push(pt[volg[Math.floor(volg.length * .02)]].slice());
    }
    for (var r = 0; r < 14; r++) {
      var som = c.map(function () { return [0, 0, 0, 0]; });
      pt.forEach(function (p) {
        var b = 0, bd = 1e9; c.forEach(function (q, i) { var e = af(p, q); if (e < bd) { bd = e; b = i; } });
        som[b][0] += p[0]; som[b][1] += p[1]; som[b][2] += p[2]; som[b][3]++;
      });
      c = c.map(function (q, i) { var s = som[i]; return s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3]] : q; });
    }
    var uit = []; // kleuren die een kind niet uit elkaar kan houden samenvoegen
    c.forEach(function (q) { if (!uit.some(function (u) { return af(u, q) < apart; })) uit.push(q); });
    return { c: uit, af: af };
  }

  function meeste(K, w, h, R, n) { // elk punt neemt de kleur over die in de buurt het meest voorkomt
    var uit = K.slice(), tel = new Uint16Array(n);
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var p = y * w + x, x0 = Math.max(0, x - R), x1 = Math.min(w - 1, x + R), y0 = Math.max(0, y - R), y1 = Math.min(h - 1, y + R), k = K[p];
      if (K[y0 * w + x0] === k && K[y0 * w + x1] === k && K[y1 * w + x0] === k && K[y1 * w + x1] === k && K[y0 * w + x] === k && K[y1 * w + x] === k) continue;
      var b = k, j, i, q;
      for (j = y0; j <= y1; j++) for (i = x0; i <= x1; i++) { q = K[j * w + i]; if (++tel[q] > tel[b]) b = q; }
      uit[p] = tel[k] === tel[b] ? k : b;
      for (j = y0; j <= y1; j++) for (i = x0; i <= x1; i++) tel[K[j * w + i]] = 0;
    }
    return uit;
  }

  async function maak(img, niveau) {
    var o = NIVEAUS[niveau], bw = img.naturalWidth, bh = img.naturalHeight;
    var GROOT = o.groot, s = o.werk / Math.max(bw, bh), w = Math.max(40, Math.round(bw * s)), h = Math.max(40, Math.round(bh * s));
    var c = Vlakken.canvas(w, h), x = c.getContext("2d", { willReadFrequently: true });
    x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); x.imageSmoothingQuality = "high"; x.drawImage(img, 0, 0, w, h);
    var d = x.getImageData(0, 0, w, h).data, A = new Float32Array(w * h * 3), p, i;
    for (p = 0; p < w * h; p++) { var q = lab(d[p * 4], d[p * 4 + 1], d[p * 4 + 2]); A[p * 3] = q[0]; A[p * 3 + 1] = q[1]; A[p * 3 + 2] = q[2]; }
    // licht en donker oprekken; donkere foto's worden lichter, zodat het vrolijke kleuren blijven
    var Ls = []; for (p = 0; p < w * h; p += 7) Ls.push(A[p * 3]);
    Ls.sort(function (a, b) { return a - b; });
    var lo = Math.min(25, Ls[Math.floor(Ls.length * .01)]), hi = Math.max(70, Ls[Math.floor(Ls.length * .99)]), mid = (Ls[Ls.length >> 1] - lo) / (hi - lo);
    var macht = mid > .02 && mid < .5 ? Math.max(.6, Math.log(.5) / Math.log(mid)) : 1;
    for (p = 0; p < w * h; p++) {
      var L0 = A[p * 3], L1 = 14 + 84 * Math.pow(Math.max(0, Math.min(1, (L0 - lo) / (hi - lo))), macht);
      L1 = L0 + (L1 - L0) * o.licht;
      var v = Math.max(.8, Math.min(1.5, L1 / Math.max(L0, 8)));
      A[p * 3] = L1; A[p * 3 + 1] *= v; A[p * 3 + 2] *= v;
    }
    var echt = A; // de kleuren van de foto zelf, voor het gemiddelde aan het eind
    await adem();
    for (i = 0; i < o.glad; i++) { A = gladder(A, w, h); await adem(); }
    var kk = kiesKleuren(A, o.kleuren, o.apart), n = kk.c.length, K = new Uint8Array(w * h);
    for (p = 0; p < w * h; p++) {
      var P = [A[p * 3], A[p * 3 + 1], A[p * 3 + 2]], bd = 1e9;
      for (i = 0; i < n; i++) { var e = kk.af(P, kk.c[i]); if (e < bd) { bd = e; K[p] = i; } }
    }
    await adem();
    for (i = 0; i < o.glad; i++) K = meeste(K, w, h, 2, n);
    Vlakken.bouw(K, w, h, function (s) { return s; }, null, o.straal, o.opp);
    await adem();
    // vergroten met ronde randen
    var W = w * GROOT, H = h * GROOT, G = new Uint8Array(W * H);
    for (p = 0; p < W * H; p++) G[p] = K[(((p / W) | 0) / GROOT | 0) * w + ((p % W) / GROOT | 0)];
    for (i = 0; i < 3; i++) { G = meeste(G, W, H, GROOT + 1, n); await adem(); }
    Vlakken.bouw(G, W, H, function (s) { return s; }, null, o.straal * GROOT * .8, o.opp * GROOT * GROOT * .55);
    // elke kleur wordt het gemiddelde van de foto op de plekken waar hij uiteindelijk terechtkwam
    var som = kk.c.map(function () { return [0, 0, 0, 0]; });
    for (p = 0; p < w * h; p++) {
      var z = som[G[(((p / w) | 0) * GROOT + (GROOT >> 1)) * W + (p % w) * GROOT + (GROOT >> 1)]];
      z[0] += echt[p * 3]; z[1] += echt[p * 3 + 1]; z[2] += echt[p * 3 + 2]; z[3]++;
    }
    som.forEach(function (z, i) { if (z[3]) kk.c[i] = [z[0] / z[3], z[1] / z[3], z[2] / z[3]]; });
    // ongebruikte kleuren weg, nummeren van licht naar donker
    var tel = new Uint32Array(n); for (p = 0; p < G.length; p++) tel[G[p]]++;
    var orde = kk.c.map(function (_, i) { return i; }).filter(function (i) { return tel[i]; }).sort(function (a, b) { return kk.c[b][0] - kk.c[a][0]; });
    var nr = []; orde.forEach(function (o, i) { nr[o] = i; });
    for (p = 0; p < G.length; p++) G[p] = nr[G[p]];
    return { w: W, h: H, kaart: G, kleuren: orde.map(function (i) { var q = kk.c[i]; return hex(q[0], q[1] * o.fel, q[2] * o.fel); }) };
  }

  return { laad: laad, maak: maak };
})();

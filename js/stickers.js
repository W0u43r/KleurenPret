/*
 * Stickers: het figuur uit een plaat, uitgeknipt met een witte rand. DEEL zegt welke vormen van de plaat bij het figuur horen
 * (van, tot, van, tot, ...). De sleutel is die van de plaat: "draak", "draak-2" (zilver), "-3" (goud), "-4" (regenboog) of "foto-...".
 */
window.Stickers = (function () {
  "use strict";
  var DEEL = {
    vis: [14, 28], raket: [21, 23, 26, 41], dino: [18, 42], vlinder: [40, 76], kasteel: [13, 35], uil: [31, 74], draak: [12, 57], trein: [31, 42, 43, 45, 51, 60],
    piraat: [10, 49], eenhoorn: [13, 41], robot: [11, 47], boerderij: [27, 46], pauw: [4, 172, 174, 206], koraal: [75, 91], ballon: [16, 30], mandala: [37, 231],
    papegaai: [40, 45, 47, 135], snoep: [76, 95], wolkat: [28, 72], slaapkat: [17, 50], ruimtekat: [20, 58], dooskat: [18, 52], feestkat: [24, 56, 67, 96],
    kittens: [6, 104], tuinkat: [18, 52], zeemeerkat: [8, 79], dakkat: [69, 113], superkat: [69, 114], regenboogkat: [75, 163], kattencafe: [78, 99]
  };
  var RAND = ["", "", "zilveren", "gouden", "regenboog"], MAAT = 320, KANT = 20;
  var KLEUR = [null, ["#dfe4ec", "#dfe4ec"], ["#8e99ab", "#eef2f7", "#a3aec0", "#f4f7fa", "#8290a5"], ["#d99a00", "#ffe680", "#eeb111", "#fff0a8", "#d08c00"], ["#f0444b", "#ff9a2e", "#ffdc3d", "#4cc265", "#3f9ff0", "#8a5be0", "#ee5fb0"]];

  function ontleed(id) {
    var d = id.match(/^([a-z]+)(?:-([234]))?$/), p = d && Platen.find(function (q) { return q.id === d[1]; });
    return p && DEEL[p.id] ? { plaat: p, niveau: +d[2] || 1 } : null;
  }
  function vorm(bron, w, h) { // legt een rand om alles wat niet doorzichtig is
    return function (x, r, kleuren) {
      var c = Vlakken.canvas(x.canvas.width, x.canvas.height), y = c.getContext("2d");
      for (var i = 0; i < 32; i++) y.drawImage(bron, KANT + Math.cos(i * Math.PI / 16) * r, KANT + Math.sin(i * Math.PI / 16) * r, w, h);
      y.globalCompositeOperation = "source-in";
      var g = y.createLinearGradient(0, 0, c.width, c.height); kleuren.forEach(function (k, i) { g.addColorStop(i / (kleuren.length - 1), k); });
      y.fillStyle = g; y.fillRect(0, 0, c.width, c.height); x.drawImage(c, 0, 0);
    };
  }
  function afwerken(bron, w, h, niveau) {
    var c = Vlakken.canvas(w + 2 * KANT, h + 2 * KANT), x = c.getContext("2d"), rand = vorm(bron, w, h);
    if (niveau === 1) { rand(x, 13, KLEUR[1]); rand(x, 11, ["#fff", "#fff"]); }
    else { rand(x, 18, KLEUR[niveau]); rand(x, 9, ["#fff", "#fff"]); }
    x.drawImage(bron, KANT, KANT, w, h);
    return c;
  }
  function tekenSticker(o) {
    var c = Vlakken.canvas(600, 450), x = c.getContext("2d", { willReadFrequently: true }), deel = DEEL[o.plaat.id], vormen = [];
    for (var i = 0; i < deel.length; i += 2) vormen = vormen.concat(o.plaat.vormen.slice(deel[i], deel[i + 1]));
    var kleur = function (k) { return o.plaat.kleuren[k]; };
    x.scale(.5, .5); Vlakken.teken(x, { vormen: vormen }, kleur);
    var d = x.getImageData(0, 0, 600, 450).data, x0 = 600, y0 = 450, x1 = 0, y1 = 0;
    for (var p = 0; p < 270000; p++) if (d[p * 4 + 3] > 40) { var X = p % 600, Y = (p / 600) | 0; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; }
    var b = x1 - x0 + 1, h = y1 - y0 + 1, s = MAAT / Math.max(b, h), f = Vlakken.canvas(Math.round(b * s), Math.round(h * s)), y = f.getContext("2d");
    y.scale(s / 2, s / 2); y.translate(-x0 * 2, -y0 * 2); Vlakken.teken(y, { vormen: vormen }, kleur);
    return afwerken(f, f.width, f.height, o.niveau);
  }
  function rond(bron) { // van een fotoplaat: een ronde uitsnede, klein genoeg om te bewaren
    var c = Vlakken.canvas(240, 240), x = c.getContext("2d"), w = bron.naturalWidth || bron.width, h = bron.naturalHeight || bron.height, k = Math.min(w, h);
    x.drawImage(bron, (w - k) / 2, (h - k) / 2, k, k, 0, 0, 240, 240);
    return c.toDataURL("image/jpeg", .8);
  }
  function laad(src) { return new Promise(function (ok, fout) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = fout; i.src = src; }); }

  var klaar = {};
  function beeld(id) { // belofte van een afbeelding (data-url)
    if (klaar[id]) return klaar[id];
    var o = ontleed(id);
    if (o) return klaar[id] = Promise.resolve(tekenSticker(o).toDataURL());
    return klaar[id] = laad(Opslag.lees("sticker." + id)).then(function (i) {
      var c = Vlakken.canvas(MAAT, MAAT), x = c.getContext("2d"); x.arc(MAAT / 2, MAAT / 2, MAAT / 2, 0, 7); x.clip(); x.drawImage(i, 0, 0, MAAT, MAAT);
      return afwerken(c, MAAT, MAAT, 1).toDataURL();
    });
  }
  function naam(id) {
    var o = ontleed(id), v = verdiend();
    if (!o) return typeof v[id] === "string" ? v[id] : "Mijn foto";
    return o.plaat.naam + (o.niveau > 1 ? " met " + RAND[o.niveau] + (o.niveau === 4 ? "rand" : " rand") : "");
  }
  function verdiend() { return Opslag.lees("stickers") || {}; }
  // Geeft true als de sticker nieuw is. Een fotoplaat levert zijn eigen beeld en naam mee.
  function geef(id, bron, fotonaam) {
    var v = verdiend(); if (v[id]) return false;
    if (!ontleed(id)) { if (!bron || !Opslag.schrijf("sticker." + id, rond(bron))) return false; v[id] = fotonaam; } else v[id] = 1;
    return Opslag.schrijf("stickers", v);
  }
  async function haalIn() { // platen die al af waren voordat er stickers bestonden
    if (Opslag.lees("stickersgehaald")) return;
    var af = function (id) { var v = Opslag.lees("voortgang." + id); return v && v.totaal && v.lijst.length === v.totaal; };
    Platen.forEach(function (p) { ["", "-2", "-3", "-4"].forEach(function (n) { if (af(p.id + n)) geef(p.id + n); }); });
    try {
      var fotos = await Opslag.fotos();
      for (var f of fotos) if (af(f.id) && Opslag.lees("duim." + f.id)) geef(f.id, await laad(Opslag.lees("duim." + f.id)), f.naam);
      Opslag.schrijf("stickersgehaald", true);
    } catch (e) {}
  }

  // ── achtergronden om op te plakken ──
  var H = Platen.hulp, VLAKTEN = [];
  function vlakte(id, naam, kleuren, teken) { H.plaat(id, naam, kleuren, teken); VLAKTEN.push(Platen.pop()); }
  function boom(t, x, y, s, a, b) { [[0, 1], [-62, .82], [-120, .6]].forEach(function (q, i) { t.f(i % 2 ? b : a, H.poly([[x - 95 * s * q[1], y + q[0] * s], [x + 95 * s * q[1], y + q[0] * s], [x, y + (q[0] - 125) * s]])); }); }
  vlakte("wei", "Weide", { lucht: "#c9ecfb", zon: "#ffdc50", wolk: "#ffffff", ver: "#8fd18a", heuvel: "#7cc76e", gras: "#a5dc6c", pad: "#f0d49c", stam: "#a8764a", blad: "#4fae5f", appel: "#ef5350", roze: "#ff9ec2", paars: "#a98be8" }, function (t) {
    t.f("lucht", H.VEL); t.f("zon", H.circ(1060, 130, 80)); t.f("wolk", H.wolk(260, 140, 1.1)); t.f("wolk", H.wolk(700, 100, .8));
    t.f("ver", H.grond([430, 360, 420, 380, 440, 370, 420])); t.f("heuvel", H.grond([520, 560, 500, 480, 540, 570, 520])); t.f("gras", H.grond([640, 610, 650, 680, 640, 610, 630]));
    t.f("pad", H.blob([[520, 960], [600, 840], [560, 750], [640, 680], [690, 684], [650, 750], [740, 840], [760, 960]]));
    t.f("stam", H.rect(118, 470, 54, 200, 14)); t.f("blad", H.blob([[145, 270], [50, 300], [10, 400], [60, 500], [145, 520], [230, 500], [280, 400], [240, 300]]));
    [[90, 380], [170, 340], [200, 440], [120, 460]].forEach(function (a) { t.f("appel", H.circ(a[0], a[1], 18)); });
    [[330, 800, "roze"], [160, 820, "paars"], [900, 780, "roze"], [1080, 840, "paars"], [1120, 710, "roze"]].forEach(function (b) { H.bloem(t, b[0], b[1], 26, b[2], "zon"); });
  });
  vlakte("zee", "Zee", { licht: "#c4f0f8", water: "#8edaf0", midden: "#62bfe6", diep: "#4aa5d8", zand: "#f8dfa0", groen: "#48b56a", limoen: "#a5d95c", koraal: "#ff8f80", roze: "#ff9ec2", schelp: "#fff3dc" }, function (t) {
    t.f("licht", H.VEL); t.f("water", H.grond([140, 110, 150, 115, 150, 110, 140])); t.f("midden", H.grond([380, 340, 400, 350, 390, 340, 380])); t.f("diep", H.grond([590, 560, 610, 570, 600, 560, 590]));
    var wier = [[0, 0], [-26, -80], [10, -160], [-20, -240], [18, -330], [44, -240], [26, -160], [54, -80], [44, 0]];
    t.f("groen", H.blob(H.schuif(wier, 70, 830, 1.2))); t.f("limoen", H.blob(H.schuif(wier, 165, 840, .8))); t.f("groen", H.blob(H.schuif(wier, 1090, 830, 1)));
    t.f("koraal", H.blob([[880, 850], [875, 740], [820, 690], [810, 620], [850, 615], [865, 670], [895, 680], [900, 580], [940, 575], [945, 670], [985, 650], [995, 595], [1030, 605], [1020, 690], [955, 745], [950, 850]]));
    t.f("zand", H.grond([770, 800, 780, 810, 780, 800, 770])); t.f("roze", H.blob(H.ster(330, 845, 44, 21, 5, .2))); t.f("schelp", H.blob([[640, 885], [612, 850], [640, 818], [685, 812], [722, 832], [730, 868], [705, 886]]));
    [[300, 250, 26], [345, 190, 16], [820, 300, 22], [780, 240, 14], [1040, 420, 24], [480, 520, 18]].forEach(function (b) { t.f("licht", H.circ(b[0], b[1], b[2])); });
  });
  vlakte("ruimte", "Ruimte", { nacht: "#3a4699", paars: "#6d5cbd", geel: "#ffdf5c", maan: "#cfd5e4", krater: "#a6aec4", oranje: "#ffa04a", rood: "#f0686a", blauw: "#7fd0f3", groen: "#6fcb7c" }, function (t) {
    t.f("nacht", H.VEL); t.f("paars", H.blob([[-60, 300], [200, 210], [480, 320], [760, 230], [1260, 330], [1260, 560], [860, 470], [500, 560], [200, 460], [-60, 540]]));
    t.f("oranje", H.circ(190, 170, 84)); t.f("rood", "M92 186Q190 224 288 152L292 182Q190 262 88 218Z");
    var a = H.circ(1030, 190, 76); t.f("blauw", a); t.f("groen", H.blob([[970, 150], [1030, 120], [1060, 160], [1020, 210], [975, 215]]), a); t.f("groen", H.blob([[1060, 210], [1110, 200], [1100, 260], [1050, 260]]), a); t.l(a);
    [[420, 100, 30], [640, 160, 24], [820, 80, 28], [90, 420, 24], [360, 400, 20], [900, 400, 26], [1130, 470, 24], [600, 600, 20], [260, 620, 24], [1010, 620, 20]].forEach(function (s, i) { t.f("geel", H.poly(H.ster(s[0], s[1], s[2], s[2] * .48, 5, i * .3))); });
    t.f("maan", H.ell(600, 950, 840, 230)); [[220, 850, 74, 26], [520, 800, 52, 18], [850, 850, 88, 28], [1060, 810, 44, 15]].forEach(function (k) { t.f("krater", H.ell(k[0], k[1], k[2], k[3])); });
  });
  vlakte("sneeuw", "Sneeuw", { lucht: "#c3dcf6", zon: "#fff0b0", berg: "#a9bfe6", wit: "#ffffff", sneeuw: "#eef5fd", ijs: "#bfe6f5", groen: "#4ba36c", licht: "#6fbf86", oranje: "#ff9a3c", rood: "#ec5a5f" }, function (t) {
    t.f("lucht", H.VEL); t.f("zon", H.circ(180, 140, 72));
    [[330, 170, 290], [860, 110, 340]].forEach(function (b) { var p = H.poly([[b[0], b[1]], [b[0] - b[2], 640], [b[0] + b[2], 640]]); t.f("berg", p); t.f("wit", H.poly([[b[0], b[1] - 10], [b[0] - 130, b[1] + 190], [b[0] - 60, b[1] + 150], [b[0], b[1] + 200], [b[0] + 60, b[1] + 150], [b[0] + 130, b[1] + 190]]), p); t.l(p); });
    t.f("sneeuw", H.grond([540, 500, 530, 560, 520, 500, 530])); boom(t, 90, 640, 1.1, "groen", "licht"); boom(t, 240, 610, .8, "licht", "groen"); boom(t, 1110, 640, 1.15, "groen", "licht");
    t.f("wit", H.grond([660, 640, 670, 690, 660, 640, 650])); t.f("ijs", H.ell(560, 800, 270, 58));
    t.f("wit", H.circ(960, 720, 84)); t.f("wit", H.circ(960, 600, 60)); t.f("rood", H.rect(905, 638, 110, 26, 13)); H.oog(t, 940, 590, 8); H.oog(t, 980, 590, 8); t.f("oranje", H.poly([[955, 604], [955, 622], [905, 618]]));
    [[420, 90], [560, 200], [640, 60], [1080, 120], [60, 320], [560, 380], [1130, 330], [700, 330]].forEach(function (v) { t.f("wit", H.circ(v[0], v[1], 11)); });
  });

  return { deel: DEEL, beeld: beeld, naam: naam, verdiend: verdiend, geef: geef, haalIn: haalIn, laad: laad, vlakten: VLAKTEN };
})();

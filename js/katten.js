/* Kattenplaten. Eén kattenkop en een paar houdingen, steeds in een andere plaat. Hulpjes komen uit platen.js. */
(function () {
  "use strict";
  var H = Platen.hulp, ell = H.ell, circ = H.circ, rect = H.rect, poly = H.poly, blob = H.blob, grond = H.grond, ster = H.ster, schuif = H.schuif, wolk = H.wolk, bloem = H.bloem, oog = H.oog, blad = H.blad, VEL = H.VEL;
  function plaat(id, naam, kleuren, teken) { H.plaat(id, naam, kleuren, teken); Platen[Platen.length - 1].groep = "katten"; }

  /*
   * k: v vacht, b buik en snuit, s strepen, o binnenkant oor, n neus, i ogen
   * soort: "streep", "vlek" (vlek om een oog) of niets; dicht: ogen dicht
   */
  function kop(t, x, y, s, k, soort, dicht) {
    var P = function (p) { return blob(schuif(p, x, y, s)); }, V = function (p) { return poly(schuif(p, x, y, s)); }, C = function (a, b, c, d) { return ell(x + a * s, y + b * s, c * s, d * s); };
    var L = function (d, b) { t.l(d.map(function (p) { return "M" + schuif(p, x, y, s).map(function (q) { return q[0].toFixed(1) + " " + q[1].toFixed(1); }).join("L"); }).join(""), b); };
    [-1, 1].forEach(function (z) {
      t.f(soort === "vlek" && z > 0 ? k.s : k.v, V([[z * 126, -20], [z * 118, -172], [z * 22, -98]]));
      t.f(k.o, V([[z * 108, -62], [z * 106, -138], [z * 54, -94]]));
    });
    var hoofd = P([[0, -106], [-78, -96], [-130, -24], [-120, 54], [-62, 100], [0, 108], [62, 100], [120, 54], [130, -24], [78, -96]]);
    t.f(k.v, hoofd);
    if (soort === "streep") {
      t.f(k.s, V([[-15, -125], [15, -125], [0, -48]]), hoofd); t.f(k.s, V([[-58, -120], [-30, -120], [-34, -62]]), hoofd); t.f(k.s, V([[58, -120], [30, -120], [34, -62]]), hoofd);
      [-1, 1].forEach(function (z) { t.f(k.s, V([[z * 145, 2], [z * 145, 30], [z * 92, 22]]), hoofd); t.f(k.s, V([[z * 140, 44], [z * 125, 72], [z * 82, 50]]), hoofd); });
    }
    if (soort === "vlek") t.f(k.s, P([[20, -120], [22, -50], [38, 12], [80, 30], [150, 10], [140, -110]]), hoofd);
    t.l(hoofd);
    t.f(k.b, P([[0, 22], [-34, 24], [-56, 50], [-42, 82], [0, 92], [42, 82], [56, 50], [34, 24]]));
    [-1, 1].forEach(function (z) {
      if (dicht) { t.l("M" + (x + (z * 56 - 26) * s) + " " + (y - 8 * s) + "q" + 26 * s + " " + 26 * s + " " + 52 * s + " 0", 6); return; }
      if (s < .95) { t.f(k.i, C(z * 58, -12, 33, 35)); t.z(C(z * 58 - 9, -10, 10, 18)); t.w(C(z * 58 - 6, -18, 4, 5)); return; } // klein: genoeg ruimte om het oog te kleuren
      t.f(k.i, C(z * 56, -12, 28, 32)); t.z(C(z * 54, -10, 14, 22)); t.w(C(z * 54 + 5, -19, 5.5, 6.5));
    });
    t.f(k.n, P([[-17, 24], [0, 20], [17, 24], [0, 44]]));
    L([[[0, 44], [0, 56]]], 4); t.l("M" + (x - 26 * s) + " " + (y + 56 * s) + "q" + 13 * s + " " + 18 * s + " " + 26 * s + " 0q" + 13 * s + " " + 18 * s + " " + 26 * s + " 0", 4);
    L([[[-68, 44], [-160, 30]], [[-68, 56], [-160, 62]], [[68, 44], [160, 30]], [[68, 56], [160, 62]]], 3);
  }
  // Zittende kat van voren; (x,y) is het midden van de kop, de poten staan op y + 400 * s.
  function zit(t, x, y, s, k, soort, zonderKop) {
    var P = function (p) { return blob(schuif(p, x, y, s)); }, C = function (a, b, c, d) { return ell(x + a * s, y + b * s, c * s, d * s); };
    var staart = P([[110, 345], [185, 335], [212, 270], [196, 190], [222, 158], [256, 190], [268, 280], [236, 372], [160, 402], [105, 398]]);
    t.f(k.v, staart); t.f(k.s, P([[170, 215], [225, 205], [290, 200], [270, 130], [200, 130]]), staart); t.l(staart);
    var lijf = P([[0, 60], [-72, 80], [-112, 180], [-150, 300], [-128, 385], [0, 398], [128, 385], [150, 300], [112, 180], [72, 80]]);
    t.f(k.v, lijf);
    if (soort === "streep") [-1, 1].forEach(function (z) { [180, 235, 290].forEach(function (Y) { t.f(k.s, poly(schuif([[z * 170, Y - 14], [z * 170, Y + 18], [z * 78, Y + 6]], x, y, s)), lijf); }); });
    if (soort === "vlek") t.f(k.s, P([[60, 150], [170, 170], [180, 290], [95, 285]]), lijf);
    t.l(lijf);
    t.f(k.b, P([[0, 90], [-56, 120], [-62, 200], [-36, 262], [0, 275], [36, 262], [62, 200], [56, 120]]));
    [-1, 1].forEach(function (z) { t.f(k.v, C(z * 104, 380, 48, 25)); });
    [-1, 1].forEach(function (z) { t.f(k.v, P([[z * 8, 240], [z * 62, 236], [z * 66, 320], [z * 62, 372], [z * 8, 372]])); t.f(k.b, C(z * 38, 382, 40, 24)); t.l("M" + (x + (z * 38 - 12) * s) + " " + (y + 380 * s) + "v" + 20 * s + "M" + (x + (z * 38 + 12) * s) + " " + (y + 380 * s) + "v" + 20 * s, 4); });
    if (!zonderKop) kop(t, x, y, s, k, soort);
  }
  function wol(t, x, y, r, a, b) {
    var c = circ(x, y, r); t.f(a, c); t.f(b, ell(x, y, r * .42, r * 1.02), c); t.l(c);
    t.l("M" + (x - r * .9) + " " + (y - r * .3) + "Q" + x + " " + (y - r * .85) + " " + (x + r * .9) + " " + (y - r * .3) + "M" + (x - r * .95) + " " + (y + r * .15) + "Q" + x + " " + (y - r * .35) + " " + (x + r * .95) + " " + (y + r * .15), 4);
  }
  function vis(t, x, y, g, z, a, b) {
    t.f(b, poly([[x - z * g * .7, y], [x - z * g * 1.5, y - g * .55], [x - z * g * 1.5, y + g * .55]])); t.f(a, ell(x, y, g, g * .55)); oog(t, x + z * g * .5, y - g * .1, Math.max(4, g * .13));
  }
  function vlinder(t, x, y, s, a, b) {
    [-1, 1].forEach(function (z) { t.f(a, ell(x + z * 30 * s, y - 14 * s, 28 * s, 24 * s)); t.f(b, ell(x + z * 23 * s, y + 20 * s, 20 * s, 18 * s)); });
    t.z(ell(x, y, 6 * s, 32 * s)); t.l("M" + x + " " + (y - 28 * s) + "l" + -12 * s + " " + -20 * s + "M" + x + " " + (y - 28 * s) + "l" + 12 * s + " " + -20 * s, 4);
  }

  plaat("wolkat", "Kat met wol", {
    muur: "#fde9c8", stip: "#f9cf94", vloer: "#c98d5b", kleed: "#7cc7c3", rand: "#3f8f98", oranje: "#fb9a3c", streep: "#d86a1e", creme: "#fff4df", roze: "#ff9fb0", groen: "#7ccf5f", rood: "#e94e55", licht: "#ff8c86", blauw: "#4a86e0", hemel: "#a5cdfb", geel: "#ffd84a"
  }, function (t) {
    t.f("muur", VEL); for (var i = 0; i < 24; i++) t.f("stip", circ(70 + i % 8 * 152 + (i / 8 | 0) % 2 * 70, 80 + (i / 8 | 0) * 190, 20));
    t.f("vloer", rect(-20, 660, 1240, 280)); t.f("rand", ell(600, 775, 520, 105)); t.f("kleed", ell(600, 770, 450, 78));
    zit(t, 600, 300, 1.12, { v: "oranje", b: "creme", s: "streep", o: "roze", n: "roze", i: "groen" }, "streep");
    t.l("M330 735Q420 860 560 800T780 830", 5); wol(t, 265, 700, 92, "rood", "licht"); wol(t, 965, 740, 78, "blauw", "hemel"); wol(t, 1080, 800, 52, "geel", "creme"); wol(t, 130, 800, 50, "groen", "geel");
  });

  plaat("slaapkat", "Slapende kat", {
    muur: "#c9d4f5", nacht: "#3b4a94", maan: "#ffe27a", kozijn: "#fbf7ee", gordijn: "#f58ca6", donker: "#c95a7e", vloer: "#a9764e", kussen: "#8ed0c4", rand: "#4c9d95", grijs: "#aab3c6", streep: "#78839c", wit: "#fbfbff", roze: "#ffb1c0", groen: "#6cbf6a"
  }, function (t) {
    t.f("muur", VEL); t.f("kozijn", rect(360, 50, 480, 360, 8)); t.f("nacht", rect(385, 75, 430, 310)); t.f("maan", circ(700, 170, 56));
    [[450, 140, 26], [545, 180, 22], [480, 320, 22], [760, 320, 22], [665, 290, 20]].forEach(function (s) { t.f("maan", poly(ster(s[0], s[1], s[2], s[2] * .5, 5, .2))); });
    t.f("kozijn", rect(590, 75, 20, 310)); t.f("kozijn", rect(385, 222, 430, 20));
    [-1, 1].forEach(function (z) { var x = 600 + z * 260; t.f("gordijn", blob([[x - 80, 30], [x + 80, 30], [x + z * 60, 220], [x + z * 74, 440], [x + z * 4, 440], [x + z * 10, 230]])); t.f("donker", rect(x + z * 26 - 42, 222, 84, 28, 10)); });
    t.f("donker", rect(270, 22, 660, 26, 12)); t.f("vloer", rect(-20, 640, 1240, 300));
    // mand met opgerolde kat
    t.f("rand", ell(600, 735, 430, 130)); t.f("kussen", ell(600, 710, 365, 92));
    var lijf = blob([[300, 660], [330, 540], [450, 465], [620, 450], [790, 490], [890, 590], [900, 690], [800, 755], [600, 775], [400, 755]]);
    t.f("grijs", lijf); [[520, 440, -20], [630, 435, 0], [740, 460, 25]].forEach(function (s) { t.f("streep", poly([[s[0] - 24, s[1]], [s[0] + 28, s[1]], [s[0] + 10 + s[2], s[1] + 130]]), lijf); }); t.l(lijf);
    var staart = blob([[880, 640], [905, 710], [840, 790], [680, 815], [560, 800], [555, 765], [680, 765], [800, 735]]); t.f("grijs", staart); t.f("wit", rect(530, 740, 90, 90), staart); t.f("streep", rect(690, 720, 40, 110), staart); t.f("streep", rect(790, 690, 36, 120), staart); t.l(staart);
    kop(t, 400, 640, .92, { v: "grijs", b: "wit", s: "streep", o: "roze", n: "roze", i: "groen" }, "streep", true);
    t.f("wit", ell(505, 765, 46, 24));
    // plant en melk
    t.f("groen", blad(1080, 640, -1.9, 0, 210, 70)); t.f("groen", blad(1085, 640, -1.3, 0, 200, 70)); t.f("rand", blad(1082, 640, -1.6, 0, 250, 70)); t.f("gordijn", poly([[1020, 630], [1145, 630], [1125, 740], [1040, 740]]));
    t.f("wit", ell(110, 790, 90, 28)); t.f("gordijn", "M20 790a90 28 0 0 0 180 0q-10 66 -50 70h-80q-40 -4 -50 -70Z");
  });

  plaat("ruimtekat", "Ruimtekat", {
    ruimte: "#26306f", paars: "#5a48a8", geel: "#ffd94f", maan: "#c8cede", krater: "#949db5", pak: "#f3f5fb", blauw: "#4d9be8", rood: "#ee5552", glas: "#b9e8f7", oranje: "#ff9f45", creme: "#fff2da", bruin: "#a4683f", roze: "#ff9fb4", groen: "#79cf6a", mint: "#5cc6b4"
  }, function (t) {
    t.f("ruimte", VEL); t.f("paars", blob([[-60, 200], [250, 90], [520, 190], [800, 60], [1260, 170], [1260, 400], [900, 350], [600, 460], [250, 330], [-60, 430]]));
    [[90, 80, 28], [360, 60, 22], [840, 80, 26], [1120, 330, 26], [80, 500, 24], [1000, 560, 22], [260, 420, 20], [930, 260, 20]].forEach(function (s) { t.f("geel", poly(ster(s[0], s[1], s[2], s[2] * .5, 5, .2))); });
    t.f("oranje", circ(170, 250, 78)); t.f("rood", "M80 265Q170 300 260 235L262 262Q170 330 78 292Z"); t.f("mint", circ(1060, 160, 66)); t.f("groen", blob([[1030, 120], [1075, 110], [1090, 150], [1050, 175]])); t.f("groen", blob([[1060, 190], [1105, 175], [1100, 210], [1070, 220]]));
    t.f("maan", ell(600, 930, 820, 220)); [[180, 850, 70, 26], [400, 870, 46, 17], [900, 835, 80, 28], [1080, 875, 52, 19]].forEach(function (c) { t.f("krater", ell(c[0], c[1], c[2], c[3])); });
    t.f("creme", blob([[730, 620], [820, 610], [860, 530], [840, 450], [880, 430], [915, 520], [880, 650], [760, 690]]));
    // pak
    t.f("krater", rect(440, 470, 320, 220, 40));
    t.f("pak", blob([[470, 540], [390, 570], [330, 650], [350, 700], [410, 680], [480, 630]])); t.f("pak", blob([[730, 540], [800, 520], [850, 430], [905, 445], [880, 560], [740, 640]]));
    t.f("rood", circ(350, 685, 38)); t.f("rood", circ(885, 430, 38));
    t.f("pak", rect(480, 730, 100, 110, 22)); t.f("pak", rect(620, 730, 100, 110, 22)); t.f("rood", rect(462, 805, 126, 54, 24)); t.f("rood", rect(612, 805, 126, 54, 24));
    t.f("pak", blob([[600, 490], [480, 520], [450, 640], [470, 760], [600, 790], [730, 760], [750, 640], [720, 520]]));
    t.f("blauw", rect(520, 620, 160, 100, 16)); t.f("geel", circ(558, 652, 16)); t.f("rood", circ(602, 652, 16)); t.f("groen", circ(645, 652, 16)); t.f("creme", rect(542, 682, 116, 24, 6));
    t.f("glas", circ(600, 330, 218)); kop(t, 600, 350, 1, { v: "creme", b: "pak", s: "bruin", o: "roze", n: "roze", i: "blauw" }, "vlek"); t.l(circ(600, 330, 218), 9); t.w(blob([[430, 260], [470, 190], [485, 200], [446, 270]]));
    t.f("blauw", rect(470, 522, 260, 40, 18));
  });

  plaat("dooskat", "Kat in een doos", {
    muur: "#d9f0e6", streep: "#b4dfcd", vloer: "#e3b27c", doos: "#d29a5d", licht: "#edc48c", donker: "#a87240", zwart: "#5d6478", wit: "#f9f8f4", roze: "#ffa5b8", geel: "#ffe04f", rood: "#ea5555", blauw: "#58a2e6", groen: "#62bd72"
  }, function (t) {
    t.f("muur", VEL); for (var i = 0; i < 7; i++) t.f("streep", rect(20 + i * 180, -20, 90, 700)); t.f("vloer", rect(-20, 660, 1240, 280));
    t.f("wit", rect(70, 90, 210, 170, 6)); t.f("blauw", rect(90, 110, 170, 130)); vis(t, 172, 175, 48, 1, "geel", "rood");
    t.f("wit", rect(915, 80, 200, 200, 6)); t.f("roze", rect(935, 100, 160, 160)); t.f("rood", blob([[1015, 235], [955, 175], [965, 135], [1000, 132], [1015, 155], [1030, 132], [1065, 135], [1075, 175]]));
    t.f("donker", poly([[310, 490], [890, 490], [860, 560], [340, 560]]));
    var K = { v: "zwart", b: "wit", s: "wit", o: "roze", n: "roze", i: "geel" };
    t.f("zwart", blob([[820, 520], [850, 400], [830, 290], [865, 270], [900, 350], [895, 440], [870, 530]])); t.f("wit", rect(800, 250, 120, 70), blob([[820, 520], [850, 400], [830, 290], [865, 270], [900, 350], [895, 440], [870, 530]]));
    t.f("zwart", blob([[470, 560], [480, 440], [600, 400], [720, 440], [730, 560]])); kop(t, 600, 350, 1.35, K);
    t.f("doos", rect(310, 545, 580, 290)); t.f("licht", poly([[310, 545], [890, 545], [890, 590], [310, 590]])); t.f("licht", rect(560, 590, 80, 245));
    t.f("licht", poly([[310, 545], [170, 610], [195, 670], [310, 600]])); t.f("licht", poly([[890, 545], [1030, 610], [1005, 670], [890, 600]]));
    [-1, 1].forEach(function (z) { t.f("zwart", rect(600 + z * 130 - 42, 505, 84, 92, 40)); t.f("wit", ell(600 + z * 130, 590, 48, 27)); t.l("M" + (600 + z * 130 - 14) + " 590v22M" + (600 + z * 130 + 14) + " 590v22", 4); });
    t.f("rood", blob([[430, 790], [385, 745], [392, 712], [418, 710], [430, 728], [442, 710], [468, 712], [475, 745]]));
    t.l("M720 720v70M720 720l-20 24M720 720l20 24M790 720v70M790 720l-20 24M790 720l20 24", 6);
    wol(t, 130, 790, 62, "groen", "geel"); t.f("blauw", ell(1060, 780, 62, 40)); t.f("roze", circ(1110, 755, 20)); t.f("roze", circ(1078, 742, 18)); oog(t, 1096, 780, 6); t.l("M998 785q-40 -10 -50 30", 5);
  });

  plaat("feestkat", "Jarige kat", {
    muur: "#fff0c9", slinger: "#ff8c8c", tafel: "#8fd3e8", kleed: "#eaf8fc", taart: "#ffb3cd", room: "#fffaf2", choco: "#8d5b3f", vlam: "#ffc93c", grijs: "#b7bfd1", streep: "#828da6", wit: "#fbfbfe", roze: "#ff91a8", groen: "#74cb74", paars: "#9a77dc", oranje: "#ff9c4a", rood: "#ea4f58"
  }, function (t) {
    t.f("muur", VEL); t.l(H.lijn(Array.from({ length: 21 }, function (_, i) { var x = i * 60; return [x, 60 + Math.sin((x < 600 ? x : 1200 - x) / 600 * Math.PI) * 58]; })), 5);
    [40, 145, 250, 355, 460, 740, 845, 950, 1055, 1160].forEach(function (x, i) { var y = 60 + Math.sin((x < 600 ? x : 1200 - x) / 600 * Math.PI) * 58; t.f(["slinger", "groen", "paars", "oranje", "tafel"][i % 5], poly([[x - 40, y], [x + 40, y], [x, y + 80]])); });
    [[120, 330, "rood"], [225, 420, "paars"], [1080, 330, "groen"], [975, 430, "oranje"]].forEach(function (b) { t.l("M" + b[0] + " " + (b[1] + 80) + "q20 100 -5 260", 4); t.f(b[2], blob([[b[0], b[1] - 80], [b[0] - 60, b[1] - 20], [b[0] - 38, b[1] + 50], [b[0], b[1] + 80], [b[0] + 38, b[1] + 50], [b[0] + 60, b[1] - 20]])); t.f("wit", ell(b[0] - 24, b[1] - 28, 12, 18)); });
    var K = { v: "grijs", b: "wit", s: "streep", o: "roze", n: "roze", i: "groen" };
    t.f("grijs", blob([[480, 700], [490, 520], [600, 470], [710, 520], [720, 700]])); kop(t, 600, 390, 1.2, K, "streep");
    var hoed = poly([[600, 85], [515, 285], [685, 285]]); t.f("paars", hoed); t.f("vlam", poly([[500, 235], [700, 190], [700, 225], [500, 270]]), hoed); t.f("vlam", poly([[540, 160], [700, 125], [700, 155], [530, 195]]), hoed); t.l(hoed); t.f("rood", circ(600, 78, 26));
    t.f("rood", poly([[505, 520], [600, 545], [695, 520], [695, 580], [600, 555], [505, 580]])); t.f("vlam", circ(600, 550, 20));
    t.f("tafel", rect(-20, 780, 1240, 160)); for (var i = 0; i < 10; i++) t.f("kleed", "M" + i * 120 + " 780h120v34a60 44 0 0 1 -120 0Z");
    // taart
    t.f("wit", ell(600, 795, 260, 24)); t.f("choco", rect(400, 690, 400, 100, 14)); t.f("taart", rect(400, 610, 400, 92, 14));
    for (i = 0; i < 6; i++) t.f("room", "M" + (400 + i * 66.7) + " 612h66.7v26a33 30 0 0 1 -66.7 0Z");
    for (i = 0; i < 5; i++) { var x = 460 + i * 70; t.f(["tafel", "groen", "rood", "paars", "oranje"][i], rect(x - 9, 545, 18, 66, 3)); t.f("vlam", blob([[x, 498], [x - 14, 526], [x, 545], [x + 14, 526]])); }
    for (i = 0; i < 6; i++) t.f(i % 2 ? "vlam" : "rood", circ(434 + i * 66, 745, 16));
    [-1, 1].forEach(function (z) { t.f("grijs", ell(600 + z * 262, 775, 58, 32)); t.l("M" + (584 + z * 262) + " 776v24M" + (616 + z * 262) + " 776v24", 4); });
    t.f("oranje", rect(60, 700, 130, 100, 6)); t.f("vlam", rect(112, 700, 26, 100)); t.f("vlam", ell(100, 688, 28, 15)); t.f("vlam", ell(150, 688, 28, 15)); t.f("groen", rect(1010, 690, 140, 110, 6)); t.f("rood", rect(1066, 690, 28, 110)); t.f("rood", ell(1052, 678, 29, 15)); t.f("rood", ell(1108, 678, 29, 15));
  });

  plaat("kittens", "Mand met kittens", {
    lucht: "#cdebfb", wolk: "#fbfdff", gras: "#a2da6d", heuvel: "#6bbd68", mand: "#d6a05f", vlecht: "#a8723d", deken: "#f58aa5", stip: "#ffe1e9", oranje: "#ffa64f", streep: "#de7828", creme: "#fff1da", grijs: "#aeb8cb", donker: "#737e96", bruin: "#b78258", choco: "#7d5238", roze: "#ff9db1", groen: "#4faa58", blauw: "#5aa6ea", geel: "#ffdb4d"
  }, function (t) {
    t.f("lucht", VEL); t.f("geel", circ(1080, 110, 68)); t.f("wolk", wolk(170, 110, 1)); t.f("wolk", wolk(860, 90, .75)); t.f("heuvel", grond([480, 430, 490, 440, 500, 430, 480])); t.f("gras", grond([640, 610, 650, 620, 645, 610, 640]));
    t.f("vlecht", "M200 560C200 60 1000 60 1000 560H950C950 130 250 130 250 560Z");
    t.f("deken", blob([[190, 600], [240, 530], [420, 500], [600, 490], [780, 500], [960, 530], [1010, 600], [900, 660], [300, 660]]));
    [[345, 470, .86, { v: "oranje", b: "creme", s: "streep", o: "roze", n: "roze", i: "groen" }, "streep"], [855, 470, .86, { v: "grijs", b: "creme", s: "donker", o: "roze", n: "roze", i: "geel" }, "streep"], [600, 430, .98, { v: "creme", b: "wolk", s: "bruin", o: "roze", n: "roze", i: "blauw" }, "vlek"]].forEach(function (k) {
      t.f(k[3].v, blob([[k[0] - 90, 640], [k[0] - 80, k[1] + 60], [k[0], k[1] + 30], [k[0] + 80, k[1] + 60], [k[0] + 90, 640]])); kop(t, k[0], k[1], k[2], k[3], k[4]);
    });
    var mand = poly([[190, 600], [1010, 600], [930, 840], [270, 840]]); t.f("mand", mand);
    for (var r = 0; r < 3; r++) for (var i = 0; i < 9; i++) if ((r + i) % 2) t.f("vlecht", rect(190 + i * 92, 640 + r * 66, 92, 66, 12), mand); t.l(mand);
    t.f("deken", "M180 580H1020V610" + Array.from({ length: 7 }, function () { return "a60 44 0 0 1 -120 0"; }).join("") + "Z"); [0, 3, 6].forEach(function (i) { t.f("stip", circ(240 + i * 120, 612, 17)); });
    [[345, "oranje"], [480, "creme"], [720, "creme"], [855, "grijs"]].forEach(function (p) { t.f(p[1], ell(p[0], 588, 40, 28)); t.l("M" + (p[0] - 12) + " 592v22M" + (p[0] + 12) + " 592v22", 4); });
    bloem(t, 90, 780, 40, "blauw", "geel"); bloem(t, 1110, 790, 40, "deken", "geel"); bloem(t, 170, 860, 28, "geel", "choco"); bloem(t, 1010, 865, 26, "wolk", "geel"); vlinder(t, 100, 380, 1.1, "blauw", "geel"); vlinder(t, 1110, 370, 1.1, "deken", "oranje");
  });

  plaat("tuinkat", "Kat in de tuin", {
    lucht: "#c6ecfb", zon: "#ffd94e", wolk: "#f9fcff", hek: "#fdf5e4", heg: "#4fae5f", gras: "#a6db68", pad: "#eccb94", wit: "#fffdf8", zwart: "#59617a", oranje: "#fa9a43", roze: "#ff93ad", rood: "#e9504f", paars: "#9c7ae0", blauw: "#5aa9ec", steel: "#2f8a4c"
  }, function (t) {
    t.f("lucht", VEL); t.f("zon", circ(130, 120, 78)); t.f("wolk", wolk(430, 110, .9)); t.f("wolk", wolk(960, 140, 1));
    t.f("heg", blob([[-60, 420], [80, 330], [230, 370], [380, 310], [560, 370], [740, 310], [920, 370], [1090, 310], [1260, 400], [1260, 640], [-60, 640]]));
    t.f("hek", rect(-20, 440, 1240, 26)); t.f("hek", rect(-20, 550, 1240, 26)); for (var i = 0; i < 9; i++) { var X = 30 + i * 140; t.f("hek", poly([[X, 640], [X, 390], [X + 32, 350], [X + 64, 390], [X + 64, 640]])); }
    t.f("gras", grond([635, 620, 640, 625, 640, 620, 635])); t.f("pad", blob([[-60, 800], [300, 770], [700, 800], [1260, 760], [1260, 850], [700, 880], [300, 850], [-60, 880]]));
    // lapjeskat van opzij
    t.f("wit", blob([[330, 520], [250, 500], [195, 410], [215, 290], [180, 235], [215, 205], [262, 270], [250, 400], [290, 450], [370, 470]])); t.f("oranje", rect(150, 180, 130, 110), blob([[330, 520], [250, 500], [195, 410], [215, 290], [180, 235], [215, 205], [262, 270], [250, 400], [290, 450], [370, 470]]));
    t.f("zwart", rect(395, 600, 62, 190, 26)); t.f("wit", rect(700, 600, 62, 190, 26));
    var lijf = blob([[320, 500], [400, 440], [560, 455], [720, 440], [830, 480], [840, 590], [760, 670], [560, 655], [400, 680], [320, 610]]); t.f("wit", lijf); t.f("oranje", blob([[300, 420], [470, 420], [490, 540], [400, 600], [280, 560]]), lijf); t.f("zwart", blob([[570, 420], [720, 420], [700, 530], [610, 545]]), lijf); t.l(lijf);
    t.f("oranje", rect(335, 600, 66, 200, 28)); t.f("wit", rect(775, 600, 66, 200, 28)); [[368, 795], [426, 785], [731, 785], [808, 795]].forEach(function (p) { t.f("wit", ell(p[0] + 8, p[1], 42, 22)); });
    kop(t, 830, 400, 1.05, { v: "wit", b: "wit", s: "oranje", o: "roze", n: "roze", i: "blauw" }, "vlek"); t.f("rood", blob([[740, 500], [830, 530], [915, 500], [915, 526], [830, 558], [738, 526]])); t.f("zon", circ(830, 556, 21));
    [[80, 640, "rood"], [170, 700, "paars"], [560, 720, "roze"], [1010, 690, "blauw"], [1120, 640, "rood"]].forEach(function (b) { t.l("M" + b[0] + " " + b[1] + "V" + (b[1] + 80), 6); t.f("steel", blad(b[0], b[1] + 78, -.6, 0, 60, 30)); bloem(t, b[0], b[1], 34, b[2], "zon"); });
    vlinder(t, 1090, 320, 1.3, "paars", "roze"); vlinder(t, 560, 270, 1.1, "blauw", "zon"); t.f("paars", ell(230, 830, 40, 24)); t.f("steel", ell(1010, 815, 50, 26));
  });

  plaat("zeemeerkat", "Zeemeerkat", {
    licht: "#c9f3f7", zee: "#83d3ec", diep: "#4aa9dc", zand: "#f7dea0", koraal: "#ff8576", roze: "#ff9ec2", paars: "#9675de", lila: "#cdb2f6", mint: "#8fe5c6", turkoois: "#2fbdb4", groen: "#46a869", creme: "#fff2dc", bruin: "#b98458", geel: "#ffdb52", oranje: "#ff9f48", blauw: "#4b7fe0"
  }, function (t) {
    t.f("licht", VEL); t.f("zee", grond([150, 120, 165, 130, 160, 120, 150])); t.f("diep", grond([520, 480, 530, 490, 530, 480, 520])); t.f("zand", grond([800, 780, 810, 785, 805, 780, 800]));
    [[90, 330, "groen"], [150, 240, "turkoois"], [1110, 330, "groen"], [1050, 230, "turkoois"]].forEach(function (w) { var X = w[0], h = w[1]; t.f(w[2], blob([[X - 14, 820], [X - 36, 820 - h * .4], [X - 6, 820 - h * .7], [X, 820 - h], [X + 20, 820 - h * .68], [X - 2, 820 - h * .4], [X + 20, 820]])); });
    // staart
    t.f("roze", blob([[850, 720], [900, 640], [990, 610], [985, 690], [920, 745]])); t.f("lila", blob([[850, 740], [930, 760], [990, 830], [900, 835], [835, 790]]));
    var staart = blob([[485, 520], [475, 640], [530, 750], [660, 810], [800, 800], [890, 745], [850, 700], [770, 735], [710, 690], [705, 600], [715, 520]]);
    t.f("turkoois", staart); for (var r = 0; r < 6; r++) for (var i = 0; i < 6; i++) t.f(["mint", "turkoois", "paars"][(r + i) % 3], circ(490 + i * 62 + r % 2 * 31, 800 - r * 44, 36), staart); t.l(staart);
    t.f("creme", blob([[600, 390], [510, 420], [480, 500], [490, 560], [600, 585], [715, 560], [720, 500], [690, 420]]));
    t.f("licht", blob([[600, 430], [545, 460], [540, 530], [600, 570], [660, 530], [655, 460]])); [-2, -1, 0, 1, 2].forEach(function (i) { t.f(i % 2 ? "lila" : "koraal", circ(600 + i * 38, 452 - Math.abs(i) * 9, 17)); });
    t.f("creme", blob([[500, 440], [410, 470], [345, 410], [320, 430], [370, 520], [440, 540], [510, 510]])); t.f("creme", blob([[700, 440], [790, 470], [850, 400], [880, 420], [835, 520], [760, 545], [690, 510]]));
    t.f("geel", blob([[475, 555], [600, 590], [725, 555], [728, 588], [600, 622], [472, 588]]));
    kop(t, 600, 300, 1.12, { v: "creme", b: "licht", s: "bruin", o: "roze", n: "koraal", i: "turkoois" }, "vlek"); t.f("koraal", poly(ster(480, 200, 48, 24, 5, -.2))); t.f("geel", circ(480, 200, 14));
    t.f("geel", poly(ster(318, 400, 46, 22, 5, .1)));
    vis(t, 200, 260, 52, 1, "oranje", "geel"); vis(t, 1010, 280, 56, -1, "blauw", "paars"); vis(t, 260, 620, 44, 1, "koraal", "roze"); vis(t, 1040, 500, 42, -1, "geel", "oranje");
    [[380, 180, 20], [350, 120, 14], [830, 200, 20], [870, 145, 15], [905, 560, 16], [330, 330, 15]].forEach(function (b) { t.f("licht", circ(b[0], b[1], b[2])); });
    t.f("koraal", poly(ster(330, 850, 40, 19, 5, .2))); t.f("lila", blob([[210, 850], [220, 805], [262, 792], [304, 805], [312, 850], [260, 866]])); t.l("M260 862L240 802M260 862L282 802", 4); t.f("oranje", ell(1060, 860, 46, 22));
  });

  plaat("dakkat", "Kat op het dak", {
    nacht: "#2c3a86", avond: "#5563b8", maan: "#ffe88a", krater: "#f6cf5b", ster: "#fff3b0", stad: "#7d74c4", raam: "#ffc94a", dak: "#c9584f", pan: "#a5403f", steen: "#b98d74", grijs: "#8c95ad", kat: "#5a5570", streep: "#8d86a8", roze: "#ff93a8", groen: "#58ad74"
  }, function (t) {
    t.f("nacht", VEL); t.f("avond", grond([420, 380, 430, 390, 430, 380, 420])); t.f("maan", circ(600, 300, 245)); [[480, 200, 38], [720, 190, 28], [770, 340, 34], [440, 350, 26]].forEach(function (c) { t.f("krater", circ(c[0], c[1], c[2])); });
    [[80, 90, 30], [230, 180, 24], [160, 310, 20], [300, 60, 20], [930, 90, 28], [1080, 180, 26], [1140, 60, 20], [980, 290, 22]].forEach(function (s) { t.f("ster", poly(ster(s[0], s[1], s[2], s[2] * .5, 5, .2))); });
    [[-10, 440, 150], [140, 500, 130], [270, 430, 120], [810, 450, 130], [940, 510, 120], [1060, 420, 160]].forEach(function (g, j) { t.f("stad", rect(g[0], g[1], g[2], 420)); for (var i = 0; i < 4; i++) t.f((i + j) % 3 ? "raam" : "avond", rect(g[0] + 22 + i % 2 * (g[2] - 78), g[1] + 30 + (i / 2 | 0) * 75, 34, 44)); });
    var dak = poly([[-30, 960], [-30, 760], [300, 640], [900, 640], [1230, 760], [1230, 960]]); t.f("dak", dak); for (var r = 0; r < 3; r++) for (var i = 0; i < 11; i++) if ((r + i) % 2) t.f("pan", "M" + (i * 120 - 60 + r % 2 * 60) + " " + (690 + r * 82) + "h120v40a60 42 0 0 1 -120 0Z", dak); t.l(dak);
    t.f("pan", rect(270, 620, 660, 34, 14)); t.f("steen", rect(960, 540, 120, 180)); t.f("grijs", rect(945, 515, 150, 36, 6)); t.l("M960 600h120M960 655h120M1015 551v49M990 600v55M1050 600v55", 4); [[1020, 460, 34], [1060, 405, 26]].forEach(function (c) { t.f("grijs", circ(c[0], c[1], c[2])); });
    zit(t, 600, 270, .92, { v: "kat", b: "streep", s: "streep", o: "roze", n: "roze", i: "groen" }, "streep");
    vis(t, 215, 700, 48, 1, "groen", "grijs"); t.f("streep", ell(360, 610, 34, 22)); t.f("roze", circ(384, 594, 12)); oog(t, 384, 612, 4.5); t.l("M328 614q-34 -4 -44 22", 5);
  });

  plaat("superkat", "Superkat", {
    lucht: "#bfe6fb", zon: "#ffe066", straal: "#ffcf57", wolk: "#fafdff", stad: "#8fa3d8", donker: "#5f73b8", raam: "#fff1a8", cape: "#e8484f", voering: "#a82e48", pak: "#3f7fe0", geel: "#ffd23d", kat: "#ffa950", streep: "#dd7626", creme: "#fff3de", roze: "#ff9db0", groen: "#6ccb68", paars: "#7e5bc9"
  }, function (t) {
    t.f("lucht", VEL); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; t.f("straal", poly([[1040 + Math.cos(a - .16) * 95, 130 + Math.sin(a - .16) * 95], [1040 + Math.cos(a) * 165, 130 + Math.sin(a) * 165], [1040 + Math.cos(a + .16) * 95, 130 + Math.sin(a + .16) * 95]])); } t.f("zon", circ(1040, 130, 80)); t.f("wolk", wolk(140, 130, 1)); t.f("wolk", wolk(1050, 480, .9)); t.f("wolk", wolk(110, 560, .8));
    [[-10, 660, 170, "stad"], [160, 720, 130, "donker"], [290, 640, 150, "stad"], [440, 740, 140, "donker"], [580, 680, 150, "stad"], [730, 730, 130, "donker"], [860, 650, 160, "stad"], [1020, 710, 190, "donker"]].forEach(function (g) { t.f(g[3], rect(g[0], g[1], g[2], 280)); for (var j = 0; j < 6; j++) t.f("raam", rect(g[0] + 18 + j % 2 * (g[2] - 74), g[1] + 26 + (j / 2 | 0) * 70, 38, 40)); });
    // cape, staart, lijf schuin vliegend
    t.f("cape", blob([[610, 330], [440, 300], [250, 350], [90, 300], [130, 400], [90, 470], [230, 520], [400, 500], [560, 520]])); t.f("voering", blob([[600, 440], [440, 440], [270, 480], [230, 520], [400, 535], [560, 530]]));
    t.f("kat", blob([[330, 540], [240, 590], [180, 560], [150, 590], [210, 650], [300, 640], [370, 590]]));
    t.f("kat", blob([[420, 520], [330, 560], [290, 620], [330, 650], [420, 610], [480, 580]])); t.f("cape", blob([[330, 555], [270, 600], [280, 655], [330, 660], [375, 600]]));
    t.f("pak", blob([[700, 360], [560, 390], [420, 470], [385, 540], [430, 605], [560, 610], [690, 560], [770, 480]]));
    t.f("geel", blob([[455, 450], [420, 475], [470, 608], [512, 612]]));
    t.f("pak", blob([[790, 440], [880, 420], [980, 340], [1010, 380], [920, 480], [800, 520]])); t.f("cape", circ(1000, 350, 44)); t.f("pak", blob([[660, 540], [700, 630], [780, 650], [790, 600], [750, 530]])); t.f("cape", circ(795, 632, 38));
    t.f("geel", poly([[560, 430], [650, 440], [640, 520], [590, 560], [545, 500]])); t.f("cape", poly(ster(598, 490, 32, 15, 5)));
    kop(t, 730, 320, 1.1, { v: "kat", b: "creme", s: "streep", o: "roze", n: "roze", i: "groen" }, "streep");
    // masker
    var masker = blob([[730, 285], [650, 258], [592, 290], [612, 345], [670, 360], [730, 325], [790, 360], [848, 345], [868, 290], [810, 258]]); t.f("paars", masker); [-1, 1].forEach(function (z) { t.f("groen", ell(730 + z * 62, 308, 31, 32)); t.z(ell(730 + z * 60, 310, 15, 22)); t.w(ell(730 + z * 60 + 6, 300, 6, 7)); });
    t.f("cape", blob([[640, 420], [730, 445], [815, 420], [815, 450], [730, 478], [640, 450]]));
    [[300, 200, 34], [470, 120, 28], [900, 240, 24], [400, 235, 20]].forEach(function (s) { t.f("geel", poly(ster(s[0], s[1], s[2], s[2] * .48, 5, .15))); });
  });

  plaat("regenboogkat", "Regenboogkat", {
    nacht: "#2b2f73", indigo: "#4a48a8", rood: "#ec4a52", koraal: "#ff8370", oranje: "#ffa03c", geel: "#ffe052", limoen: "#c2e350", groen: "#57bd62", zee: "#249a86", mint: "#9debcb", turkoois: "#3bcaca", hemel: "#8fd3fa", blauw: "#3f86ea", kobalt: "#2b56c6", paars: "#8a57d6", lila: "#c8a8f7", roze: "#ff9dcb", fuchsia: "#de4499", creme: "#fff6e2", perzik: "#ffc9a3"
  }, function (t) {
    var K = ["rood", "oranje", "geel", "limoen", "groen", "turkoois", "blauw", "paars", "fuchsia"], i, X = 600, Y = 500;
    t.f("nacht", VEL); for (i = 0; i < 24; i++) t.f(i % 2 ? "indigo" : "nacht", poly([[X, Y], [X + Math.cos(i * Math.PI / 12) * 1100, Y + Math.sin(i * Math.PI / 12) * 1100], [X + Math.cos((i + 1) * Math.PI / 12) * 1100, Y + Math.sin((i + 1) * Math.PI / 12) * 1100]]));
    [[80, 90], [1120, 90], [90, 800], [1110, 800], [70, 440], [1130, 440]].forEach(function (p, j) { bloem(t, p[0], p[1], 42, K[(j * 2) % 9], K[(j * 2 + 3) % 9], 6); });
    [[230, 70], [970, 70], [190, 250], [1010, 250], [180, 640], [1020, 640], [260, 850], [940, 850]].forEach(function (p, j) { t.f(j % 2 ? "geel" : "creme", poly(ster(p[0], p[1], 32, 15, 5, .2))); });
    [-1, 1].forEach(function (z) { var S = function (p) { return p.map(function (q) { return [X + z * q[0], q[1]]; }); };
      t.f(z < 0 ? "fuchsia" : "kobalt", poly(S([[330, 440], [310, 50], [60, 230]]))); t.f(z < 0 ? "oranje" : "turkoois", poly(S([[296, 350], [284, 110], [112, 236]]))); t.f("geel", poly(S([[262, 300], [256, 175], [160, 240]]))); });
    var hoofd = blob([[600, 205], [400, 225], [270, 400], [280, 610], [420, 770], [600, 810], [780, 770], [920, 610], [930, 400], [800, 225]]); t.f("lila", hoofd);
    // vachtrijen rond het gezicht
    [[330, 26, 0], [262, 22, 3]].forEach(function (R, r) { for (i = 0; i < R[1]; i++) { var a = i * Math.PI * 2 / R[1] + r * .1; t.f(K[(i + R[2]) % 9], blad(X, 505, a, R[0] - 110, R[0] + 22, R[0] * .3), hoofd); } }); t.l(hoofd, 7);
    t.f("creme", blob([[600, 290], [480, 300], [390, 390], [385, 520], [450, 640], [600, 690], [750, 640], [815, 520], [810, 390], [720, 300]]));
    // voorhoofd
    t.f("paars", blad(600, 420, -Math.PI / 2, 0, 190, 84)); t.f("roze", blad(600, 410, -Math.PI / 2, 20, 140, 42)); t.f("blauw", blad(600, 425, -2.15, 10, 150, 60)); t.f("turkoois", blad(600, 425, -.99, 10, 150, 60)); t.f("rood", circ(600, 418, 26));
    [-1, 1].forEach(function (z) { t.f(z < 0 ? "mint" : "perzik", ell(X + z * 108, 465, 78, 68)); t.f("limoen", ell(X + z * 104, 465, 50, 52)); t.z(ell(X + z * 102, 467, 24, 38)); t.w(ell(X + z * 102 + 9, 450, 9, 11)); [0, 1, 2].forEach(function (j) { t.f(["koraal", "hemel", "groen"][j], circ(X + z * (188 - j * 22), 540 + j * 32, 15)); }); });
    t.f("hemel", blob([[600, 545], [530, 550], [490, 600], [520, 650], [600, 665], [680, 650], [710, 600], [670, 550]])); t.f("fuchsia", blob([[564, 545], [600, 538], [636, 545], [600, 588]])); t.l("M600 588v18M545 606q27 34 55 0q28 34 55 0", 6); t.f("koraal", "M578 622q22 12 44 0v18a22 20 0 0 1 -44 0Z");
    t.l("M480 590L300 560M480 612L300 625M720 590L900 560M720 612L900 625", 5);
    t.f("zee", blob([[430, 760], [600, 805], [770, 760], [775, 810], [600, 860], [425, 810]])); for (i = -2; i <= 2; i++) if (i) t.f(K[i + 3], circ(X + i * 72, 826 - Math.abs(i) * 11, 15)); t.f("geel", circ(600, 845, 33)); t.f("rood", circ(600, 850, 12));
  });

  plaat("kattencafe", "Kattencafé", {
    muur: "#ffe8d2", tegel: "#f7c9a3", hout: "#b67a4b", donker: "#865434", blad: "#e8b57d", glas: "#cfeefa", rood: "#e84c50", koraal: "#ff8b7a", geel: "#ffdc50", groen: "#58b568", mint: "#a5e6cc", blauw: "#4a8fe2", hemel: "#9ed4fa", paars: "#8d63cf", lila: "#cbb0f4", roze: "#ffa3bd", wit: "#fdfbf6", oranje: "#ffa04a", streep: "#d8742a", grijs: "#abb5c9", leisteen: "#6f7a93", creme: "#f8e3bd", choco: "#5f3f31", turkoois: "#35bcb8"
  }, function (t) {
    var i, n = { o: "roze", n: "roze" }; t.f("muur", VEL); for (i = 0; i < 12; i++) t.f(i % 2 ? "tegel" : "wit", rect(i * 100, 400, 100, 100));
    for (i = 0; i < 10; i++) t.f(["rood", "wit", "turkoois", "geel"][i % 4], "M" + i * 120 + " -10h120v66a60 44 0 0 1 -120 0Z");
    // plank met kopjes en potten
    t.f("hout", rect(60, 290, 440, 24)); [["blauw", 110], ["geel", 200], ["paars", 290]].forEach(function (k) { t.l("M" + (k[1] + 30) + " 240q34 0 28 22t-32 16", 7); t.f(k[0], "M" + (k[1] - 34) + " 225h68v40q0 25 -25 25h-18q-25 0 -25 -25Z"); });
    t.f("groen", blad(420, 235, -2.1, 0, 85, 40)); t.f("mint", blad(424, 235, -1.57, 0, 100, 40)); t.f("groen", blad(428, 235, -1.0, 0, 85, 40)); t.f("koraal", poly([[382, 230], [466, 230], [454, 290], [394, 290]]));
    t.f("donker", rect(650, 130, 480, 230, 8)); t.f("leisteen", rect(672, 152, 436, 186)); t.f("wit", blob([[735, 265], [700, 225], [706, 198], [728, 196], [735, 210], [742, 196], [764, 198], [770, 225]])); vis(t, 900, 220, 52, 1, "hemel", "blauw"); t.f("geel", poly(ster(1030, 225, 40, 18, 5))); t.l("M700 300h360", 4);
    // vloer en toonbank
    t.f("blad", rect(-20, 500, 1240, 38)); t.f("hout", rect(-20, 538, 1240, 402)); for (i = 0; i < 6; i++) t.f(i % 2 ? "creme" : "mint", rect(20 + i * 200, 565, 160, 90, 10));
    // drie katten achter de toonbank
    [[190, 408, .72, { v: "oranje", b: "wit", s: "streep", i: "groen" }, "streep"], [600, 402, .78, { v: "wit", b: "creme", s: "grijs", i: "hemel" }, "vlek"], [1010, 408, .72, { v: "grijs", b: "wit", s: "leisteen", i: "geel" }, "streep"]].forEach(function (k) { var x = k[0]; k[3].o = n.o; k[3].n = n.n; t.f(k[3].v, blob([[x - 90, 530], [x - 72, 460], [x, 440], [x + 72, 460], [x + 90, 530]])); kop(t, x, k[1], k[2], k[3], k[4]); t.f(k[3].v, ell(x - 48, 510, 32, 20)); t.f(k[3].v, ell(x + 48, 510, 32, 20)); });
    // taart en gebak op de toonbank
    t.f("wit", ell(395, 505, 90, 13)); t.f("choco", rect(335, 440, 120, 62, 8)); t.f("roze", rect(335, 415, 120, 36, 10)); t.f("rood", circ(395, 402, 15));
    t.f("wit", ell(805, 505, 90, 13)); [-46, 0, 46].forEach(function (d, j) { t.f(["koraal", "lila", "mint"][j], circ(805 + d, 474, 26)); t.z(circ(805 + d, 474, 6)); });
    // tafeltjes met klanten
    [[230, "lila", "paars", { v: "choco", b: "creme", s: "choco", i: "geel" }], [970, "hemel", "blauw", { v: "creme", b: "wit", s: "blad", i: "turkoois" }]].forEach(function (q, j) {
      var x = q[0], z = j ? -1 : 1; q[3].o = n.o; q[3].n = n.n; t.f(q[2], rect(x - 95, 690, 190, 200, 40)); t.f(q[3].v, blob([[x - 74, 890], [x - 70, 800], [x, 770], [x + 70, 800], [x + 74, 890]])); kop(t, x, 735, .7, q[3], j ? "vlek" : "");
      t.f(q[1], ell(x + z * 60, 868, 215, 30));
    });
    [[395, "rood"], [120, "turkoois"], [805, "groen"], [1080, "geel"]].forEach(function (k) { t.f("wit", ell(k[0], 862, 52, 11)); t.f(k[1], "M" + (k[0] - 34) + " 800h68v30q0 28 -26 28h-16q-26 0 -26 -28Z"); t.f("choco", ell(k[0], 801, 34, 10.5)); });
    t.f("glas", poly([[545, 690], [655, 690], [636, 870], [564, 870]])); t.f("roze", poly([[552, 750], [648, 750], [636, 870], [564, 870]])); t.f("wit", circ(575, 690, 30)); t.f("lila", circ(622, 688, 30)); t.f("rood", circ(600, 648, 17)); t.f("blad", ell(600, 878, 68, 14));
  });
})();

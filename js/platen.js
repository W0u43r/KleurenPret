/*
 * De getekende kleurplaten. Elke plaat is een stapel vormen op een vel van 1200 x 900.
 * Latere vormen liggen bovenop eerdere. Alles wat zichtbaar blijft wordt een vlak met een nummer.
 *   t.f(kleur, pad, clip)  gekleurd vlak met een zwarte omlijning (clip: alleen binnen dat pad)
 *   t.l(pad, dikte)        losse lijn
 *   t.z(pad)               zwart ingevuld (pupillen)
 *   t.w(pad)               wit glimlichtje
 */
(function () {
  "use strict";
  var r1 = function (n) { return Math.round(n * 10) / 10; };

  // ── padhulpjes ──
  function ell(x, y, rx, ry) {
    return "M" + (x - rx) + " " + y + "a" + rx + " " + ry + " 0 1 0 " + 2 * rx + " 0a" + rx + " " + ry + " 0 1 0 " + -2 * rx + " 0Z";
  }
  function circ(x, y, r) { return ell(x, y, r, r); }
  function rect(x, y, w, h, r) {
    r = r || 0;
    return "M" + (x + r) + " " + y + "h" + (w - 2 * r) + "q" + r + " 0 " + r + " " + r + "v" + (h - 2 * r) + "q0 " + r + " " + -r + " " + r +
      "h" + -(w - 2 * r) + "q" + -r + " 0 " + -r + " " + -r + "v" + -(h - 2 * r) + "q0 " + -r + " " + r + " " + -r + "Z";
  }
  function poly(p) { return "M" + p.map(function (q) { return r1(q[0]) + " " + r1(q[1]); }).join("L") + "Z"; }
  function spline(p, dicht) {
    var n = p.length, d = "M" + r1(p[0][0]) + " " + r1(p[0][1]);
    var at = function (i) { return dicht ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]; };
    for (var i = 0; i < (dicht ? n : n - 1); i++) {
      var a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2);
      d += "C" + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(r1).join(" ");
    }
    return d + (dicht ? "Z" : "");
  }
  function blob(p) { return spline(p, true); }
  function lijn(p) { return spline(p, false); }
  function grond(p) { // golvende lijn over de hele breedte, dicht tot de onderrand
    return spline([[-60, p[0]]].concat(p.map(function (y, i) { return [i * 1200 / (p.length - 1), y]; }), [[1260, p[p.length - 1]]]), false) + "L1260 960L-60 960Z";
  }
  function ster(x, y, R, r, n, draai) {
    var p = [];
    for (var i = 0; i < 2 * n; i++) {
      var a = (draai || 0) - Math.PI / 2 + i * Math.PI / n, s = i % 2 ? r : R;
      p.push([x + Math.cos(a) * s, y + Math.sin(a) * s]);
    }
    return p;
  }
  function spiegel(p, cx) { return p.map(function (q) { return [2 * cx - q[0], q[1]]; }); }
  function schuif(p, dx, dy, s) { return p.map(function (q) { return [q[0] * (s || 1) + dx, q[1] * (s || 1) + dy]; }); }
  function wolk(x, y, s) {
    return blob(schuif([[-95, 30], [-105, -5], [-65, -28], [-35, -62], [15, -62], [42, -34], [85, -32], [108, 5], [90, 32], [0, 36]], x, y, s));
  }
  function bloem(t, x, y, r, kleur, hart, n) {
    n = n || 5;
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / n;
      t.f(kleur, circ(r1(x + Math.cos(a) * r), r1(y + Math.sin(a) * r), r1(r * (n > 5 ? .56 : .64))));
    }
    t.f(hart, circ(x, y, r * .58));
  }
  function oog(t, x, y, r) { t.z(circ(x, y, r)); t.w(circ(x + r * .3, y - r * .35, r * .33)); }
  var VEL = rect(-20, -20, 1240, 940);

  var platen = [];
  function plaat(id, naam, kleuren, teken) {
    var vormen = [], t = {
      f: function (k, d, clip) { vormen.push({ s: "f", k: Object.keys(kleuren).indexOf(k), d: d, clip: clip }); },
      l: function (d, b, clip) { vormen.push({ s: "l", d: d, b: b || 5, clip: clip }); },
      z: function (d) { vormen.push({ s: "z", d: d }); },
      w: function (d) { vormen.push({ s: "w", d: d }); }
    };
    teken(t);
    platen.push({ id: id, naam: naam, kleuren: Object.keys(kleuren).map(function (k) { return kleuren[k]; }), vormen: vormen });
  }

  // ── 1. Vis ──
  plaat("vis", "Vis", {
    oranje: "#ff8a1f", creme: "#fff1c2", licht: "#bdeaf7", blauw: "#6cc7ea", diep: "#3a9bd1",
    zand: "#f6d58b", groen: "#3fae5a", limoen: "#a5d63f", roze: "#ff7fa8", rood: "#e8453c"
  }, function (t) {
    t.f("licht", VEL);
    t.f("blauw", grond([210, 170, 230, 180, 225, 165, 205]));
    t.f("diep", grond([560, 600, 540, 590, 610, 550, 580]));
    var wier = [[0, 0], [-26, -80], [10, -160], [-20, -240], [18, -330], [44, -240], [26, -160], [54, -80], [44, 0]];
    t.f("groen", blob(schuif(wier, 60, 850, 1.25)));
    t.f("limoen", blob(schuif(wier, 150, 860, .85)));
    t.f("groen", blob(schuif(wier, 1110, 850, 1)));
    // koraal
    t.f("roze", blob([[930, 860], [925, 740], [860, 690], [850, 610], [890, 610], [905, 660], [940, 670], [945, 570], [985, 560], [992, 660], [1030, 640], [1040, 580], [1078, 590], [1070, 680], [1005, 740], [1000, 860]]));
    t.f("zand", grond([800, 770, 800, 820, 790, 800, 780]));
    t.f("rood", blob(ster(330, 835, 62, 30, 5, .2)));
    t.l(circ(318, 826, 3), 6); t.l(circ(340, 828, 3), 6); t.l(lijn([[316, 842], [328, 850], [342, 843]]), 4);
    t.f("creme", blob([[640, 860], [610, 815], [640, 775], [690, 770], [735, 795], [745, 840], [715, 862]]));
    t.l("M680 860L648 792M680 860L690 776M680 860L728 800", 4);
    // grote vis
    t.f("rood", blob([[830, 420], [930, 300], [1025, 270], [1000, 420], [1030, 570], [930, 540]]));
    t.f("rood", blob([[450, 300], [520, 175], [650, 165], [770, 215], [790, 320], [620, 330]]));
    t.f("rood", blob([[560, 560], [590, 680], [680, 700], [710, 560]]));
    var lijf = ell(600, 420, 275, 185);
    t.f("oranje", lijf);
    t.f("creme", blob([[490, 210], [540, 330], [530, 450], [490, 640], [590, 640], [625, 450], [625, 330], [590, 210]]), lijf);
    t.f("creme", blob([[730, 210], [765, 340], [755, 470], [720, 620], [790, 620], [830, 450], [830, 340], [800, 210]]), lijf);
    t.l(lijf);
    t.f("rood", blob([[600, 420], [690, 395], [735, 440], [700, 500], [630, 490]]));
    t.l("M640 440L695 432M645 460L692 466", 4);
    t.f("roze", ell(420, 485, 34, 24));
    t.f("licht", circ(430, 370, 52)); oog(t, 422, 374, 27);
    t.l(lijn([[338, 455], [362, 478], [392, 470]]), 6);
    // kleine visjes en bellen
    function visje(x, y, s, a, b) {
      t.f(b, blob(schuif([[50, 0], [105, -45], [95, 0], [105, 45]], x, y, s)));
      t.f(a, ell(x, y, 75 * s, 46 * s)); oog(t, x - 38 * s, y - 8 * s, 10 * s);
      t.l("M" + (x + 2 * s) + " " + (y - 40 * s) + "q" + 24 * s + " " + 40 * s + " 0 " + 80 * s, 4);
    }
    visje(1010, 120, 1, "limoen", "groen"); visje(190, 480, .9, "roze", "rood");
    t.f("licht", circ(270, 330, 34)); t.f("licht", circ(210, 245, 24)); t.f("licht", circ(300, 215, 18));
    t.f("licht", circ(1090, 440, 28)); t.f("licht", circ(1130, 360, 19));
  });

  // ── 2. Raket ──
  plaat("raket", "Raket", {
    nacht: "#4353b3", paars: "#8f6fd6", geel: "#ffd43b", oranje: "#ff922b", rood: "#ef4444",
    wit: "#e9eef7", grijs: "#b4bdcc", lichtblauw: "#8fdcf5", groen: "#52c46b", roze: "#ff9ec4"
  }, function (t) {
    t.f("nacht", VEL);
    t.f("paars", blob([[-60, 330], [130, 250], [330, 330], [470, 270], [700, 340], [880, 260], [1050, 330], [1260, 240], [1260, 470], [1040, 540], [860, 470], [690, 560], [480, 500], [290, 570], [120, 480], [-60, 560]]));
    // planeet met ring
    t.f("oranje", circ(990, 200, 100));
    t.f("geel", blob([[870, 160], [990, 185], [1110, 150], [1110, 200], [990, 235], [870, 210]]), circ(990, 200, 100));
    t.l(circ(990, 200, 100));
    t.f("roze", blob([[893, 222], [810, 262], [860, 290], [1000, 268], [1130, 210], [1160, 160], [1087, 172], [1100, 192], [1000, 232], [900, 246]]));
    // aarde
    t.f("lichtblauw", circ(205, 200, 105));
    t.f("groen", blob([[120, 130], [190, 90], [235, 130], [200, 180], [170, 220], [110, 200]]), circ(205, 200, 105));
    t.f("groen", blob([[230, 210], [290, 180], [320, 230], [270, 290], [225, 270]]), circ(205, 200, 105));
    t.l(circ(205, 200, 105));
    // maan
    t.f("grijs", circ(190, 900, 290));
    t.f("wit", ell(130, 735, 62, 40)); t.f("wit", ell(290, 800, 50, 34)); t.f("wit", ell(110, 850, 40, 26));
    // sterren
    [[420, 90, 42], [760, 90, 34], [1080, 420, 40], [330, 430, 36], [930, 640, 38], [70, 410, 26], [1130, 620, 28]].forEach(function (s, i) {
      t.f("geel", poly(ster(s[0], s[1], s[2], s[2] * .48, 5, i * .3)));
    });
    // vuur en rook
    t.f("oranje", blob([[520, 640], [490, 730], [540, 760], [560, 830], [600, 790], [640, 830], [660, 760], [710, 730], [680, 640]]));
    t.f("geel", blob([[555, 650], [545, 710], [600, 765], [655, 710], [645, 650]]));
    t.f("wit", wolk(480, 860, 1.05)); t.f("wit", wolk(735, 860, 1.05)); t.f("grijs", wolk(605, 895, .95));
    // raket
    t.f("oranje", blob([[500, 430], [410, 510], [385, 670], [450, 630], [530, 610]]));
    t.f("oranje", blob([[700, 430], [790, 510], [815, 670], [750, 630], [670, 610]]));
    var romp = "M600 60C700 140 740 290 725 440C718 530 700 600 675 640L525 640C500 600 482 530 475 440C460 290 500 140 600 60Z";
    t.f("wit", romp);
    t.f("rood", "M400 0H800V205Q600 250 400 205Z", romp);
    t.f("rood", "M400 560Q600 600 800 560V660H400Z", romp);
    t.l(romp);
    t.f("geel", circ(600, 350, 88));
    t.f("lichtblauw", circ(600, 350, 64));
    t.f("groen", blob([[560, 405], [552, 355], [575, 322], [600, 316], [625, 322], [648, 355], [640, 405], [600, 413]]));
    oog(t, 584, 354, 10); oog(t, 616, 354, 10); t.l(lijn([[585, 380], [600, 388], [615, 380]]), 4);
    t.f("rood", blob([[600, 480], [622, 540], [618, 650], [600, 680], [582, 650], [578, 540]]));
  });

  // ── 3. Dino ──
  plaat("dino", "Dino", {
    groen: "#55b947", lime: "#c5e86c", donker: "#2f8f4e", oranje: "#ff9130", geel: "#ffd84a",
    lucht: "#a9e1fa", wit: "#eef6fb", bruin: "#a9744f", rood: "#ef4b3f", gras: "#8ccf5a", zand: "#f3d9a0"
  }, function (t) {
    t.f("lucht", VEL);
    // zon
    t.f("oranje", poly(ster(150, 140, 135, 92, 12)));
    t.f("geel", circ(150, 140, 78));
    // vulkaan
    t.f("bruin", blob([[330, 640], [420, 480], [490, 300], [540, 262], [650, 262], [700, 300], [780, 480], [880, 640]]));
    t.f("rood", blob([[498, 290], [540, 255], [650, 255], [692, 290], [690, 360], [655, 340], [640, 420], [600, 350], [560, 390], [535, 340], [505, 355]]));
    t.f("wit", wolk(600, 180, 1.1)); t.f("wit", wolk(660, 85, .8));
    t.f("wit", wolk(1080, 110, .85)); t.f("wit", wolk(330, 300, .7));
    t.f("donker", grond([590, 540, 600, 560, 610, 540, 570]));
    t.f("gras", grond([690, 670, 700, 720, 690, 670, 690]));
    // palm
    t.f("bruin", blob([[1050, 740], [1075, 600], [1060, 440], [1095, 435], [1115, 600], [1110, 740]]));
    t.l("M1070 510L1104 505M1074 580L1112 575M1070 650L1112 648", 4);
    t.f("donker", blob([[1075, 440], [1010, 370], [930, 400], [900, 470], [980, 440]]));
    t.f("groen", blob([[1075, 440], [1140, 370], [1210, 400], [1240, 470], [1160, 440]]));
    t.f("groen", blob([[1075, 440], [1010, 470], [975, 560], [1050, 520]]));
    t.f("donker", blob([[1080, 440], [1150, 470], [1180, 560], [1105, 520]]));
    t.f("groen", blob([[1078, 440], [1035, 350], [1080, 270], [1120, 350]]));
    // stekels achter de rug
    [[705, 262, -1.2], [688, 350, -1.1], [630, 418, -.55], [545, 440, -.25], [455, 470, -.45], [375, 535, -.65], [300, 605, -.6]].forEach(function (s) {
      var c = Math.cos(s[2]), z = Math.sin(s[2]);
      t.f("oranje", blob([[-44, 30], [-22, -20], [0, -58], [22, -20], [44, 30]].map(function (q) { return [s[0] + q[0] * c - q[1] * z, s[1] + q[0] * z + q[1] * c]; })));
    });
    t.f("donker", rect(455, 640, 85, 175, 30)); t.f("donker", rect(690, 640, 85, 175, 30));
    var lijf = blob([[745, 190], [820, 150], [905, 165], [965, 205], [970, 260], [910, 295], [850, 310], [835, 400], [830, 520], [815, 630], [740, 710], [600, 725], [470, 715], [370, 690], [240, 715], [110, 670], [230, 645], [330, 580], [430, 495], [560, 450], [660, 430], [715, 350], [720, 260]]);
    t.f("groen", lijf);
    t.f("lime", blob([[880, 300], [810, 330], [790, 430], [775, 540], [700, 630], [560, 660], [440, 690], [560, 780], [780, 760], [880, 560]]), lijf);
    t.l(lijf);
    t.f("groen", rect(385, 640, 95, 190, 34)); t.f("groen", rect(610, 650, 95, 185, 34));
    t.l("M405 812v18M432 814v18M458 812v18M630 818v18M657 820v18M684 818v18", 4);
    t.f("donker", ell(500, 545, 42, 30)); t.f("donker", ell(610, 520, 34, 26)); t.f("donker", ell(570, 595, 26, 20)); t.f("donker", ell(405, 610, 27, 20));
    oog(t, 850, 208, 17); t.l(lijn([[868, 262], [915, 262], [952, 240]]), 5); t.l(circ(940, 205, 3), 5);
    t.f("rood", ell(828, 252, 22, 15));
    // nest met ei
    t.f("geel", ell(990, 740, 62, 82));
    t.f("oranje", ell(970, 705, 17, 14)); t.f("oranje", ell(1015, 745, 18, 15));
    t.f("zand", blob([[870, 800], [920, 775], [990, 785], [1060, 772], [1115, 800], [1080, 855], [990, 868], [905, 855]]));
    t.l("M900 815L960 840M950 800L1040 835M1080 805L1010 845", 4);
    bloem(t, 110, 810, 32, "wit", "geel"); bloem(t, 260, 830, 28, "rood", "geel");
  });

  // ── 4. Vlinder ──
  plaat("vlinder", "Vlinder", {
    paars: "#9b6ee0", roze: "#ff86b5", geel: "#ffd84a", oranje: "#ff9a3c", blauw: "#5fb8ee",
    lucht: "#d2f0fb", gras: "#8ed05c", groen: "#3fa757", bruin: "#8d5f43", rood: "#ee4f4f"
  }, function (t) {
    t.f("lucht", VEL);
    t.f("geel", circ(1090, 110, 85));
    t.f("gras", grond([650, 610, 640, 690, 640, 600, 640]));
    t.f("groen", grond([790, 760, 800, 820, 800, 760, 790]));
    // bloemen
    [[120, 640, "rood", 46], [330, 760, "geel", 40], [1080, 640, "oranje", 46], [880, 770, "roze", 40]].forEach(function (b) {
      t.l(lijn([[b[0], b[1]], [b[0] + 8, b[1] + 100], [b[0], 920]]), 9);
      t.f("gras", blob([[b[0] + 6, 860], [b[0] + 35, 815], [b[0] + 85, 805], [b[0] + 60, 850]]));
      bloem(t, b[0], b[1], b[3], b[2], b[2] === "geel" ? "oranje" : "geel", 6);
    });
    var boven = [[605, 420], [670, 260], [790, 130], [920, 90], [1000, 170], [985, 320], [880, 420], [740, 465]];
    var onder = [[610, 450], [740, 475], [870, 500], [925, 590], [880, 700], [780, 720], [690, 640], [625, 540]];
    [0, 1].forEach(function (s) {
      var m = function (p) { return s ? spiegel(p, 600) : p; };
      var b = blob(m(boven)), o = blob(m(onder)), c = function (x, y, r) { return circ(s ? 1200 - x : x, y, r); };
      t.f("roze", o); t.f("paars", b);
      t.f("blauw", blob(m([[655, 400], [705, 285], [800, 190], [885, 170], [915, 230], [870, 330], [770, 400]])));
      t.f("geel", blob(m([[690, 380], [730, 300], [795, 250], [830, 290], [780, 355]])));
      t.f("oranje", c(945, 145, 24)); t.f("oranje", c(958, 215, 20)); t.f("oranje", c(940, 280, 19));
      t.f("oranje", blob(m([[665, 500], [760, 520], [830, 560], [825, 640], [760, 650], [700, 590]])));
      t.f("geel", c(765, 583, 32));
      t.f("paars", c(878, 610, 21)); t.f("paars", c(838, 678, 19));
    });
    t.l(lijn([[590, 300], [560, 210], [500, 160]]), 6); t.l(lijn([[610, 300], [640, 210], [700, 160]]), 6);
    t.f("rood", circ(498, 155, 19)); t.f("rood", circ(702, 155, 19));
    var lijf = blob([[600, 350], [640, 400], [640, 500], [620, 620], [600, 680], [580, 620], [560, 500], [560, 400]]);
    t.f("bruin", lijf);
    t.f("geel", rect(540, 435, 120, 46), lijf); t.f("geel", rect(540, 530, 120, 42), lijf); t.l(lijf);
    t.f("bruin", circ(600, 335, 56));
    oog(t, 580, 328, 11); oog(t, 620, 328, 11); t.l(lijn([[582, 354], [600, 364], [618, 354]]), 5);
  });

  // ── 5. Kasteel ──
  plaat("kasteel", "Kasteel", {
    rood: "#f0524d", oranje: "#ff9d42", geel: "#ffdb4d", groen: "#6cc561", blauw: "#4d9fe6",
    paars: "#9a74dd", lucht: "#c8ecfb", wit: "#f4f1fb", steen: "#d9cfe0", bruin: "#a06d48", roze: "#ff9cc2"
  }, function (t) {
    t.f("lucht", VEL);
    ["rood", "oranje", "geel", "groen", "blauw", "paars"].forEach(function (k, i) { t.f(k, circ(600, 660, 590 - i * 52)); });
    t.f("lucht", circ(600, 660, 590 - 6 * 52));
    t.f("groen", grond([660, 620, 680, 690, 680, 610, 660]));
    t.f("wit", wolk(110, 560, 1.15)); t.f("wit", wolk(1095, 560, 1.15));
    t.f("wit", wolk(110, 90, .8)); t.f("wit", wolk(1090, 100, .8));
    function toren(x, y, b, h, dak, vlag) {
      t.l("M" + (x + b / 2) + " " + (y - b * 1.15) + "v-70", 6);
      t.f(vlag, poly([[x + b / 2, y - b * 1.15 - 70], [x + b / 2 + 66, y - b * 1.15 - 48], [x + b / 2, y - b * 1.15 - 24]]));
      t.f("steen", rect(x, y, b, h));
      t.f(dak, poly([[x - 22, y + 6], [x + b / 2, y - b * 1.15], [x + b + 22, y + 6]]));
      t.f("geel", "M" + (x + b / 2 - 22) + " " + (y + 110) + "v-38a22 22 0 0 1 44 0v38Z");
    }
    toren(530, 270, 140, 300, "paars", "geel");
    toren(330, 400, 130, 380, "roze", "blauw");
    toren(740, 400, 130, 380, "roze", "blauw");
    t.f("wit", poly([[440, 790], [440, 480], [500, 480], [500, 515], [540, 515], [540, 480], [660, 480], [660, 515], [700, 515], [700, 480], [760, 480], [760, 790]]));
    t.l("M345 580h40v22M455 555h38v22M705 640h42v22M455 700h36M815 570h42M770 690h40v22M345 700h42v22M712 560h30", 4);
    t.f("blauw", circ(600, 570, 38)); t.l("M600 532v76M562 570h76", 4);
    t.f("bruin", "M525 800V705a75 75 0 0 1 150 0V800Z");
    t.l("M562 798V642M600 798V632M638 798V642", 4); t.z(circ(652, 730, 7));
    t.f("oranje", blob([[520, 795], [680, 795], [730, 850], [800, 940], [400, 940], [470, 850]]));
    function boom(x, y, s) {
      t.f("bruin", rect(x - 14 * s, y - 20, 28 * s, 90 * s, 4));
      t.f("groen", blob(schuif([[-70, 20], [-80, -40], [-40, -100], [20, -110], [72, -60], [74, 5], [30, 40], [-30, 42]], x, y - 30, s)));
      [[-30, -50], [28, -62], [2, -5]].forEach(function (a) { t.f("rood", circ(x + a[0] * s, y - 30 + a[1] * s, 15 * s)); });
    }
    boom(170, 760, 1.15); boom(1030, 760, 1.15);
    bloem(t, 330, 855, 26, "roze", "geel"); bloem(t, 880, 855, 26, "paars", "geel");
    bloem(t, 60, 860, 24, "wit", "oranje"); bloem(t, 1145, 860, 24, "wit", "oranje");
  });

  // ── 6. Uil ──
  plaat("uil", "Uil", {
    nacht: "#5566bd", schemer: "#8c93df", geel: "#ffe066", bruin: "#a8724a", licht: "#e8bf8d",
    creme: "#fff0d2", oranje: "#ff9a3d", groen: "#4fae5c", lime: "#a9d958", roze: "#ff9bb3", hout: "#7d5540"
  }, function (t) {
    t.f("nacht", VEL);
    t.f("schemer", grond([500, 440, 520, 470, 530, 440, 490]));
    t.f("geel", circ(930, 220, 160));
    t.f("creme", circ(880, 170, 32)); t.f("creme", circ(985, 260, 42)); t.f("creme", circ(1000, 140, 22));
    [[120, 120, 42], [310, 220, 30], [90, 350, 28], [420, 80, 28], [660, 70, 32], [1130, 60, 30], [1130, 430, 34], [250, 420, 24]].forEach(function (s, i) {
      t.f("geel", poly(ster(s[0], s[1], s[2], s[2] * .5, 5, i * .4)));
    });
    t.f("groen", grond([720, 680, 740, 760, 740, 670, 700]));
    t.f("lime", grond([830, 850, 820, 840, 850, 820, 840]));
    // tak met bladeren
    t.f("hout", blob([[-60, 640], [200, 680], [500, 700], [800, 690], [1040, 640], [1130, 590], [1150, 620], [1080, 690], [860, 755], [500, 770], [180, 760], [-60, 740]]));
    t.l(lijn([[40, 700], [160, 715], [260, 712]]), 4); t.l(lijn([[820, 720], [920, 700], [990, 680]]), 4);
    function blad(x, y, h, s, k) {
      var c = Math.cos(h), z = Math.sin(h), d = function (p) { return p.map(function (q) { return [x + (q[0] * c - q[1] * z) * s, y + (q[0] * z + q[1] * c) * s]; }); };
      t.f(k, blob(d([[0, 0], [30, -34], [80, -36], [125, 0], [80, 36], [30, 34]]))); t.l(lijn(d([[4, 0], [60, 3], [104, 0]])), 4);
    }
    blad(150, 675, -1.1, 1, "lime"); blad(110, 670, -2.1, .9, "groen"); blad(1090, 630, -.9, .85, "lime"); blad(1000, 660, -1.9, .85, "groen");
    blad(230, 765, 1.0, .85, "lime"); blad(980, 720, 1.1, .8, "lime");
    // uil
    t.f("bruin", blob([[425, 250], [385, 130], [480, 165], [600, 180], [720, 165], [815, 130], [775, 250], [800, 400], [790, 560], [710, 680], [600, 705], [490, 680], [410, 560], [400, 400]]));
    var buik = blob([[600, 390], [710, 430], [735, 540], [690, 650], [600, 685], [510, 650], [465, 540], [490, 430]]);
    t.f("creme", buik);
    for (var rij = 3; rij >= 0; rij--) for (var i = 0; i < 5; i++) {
      var x = 600 + (i - 2) * 76 + (rij % 2 ? 38 : 0), y = 440 + rij * 62;
      t.f((rij + i) % 2 ? "licht" : "creme", "M" + (x - 38) + " " + (y - 50) + "V" + y + "a38 40 0 0 0 76 0V" + (y - 50) + "Z", buik);
    }
    t.l(buik);
    t.f("licht", blob([[425, 370], [470, 430], [480, 540], [440, 640], [385, 560], [375, 450]]));
    t.f("licht", blob([[775, 370], [730, 430], [720, 540], [760, 640], [815, 560], [825, 450]]));
    t.l("M405 480q22 24 44 0M412 535q20 24 42 0M751 480q22 24 44 0M746 535q22 24 42 0", 4);
    t.f("licht", circ(510, 310, 100)); t.f("licht", circ(690, 310, 100));
    t.f("geel", circ(515, 312, 66)); t.f("geel", circ(685, 312, 66));
    oog(t, 522, 314, 36); oog(t, 678, 314, 36);
    t.f("oranje", blob([[600, 325], [635, 352], [600, 412], [565, 352]]));
    t.f("roze", ell(478, 402, 28, 19)); t.f("roze", ell(722, 402, 28, 19));
    [520, 640].forEach(function (x) { [0, 1, 2].forEach(function (i) { t.f("oranje", rect(x - 18 + i * 32, 672, 32, 58, 15)); }); });
  });

  // ── Draak ──
  plaat("draak", "Draak", {
    rood: "#ee5b4f", donker: "#b83a4b", geel: "#ffe07a", oranje: "#ff9d3b", lucht: "#bfe8fa", wit: "#f1f6fb",
    gras: "#8fd162", groen: "#46a35a", steen: "#c9c3d6", paars: "#9474d8", blauw: "#4fa7e8"
  }, function (t) {
    t.f("lucht", VEL);
    t.f("wit", wolk(200, 130, 1)); t.f("wit", wolk(1020, 110, .95));
    t.f("paars", blob([[-60, 640], [90, 400], [170, 340], [250, 410], [400, 640]])); t.f("wit", blob([[95, 415], [170, 325], [245, 415], [205, 440], [170, 415], [130, 445]]));
    t.f("paars", blob([[800, 640], [960, 430], [1060, 350], [1150, 430], [1270, 640]])); t.f("wit", blob([[985, 430], [1060, 335], [1135, 430], [1095, 455], [1060, 428], [1020, 458]]));
    t.f("groen", grond([610, 570, 600, 580, 600, 570, 610]));
    // torentje in de verte
    t.f("steen", rect(985, 480, 75, 130)); t.f("blauw", poly([[968, 485], [1022, 395], [1077, 485]])); t.f("geel", "M1008 555v-28a14 14 0 0 1 28 0v28Z");
    t.f("gras", grond([710, 690, 720, 700, 720, 690, 710]));
    // vleugels
    var vl = [[505, 440], [430, 330], [300, 215], [180, 215], [215, 300], [190, 390], [270, 400], [290, 490], [370, 470], [430, 540], [520, 540]];
    [0, 1].forEach(function (s) {
      var m = function (p) { return s ? spiegel(p, 600) : p; }, d = spline(m(vl), true);
      t.f("oranje", d); t.l(lijn(m([[500, 465], [350, 350], [190, 225]])), 5); t.l(lijn(m([[500, 480], [360, 420], [205, 385]])), 5); t.l(lijn(m([[500, 495], [400, 470], [300, 480]])), 5);
    });
    // staart
    t.f("rood", blob([[690, 730], [800, 790], [920, 770], [985, 690], [1025, 700], [1000, 800], [900, 860], [760, 860], [640, 810]]));
    t.f("donker", poly([[960, 705], [1000, 610], [1070, 690], [1035, 715], [1000, 700]]));
    // lijf
    t.f("rood", blob([[600, 440], [700, 480], [755, 600], [760, 740], [700, 830], [600, 845], [500, 830], [440, 740], [445, 600], [500, 480]]));
    var buik = blob([[600, 480], [660, 530], [690, 640], [680, 760], [600, 815], [520, 760], [510, 640], [540, 530]]);
    t.f("geel", buik); t.l("M500 590Q600 620 700 590M490 650Q600 682 710 650M490 712Q600 744 710 712M500 770Q600 800 700 770", 5, buik); t.l(buik);
    t.f("rood", ell(470, 810, 88, 52)); t.f("rood", ell(730, 810, 88, 52));
    [[405, 835], [440, 848], [476, 850]].forEach(function (p) { t.f("geel", ell(p[0], p[1], 15, 13)); t.f("geel", ell(1200 - p[0], p[1], 15, 13)); });
    // armen met ei
    t.f("blauw", ell(600, 640, 62, 78)); t.f("wit", circ(580, 605, 17)); t.f("wit", circ(622, 630, 15)); 
    t.f("rood", blob([[480, 560], [520, 580], [560, 650], [610, 670], [600, 705], [530, 700], [470, 640]]));
    t.f("rood", blob([[720, 560], [680, 580], [640, 650], [590, 670], [600, 705], [670, 700], [730, 640]]));
    // kop
    t.f("geel", blob([[500, 210], [455, 160], [450, 85], [500, 120], [555, 190]])); t.f("geel", blob([[700, 210], [745, 160], [750, 85], [700, 120], [645, 190]]));
    t.f("donker", blob([[600, 90], [632, 150], [625, 210], [575, 210], [568, 150]]));
    t.f("oranje", blob([[470, 300], [390, 260], [365, 300], [400, 350], [470, 360]])); t.f("oranje", blob([[730, 300], [810, 260], [835, 300], [800, 350], [730, 360]]));
    t.f("rood", blob([[600, 170], [710, 200], [765, 300], [745, 410], [670, 470], [600, 480], [530, 470], [455, 410], [435, 300], [490, 200]]));
    t.f("geel", ell(600, 405, 118, 68)); t.z(ell(562, 382, 9, 12)); t.z(ell(638, 382, 9, 12)); t.l(lijn([[535, 420], [570, 442], [600, 446], [630, 442], [665, 420]]), 5);
    t.f("wit", circ(530, 295, 46)); t.f("wit", circ(670, 295, 46)); oog(t, 538, 300, 27); oog(t, 662, 300, 27);
    t.f("donker", ell(470, 372, 22, 15)); t.f("donker", ell(730, 372, 22, 15));
    bloem(t, 110, 780, 32, "paars", "geel"); bloem(t, 260, 840, 28, "wit", "oranje"); bloem(t, 1110, 810, 32, "blauw", "geel");
  });

  // ── Trein ──
  plaat("trein", "Trein", {
    lucht: "#cdeafa", wit: "#f3f4fb", paars: "#8d6fd6", lila: "#c3b2ee", geel: "#ffd84d", blauw: "#3f8fe0",
    groen: "#4aa95b", gras: "#97d368", steen: "#d3c5b0", bruin: "#a8744c", rood: "#ee5548", grijs: "#8f98ad"
  }, function (t) {
    t.f("lucht", VEL);
    t.f("geel", circ(1080, 130, 78));
    t.f("lila", blob([[-60, 560], [110, 340], [250, 420], [400, 300], [560, 470], [740, 360], [900, 460], [1060, 340], [1270, 520], [1270, 700], [-60, 700]]));
    t.f("groen", grond([560, 520, 560, 530, 550, 520, 560]));
    // rook met sterren
    t.f("wit", wolk(860, 210, .8)); t.f("wit", wolk(640, 150, 1.15)); t.f("wit", wolk(370, 110, 1.35)); t.f("wit", wolk(110, 150, 1));
    t.f("geel", poly(ster(640, 135, 34, 16, 5))); t.f("geel", poly(ster(370, 95, 42, 20, 5, .3))); t.f("geel", poly(ster(105, 135, 30, 14, 5, .1)));
    // brug
    t.f("steen", rect(-30, 690, 1260, 260));
    [-60, 185, 430, 675, 920, 1165].forEach(function (x) { t.f("gras", "M" + (x + 25) + " 960V850a97 97 0 0 1 195 0V960Z"); });
    t.f("bruin", rect(-30, 672, 1260, 32));
    // wagon
    t.f("grijs", rect(405, 585, 60, 24));
    t.f("paars", rect(-60, 350, 475, 270, 20)); t.f("geel", rect(-60, 520, 475, 32)); t.f("grijs", rect(-60, 325, 500, 40, 14));
    [15, 150, 285].forEach(function (x) { t.f("lucht", rect(x, 395, 98, 95, 14)); });
    // kat achter het raam
    t.f("bruin", blob([[165, 495], [168, 440], [172, 412], [190, 430], [210, 430], [227, 412], [232, 440], [235, 495]]), rect(150, 395, 98, 95, 14)); t.l(rect(150, 395, 98, 95, 14));
    t.z(circ(188, 455, 5)); t.z(circ(212, 455, 5)); t.l("M193 470q7 6 14 0", 4);
    // locomotief
    t.f("blauw", rect(465, 330, 190, 290, 12)); t.f("geel", rect(440, 300, 240, 42, 14)); t.f("lucht", rect(500, 380, 118, 105, 14));
    t.f("grijs", poly([[855, 420], [840, 290], [925, 290], [910, 420]])); t.f("geel", rect(828, 262, 110, 36, 10));
    t.f("rood", "M690 425v-25a42 42 0 0 1 84 0v25Z");
    t.f("blauw", rect(655, 410, 320, 170, 24)); t.f("geel", rect(725, 410, 30, 170)); t.f("geel", rect(850, 410, 30, 170));
    t.f("rood", rect(975, 425, 44, 140, 14)); t.f("geel", circ(1035, 440, 30));
    t.f("rood", rect(465, 575, 555, 48, 8)); t.f("rood", poly([[1020, 580], [1110, 672], [1005, 672]]));
    t.f("geel", poly(ster(560, 532, 30, 14, 5)));
    function wiel(x, r) { t.f("grijs", circ(x, 672 - r, r)); t.f("rood", circ(x, 672 - r, r * .55)); }
    wiel(60, 44); wiel(170, 44); wiel(300, 44); wiel(545, 68); wiel(700, 68); wiel(855, 48); wiel(960, 48);
    t.l("M545 604H700", 12);
  });

  // ── Piratenschip ──
  plaat("piraat", "Piratenschip", {
    lucht: "#bfe9fb", geel: "#ffd84d", wit: "#f2f6fb", zee: "#4fb3e6", diep: "#2f86c9", hout: "#a9713f",
    licht: "#dba765", creme: "#fff0cd", rood: "#ec5148", zand: "#f4d793", groen: "#4db35a", nacht: "#56607d"
  }, function (t) {
    t.f("lucht", VEL);
    t.f("geel", circ(140, 130, 80)); t.f("wit", wolk(360, 110, .9)); t.f("wit", wolk(1040, 150, 1.05));
    // eiland
    t.f("zand", blob([[880, 640], [950, 560], [1060, 530], [1180, 560], [1270, 640]]));
    t.f("hout", blob([[1060, 550], [1078, 440], [1062, 340], [1092, 335], [1112, 440], [1102, 550]]));
    t.f("groen", blob([[1075, 345], [1010, 285], [935, 310], [905, 375], [985, 350]])); t.f("groen", blob([[1080, 345], [1140, 285], [1210, 310], [1240, 375], [1160, 350]]));
    t.f("groen", blob([[1075, 345], [1035, 260], [1078, 190], [1118, 260]]));
    t.f("zee", grond([610, 590, 612, 590, 612, 590, 610]));
    // masten en zeilen
    t.f("hout", rect(372, 175, 24, 400, 4)); t.f("hout", rect(622, 105, 28, 470, 4));
    t.f("nacht", blob([[650, 60], [705, 48], [760, 66], [815, 52], [812, 128], [760, 142], [705, 124], [650, 136]]));
    t.f("wit", circ(730, 90, 22)); t.z(circ(722, 87, 4.5)); t.z(circ(739, 87, 4.5)); t.l("M724 101h13", 4); t.l("M636 105V56", 7);
    function zeil(x, y, b, h, k) {
      var z = "M" + x + " " + y + "Q" + (x + b / 2) + " " + (y + 26) + " " + (x + b) + " " + y + "Q" + (x + b + 34) + " " + (y + h / 2) + " " + (x + b) + " " + (y + h) + "Q" + (x + b / 2) + " " + (y + h - 34) + " " + x + " " + (y + h) + "Q" + (x + 34) + " " + (y + h / 2) + " " + x + " " + y + "Z";
      t.f("creme", z);
      for (var i = 0; i < 2; i++) t.f(k, rect(x - 10, y + h * (.2 + i * .38), b + 60, h * .17), z);
      t.l(z);
    }
    zeil(515, 165, 235, 140, "rood"); zeil(485, 330, 290, 180, "rood"); zeil(285, 235, 180, 215, "rood");
    t.l("M640 105L880 480M385 175L240 480", 4);
    // romp
    var romp = "M215 500L300 505Q320 560 420 562H760Q800 560 815 480L940 470Q920 650 800 730H380Q250 670 215 500Z";
    t.f("hout", romp); t.f("licht", "M180 560Q560 640 960 540V600Q560 700 180 620Z", romp); t.f("licht", "M180 675Q560 740 960 660V705Q560 790 180 720Z", romp); t.l(romp);
    [410, 520, 630, 740].forEach(function (x) { t.f("geel", circ(x, 612, 25)); t.z(circ(x, 612, 12)); });
    t.f("licht", poly([[925, 480], [1050, 425], [1058, 442], [930, 512]]));
    // kapitein papegaai
    t.f("groen", blob([[832, 470], [826, 415], [850, 380], [885, 390], [892, 430], [880, 472]])); t.f("geel", blob([[884, 398], [915, 408], [890, 424]]));
    t.f("rood", blob([[838, 460], [835, 420], [858, 430], [860, 465]])); oog(t, 868, 402, 7);
    // golven
    t.f("diep", grond([715, 690, 725, 695, 728, 692, 720])); t.f("zee", grond([790, 770, 800, 772, 800, 768, 792])); t.f("diep", grond([865, 850, 870, 850, 870, 846, 862]));
    t.f("rood", blob([[960, 752], [1010, 712], [1080, 715], [1110, 755], [1085, 790], [1010, 792]])); t.f("rood", blob([[965, 752], [915, 715], [925, 755], [912, 795]])); oog(t, 1078, 745, 9); t.l("M1040 722q-20 30 0 62", 4);
    t.f("zee", grond([828, 812, 832, 815, 835, 812, 826])); t.f("diep", grond([880, 866, 884, 866, 884, 862, 876]));
  });

  // ── Eenhoorn ──
  plaat("eenhoorn", "Eenhoorn", {
    lucht: "#cdeefc", wit: "#fbf5ff", roze: "#ff9cc7", paars: "#a987e8", blauw: "#74c3f2", mint: "#8fe0b8",
    geel: "#ffdf5e", gras: "#9bd86b", groen: "#53b266", oranje: "#ffae5c", rood: "#f2647a"
  }, function (t) {
    t.f("lucht", VEL);
    ["rood", "oranje", "geel", "mint", "blauw", "paars"].forEach(function (k, i) { t.f(k, circ(240, 700, 560 - i * 48)); }); t.f("lucht", circ(240, 700, 272));
    t.f("geel", circ(1090, 120, 72)); t.f("wit", wolk(960, 230, .9)); t.f("wit", wolk(120, 110, .9));
    t.f("groen", grond([640, 600, 640, 610, 640, 600, 630])); t.f("gras", grond([740, 720, 745, 725, 750, 720, 740]));
    // staart
    t.f("paars", blob([[395, 500], [310, 440], [215, 480], [190, 590], [225, 700], [270, 640], [300, 560], [390, 560]]));
    t.f("roze", blob([[395, 520], [320, 490], [262, 540], [255, 640], [290, 730], [325, 640], [345, 580], [400, 565]]));
    t.f("blauw", blob([[400, 535], [350, 540], [325, 600], [335, 690], [375, 640], [410, 575]]));
    // achterste benen
    t.f("wit", rect(465, 620, 62, 175, 22)); t.f("paars", rect(465, 762, 62, 44, 12)); t.f("wit", rect(700, 620, 62, 175, 22)); t.f("paars", rect(700, 762, 62, 44, 12));
    // lijf met hals en hoofd
    t.f("wit", blob([[400, 540], [450, 470], [560, 455], [660, 440], [700, 360], [720, 270], [780, 205], [860, 200], [905, 250], [965, 310], [985, 365], [945, 400], [880, 385], [835, 385], [815, 450], [800, 560], [760, 650], [640, 685], [500, 680], [415, 630]]));
    t.f("wit", rect(405, 630, 68, 190, 24)); t.f("paars", rect(405, 785, 68, 46, 12)); t.f("wit", rect(635, 640, 68, 180, 24)); t.f("paars", rect(635, 785, 68, 46, 12));
    t.f("rood", blob([[515, 575], [490, 545], [505, 520], [530, 535], [555, 520], [570, 545], [545, 575], [530, 592]]));
    // hoorn en oor
    t.f("geel", poly([[838, 208], [905, 40], [886, 222]])); t.l("M850 178l42 14M864 142l32 11M879 105l20 7", 4);
    t.f("wit", poly([[765, 215], [765, 125], [825, 195]])); t.f("roze", poly([[776, 198], [776, 158], [803, 189]]));
    // manen
    t.f("roze", blob([[800, 215], [740, 170], [680, 200], [680, 265], [730, 280], [770, 250]]));
    t.f("paars", blob([[735, 255], [665, 240], [625, 300], [645, 365], [705, 360], [745, 310]]));
    t.f("blauw", blob([[715, 335], [640, 330], [590, 390], [610, 455], [675, 450], [720, 400]]));
    t.f("mint", blob([[690, 425], [620, 425], [580, 480], [610, 540], [665, 520], [705, 475]]));
    t.f("geel", blob([[830, 205], [880, 215], [885, 270], [845, 290], [815, 250]]));
    oog(t, 868, 312, 17); t.l("M852 292l-14 -9M860 288l-8 -14", 4); t.z(circ(955, 345, 5)); t.l(lijn([[905, 372], [930, 378], [952, 368]]), 5); t.f("roze", ell(880, 355, 20, 13));
    bloem(t, 100, 800, 36, "roze", "geel"); bloem(t, 880, 790, 34, "blauw", "geel"); bloem(t, 1090, 820, 38, "rood", "geel"); bloem(t, 570, 850, 26, "oranje", "geel");
    t.f("geel", poly(ster(1080, 330, 34, 16, 5, .2))); t.f("geel", poly(ster(1030, 480, 28, 13, 5, -.2))); t.f("geel", poly(ster(560, 110, 32, 15, 5, .1)));
  });

  // ── Robot ──
  plaat("robot", "Robot", {
    muur: "#ffe9b8", vloer: "#f0b866", blauw: "#4aa3e8", staal: "#c3ccdb", donker: "#7a869c", rood: "#ef5a4e",
    geel: "#ffd43f", groen: "#5cc46c", mint: "#b6f0dc", paars: "#9a78dc", oranje: "#ff9642"
  }, function (t) {
    t.f("muur", VEL);
    function tandwiel(x, y, r, k, h) {
      var p = []; for (var i = 0; i < 40; i++) { var a = i * Math.PI / 20, s = i % 4 < 2 ? r : r * .8; p.push([x + Math.cos(a) * s, y + Math.sin(a) * s]); }
      t.f(k, poly(p)); t.f(h, circ(x, y, r * .38));
    }
    tandwiel(140, 170, 110, "paars", "muur"); tandwiel(292, 268, 72, "oranje", "muur"); tandwiel(1070, 180, 105, "groen", "muur"); tandwiel(925, 110, 66, "rood", "muur");
    t.f("vloer", rect(-20, 720, 1240, 240));
    t.l("M-20 800H1220M200 720L120 940M480 720L440 940M740 720L780 940M1000 720L1080 940", 4);
    // benen en voeten
    [[470, 1], [650, 1]].forEach(function (b) { t.f("donker", rect(b[0] + 16, 650, 48, 130, 6)); t.l("M" + (b[0] + 16) + " 690h48M" + (b[0] + 16) + " 722h48", 5); t.f("rood", "M" + (b[0] - 22) + " 825V800a62 50 0 0 1 124 0v25Z"); });
    // armen
    t.f("donker", blob([[395, 465], [320, 470], [255, 530], [230, 610], [272, 622], [298, 555], [340, 515], [400, 512]]));
    t.f("donker", blob([[805, 465], [880, 440], [935, 370], [950, 300], [908, 292], [892, 355], [855, 400], [800, 415]]));
    t.f("geel", blob([[215, 610], [185, 660], [200, 720], [222, 690], [250, 668], [280, 690], [300, 722], [318, 665], [285, 612]]));
    t.f("geel", blob([[960, 305], [995, 255], [985, 195], [958, 225], [930, 245], [902, 225], [880, 192], [865, 250], [895, 300]]));
    // lijf
    t.f("blauw", rect(395, 410, 410, 260, 34)); t.f("staal", rect(440, 450, 200, 150, 16));
    t.f("mint", rect(458, 468, 164, 114, 10)); t.l("M470 530h32l16 -38l24 68l20 -44l12 14h32", 6);
    t.f("rood", circ(700, 480, 25)); t.f("geel", circ(762, 480, 21)); t.f("groen", circ(700, 550, 25)); t.f("oranje", circ(762, 550, 21));
    t.f("geel", rect(395, 622, 410, 26)); t.f("staal", rect(545, 375, 110, 38, 6));
    // hoofd
    t.l("M600 120V60", 9); t.f("rood", circ(600, 52, 28)); t.f("oranje", rect(385, 205, 44, 92, 12)); t.f("oranje", rect(771, 205, 44, 92, 12));
    t.f("staal", rect(420, 118, 360, 262, 50)); t.f("blauw", rect(450, 160, 300, 115, 52));
    t.f("geel", circ(528, 217, 44)); t.f("geel", circ(672, 217, 44)); oog(t, 528, 217, 24); oog(t, 672, 217, 24);
    t.f("rood", rect(510, 302, 180, 46, 20)); t.l("M546 302v46M582 302v46M618 302v46M654 302v46", 5);
    t.f("groen", circ(452, 340, 13)); t.f("groen", circ(748, 340, 13));
    // robothondje
    t.f("staal", rect(925, 690, 150, 80, 22)); t.f("donker", rect(942, 762, 30, 58, 8)); t.f("donker", rect(1030, 762, 30, 58, 8));
    t.f("staal", rect(1050, 610, 110, 95, 22)); t.f("oranje", rect(1040, 618, 26, 62, 10)); oog(t, 1102, 648, 13); t.z(circ(1152, 665, 9)); t.l("M1110 684h32", 5);
    t.l("M928 705L890 650", 7); t.f("rood", circ(886, 643, 17)); t.f("paars", rect(970, 708, 60, 40, 8));
  });

  // ── Boerderij ──
  plaat("boerderij", "Boerderij", {
    lucht: "#bfe8fb", geel: "#ffd64a", wit: "#f7f3ea", rood: "#e2524a", donker: "#a83c40", gras: "#93d15e",
    groen: "#4aa856", bruin: "#a9744a", grijs: "#aab4c4", blauw: "#4c98e0", roze: "#ffaebc", oranje: "#ff9a42"
  }, function (t) {
    t.f("lucht", VEL);
    t.f("geel", circ(620, 120, 72)); t.f("wit", wolk(850, 130, 1)); t.f("wit", wolk(430, 210, .7)); t.f("wit", wolk(1110, 260, .7));
    t.f("groen", grond([500, 460, 480, 440, 450, 430, 470])); t.f("gras", grond([570, 560, 560, 530, 520, 530, 540]));
    // akker
    t.f("bruin", blob([[560, 640], [700, 545], [900, 520], [1260, 520], [1260, 700], [560, 700]]));
    t.l("M640 640Q820 560 1220 545M660 665Q880 590 1220 580M700 680Q920 625 1220 615", 4);
    // silo en schuur
    t.f("grijs", rect(395, 270, 105, 340)); t.f("blauw", "M385 275a62 70 0 0 1 125 0Z"); t.l("M395 350h105M395 430h105M395 510h105", 4);
    t.f("rood", poly([[70, 610], [70, 380], [130, 270], [235, 200], [340, 270], [400, 380], [400, 610]]));
    t.f("donker", poly([[40, 385], [110, 250], [235, 165], [360, 250], [430, 385], [395, 395], [335, 280], [235, 212], [135, 280], [75, 395]]));
    t.f("wit", rect(190, 285, 90, 72, 4)); t.f("geel", rect(202, 297, 66, 48));
    t.f("wit", rect(140, 420, 190, 192)); t.f("donker", rect(152, 432, 80, 180)); t.f("donker", rect(238, 432, 80, 180)); t.l("M152 432l80 180M232 432l-80 180M238 432l80 180M318 432l-80 180", 6);
    // hek
    t.f("gras", grond([680, 670, 680, 670, 660, 670, 680]));
    [20, 130, 240, 350].forEach(function (x) { t.f("wit", poly([[x, 740], [x, 650], [x + 17, 630], [x + 34, 650], [x + 34, 740]])); }); t.f("wit", rect(-20, 665, 430, 20)); t.f("wit", rect(-20, 705, 430, 20));
    // tractor
    t.f("blauw", poly([[640, 590], [660, 395], [850, 395], [870, 590]])); t.f("lucht", poly([[676, 535], [690, 425], [822, 425], [836, 535]])); t.f("oranje", rect(632, 365, 250, 36, 12));
    t.f("oranje", blob([[722, 535], [715, 480], [755, 455], [795, 480], [790, 535]]), "M676 535L690 425H822L836 535Z"); t.l("M676 535L690 425H822L836 535Z"); t.z(circ(742, 492, 5)); t.z(circ(770, 492, 5)); t.l("M744 508q12 10 24 0", 4);
    t.f("grijs", rect(965, 390, 24, 130, 5)); t.f("blauw", rect(860, 505, 235, 150, 24)); t.f("geel", circ(1082, 545, 20)); t.l("M900 540h110M900 565h110M900 590h110", 5);
    t.f("blauw", rect(620, 580, 300, 90, 10));
    function wiel(x, y, r) { t.f("grijs", circ(x, y, r)); t.f("geel", circ(x, y, r * .56)); t.f("oranje", circ(x, y, r * .2)); }
    wiel(715, 665, 122); wiel(1030, 710, 76);
    // varken en kip
    t.f("roze", ell(330, 795, 105, 66)); t.f("roze", rect(262, 830, 30, 52, 9)); t.f("roze", rect(362, 830, 30, 52, 9)); t.l(lijn([[228, 780], [205, 768], [212, 750], [226, 764], [204, 782]]), 5);
    t.f("roze", poly([[388, 735], [392, 700], [425, 722]])); t.f("roze", circ(425, 775, 52)); t.f("oranje", ell(462, 785, 22, 18)); t.z(circ(456, 784, 4)); t.z(circ(469, 784, 4)); oog(t, 428, 758, 8);
    t.f("wit", blob([[535, 850], [505, 800], [520, 770], [555, 800], [590, 795], [600, 755], [630, 750], [645, 785], [635, 835], [590, 870]])); t.f("rood", blob([[602, 752], [604, 728], [618, 738], [628, 724], [636, 750]])); t.f("oranje", poly([[642, 770], [670, 780], [644, 790]])); oog(t, 624, 772, 6); t.l("M575 868v22M598 866v24", 5);
    bloem(t, 90, 825, 30, "oranje", "geel"); bloem(t, 1130, 835, 32, "roze", "geel"); bloem(t, 850, 845, 28, "wit", "geel");
  });

  // ════ Platen met extra veel kleuren ════
  function blad(x, y, a, r0, r1, b) { // veer of bloemblad: vanaf (x,y) in richting a, van r0 tot r1, b breed
    var c = Math.cos(a), s = Math.sin(a), l = r1 - r0;
    return blob([[r0, 0], [r0 + l * .4, -b * .38], [r0 + l * .76, -b * .5], [r1, 0], [r0 + l * .76, b * .5], [r0 + l * .4, b * .38]].map(function (q) { return [x + q[0] * c - q[1] * s, y + q[0] * s + q[1] * c]; }));
  }
  function op(x, y, a, r) { return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }
  function visje(t, x, y, g, kant, k) { // k: lijf, streep, vin
    var X = function (n) { return x + n * g * kant; }, Y = function (n) { return y + n * g; };
    t.f(k[2], blob([[X(-.8), Y(0)], [X(-1.6), Y(-.62)], [X(-1.4), Y(0)], [X(-1.6), Y(.62)]]));
    t.f(k[2], blob([[X(-.45), Y(-.45)], [X(-.2), Y(-1.02)], [X(.45), Y(-.5)]])); t.f(k[2], blob([[X(-.35), Y(.45)], [X(-.1), Y(.92)], [X(.35), Y(.5)]]));
    var lijf = ell(x, y, g, g * .64); t.f(k[0], lijf);
    t.f(k[1], "M" + X(-.45) + " " + Y(-.8) + "Q" + X(-.2) + " " + y + " " + X(-.45) + " " + Y(.8) + "H" + X(0) + "Q" + X(.25) + " " + y + " " + X(0) + " " + Y(-.8) + "Z", lijf); t.l(lijf);
    oog(t, X(.58), Y(-.12), Math.max(5, g * .12)); t.l("M" + X(.9) + " " + Y(.2) + "Q" + X(.72) + " " + Y(.34) + " " + X(.6) + " " + Y(.22), 4);
  }

  // ── Pauw ──
  plaat("pauw", "Pauw", {
    lucht: "#cfeefb", geel: "#ffd94a", wolk: "#f6f8ff", heuvel: "#7cc58a", gras: "#a5db6a", donkergras: "#5cae58",
    mos: "#2f8f5b", smaragd: "#1fb582", limoen: "#b9dc4c", turkoois: "#2cc4c2", petrol: "#13808f", goud: "#e9ae2f", oranje: "#fb8c3c",
    kobalt: "#2f5fd6", nacht: "#26357f", hemel: "#5aaef0", paars: "#7d52cc", lila: "#b99af0", roze: "#f88dbb", fuchsia: "#d9428e", rood: "#e84f4f", creme: "#fff1d2", bruin: "#9a683f"
  }, function (t) {
    t.f("lucht", VEL); t.f("geel", circ(90, 90, 62)); t.f("wolk", wolk(1090, 90, .8));
    t.f("heuvel", grond([560, 500, 540, 560, 530, 500, 570]));
    var x = 600, y = 650, i, a, q;
    [[17, 590, 118, ["mos", "smaragd"], ["goud", "oranje"], ["turkoois", "hemel"], ["nacht", "paars"], 46],
     [14, 455, 112, ["limoen", "turkoois"], ["fuchsia", "goud"], ["lila", "geel"], ["kobalt", "rood"], 40],
     [11, 325, 104, ["petrol", "smaragd"], ["roze", "geel"], ["paars", "oranje"], ["creme", "nacht"], 33]].forEach(function (R) {
      for (i = 0; i < R[0]; i++) {
        a = Math.PI + (i + .5) * Math.PI / R[0]; var e = i % 2;
        t.f(R[3][e], blad(x, y, a, 60, R[1], R[2])); q = op(x, y, a, R[1] - R[7] * 1.5);
        t.f(R[4][e], circ(r1(q[0]), r1(q[1]), R[7])); t.f(R[5][e], circ(r1(q[0]), r1(q[1]), R[7] * .68)); t.f(R[6][e], circ(r1(q[0]), r1(q[1]), R[7] * .36));
      }
    });
    t.f("gras", grond([700, 690, 660, 650, 660, 690, 700])); t.f("donkergras", grond([830, 815, 835, 820, 835, 815, 830]));
    // lijf
    t.l("M560 790V850M640 790V850M560 850l-26 14M560 850l22 14M640 850l-24 14M640 850l26 14", 9);
    t.f("kobalt", blob([[600, 330], [548, 365], [545, 430], [562, 500], [510, 580], [485, 690], [530, 785], [600, 805], [670, 785], [715, 690], [690, 580], [638, 500], [655, 430], [652, 365]]));
    for (var rij = 0; rij < 3; rij++) for (i = 0; i < 4 - rij % 2; i++) t.f(["hemel", "turkoois", "lila"][rij], circ(600 + (i - (3 - rij % 2) / 2) * 44, 735 - rij * 42, 25));
    t.f("petrol", blob([[500, 590], [462, 660], [470, 745], [520, 770], [540, 690]])); t.f("petrol", blob([[700, 590], [738, 660], [730, 745], [680, 770], [660, 690]]));
    [-2, -1, 0, 1, 2].forEach(function (n) { t.l("M600 340L" + (600 + n * 34) + " " + (262 + Math.abs(n) * 8), 4); t.f(["fuchsia", "goud", "turkoois", "goud", "fuchsia"][n + 2], circ(600 + n * 34, 255 + Math.abs(n) * 8, 14)); });
    t.f("creme", ell(576, 392, 21, 26)); t.f("creme", ell(624, 392, 21, 26)); oog(t, 579, 394, 11); oog(t, 621, 394, 11); t.f("oranje", poly([[582, 422], [618, 422], [600, 455]]));
    bloem(t, 90, 790, 34, "roze", "geel", 6); bloem(t, 260, 850, 30, "rood", "geel"); bloem(t, 960, 850, 30, "lila", "oranje"); bloem(t, 1110, 790, 34, "fuchsia", "geel", 6); bloem(t, 390, 800, 25, "creme", "goud"); bloem(t, 830, 800, 25, "hemel", "geel");
    t.f("bruin", blob([[1010, 700], [1040, 672], [1090, 676], [1110, 706], [1060, 722]])); t.f("bruin", blob([[110, 705], [140, 672], [190, 676], [205, 702], [160, 720]]));
  });

  // ── Koraalrif ──
  plaat("koraal", "Koraalrif", {
    licht: "#d3f5fb", water: "#93dcf3", midden: "#57bce6", diep: "#2f8fce", nacht: "#20589f", zand: "#f7dfa2", zanddonker: "#dcb36a",
    rood: "#ee5253", koraal: "#ff8a75", roze: "#ff9fc6", fuchsia: "#d8468f", paars: "#8254cf", lila: "#bea2f2", oranje: "#ff9838", geel: "#ffdc45", limoen: "#bfe052",
    groen: "#53b85e", mos: "#26875a", mint: "#a4ecce", turkoois: "#27bcb6", wit: "#fbf8f0", grijs: "#a7b2c6", bruin: "#a26e49", blauw: "#3b67db"
  }, function (t) {
    t.f("licht", VEL); t.f("water", grond([110, 90, 120, 95, 125, 90, 115])); t.f("midden", grond([290, 260, 300, 270, 310, 260, 290])); t.f("diep", grond([500, 460, 500, 470, 520, 470, 500]));
    t.f("nacht", blob([[-40, 720], [60, 560], [200, 600], [330, 540], [470, 650], [700, 620], [860, 560], [1010, 600], [1130, 520], [1250, 640], [1250, 820], [-40, 820]]));
    t.f("zanddonker", grond([735, 715, 745, 720, 745, 715, 735])); t.f("zand", grond([800, 785, 810, 790, 815, 785, 800]));
    // waaierkoraal
    function waaier(x, y, r, k) { for (var j = 0; j < k.length; j++) t.f(k[j], "M" + (x - r * (1 - j / k.length)) + " " + y + "a" + r * (1 - j / k.length) + " " + r * (1 - j / k.length) * 1.15 + " 0 0 1 " + 2 * r * (1 - j / k.length) + " 0Z"); }
    waaier(120, 790, 150, ["fuchsia", "roze", "paars", "lila"]); waaier(1090, 790, 145, ["oranje", "geel", "rood", "koraal"]); waaier(330, 810, 85, ["turkoois", "mint", "mos"]); waaier(890, 815, 80, ["limoen", "groen", "geel"]);
    // buiskoraal
    [[470, 130, "rood", "koraal"], [520, 180, "oranje", "geel"], [572, 115, "fuchsia", "roze"], [680, 150, "paars", "lila"], [730, 110, "mos", "limoen"], [780, 165, "turkoois", "mint"]].forEach(function (b) {
      t.f(b[2], rect(b[0] - 23, 815 - b[1], 46, b[1] + 15, 6)); t.f(b[3], ell(b[0], 815 - b[1], 27, 14));
    });
    // wier
    [[250, 330, "groen"], [215, 250, "limoen"], [985, 310, "mos"], [955, 220, "groen"]].forEach(function (z) { var X = z[0], h = z[1]; t.f(z[2], blob([[X - 14, 815], [X - 34, 815 - h * .4], [X - 8, 815 - h * .7], [X, 815 - h], [X + 18, 815 - h * .68], [X - 4, 815 - h * .4], [X + 18, 815]])); });
    // schildpad
    [[525, 345, -.6], [690, 350, .5], [540, 460, .5], [680, 462, -.5]].forEach(function (p) { t.f("limoen", blob([[p[0] - 48, p[1] + p[2] * 40], [p[0], p[1] - 24], [p[0] + 48, p[1] - p[2] * 40], [p[0], p[1] + 24]])); });
    t.f("limoen", ell(752, 392, 50, 42)); oog(t, 768, 380, 9); t.l("M770 408q14 -2 22 -12", 4);
    t.f("mos", ell(608, 400, 122, 88)); t.f("groen", poly(ster(608, 400, 54, 47, 6, 0)));
    for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; t.f(["geel", "turkoois", "oranje"][i % 3], ell(r1(608 + Math.cos(a) * 82), r1(400 + Math.sin(a) * 60), 22, 17)); }
    // kwallen
    [[170, 230, "lila", "paars", "roze"], [1050, 330, "roze", "fuchsia", "geel"]].forEach(function (k) {
      var x = k[0], y = k[1]; [-48, -16, 16, 48].forEach(function (d, j) { t.f(j % 2 ? k[3] : k[4], blob([[x + d - 11, y], [x + d - 16, y + 60], [x + d - 4, y + 115 + j % 2 * 25], [x + d + 14, y + 62], [x + d + 11, y]])); });
      t.f(k[2], "M" + (x - 78) + " " + y + "a78 88 0 0 1 156 0q-19 24 -39 0q-19 24 -39 0q-19 24 -39 0q-19 24 -39 0Z"); t.f(k[3], circ(x - 34, y - 48, 13)); t.f(k[4], circ(x + 32, y - 54, 14)); oog(t, x - 20, y - 18, 7); oog(t, x + 20, y - 18, 7);
    });
    // octopus
    [-3, -2, -1, 1, 2, 3].forEach(function (n) { t.f(n % 2 ? "koraal" : "rood", blob([[620 + n * 14, 660], [620 + n * 34, 720], [620 + n * 44, 775], [620 + n * 58, 790], [620 + n * 52, 812], [620 + n * 30, 795], [620 + n * 18, 730]])); });
    t.f("koraal", blob([[620, 545], [560, 575], [548, 640], [570, 700], [620, 715], [670, 700], [692, 640], [680, 575]])); t.f("wit", circ(598, 640, 20)); t.f("wit", circ(642, 640, 20)); oog(t, 600, 642, 10); oog(t, 640, 642, 10); t.l("M604 676q16 14 32 0", 5); t.f("rood", circ(600, 582, 12)); t.f("rood", circ(640, 588, 13));
    visje(t, 390, 170, 62, 1, ["oranje", "wit", "rood"]); visje(t, 830, 180, 58, -1, ["geel", "blauw", "paars"]); visje(t, 400, 500, 50, -1, ["blauw", "geel", "turkoois"]); visje(t, 860, 500, 52, 1, ["fuchsia", "mint", "oranje"]); visje(t, 620, 210, 44, 1, ["turkoois", "limoen", "groen"]); visje(t, 90, 480, 46, 1, ["rood", "wit", "geel"]); visje(t, 1130, 150, 44, -1, ["lila", "roze", "blauw"]);
    [[290, 330, 20], [325, 285, 14], [930, 380, 19], [960, 335, 14], [480, 270, 17], [720, 255, 15], [60, 330, 17], [1160, 470, 17]].forEach(function (b, j) { t.f(j % 2 ? "licht" : "wit", circ(b[0], b[1], b[2])); });
    t.f("rood", poly(ster(190, 850, 42, 20, 5, .2))); t.f("lila", poly(ster(1010, 855, 40, 19, 5, -.2))); t.f("grijs", ell(420, 860, 52, 26)); t.f("bruin", ell(790, 862, 48, 25)); t.f("wit", blob([[560, 868], [570, 832], [610, 822], [648, 836], [655, 868], [608, 880]])); t.l("M607 878L588 832M607 878L628 830", 4);
  });

  // ── Luchtballonnen ──
  plaat("ballon", "Luchtballonnen", {
    top: "#a9d8f8", lucht: "#cfeafc", gloed: "#fff0cc", perzik: "#ffd3b0", zon: "#ffce3a", wit: "#fbfbff", berg: "#b5a4e6", bergdonker: "#7f77c8", bos: "#3f9a62", weide: "#86cc6a", gras: "#b6e06c",
    rood: "#e8474d", oranje: "#ff9238", geel: "#ffe05a", limoen: "#9ed13f", groen: "#2f9e68", turkoois: "#2bbfc0", blauw: "#3d86e6", marine: "#2b4aa8", paars: "#7a4fc8", violet: "#b27be8", roze: "#ff94bf", fuchsia: "#d63f8b", bruin: "#a8703f", creme: "#f6e3c0", dak: "#b9503f", grijs: "#97a3ba"
  }, function (t) {
    t.f("top", VEL); t.f("lucht", grond([190, 160, 200, 170, 200, 160, 190])); t.f("gloed", grond([370, 340, 380, 350, 380, 340, 370])); t.f("perzik", grond([500, 470, 510, 480, 510, 470, 500])); t.f("zon", circ(610, 560, 78));
    t.f("berg", poly([[-20, 700], [130, 520], [250, 640], [390, 500], [560, 690], [760, 560], [900, 660], [1060, 510], [1240, 680], [1240, 760], [-20, 760]]));
    t.f("wit", poly([[390, 500], [350, 537], [378, 552], [395, 540], [415, 560], [434, 549]])); t.f("wit", poly([[1060, 510], [1015, 552], [1042, 564], [1060, 550], [1082, 570], [1112, 555]]));
    t.f("bergdonker", grond([690, 660, 700, 670, 710, 660, 690])); t.f("bos", grond([735, 715, 745, 725, 740, 715, 735])); t.f("weide", grond([780, 765, 785, 770, 785, 765, 780])); t.f("gras", grond([850, 835, 855, 845, 850, 835, 850]));
    t.f("wit", wolk(90, 60, .7)); t.f("wit", wolk(1130, 330, .75)); t.f("wit", wolk(470, 420, .6)); t.f("wit", wolk(790, 60, .6));
    function ballon(x, y, R, k, band) {
      var pad = function (w) { return "M" + x + " " + (y - R) + "C" + r1(x - w * 1.38) + " " + (y - R) + " " + r1(x - w * 1.38) + " " + r1(y + R * .35) + " " + r1(x - w * .24) + " " + r1(y + R * 1.15) + "H" + r1(x + w * .24) + "C" + r1(x + w * 1.38) + " " + r1(y + R * .35) + " " + r1(x + w * 1.38) + " " + (y - R) + " " + x + " " + (y - R) + "Z"; };
      t.l("M" + r1(x - R * .22) + " " + r1(y + R * 1.12) + "L" + r1(x - R * .17) + " " + r1(y + R * 1.5) + "M" + r1(x + R * .22) + " " + r1(y + R * 1.12) + "L" + r1(x + R * .17) + " " + r1(y + R * 1.5), 4);
      k.forEach(function (c, i) { t.f(c, pad(R * (1 - i / k.length))); });
      t.f(band[0], "M" + (x - R * 1.2) + " " + r1(y - R * .12) + "Q" + x + " " + r1(y + R * .12) + " " + (x + R * 1.2) + " " + r1(y - R * .12) + "V" + r1(y + R * .2) + "Q" + x + " " + r1(y + R * .46) + " " + (x - R * 1.2) + " " + r1(y + R * .2) + "Z", pad(R));
      for (var i = -2; i <= 2; i++) t.f(band[1 + (i + 2) % 2], circ(r1(x + i * R * .37), r1(y + R * .165 - Math.abs(i) * R * .035), r1(R * .115)));
      t.l(pad(R)); t.f("bruin", rect(r1(x - R * .22), r1(y + R * 1.46), r1(R * .44), r1(R * .34), 7)); t.f("creme", rect(r1(x - R * .26), r1(y + R * 1.42), r1(R * .52), r1(R * .12), 4));
    }
    ballon(255, 245, 165, ["rood", "oranje", "geel", "limoen"], ["marine", "turkoois", "roze"]);
    ballon(905, 260, 150, ["paars", "violet", "roze", "fuchsia"], ["geel", "blauw", "oranje"]);
    ballon(580, 200, 128, ["marine", "blauw", "turkoois", "wit"], ["rood", "geel", "limoen"]);
    ballon(1095, 130, 78, ["groen", "limoen", "geel"], ["fuchsia", "wit", "creme"]);
    ballon(745, 480, 82, ["oranje", "geel", "rood"], ["groen", "wit", "geel"]);
    ballon(65, 460, 76, ["turkoois", "wit", "blauw"], ["paars", "geel", "roze"]);
    // dorp
    [[330, "creme", "dak", 80], [425, "roze", "marine", 100], [535, "geel", "groen", 75], [640, "lucht", "fuchsia", 95], [880, "perzik", "paars", 85]].forEach(function (h) {
      var x = h[0], H = h[3]; t.f(h[1], rect(x, 850 - H, 80, H)); t.f(h[2], poly([[x - 12, 850 - H], [x + 40, 795 - H], [x + 92, 850 - H]])); t.f("bruin", rect(x + 46, 810, 24, 40)); t.f("zon", rect(x + 12, 868 - H, 25, 26));
    });
    [[60, 790, "bos"], [140, 815, "groen"], [235, 795, "limoen"], [790, 800, "groen"], [1030, 810, "bos"], [1130, 790, "limoen"]].forEach(function (b) { t.f("bruin", rect(b[0] - 9, b[1] + 20, 18, 50)); t.f(b[2], circ(b[0], b[1], 42)); t.f("weide", circ(b[0] + 8, b[1] + 6, 15)); });
    [40, 180, 290, 760, 960, 1080, 1170].forEach(function (x, i) { t.f(["rood", "geel", "fuchsia", "violet", "oranje", "roze", "wit"][i], circ(x, 882 - i % 2 * 6, 13)); }); t.f("grijs", ell(500, 880, 60, 14));
  });

  // ── Mandala ──
  plaat("mandala", "Mandala", {
    rand: "#24306e", nacht: "#3f4fae", hoek: "#ffe9c9", rood: "#e5383f", koraal: "#ff7a66", oranje: "#ff9a2e", amber: "#ffbf3d", geel: "#ffe65c", limoen: "#c6e34a",
    gras: "#7cc94f", groen: "#2fa35a", mint: "#9deac4", zee: "#1f9f94", turkoois: "#3fcfd2", hemel: "#8ed6fb", blauw: "#3a8cec", kobalt: "#2755cc", indigo: "#5a42b8", paars: "#8c55d6", lila: "#c9a8f7", roze: "#ffa6d0", fuchsia: "#e0479c", bes: "#a02a6c", creme: "#fff8e4"
  }, function (t) {
    var x = 600, y = 450, T = Math.PI * 2, i, q;
    t.f("rand", VEL);
    [[0, 0, 0], [1200, 0, 1], [1200, 900, 2], [0, 900, 3]].forEach(function (h) {
      [[250, "paars"], [200, "fuchsia"], [150, "oranje"], [98, "geel"], [48, "turkoois"]].forEach(function (r) { t.f(r[1], circ(h[0], h[1], r[0])); });
      for (var j = 0; j < 4; j++) { q = op(h[0], h[1], h[2] * Math.PI / 2 + (j + .5) * Math.PI / 8, 225); t.f(["creme", "mint"][j % 2], circ(r1(q[0]), r1(q[1]), 16)); }
    });
    function ring(n, r0, r1_, b, k, draai) { for (i = 0; i < n; i++) t.f(k[i % k.length], blad(x, y, (i + (draai || 0)) * T / n - T / 4, r0, r1_, b)); }
    function stip(n, r, g, k, draai) { for (i = 0; i < n; i++) { q = op(x, y, (i + (draai || 0)) * T / n - T / 4, r); t.f(k[i % k.length], circ(r1(q[0]), r1(q[1]), g)); } }
    t.f("nacht", circ(x, y, 440));
    ring(16, 250, 436, 128, ["kobalt", "indigo"], .5); ring(16, 250, 402, 78, ["hemel", "lila"], .5); stip(16, 372, 15, ["geel", "creme"], .5);
    ring(16, 200, 410, 104, ["rood", "zee"]); ring(16, 200, 378, 62, ["koraal", "mint"]);
    stip(16, 420, 13, ["amber", "roze"]);
    t.f("bes", circ(x, y, 292)); stip(24, 270, 17, ["oranje", "geel", "limoen"]);
    t.f("hoek", circ(x, y, 246)); ring(12, 90, 244, 108, ["groen", "blauw"], .5); ring(12, 90, 218, 62, ["limoen", "turkoois"], .5);
    ring(12, 70, 212, 84, ["fuchsia", "paars"]); ring(12, 70, 186, 46, ["roze", "lila"]);
    t.f("amber", circ(x, y, 116)); stip(12, 98, 13, ["rood", "creme"], .5);
    ring(8, 10, 84, 52, ["kobalt", "turkoois"]); t.f("geel", circ(x, y, 34)); t.f("rood", circ(x, y, 17));
    [[55, 450], [1145, 450]].forEach(function (p) { for (var j = 0; j < 8; j++) t.f(["gras", "koraal"][j % 2], blad(p[0], p[1], j * T / 8, 8, 86, 50)); t.f("geel", circ(p[0], p[1], 19)); });
  });

  // ── Papegaai ──
  plaat("papegaai", "Papegaai", {
    lucht: "#d4f3ee", mist: "#a9e2d2", bos: "#5fbf96", diep: "#1f7a5c", blad: "#37a45b", gras: "#83cc4e", limoen: "#c8e65a", olijf: "#8d9a35",
    rood: "#e93b42", scharlaken: "#ff6f5c", oranje: "#ff9a34", geel: "#ffdd45", turkoois: "#2ac0b8", hemel: "#6cc4f5", blauw: "#2f7fe0", marine: "#28439c", paars: "#7a4cc2", lila: "#c3a0f0", roze: "#ff9cc4", fuchsia: "#dc3f8c", wit: "#fffaf0", grijs: "#7d889c", bruin: "#8d5a38", hout: "#bd8553", wijn: "#982c4a"
  }, function (t) {
    t.f("lucht", VEL); t.f("mist", grond([260, 200, 270, 210, 280, 200, 250])); t.f("bos", grond([520, 460, 530, 470, 540, 460, 510])); t.f("diep", grond([760, 700, 770, 720, 770, 700, 750]));
    // grote bladeren
    [[-10, 300, -.5, 340, "blad", "gras"], [-10, 330, .35, 330, "diep", "blad"], [-10, 60, .25, 320, "gras", "limoen"], [1210, 90, 2.75, 330, "blad", "limoen"], [1210, 330, 3.5, 320, "olijf", "gras"], [1210, 350, 2.7, 340, "diep", "blad"], [150, 920, -1.9, 310, "gras", "limoen"], [170, 920, -1.1, 320, "blad", "gras"], [1040, 920, -2, 330, "olijf", "limoen"], [1060, 920, -1.15, 310, "gras", "blad"], [600, -20, 2.6, 270, "blad", "gras"], [640, -20, .55, 270, "diep", "olijf"]].forEach(function (b) {
      t.f(b[4], blad(b[0], b[1], b[2], 0, b[3], 120)); t.f(b[5], blad(b[0], b[1], b[2], 40, b[3] - 50, 56)); var e = op(b[0], b[1], b[2], b[3] - 90); t.l("M" + b[0] + " " + b[1] + "L" + r1(e[0]) + " " + r1(e[1]), 4);
    });
    // staart
    [[-70, "marine", 880], [-42, "blauw", 905], [42, "turkoois", 880], [0, "rood", 925], [22, "paars", 890]].forEach(function (s) { t.f(s[1], blad(600, 610, Math.PI / 2 - s[0] / 260, 0, s[2] - 620, 62)); });
    // tak
    t.f("bruin", blob([[-40, 700], [200, 668], [480, 690], [760, 672], [1010, 690], [1240, 650], [1240, 705], [1000, 742], [760, 725], [480, 742], [200, 722], [-40, 760]])); t.l("M60 712q120 -20 240 -6M820 706q110 12 210 -4M400 716h110", 4);
    // vleugels: rijen veren
    [-1, 1].forEach(function (z) {
      [[7, 330, 72, ["marine", "blauw"]], [6, 255, 68, ["hemel", "turkoois"]], [5, 185, 62, ["geel", "limoen"]], [4, 122, 58, ["oranje", "scharlaken"]]].forEach(function (R) {
        for (var i = 0; i < R[0]; i++) { var a = Math.PI / 2 - z * (.1 + i * 1.25 / (R[0] - 1)); t.f(R[3][i % 2], blad(600 + z * 88, 350, a, 10, R[1], R[2])); }
      });
      t.f("rood", circ(600 + z * 92, 350, 42));
    });
    // lijf
    var lijf = blob([[600, 270], [515, 320], [490, 430], [505, 560], [555, 660], [600, 685], [645, 660], [695, 560], [710, 430], [685, 320]]);
    t.f("rood", lijf);
    for (var rij = 0; rij < 5; rij++) for (var i = 0; i < 4 + rij % 2; i++) { var X = 600 + (i - (3 + rij % 2) / 2) * 44, Y = 600 - rij * 46; t.f(["fuchsia", "oranje", "geel", "scharlaken", "roze"][rij], "M" + (X - 22) + " " + Y + "V" + (Y - 20) + "H" + (X + 22) + "V" + Y + "a22 26 0 0 1 -44 0Z", lijf); }
    t.l(lijf);
    // kop
    t.f("geel", blad(575, 175, -2.1, 0, 120, 42)); t.f("turkoois", blad(625, 175, -1.04, 0, 120, 42)); t.f("oranje", blad(600, 170, -1.57, 0, 140, 46));
    t.f("rood", blob([[600, 115], [515, 145], [485, 230], [515, 320], [600, 355], [685, 320], [715, 230], [685, 145]]));
    t.f("wit", ell(545, 228, 44, 52)); t.f("wit", ell(655, 228, 44, 52)); t.f("geel", circ(550, 222, 23)); t.f("geel", circ(650, 222, 23)); oog(t, 551, 222, 13); oog(t, 649, 222, 13); t.l("M522 262h34M644 262h34", 4);
    t.f("grijs", blob([[600, 200], [562, 232], [566, 285], [600, 335], [634, 285], [638, 232]])); t.f("wijn", ell(600, 338, 22, 15)); t.z(circ(588, 236, 4)); t.z(circ(612, 236, 4));
    [560, 640].forEach(function (x) { [-19, 0, 19].forEach(function (d) { t.f("hout", rect(x + d - 10, 672, 20, 44, 9)); }); });
    // bloemen, bessen, vlinders
    bloem(t, 120, 640, 42, "fuchsia", "geel", 6); bloem(t, 1080, 640, 42, "lila", "oranje", 6); bloem(t, 330, 800, 38, "roze", "wijn"); bloem(t, 880, 805, 38, "scharlaken", "geel"); bloem(t, 60, 850, 32, "paars", "geel"); bloem(t, 1160, 855, 32, "wit", "fuchsia");
    [[270, 640], [300, 652], [282, 668], [930, 642], [905, 655], [925, 668]].forEach(function (b, i) { t.f(i % 3 ? "wijn" : "rood", circ(b[0], b[1], 16)); });
    [[340, 110, "paars", "hemel"], [880, 90, "oranje", "roze"]].forEach(function (v) { [-1, 1].forEach(function (z) { t.f(v[2], ell(v[0] + z * 38, v[1] - 14, 34, 30)); t.f(v[3], circ(v[0] + z * 40, v[1] - 14, 14)); t.f(v[3], ell(v[0] + z * 28, v[1] + 28, 24, 22)); }); t.z(ell(v[0], v[1] + 6, 7, 38)); });
  });

  // ── Snoepwinkel ──
  plaat("snoep", "Snoepwinkel", {
    muur: "#ffe3ee", streep: "#ffc9de", plank: "#c98a55", plankdonker: "#8f5a37", glas: "#e2f5fc", rood: "#ea434b", koraal: "#ff8676", oranje: "#ff9d33", geel: "#ffe04d", limoen: "#bfe34f",
    groen: "#4bb665", mint: "#9ee9cb", turkoois: "#2dbdbb", hemel: "#86cff8", blauw: "#3a7fe2", marine: "#2f429a", paars: "#8450cc", lila: "#c7a7f5", roze: "#ff93bf", fuchsia: "#db3d8d", choco: "#6f412c", karamel: "#dd9c4f", creme: "#fff3d6", grijs: "#9aa6bc", vloer: "#a5dcd4"
  }, function (t) {
    t.f("muur", VEL); for (var i = 0; i < 8; i++) t.f("streep", rect(40 + i * 156, -20, 62, 800));
    var K = ["rood", "geel", "turkoois", "fuchsia", "limoen", "blauw", "oranje", "lila"];
    for (i = 0; i < 10; i++) t.f(["rood", "creme", "turkoois", "geel", "fuchsia"][i % 5], "M" + i * 120 + " -10h120v78a60 48 0 0 1 -120 0Z"); // luifel
    // plank 1: potten met snoep
    t.f("plank", rect(-20, 372, 1240, 26));
    [[40, 0], [250, 3], [790, 5], [1000, 2]].forEach(function (p) {
      var x = p[0]; t.f("glas", rect(x, 200, 160, 172, 26));
      for (var r = 0; r < 3; r++) for (var j = 0; j < 4 - r % 2; j++) t.f(K[(p[1] + r * 3 + j) % 8], circ(x + 80 + (j - (3 - r % 2) / 2) * 36, 350 - r * 33, 17));
      t.f(K[(p[1] + 4) % 8], rect(x + 8, 172, 144, 32, 9)); t.f(K[(p[1] + 1) % 8], circ(x + 80, 160, 15));
    });
    // taart in het midden
    t.f("plank", rect(570, 345, 60, 28)); t.f("grijs", ell(600, 340, 142, 19));
    [[120, 262, 76, "roze", "fuchsia"], [86, 200, 64, "mint", "turkoois"], [52, 146, 56, "geel", "oranje"]].forEach(function (l, n) {
      t.f(l[3], rect(600 - l[0], l[1], l[0] * 2, l[2], 10)); var a = 6 - n * 2 + (n === 2 ? 1 : 0), w = l[0] * 2 / a;
      for (var j = 0; j < a; j++) t.f(l[4], "M" + r1(600 - l[0] + j * w) + " " + l[1] + "h" + r1(w) + "v13a" + r1(w / 2) + " 20 0 0 1 " + r1(-w) + " 0Z");
    });
    t.f("rood", circ(600, 128, 20));
    // plank 2: cupcakes
    t.f("plank", rect(-20, 590, 1240, 26));
    [["rood", "roze", "fuchsia", "geel"], ["blauw", "hemel", "marine", "rood"], ["paars", "lila", "koraal", "limoen"], ["choco", "karamel", "creme", "fuchsia"], ["groen", "limoen", "mint", "oranje"], ["oranje", "geel", "koraal", "blauw"], ["turkoois", "mint", "hemel", "paars"]].forEach(function (c, j) {
      var x = 95 + j * 168, beker = poly([[x - 56, 520], [x + 56, 520], [x + 42, 590], [x - 42, 590]]);
      t.f(c[0], beker); [-28, 14].forEach(function (d) { t.f(c[2], rect(x + d - 3, 510, 20, 90), beker); }); t.l(beker);
      t.f(c[1], ell(x, 512, 68, 28)); t.f(c[2], ell(x, 480, 50, 25)); t.f(c[1], ell(x, 452, 31, 20)); t.f(c[3], circ(x, 428, 15));
    });
    // toonbank
    t.f("vloer", rect(-20, 800, 1240, 140)); t.f("plankdonker", rect(-20, 770, 1240, 40));
    // lolly's
    [[80, 700, "rood", "creme", "roze", "fuchsia"], [215, 690, "blauw", "hemel", "geel", "oranje"], [985, 690, "paars", "lila", "limoen", "groen"], [1120, 700, "oranje", "geel", "turkoois", "marine"]].forEach(function (l) {
      t.f("creme", rect(l[0] - 8, l[1] + 40, 16, 130, 4)); for (var j = 0; j < 8; j++) { var a = j * Math.PI / 4, p = op(l[0], l[1], a, 62), q = op(l[0], l[1], a + Math.PI / 4, 62); t.f(l[2 + j % 4], "M" + l[0] + " " + l[1] + "L" + r1(p[0]) + " " + r1(p[1]) + "A62 62 0 0 1 " + r1(q[0]) + " " + r1(q[1]) + "Z"); } t.f(l[3], circ(l[0], l[1], 19));
    });
    // ijsjes
    [[370, "choco", "roze", "mint"], [500, "lila", "geel", "koraal"], [700, "turkoois", "creme", "fuchsia"], [830, "limoen", "oranje", "hemel"]].forEach(function (s) {
      var x = s[0]; t.f("karamel", poly([[x - 44, 750], [x + 44, 750], [x, 880]])); t.l("M" + (x - 26) + " 752L" + (x + 14) + " 838M" + (x + 26) + " 752L" + (x - 14) + " 838", 4); t.f(s[1], circ(x - 26, 728, 36)); t.f(s[2], circ(x + 26, 728, 36)); t.f(s[3], circ(x, 682, 37)); t.f("rood", circ(x, 640, 14));
    });
    // teddybeer achter de toonbank
    t.f("karamel", circ(566, 652, 20)); t.f("karamel", circ(634, 652, 20)); t.f("karamel", circ(600, 688, 48)); t.f("creme", ell(600, 704, 23, 18)); oog(t, 584, 680, 7); oog(t, 616, 680, 7); t.z(ell(600, 696, 7, 5)); t.l("M592 708q8 7 16 0", 4);
    t.f("blauw", "M545 800V775a55 45 0 0 1 110 0V800Z"); t.f("geel", circ(600, 768, 12)); t.f("rood", poly([[572, 734], [600, 746], [628, 734], [628, 762], [600, 750], [572, 762]]));
    [40, 150, 280, 600, 920, 1050, 1165].forEach(function (x, j) { var k = K[(j * 3 + 1) % 8]; t.f(k, poly([[x - 26, 862], [x - 50, 846], [x - 50, 878]])); t.f(k, poly([[x + 26, 862], [x + 50, 846], [x + 50, 878]])); t.f(K[(j * 3 + 4) % 8], ell(x, 862, 30, 20)); });
  });

  ["pauw", "koraal", "ballon", "mandala", "papegaai", "snoep"].forEach(function (id) { platen.find(function (p) { return p.id === id; }).veel = true; });

  platen.hulp = { plaat: plaat, ell: ell, circ: circ, rect: rect, poly: poly, blob: blob, grond: grond, lijn: lijn, ster: ster, schuif: schuif, wolk: wolk, bloem: bloem, oog: oog, blad: blad, VEL: VEL };
  window.Platen = platen;
})();

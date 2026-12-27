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

  window.Platen = platen;
})();

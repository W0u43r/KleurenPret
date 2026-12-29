/* Het kleurscherm: tekenen, tikken, slepen, zoomen. */
window.Spel = function (doek, m, opties) {
  "use strict";
  var ctx = doek.getContext("2d"), w = m.w, h = m.h, n = m.vlakken.length;
  var klaar = new Uint8Array(n), volgorde = [], kies = -1, dood = false;
  var laag = Vlakken.canvas(w, h), lctx = laag.getContext("2d"), beeld = lctx.createImageData(w, h), px = new Uint32Array(beeld.data.buffer);
  var pak = function (r, g, b) { return (255 << 24 | b << 16 | g << 8 | r) >>> 0; };
  var rgb = m.kleuren.map(function (c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); });
  var fx = new Uint8Array(n), effect = 0, glim = [], glansTot = 0, inkt = Effecten.maak(m.kleuren, w / 1200); // effect per vlak: 0 gewoon, 1 glitter, ...
  function vol(r, p) { return inkt(m.vlakken[r].k, fx[r], p % w, (p / w) | 0); }
  var WIT = pak(255, 255, 255), STREEP1 = pak(196, 204, 218), STREEP2 = pak(228, 232, 240), LIJN = pak(84, 93, 110);
  // potlood: welke punten zijn al gekrast, en hoeveel per vlak
  var kras = new Uint8Array(w * h), gekrast = new Uint32Array(n), punt0 = null, DIKTE = 20, GENOEG = .6;
  var bleek = rgb.map(function (c) { return pak.apply(null, c.map(function (v) { return Math.round(v + (255 - v) * .38); })); });
  var perKleur = m.kleuren.map(function () { return []; });
  m.vlakken.forEach(function (v, i) { perKleur[v.k].push(i); });

  // ── kleurenlaag ──
  function verf(p) {
    var r = m.lab[p], x = p % w;
    if (m.dun) { // dunne lijntjes, verdwijnen zodra beide kanten gekleurd zijn
      for (var d = 1; d <= 3; d += 2) { // drie punten dik
        var a = x < w - d ? m.lab[p + d] : r, b = p < w * (h - d) ? m.lab[p + d * w] : r;
        if ((a !== r && !(klaar[r] && klaar[a])) || (b !== r && !(klaar[r] && klaar[b]))) { px[p] = LIJN; return; }
      }
    }
    if (klaar[r]) px[p] = vol(r, p);
    else if (kras[p]) px[p] = Math.imul(p, 2654435761) >>> 28 < 5 ? bleek[m.vlakken[r].k] : vol(r, p); // korrelig, als potlood
    else if (m.vlakken[r].k === kies) px[p] = ((x + ((p / w) | 0)) / 9 | 0) % 2 ? STREEP1 : STREEP2;
    else px[p] = WIT;
  }
  function toonVlak(i) {
    var v = m.vlakken[i];
    lctx.putImageData(beeld, 0, 0, Math.max(0, v.x0 - 3), Math.max(0, v.y0 - 3), v.x1 - v.x0 + 7, v.y1 - v.y0 + 7);
  }
  function verfVlak(i) {
    for (var q = m.start[i]; q < m.start[i + 1]; q++) {
      var p = m.pix[q]; verf(p);
      if (m.dun) for (var d = 1; d <= 3; d++) { if (p % w >= d) verf(p - d); if (p >= d * w) verf(p - d * w); }
    }
  }
  function verfAlles() { for (var p = 0; p < w * h; p++) verf(p); lctx.putImageData(beeld, 0, 0); teken(); }

  // ── beeld ──
  var s = 1, tx = 0, ty = 0, pas = 1, bw = 0, bh = 0, dpr = 1, wacht = false, puls = null, schud = null;
  function meet() {
    var b = doek.getBoundingClientRect();
    if (!b.width || !b.height) return;
    var heel = s <= pas * 1.01; bw = b.width; bh = b.height; dpr = Math.min(3, window.devicePixelRatio || 1);
    doek.width = Math.round(bw * dpr); doek.height = Math.round(bh * dpr);
    pas = Math.min((bw - 24) / w, (bh - 24) / h);
    if (heel || s < pas) s = pas;
    klem(); teken();
  }
  function klem() {
    s = Math.max(pas, Math.min(Math.max(pas * 8, 5), s));
    var mw = w * s, mh = h * s;
    tx = mw <= bw ? (bw - mw) / 2 : Math.min(40, Math.max(bw - mw - 40, tx));
    ty = mh <= bh ? (bh - mh) / 2 : Math.min(40, Math.max(bh - mh - 40, ty));
  }
  function teken() { if (!wacht && !dood) { wacht = true; requestAnimationFrame(nu); } }
  function nu(tijd) {
    wacht = false; if (dood) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, doek.width, doek.height);
    ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * tx, dpr * ty);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(laag, 0, 0);
    if (m.lijnen) ctx.drawImage(m.lijnen, 0, 0, w, h);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    glans(ctx, s, tx, ty, tx * .03 + ty * .04 + s * 5 + (tijd < glansTot ? tijd / 260 : 0), Math.sqrt(s / pas) * Math.max(.55, Math.min(1, pas * 1.3)), bw, bh);
    if (tijd < glansTot) teken();
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (var i = 0; i < n; i++) {
      if (klaar[i]) continue;
      var v = m.vlakken[i], X = v.x * s + tx, Y = v.y * s + ty, t = String(v.k + 1);
      if (X < -20 || Y < -20 || X > bw + 20 || Y > bh + 20) continue;
      var g = Math.min(v.r * s * [1.45, 1.15, .85][t.length - 1], 26);
      if (g < 7) continue;
      if (schud && schud.i === i) X += Math.sin((tijd - schud.t) / 28) * 6 * Math.max(0, 1 - (tijd - schud.t) / 420);
      ctx.font = (v.k === kies ? "800 " : "600 ") + g + "px ui-rounded, 'SF Pro Rounded', system-ui, sans-serif";
      ctx.fillStyle = v.k === kies ? "#1d2433" : "#6a7385";
      ctx.fillText(t, X, Y + g * .05);
    }
    tekenPotlood();
    if (schud) { if (tijd - schud.t < 420) teken(); else schud = null; }
    if (puls) {
      var f = (tijd - puls.t) / 1800;
      if (f < 1 && !klaar[puls.i]) {
        var u = m.vlakken[puls.i], k = (f * 3) % 1;
        ctx.strokeStyle = "rgba(36,87,230," + (1 - k) + ")"; ctx.lineWidth = 5; ctx.beginPath();
        ctx.arc(u.x * s + tx, u.y * s + ty, Math.max(18, u.r * s) + k * 34, 0, 7); ctx.stroke(); teken();
      } else puls = null;
    }
  }

  // Glitter schittert: de lichtjes verspringen als de plaat beweegt, en even vanzelf na het kleuren.
  var lichtje = m.kleuren.map(function (k) { return Effecten.helder(k) > 215 ? "#e0a800" : "#fff"; }); // goud op bijna wit
  function glimmend(i) {
    if (glim[i]) return glim[i];
    var v = m.vlakken[i], uit = [], tot = Math.min(14, Math.ceil(v.n / 2600));
    if (v.n > 250) for (var j = 0; j < tot; j++) { var p = m.pix[m.start[i] + (Math.imul(i * 31 + j * 17 + 7, 2654435761) >>> 0) % v.n]; uit.push([p % w, (p / w) | 0, i * 1.7 + j * 2.4]); }
    return glim[i] = uit;
  }
  function glans(c, S, X, Y, fase, maat, b, h) {
    for (var i = 0; i < n; i++) {
      if (fx[i] !== 1 || !klaar[i]) continue;
      var kl = lichtje[m.vlakken[i].k];
      glimmend(i).forEach(function (g) {
        var f = Math.sin(g[2] + fase), x = g[0] * S + X, y = g[1] * S + Y;
        if (f > .1 && x > -20 && y > -20 && x < b + 20 && y < h + 20) Effecten.schitter(c, x, y, (3 + 9 * f) * maat, kl);
      });
    }
  }
  var rustig = matchMedia("(prefers-reduced-motion: reduce)");
  function flonker(ms) { if (!rustig.matches) glansTot = Math.max(glansTot, performance.now() + ms); teken(); }

  function tekenPotlood() { // het potlood zelf, met de punt bij de vinger
    if (!punt0) return;
    var kl = kies < 0 ? "#ffd43b" : m.kleuren[kies];
    ctx.save(); ctx.translate(punt0[0], punt0[1]); ctx.rotate(.6); ctx.lineJoin = "round"; ctx.lineWidth = 2.5; ctx.strokeStyle = "#1d2433";
    var deel = function (kl, p) { ctx.beginPath(); p.forEach(function (q) { ctx.lineTo(q[0], q[1]); }); ctx.closePath(); ctx.fillStyle = kl; ctx.fill(); ctx.stroke(); };
    deel("#f3d3a2", [[0, 0], [-11, -28], [11, -28]]);
    deel(kl, [[0, 0], [-4.5, -11], [4.5, -11]]);
    deel(kl, [[-11, -28], [-11, -100], [11, -100], [11, -28]]);
    deel("#ff9eb5", [[-11, -100], [-11, -114], [11, -114], [11, -100]]);
    ctx.restore();
  }

  // ── kleuren ──
  function over(k) { return perKleur[k].filter(function (i) { return !klaar[i]; }).length; }
  function kiesKleur(k) {
    if (k === kies) return;
    var oud = kies; kies = k;
    [oud, k].forEach(function (c) { if (c >= 0) perKleur[c].forEach(function (i) { if (!klaar[i]) verfVlak(i); }); });
    lctx.putImageData(beeld, 0, 0); teken();
  }
  function vul(i, x, y) {
    if (klaar[i]) return;
    klaar[i] = 1; volgorde.push(i); fx[i] = effect;
    var v = m.vlakken[i], max = 0, t0 = performance.now();
    [[v.x0, v.y0], [v.x1, v.y0], [v.x0, v.y1], [v.x1, v.y1]].forEach(function (c) { max = Math.max(max, Math.hypot(c[0] - x, c[1] - y)); });
    var duur = Math.min(520, 160 + max * .7);
    (function stap() { // de kleur loopt uit vanaf de vinger
      if (dood || !klaar[i]) return;
      var f = (performance.now() - t0) / duur;
      if (f >= 1) { verfVlak(i); toonVlak(i); teken(); return; }
      var R = max * f, R2 = R * R;
      for (var q = m.start[i]; q < m.start[i + 1]; q++) {
        var p = m.pix[q], dx = p % w - x, dy = ((p / w) | 0) - y;
        if (dx * dx + dy * dy < R2) px[p] = vol(i, p);
      }
      toonVlak(i); teken(); requestAnimationFrame(stap);
    })();
    if (effect === 1) flonker(1600);
    opties.gevuld(v.k);
  }
  function versier(i) { // een vlak dat al gekleurd is krijgt een ander effect
    if (fx[i] === effect) return;
    fx[i] = effect; verfVlak(i); toonVlak(i); teken();
    if (effect === 1) flonker(1600);
    opties.versierd();
  }
  function veeg(a, b) { // versieren met slepen, als de plaat af is
    var stappen = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6) || 1;
    for (var j = 0; j <= stappen; j++) { var i = vlakOp(punt(a[0] + (b[0] - a[0]) * j / stappen, a[1] + (b[1] - a[1]) * j / stappen)); if (i >= 0) versier(i); }
  }

  // Krast een streep van a naar b (schermpunten), alleen in vlakken van de gekozen kleur.
  function streep(a, b) {
    var ax = (a[0] - tx) / s, ay = (a[1] - ty) / s, bx = (b[0] - tx) / s, by = (b[1] - ty) / s, R = DIKTE * Math.min(1.8, Math.sqrt(s / pas)) / s, // ingezoomd een dikkere punt
        R2 = R * R;
    var x0 = Math.max(0, Math.floor(Math.min(ax, bx) - R)), x1 = Math.min(w - 1, Math.ceil(Math.max(ax, bx) + R));
    var y0 = Math.max(0, Math.floor(Math.min(ay, by) - R)), y1 = Math.min(h - 1, Math.ceil(Math.max(ay, by) + R));
    if (x1 < x0 || y1 < y0) return;
    var dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1, geraakt = new Set();
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
      var p = y * w + x, r = m.lab[p];
      if (kras[p] || klaar[r] || m.vlakken[r].k !== kies) continue;
      var t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len)), ex = ax + t * dx - x, ey = ay + t * dy - y;
      if (ex * ex + ey * ey > R2) continue;
      kras[p] = 1; gekrast[r]++; geraakt.add(r); verf(p);
    }
    if (!geraakt.size) return;
    lctx.putImageData(beeld, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
    geraakt.forEach(function (r) { if (fx[r] !== effect) { fx[r] = effect; verfVlak(r); toonVlak(r); } }); // halverwege van effect gewisseld
    geraakt.forEach(function (r) { // bijna vol: de rest vult zichzelf
      if (gekrast[r] >= m.vlakken[r].n * GENOEG) vul(r, Math.round(bx), Math.round(by));
    });
  }

  function punt(X, Y) { return [Math.floor((X - tx) / s), Math.floor((Y - ty) / s)]; }
  function vlakOp(q) { return q[0] < 0 || q[1] < 0 || q[0] >= w || q[1] >= h ? -1 : m.lab[q[1] * w + q[0]]; }
  function past(i) { return i >= 0 && !klaar[i] && m.vlakken[i].k === kies; }
  // Net ernaast getikt? Zoek een passend vlak vlak bij de vinger.
  function dichtbij(q, straal) {
    for (var r = 3; r <= straal / s; r += 3) for (var a = 0; a < 16; a++) {
      var i = vlakOp([Math.round(q[0] + Math.cos(a * Math.PI / 8) * r), Math.round(q[1] + Math.sin(a * Math.PI / 8) * r)]);
      if (past(i)) return i;
    }
    return -1;
  }
  function tik(X, Y) {
    var q = punt(X, Y), i = vlakOp(q);
    if (!past(i)) { var j = dichtbij(q, 14); if (j >= 0) i = j; }
    if (past(i)) return vul(i, q[0], q[1]);
    if (i >= 0 && klaar[i]) return versier(i);
    if (i >= 0) { schud = { i: i, t: performance.now() }; teken(); opties.mis(m.vlakken[i].k); }
  }

  // ── vingers en muis ──
  var vingers = new Map(), begin = null, sleep = "", knijp = null;
  function plek(e) { var b = doek.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
  function neer(e) {
    if (opties.slot()) return;
    var maat = doek.getBoundingClientRect();
    if (maat.width !== bw || maat.height !== bh) meet(); // het scherm is net veranderd: eerst opnieuw meten
    try { doek.setPointerCapture(e.pointerId); } catch (f) {}
    if (e.isPrimary) vingers.clear(); // eerste vinger: vergeet vingers waarvan het loslaten is gemist
    vingers.set(e.pointerId, plek(e));
    if (vingers.size === 1) { begin = plek(e); sleep = "tik"; }
    else { sleep = "knijp"; knijp = null; punt0 = null; teken(); }
  }
  function beweeg(e) {
    if (e.pointerType === "mouse" && !e.buttons) return op(e); // knop is buiten beeld losgelaten
    if (!vingers.has(e.pointerId)) return;
    var oud = vingers.get(e.pointerId), nu = plek(e); vingers.set(e.pointerId, nu);
    if (vingers.size >= 2) {
      var a = Array.from(vingers.values()), mid = [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2], af = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]);
      if (knijp) { tx += mid[0] - knijp.m[0]; ty += mid[1] - knijp.m[1]; zoom(af / knijp.d, mid[0], mid[1]); }
      knijp = { m: mid, d: af || 1 }; return;
    }
    if ((sleep === "tik" || sleep === "rest") && Math.hypot(nu[0] - begin[0], nu[1] - begin[1]) > (sleep === "tik" ? 9 : 24)) {
      // met het potlood kleur je; zonder potlood, of naast de plaat, verschuif je
      sleep = opties.potlood() && vlakOp(punt(begin[0], begin[1])) >= 0 ? "kleur" : "schuif";
      oud = begin;
    }
    if (sleep === "kleur") {
      punt0 = nu; (volgorde.length === n ? veeg : streep)(oud, nu); teken();
    } else if (sleep === "schuif") { tx += nu[0] - oud[0]; ty += nu[1] - oud[1]; klem(); teken(); }
  }
  function op(e) {
    if (!vingers.delete(e.pointerId)) return;
    punt0 = null; teken();
    if (!vingers.size) { if (sleep === "tik" && e.type === "pointerup") tik(begin[0], begin[1]); sleep = ""; }
    else { knijp = null; if (vingers.size === 1) { sleep = "rest"; begin = Array.from(vingers.values())[0]; } } // na het knijpen kan de overgebleven vinger verder
  }
  function zoom(f, X, Y) {
    var o = s; s = Math.max(pas, Math.min(Math.max(pas * 8, 5), s * f));
    tx = X - (X - tx) * s / o; ty = Y - (Y - ty) * s / o; klem(); teken();
  }
  function wiel(e) {
    e.preventDefault();
    var q = plek(e);
    if (e.ctrlKey || e.deltaMode || Math.abs(e.deltaY) >= 50 && !e.deltaX) zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * .008), q[0], q[1]);
    else { tx -= e.deltaX; ty -= e.deltaY; klem(); teken(); }
  }
  doek.onpointerdown = neer; doek.onpointermove = beweeg; doek.onpointerup = doek.onpointercancel = doek.onlostpointercapture = op; doek.onwheel = wiel;
  // lang stilhouden mag geen menu of vergrootglas oproepen, want dan breekt het slepen af
  function niet(e) { if (e.cancelable) e.preventDefault(); }
  doek.addEventListener("touchstart", niet, { passive: false }); doek.addEventListener("touchmove", niet, { passive: false }); doek.oncontextmenu = niet;
  // knijpen op het trackpad in Safari en de Mac-app; op een touchscherm doen de vingers hierboven het al
  var schaal = 1;
  doek.ongesturestart = function () { schaal = 1; };
  doek.ongesturechange = function (e) {
    if (vingers.size) return;
    var q = plek(e); zoom(e.scale / schaal, q[0], q[1]); schaal = e.scale;
  };
  var kijker = new ResizeObserver(meet); kijker.observe(doek);

  function naar(S, X, Y) { // rustig naar een plek toe zoomen
    var a = [s, tx, ty], t0 = performance.now();
    (function stap() {
      if (dood) return;
      var f = Math.min(1, (performance.now() - t0) / 450), g = f * f * (3 - 2 * f);
      s = a[0] + (S - a[0]) * g; tx = a[1] + (X - a[1]) * g; ty = a[2] + (Y - a[2]) * g; klem(); teken();
      if (f < 1) requestAnimationFrame(stap);
    })();
  }

  function plaatje(breed, licht) { // plaat als afbeelding; licht: niet-gekleurde vlakken krijgen een zweem
    var c = Vlakken.canvas(w, h), x = c.getContext("2d"), b = x.createImageData(w, h), d = new Uint32Array(b.data.buffer);
    var zweem = rgb.map(function (k) { var z = k.map(function (v) { return Math.round(255 - (255 - v) * licht); }); return pak(z[0], z[1], z[2]); });
    for (var p = 0; p < w * h; p++) {
      var r = m.lab[p];
      d[p] = klaar[r] ? vol(r, p) : zweem[m.vlakken[r].k];
      if (m.dun && !klaar[r] && ((p % w < w - 1 && m.lab[p + 1] !== r) || (p < w * (h - 1) && m.lab[p + w] !== r))) d[p] = pak(170, 177, 190);
    }
    x.putImageData(b, 0, 0);
    var u = Vlakken.canvas(breed, Math.round(breed * h / w)), ux = u.getContext("2d");
    ux.imageSmoothingQuality = "high"; ux.drawImage(c, 0, 0, u.width, u.height);
    if (m.lijnen) ux.drawImage(m.lijnen, 0, 0, u.width, u.height);
    glans(ux, u.width / w, 0, 0, 0, u.width / 900, u.width, u.height);
    return u;
  }

  meet();
  return {
    kies: kiesKleur, effect: function (e) { effect = e; }, flonker: flonker,
    stand: function () { // wat bewaard wordt: volgorde, en per vlak het effect als er een is
      var v = { totaal: n, lijst: volgorde };
      if (volgorde.some(function (i) { return fx[i]; })) v.fx = volgorde.map(function (i) { return fx[i]; }).join("");
      return v;
    },
    over: over, totaal: n,
    aantal: function (k) { return perKleur[k].length; },
    klaar: function () { return volgorde.length === n; },
    herstel: function (lijst, soort) {
      klaar.fill(0); fx.fill(0); kras.fill(0); gekrast.fill(0); volgorde = [];
      lijst.forEach(function (i, j) { if (i < n && !klaar[i]) { klaar[i] = 1; fx[i] = soort && Effecten.namen[+soort[j]] ? +soort[j] : 0; volgorde.push(i); } });
      kies = -1; verfAlles();
    },
    hint: function () {
      var i = -1; perKleur[kies].forEach(function (j) { if (!klaar[j] && (i < 0 || m.vlakken[j].r > m.vlakken[i].r)) i = j; });
      if (i < 0) return;
      var v = m.vlakken[i], S = Math.max(s, Math.min(Math.max(pas * 5, 3.5), 22 / v.r));
      naar(S, bw / 2 - v.x * S, bh / 2 - v.y * S);
      puls = { i: i, t: performance.now() + 300 }; teken();
    },
    heel: function () { naar(pas, (bw - w * pas) / 2, (bh - h * pas) / 2); },
    film: function () {
      var lijst = volgorde.slice(), t0 = performance.now(), duur = Math.min(9000, 1500 + lijst.length * 70), i = 0;
      kies = -1; klaar.fill(0); kras.fill(0); verfAlles();
      return new Promise(function (ok) {
        (function stap() {
          if (dood) return ok();
          var tot = Math.min(lijst.length, Math.ceil((performance.now() - t0) / duur * lijst.length));
          while (i < tot) { klaar[lijst[i]] = 1; verfVlak(lijst[i]); toonVlak(lijst[i]); i++; }
          teken(); if (i < lijst.length) requestAnimationFrame(stap); else { flonker(4000); ok(); }
        })();
      });
    },
    plaatje: plaatje,
    stop: function () {
      dood = true; kijker.disconnect();
      doek.removeEventListener("touchstart", niet); doek.removeEventListener("touchmove", niet); doek.oncontextmenu = doek.onlostpointercapture = null;
      doek.onpointerdown = doek.onpointermove = doek.onpointerup = doek.onpointercancel = doek.onwheel = doek.ongesturestart = doek.ongesturechange = null;
    }
  };
};

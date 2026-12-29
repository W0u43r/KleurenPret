/* Het stickerboek: kies een achtergrond en plak de stickers die je hebt verdiend. */
window.Boek = function (hulp) {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var veld = $("tafereel"), vel = $("boekvel"), wie = Opslag.lees("vlakte") || "wei", lijst = [], gekozen = null, nr = 0;
  if (!Stickers.vlakten.some(function (v) { return v.id === wie; })) wie = "wei";

  function schilder(c, v) { var x = c.getContext("2d"); x.setTransform(c.width / 1200, 0, 0, c.height / 900, 0, 0); Vlakken.teken(x, v, function (k) { return v.kleuren[k]; }); }
  function bewaar() {
    if (!Opslag.schrijf("boek." + wie, lijst.map(function (p) { return { id: p.id, x: +p.x.toFixed(4), y: +p.y.toFixed(4), g: +p.g.toFixed(4), d: Math.round(p.d) }; }))) hulp.meld("Er is geen ruimte om je stickers te bewaren.");
  }

  // ── geplakte stickers; x en y zijn het midden, g de breedte, alles als deel van het tafereel ──
  function zet(p) {
    p.x = Math.max(0, Math.min(1, p.x)); p.y = Math.max(0, Math.min(1, p.y)); p.g = Math.max(.07, Math.min(.9, p.g));
    p.el.style.left = p.x * 100 + "%"; p.el.style.top = p.y * 100 + "%"; p.el.style.width = p.g * 100 + "%";
    p.el.style.transform = "translate(-50%,-50%) rotate(" + p.d + "deg)";
  }
  function plak(q) {
    var p = { id: q.id, x: q.x, y: q.y, g: q.g, d: q.d || 0, el: document.createElement("button") }, i = new Image();
    p.el.className = "plak"; p.el.setAttribute("aria-label", Stickers.naam(q.id)); i.alt = ""; i.draggable = false; p.el.appendChild(i);
    Stickers.beeld(q.id).then(function (u) { i.src = u; }).catch(function () {});
    p.el.onfocus = function () { if (gekozen !== p) kies(p); };
    p.el.onkeydown = function (e) {
      var s = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, -.02], ArrowDown: [0, .02] }[e.key];
      if (s) { e.preventDefault(); p.x += s[0]; p.y += s[1]; zet(p); bewaar(); }
      if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); weg(); }
    };
    lijst.push(p); veld.appendChild(p.el); zet(p); $("boekuitleg").hidden = true;
    return p;
  }
  function kies(p) {
    gekozen = p;
    lijst.forEach(function (q) { q.el.classList.toggle("gekozen", q === p); });
    $("gereedschap").querySelectorAll("button").forEach(function (b) { b.disabled = !p; });
  }
  function bovenop(p) { if (lijst[lijst.length - 1] === p) return; lijst.splice(lijst.indexOf(p), 1); lijst.push(p); lijst.forEach(function (q, i) { q.el.style.zIndex = i + 1; }); }
  function weg() {
    if (!gekozen) return;
    lijst.splice(lijst.indexOf(gekozen), 1); gekozen.el.remove(); kies(null); bewaar(); hulp.toon(330, 0, .12, .1);
    $("boekuitleg").hidden = !!lijst.length;
  }
  $("kleiner").onclick = function () { gekozen.g /= 1.2; zet(gekozen); bewaar(); };
  $("groter").onclick = function () { gekozen.g *= 1.2; zet(gekozen); bewaar(); };
  $("draai").onclick = function () { gekozen.d = (gekozen.d + 15) % 360; zet(gekozen); bewaar(); };
  $("stickerweg").onclick = weg;

  // ── slepen met een vinger, groter maken en draaien met twee ──
  var vingers = new Map(), vorig = null;
  function plek(e) { var b = veld.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.width]; } // beide in breedtes, zodat hoeken kloppen
  function neer(e) {
    if (e.isPrimary) vingers.clear();
    var el = e.target.closest(".plak"), p = el && lijst.find(function (q) { return q.el === el; });
    if (!vingers.size) { kies(p || null); if (!p) return; bovenop(p); }
    if (!gekozen) return;
    vingers.set(e.pointerId, plek(e)); vorig = null;
    try { vel.setPointerCapture(e.pointerId); } catch (f) {}
  }
  function beweeg(e) {
    if (!vingers.has(e.pointerId) || !gekozen) return;
    var oud = vingers.get(e.pointerId), nu = plek(e), p = gekozen; vingers.set(e.pointerId, nu);
    if (vingers.size === 1) { p.x += nu[0] - oud[0]; p.y += (nu[1] - oud[1]) * 4 / 3; return zet(p); }
    var a = Array.from(vingers.values()), dx = a[1][0] - a[0][0], dy = a[1][1] - a[0][1], t = { l: Math.hypot(dx, dy) || .001, h: Math.atan2(dy, dx) * 180 / Math.PI };
    if (vorig) { p.g *= t.l / vorig.l; p.d += t.h - vorig.h; zet(p); }
    vorig = t;
  }
  function op(e) { if (vingers.delete(e.pointerId)) { vorig = null; if (gekozen) bewaar(); } }
  vel.onpointerdown = neer; vel.onpointermove = beweeg; vel.onpointerup = vel.onpointercancel = vel.onlostpointercapture = op;

  // ── de rij met stickers ──
  function tegel(id, heeft) {
    var b = document.createElement("button"), i = new Image(), naam = Stickers.naam(id), start = null;
    b.className = heeft ? "sticker" : "sticker nog"; i.alt = ""; i.draggable = false; b.appendChild(i);
    b.setAttribute("aria-label", heeft ? naam + " plakken" : naam + ", nog te verdienen");
    b.onclick = async function () {
      if (b.gesleept) { b.gesleept = false; return; }
      if (!heeft) { if (await hulp.vraag("Kleur de plaat " + naam + " af, dan is deze sticker van jou.", "Ga kleuren")) location.hash = "plaat/" + id; return; }
      nieuw(id, .5 + (Math.random() - .5) * .5, .5 + (Math.random() - .5) * .5); bewaar();
    };
    if (heeft) { // omhoog slepen, zo het tafereel in
      b.onpointerdown = function (e) { start = [e.clientX, e.clientY]; b.gesleept = false; if (e.pointerType === "mouse") b.setPointerCapture(e.pointerId); };
      b.onpointermove = function (e) {
        if (!start || !e.buttons || start[1] - e.clientY < 14 || start[1] - e.clientY < Math.abs(e.clientX - start[0])) return;
        start = null; b.gesleept = true; setTimeout(function () { b.gesleept = false; }, 1500);
        var q = plek(e); vingers.clear(); nieuw(id, q[0], q[1] * 4 / 3); vingers.set(e.pointerId, q); vorig = null;
        try { vel.setPointerCapture(e.pointerId); } catch (f) {}
      };
      b.onpointerup = b.onpointercancel = function () { start = null; };
    }
    return { el: b, img: i, id: id };
  }
  function nieuw(id, x, y) { var p = plak({ id: id, x: x, y: y, g: .24 }); bovenop(p); p.el.style.zIndex = lijst.length; kies(p); hulp.toon(659, 0, .12, .1); hulp.toon(880, .07, .16, .1); }
  async function vulRij() {
    var ik = ++nr, v = Stickers.verdiend(), heb = Object.keys(v).reverse();
    var nog = Platen.filter(function (p) { return ![p.id, p.id + "-2", p.id + "-3", p.id + "-4"].some(function (i) { return v[i]; }); }).map(function (p) { return p.id; });
    var t = heb.map(function (i) { return tegel(i, true); }).concat(nog.map(function (i) { return tegel(i, false); }));
    $("stickers").replaceChildren.apply($("stickers"), t.map(function (q) { return q.el; }));
    $("boekuitleg").innerHTML = heb.length ? "Tik op een sticker om hem te plakken." : "Kleur een plaat af, dan krijg je een sticker.";
    $("boekuitleg").innerHTML += "<small>Kleur een plaat op Gewoon voor een zilveren rand, op Veel voor goud en op Mega voor regenboog.</small>";
    for (var q of t) { // een voor een tekenen, zodat het scherm meteen reageert
      try { q.img.src = await Stickers.beeld(q.id); } catch (e) { q.el.remove(); }
      await new Promise(function (r) { setTimeout(r, 0); });
      if (ik !== nr) return;
    }
  }

  // ── achtergrond ──
  function toonVlakte() {
    lijst.forEach(function (p) { p.el.remove(); }); lijst = []; vingers.clear();
    schilder($("achtergrond"), Stickers.vlakten.find(function (v) { return v.id === wie; }));
    $("boekuitleg").hidden = false;
    var v = Stickers.verdiend(); (Opslag.lees("boek." + wie) || []).forEach(function (q) { if (v[q.id]) plak(q); });
    lijst.forEach(function (q, i) { q.el.style.zIndex = i + 1; }); kies(null);
    Array.from($("vlakten").children).forEach(function (b, i) { b.setAttribute("aria-pressed", String(Stickers.vlakten[i].id === wie)); });
  }
  Stickers.vlakten.forEach(function (v) {
    var b = document.createElement("button"), c = Vlakken.canvas(120, 90); schilder(c, v); b.appendChild(c); b.setAttribute("aria-label", v.naam);
    b.onclick = function () { wie = v.id; Opslag.schrijf("vlakte", wie); toonVlakte(); }; $("vlakten").appendChild(b);
  });
  function meet() { var b = Math.min(vel.clientWidth - 20, (vel.clientHeight - 20) * 4 / 3); if (b > 0) { veld.style.width = b + "px"; veld.style.height = b * .75 + "px"; } }
  new ResizeObserver(meet).observe(vel);
  $("boekterug").onclick = function () { location.hash = ""; };
  $("boekbewaar").onclick = async function () {
    var c = Vlakken.canvas(1600, 1200), x = c.getContext("2d"), rij = lijst.slice(); x.drawImage($("achtergrond"), 0, 0, 1600, 1200);
    for (var p of rij) {
      try { var i = await Stickers.laad(await Stickers.beeld(p.id)), w = p.g * 1600, h = w * i.height / i.width; } catch (e) { continue; }
      x.save(); x.translate(p.x * 1600, p.y * 1200); x.rotate(p.d * Math.PI / 180); x.drawImage(i, -w / 2, -h / 2, w, h); x.restore();
    }
    hulp.bewaar(c, "kleurenpret-stickers-" + wie + ".png");
  };
  return { open: function () { if ($("boek").hidden) return; meet(); vulRij(); toonVlakte(); } };
};

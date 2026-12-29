(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var spel = null, nu = null, kies = -1, bezigFilm = false, beurt = 0;

  // ── geluid ──
  var stil = Opslag.lees("stil") === true, geluid = null, noot = 0;
  function toon(hz, na, duur, sterkte) {
    if (stil) return;
    try {
      geluid = geluid || new (window.AudioContext || window.webkitAudioContext)();
      if (geluid.state === "suspended") geluid.resume();
      var t = geluid.currentTime + (na || 0), o = geluid.createOscillator(), g = geluid.createGain();
      o.type = "triangle"; o.frequency.value = hz;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(sterkte || .16, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + (duur || .22));
      o.connect(g).connect(geluid.destination); o.start(t); o.stop(t + (duur || .22) + .02);
    } catch (e) {}
  }
  var LADDER = [523, 587, 659, 784, 880, 1047];
  function toonStil() { $("geluid").setAttribute("aria-pressed", String(!stil)); $("geluid").setAttribute("aria-label", stil ? "Geluid aanzetten" : "Geluid uitzetten"); }
  $("geluid").onclick = function () { stil = !stil; Opslag.schrijf("stil", stil); toonStil(); if (!stil) toon(659); };
  toonStil();

  // ── vraagvenster ──
  function vraag(tekst, ja, naam) { // met naam: een invulveld erbij, het antwoord staat daarna in vraagnaam
    $("vraagtekst").textContent = tekst; $("ja").textContent = ja;
    $("vraagnaam").hidden = naam === undefined; $("vraagnaam").value = naam || "";
    $("vraag").showModal(); if (naam !== undefined) $("vraagnaam").select();
    return new Promise(function (ok) { $("ja").onclick = function () { ok(true); }; $("vraag").onclose = function () { ok(false); }; });
  }
  $("vraagnaam").onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); $("ja").click(); } };
  $("fotonaam").onkeydown = function (e) { if (e.key === "Enter") this.blur(); };
  function schoon(naam) { return naam.replace(/\s+/g, " ").trim(); }
  function meld(t) { var m = $("melding"); m.textContent = t; m.hidden = false; clearTimeout(meld.t); meld.t = setTimeout(function () { m.hidden = true; }, 3500); }

  // ── overzicht ──
  function kaart(id, naam, beeld, foto) {
    var v = Opslag.lees("voortgang." + id), pct = v && v.totaal ? Math.floor(v.lijst.length / v.totaal * 100) : 0;
    var k = document.createElement("div"); k.className = "kaart";
    var a = document.createElement("a"); a.href = "#plaat/" + id;
    var duim = v && Opslag.lees("duim." + id);
    if (duim) { beeld = new Image(); beeld.src = duim; beeld.alt = ""; }
    beeld.className = "duim"; a.appendChild(beeld);
    var o = document.createElement("span"); o.className = "onder";
    var b = document.createElement("b"); b.textContent = naam; o.appendChild(b);
    if (pct) { var p = document.createElement("span"); p.className = pct === 100 ? "pct af" : "pct"; p.textContent = pct === 100 ? "Klaar ✓" : pct + "%"; o.appendChild(p); }
    a.appendChild(o); k.appendChild(a);
    if (foto) {
      var x = document.createElement("button"); x.className = "weg"; x.textContent = "×"; x.setAttribute("aria-label", naam + " weggooien");
      x.onclick = async function () {
        if (!await vraag("Deze fotoplaat weggooien?", "Weggooien")) return;
        await Opslag.wisFoto(id); Opslag.wis("voortgang." + id); Opslag.wis("duim." + id); overzicht();
      };
      k.appendChild(x);
      var h = document.createElement("button"); h.className = "hernoem"; h.setAttribute("aria-label", naam + " een andere naam geven");
      h.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 20l1-5L16 4l4 4L9 19z"/></svg>';
      h.onclick = async function () {
        if (!await vraag("Hoe heet deze plaat?", "Bewaren", naam)) return;
        var nieuw = schoon($("vraagnaam").value); if (!nieuw || nieuw === naam) return;
        try { var f = await Opslag.foto(id); f.naam = nieuw; await Opslag.bewaarFoto(f); } catch (e) { meld("De naam kon niet worden bewaard."); }
        overzicht();
      };
      k.appendChild(h);
    }
    return k;
  }
  async function overzicht() {
    Stickers.haalIn().then(function () { $("stickertal").textContent = Object.keys(Stickers.verdiend()).length || ""; });
    var b = ++beurt, vak = $("platen"), eigen = $("eigen");
    var niveau = Opslag.lees("niveau") || 1, achter = niveau > 1 ? "-" + niveau : "";
    document.querySelector("[name=plaatniveau][value='" + niveau + "']").checked = true;
    var kaarten = Platen.map(function (p) {
      var c = Vlakken.canvas(640, 480), x = c.getContext("2d"); x.scale(640 / 1200, 480 / 900);
      Vlakken.teken(x, p, function (k) { return "color-mix(in srgb, " + p.kleuren[k] + " 28%, white)"; });
      return kaart(p.id + achter, p.naam, c);
    });
    [[vak, ""], [$("katten"), "katten"], [$("veel"), "veel"]].forEach(function (g) {
      g[0].replaceChildren.apply(g[0], kaarten.filter(function (_, j) { return (Platen[j].groep || (Platen[j].veel ? "veel" : "")) === g[1]; }));
    });
    var fotos = []; try { fotos = await Opslag.fotos(); } catch (e) {}
    if (b !== beurt) return;
    fotos.sort(function (a, c) { return c.datum - a.datum; });
    eigen.replaceChildren.apply(eigen, fotos.map(function (f) {
      var i = new Image(); i.src = f.duim; i.alt = ""; return kaart(f.id, f.naam, i, true);
    }));
    $("eigenkop").hidden = !fotos.length;
  }

  document.querySelectorAll("[name=plaatniveau]").forEach(function (r) { r.onchange = function () { Opslag.schrijf("niveau", +r.value); overzicht(); }; });

  // ── kleurscherm ──
  async function openPlaat(id) {
    var b = ++beurt, deel = id.match(/^([a-z]+)(?:-([234]))?$/), p = deel && Platen.find(function (q) { return q.id === deel[1]; }), model, naam;
    $("laden").hidden = false; $("palet").replaceChildren(); $("klaar").hidden = $("versierd").hidden = true; $("palet").hidden = $("effecten").hidden = false; $("titel").textContent = p ? p.naam : "";
    await new Promise(function (r) { setTimeout(r, 40); });
    try {
      if (p) { model = Vlakken.vanTekening(p, +deel[2] || 1); naam = p.naam; }
      else { var f = await Opslag.foto(id); if (!f) throw 0; model = Vlakken.vanFoto(f); naam = f.naam; }
    } catch (e) { if (b === beurt) { $("laden").hidden = true; location.hash = ""; meld("Deze plaat kan ik niet openen."); } return; }
    if (b !== beurt) return;
    $("laden").hidden = true; $("titel").textContent = naam;
    nu = { id: id, naam: naam, model: model };
    spel = Spel($("doek"), model, { gevuld: gevuld, mis: mis, potlood: function () { return potlood; }, slot: function () { return bezigFilm || spel.klaar() && !versier; }, versierd: bewaarStand });
    versier = false; spel.effect(effect);
    var v = Opslag.lees("voortgang." + id);
    spel.herstel(v && v.totaal === spel.totaal ? v.lijst : [], v && v.fx);
    kies = -1; palet(); stand();
    if (spel.klaar()) toonKlaar(); else kiesKleur(volgende(0));
  }
  function sluitPlaat() {
    if (!spel) return;
    bewaarDuim(); spel.stop(); spel = null; nu = null; bezigFilm = false; $("confetti").replaceChildren(); if ($("prijs").open) $("prijs").close();
  }
  function bewaarDuim() {
    var v = Opslag.lees("voortgang." + nu.id);
    if (v && v.lijst.length && !bezigFilm) Opslag.schrijf("duim." + nu.id, spel.plaatje(480, .28).toDataURL("image/jpeg", .8));
  }
  function licht(c) { return parseInt(c.substr(1, 2), 16) * .3 + parseInt(c.substr(3, 2), 16) * .59 + parseInt(c.substr(5, 2), 16) * .11 > 150; }
  function palet() {
    $("palet").replaceChildren.apply($("palet"), nu.model.kleuren.map(function (c, k) {
      var b = document.createElement("button"); b.className = k > 98 ? "potje lang" : "potje"; b.style.setProperty("--k", c); b.style.color = licht(c) ? "#1d2433" : "#fff";
      b.appendChild(document.createElement("span")); b.onclick = function () { if (spel && spel.over(k)) { kiesKleur(k); toon(440, 0, .1, .08); } };
      return b;
    }));
    $("palet").classList.toggle("veel", nu.model.kleuren.length > 14);
    nu.model.kleuren.forEach(function (_, k) { potje(k); });
  }
  function potje(k) {
    var b = $("palet").children[k], over = spel.over(k), tot = spel.aantal(k);
    b.style.setProperty("--deel", (tot ? (tot - over) / tot * 360 : 360) + "deg");
    b.firstChild.textContent = over ? k + 1 : "✓"; b.classList.toggle("op", !over);
    b.setAttribute("aria-label", "Kleur " + (k + 1) + (over ? ", nog " + over + (over === 1 ? " vlak" : " vlakken") : ", klaar"));
  }
  function volgende(van) {
    var n = nu.model.kleuren.length;
    for (var i = 0; i < n; i++) if (spel.over((van + i) % n)) return (van + i) % n;
    return -1;
  }
  function kiesKleur(k) {
    kies = k; spel.kies(k);
    Array.from($("palet").children).forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === k)); });
    toonEffecten();
    var b = $("palet").children[k], v = $("palet");
    if (b) v.scrollTo({ left: b.offsetLeft - v.clientWidth / 2 + b.offsetWidth / 2, behavior: "smooth" });
  }
  function stand() {
    var over = nu.model.kleuren.reduce(function (s, _, k) { return s + spel.over(k); }, 0), pct = Math.floor((spel.totaal - over) / spel.totaal * 100);
    $("balk").style.width = pct + "%"; $("voortgang").setAttribute("aria-valuenow", pct);
  }
  function bewaarStand() { if (!Opslag.schrijf("voortgang." + nu.id, spel.stand())) meld("Er is geen ruimte om je plaat te bewaren."); }
  function gevuld(k) {
    toon(LADDER[noot++ % LADDER.length]);
    if (effect === 1) { toon(1568, .06, .18, .06); toon(2093, .13, .25, .05); }
    bewaarStand();
    potje(k); stand();
    if (spel.klaar()) return feest();
    if (!spel.over(k)) { toon(784, .1); toon(1047, .2, .3); kiesKleur(volgende(k)); }
  }
  function mis(k) { // het goede potje wiebelt
    toon(196, 0, .12, .1);
    var b = $("palet").children[k]; b.classList.remove("wiebel"); void b.offsetWidth; b.classList.add("wiebel");
    b.scrollIntoView({ inline: "nearest", block: "nearest", behavior: "smooth" });
  }
  // ── glitter en patronen ──
  var effect = 0, versier = false;
  Effecten.namen.forEach(function (n, e) {
    var b = document.createElement("button"), c = Vlakken.canvas(88, 88); b.append(c, n);
    b.onclick = function () { effect = e; if (spel) spel.effect(e); toonEffecten(); toon(e === 1 ? 1568 : 523, 0, .12, .08); };
    $("effecten").appendChild(b);
  });
  function toonEffecten() {
    Array.from($("effecten").children).forEach(function (b, e) {
      b.setAttribute("aria-pressed", String(e === effect));
      Effecten.voorbeeld(b.firstChild, nu && !versier && nu.model.kleuren[kies] || "#4c8df0", e);
    });
  }
  function zetVersier(aan) {
    versier = aan; $("klaar").hidden = aan; $("effecten").hidden = $("versierd").hidden = !aan;
    if (aan && !effect) { effect = 1; spel.effect(1); }
    toonEffecten();
  }
  $("versier").onclick = function () { if (!bezigFilm) { zetVersier(true); meld("Tik of veeg over je plaat."); } };
  $("versierd").onclick = function () { zetVersier(false); spel.flonker(2500); };

  function verdien() { // meteen bij het laatste vlak, zodat snel teruggaan geen sticker kost
    var getekend = Platen.some(function (p) { return p.id === nu.id.replace(/-\d$/, ""); });
    return Stickers.geef(nu.id, getekend || Stickers.verdiend()[nu.id] ? null : spel.plaatje(480, 1), nu.naam);
  }
  function toonKlaar(net) {
    var id = nu.id, nieuw = verdien() || net === true;
    $("palet").hidden = $("effecten").hidden = true; $("klaar").hidden = false; $("hint").disabled = true; spel.flonker(4000);
    $("mijnsticker").hidden = !Stickers.verdiend()[id];
    if (!$("mijnsticker").hidden) Stickers.beeld(id).then(function (u) {
      $("mijnsticker").firstChild.src = u;
      if (!nieuw || !nu || nu.id !== id) return;
      $("prijs").querySelector("img").src = u; $("prijs").querySelector("p").textContent = Stickers.naam(id);
      setTimeout(function () { if (nu && nu.id === id && spel.klaar() && !bezigFilm && !versier) { $("prijs").showModal(); $("prijs").focus(); toon(1047, 0, .2); toon(1319, .12, .3); } }, 1300);
    }).catch(function () {});
  }
  $("prijsdicht").onclick = function () { $("prijs").close(); };
  $("prijsplak").onclick = function () { $("prijs").close(); location.hash = "stickers"; };
  function feest() {
    var deze = spel, nieuw = verdien();
    [523, 659, 784, 1047, 784, 1047].forEach(function (h, i) { toon(h, .15 + i * .13, .35); });
    bewaarDuim(); spel.heel();
    setTimeout(function () {
      if (spel !== deze) return;
      toonKlaar(nieuw);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      for (var i = 0; i < 70; i++) {
        var s = document.createElement("i"), kl = nu.model.kleuren;
        s.style.cssText = "left:" + Math.random() * 100 + "%;background:" + kl[i % kl.length] + ";animation-delay:" + Math.random() * .8 + "s;animation-duration:" + (1.8 + Math.random() * 1.6) + "s";
        $("confetti").appendChild(s);
      }
      setTimeout(function () { $("confetti").replaceChildren(); }, 4500);
    }, 600);
  }
  var potlood = Opslag.lees("potlood") !== false;
  function toonPotlood() {
    $("kleuren").setAttribute("aria-pressed", String(potlood)); $("schuiven").setAttribute("aria-pressed", String(!potlood));
    $("doek").style.cursor = potlood ? "crosshair" : "grab";
  }
  $("kleuren").onclick = function () { potlood = true; Opslag.schrijf("potlood", true); toonPotlood(); };
  $("schuiven").onclick = function () { potlood = false; Opslag.schrijf("potlood", false); toonPotlood(); };
  toonPotlood();
  $("hint").onclick = function () { if (spel && !spel.klaar()) spel.hint(); };
  $("heel").onclick = function () { if (spel) spel.heel(); };
  $("terug").onclick = function () { location.hash = ""; };
  $("film").onclick = async function () { if (bezigFilm) return; bezigFilm = true; $("klaar").inert = true; await spel.film(); bezigFilm = false; $("klaar").inert = false; };
  $("opnieuw").onclick = async function () {
    if (bezigFilm || !await vraag("Deze plaat helemaal leegmaken en opnieuw kleuren?", "Leegmaken") || !spel) return;
    Opslag.wis("voortgang." + nu.id); Opslag.wis("duim." + nu.id);
    spel.herstel([]); $("klaar").hidden = true; $("palet").hidden = $("effecten").hidden = false; $("hint").disabled = false; palet(); stand(); kiesKleur(volgende(0));
  };
  $("bewaar").onclick = function () {
    if (bezigFilm) return;
    var naam = "kleurenpret-" + (nu.naam.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "plaat") + ".png";
    bewaarBeeld(spel.plaatje(nu.model.w * 2, 1), naam);
  };
  function bewaarBeeld(doek, naam) {
    doek.toBlob(function (blob) {
      var f = new File([blob], naam, { type: "image/png" });
      if (navigator.maxTouchPoints > 1 && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).catch(function () {}); return; }
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = naam; a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
    });
  }

  // ── eigen foto ──
  var img = null, gemaakt = null, maakNr = 0;
  $("kiesfoto").onclick = function () { $("bestand").click(); };
  $("bestand").onchange = async function () {
    var f = this.files[0]; this.value = ""; if (!f) return;
    try { img = await Foto.laad(f); } catch (e) { meld("Deze foto kan ik niet lezen. Probeer een andere."); return; }
    $("fotonaam").value = ""; $("fotonaam").placeholder = "Mijn foto " + ((Opslag.lees("fotonummer") || 0) + 1);
    $("fotovenster").showModal(); $("fotovenster").focus(); omzetten();
  };
  async function omzetten() {
    var nr = ++maakNr, niveau = document.querySelector("[name=niveau]:checked").value;
    gemaakt = null; $("maak").disabled = true; $("bezig").textContent = "Kleuren zoeken…";
    $("voorbeeld").classList.add("wacht");
    var r;
    try { r = await Foto.maak(img, niveau); }
    catch (e) { if (nr === maakNr) $("bezig").textContent = "Dat lukte niet. Sluit de app en open hem opnieuw."; return; }
    if (nr !== maakNr) return;
    var m = Vlakken.vanFoto(r), c = $("voorbeeld"); c.width = r.w; c.height = r.h;
    var x = c.getContext("2d"), b = x.createImageData(r.w, r.h), rgb = r.kleuren.map(function (k) { return [1, 3, 5].map(function (i) { return parseInt(k.substr(i, 2), 16); }); });
    for (var p = 0; p < r.kaart.length; p++) { var k = rgb[r.kaart[p]]; b.data[p * 4] = k[0]; b.data[p * 4 + 1] = k[1]; b.data[p * 4 + 2] = k[2]; b.data[p * 4 + 3] = 255; }
    x.putImageData(b, 0, 0); c.classList.remove("wacht");
    $("bezig").textContent = r.kleuren.length + " kleuren, " + m.vlakken.length + " vlakken";
    gemaakt = r; $("maak").disabled = false;
  }
  document.querySelectorAll("[name=niveau]").forEach(function (r) { r.onchange = omzetten; });
  $("fotovenster").onclose = function () { maakNr++; img = null; };
  $("annuleer").onclick = function () { $("fotovenster").close(); };
  $("maak").onclick = async function () {
    var r = gemaakt; if (!r) return;
    $("maak").disabled = true;
    // duimplaatje: lichte zweem, zodat het nog geen gekleurde plaat lijkt
    var d = Vlakken.canvas(480, Math.round(480 * r.h / r.w)), x = d.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, d.width, d.height); x.globalAlpha = .4; x.drawImage($("voorbeeld"), 0, 0, d.width, d.height);
    var id = "foto-" + Date.now(), eigen = schoon($("fotonaam").value), nr = (Opslag.lees("fotonummer") || 0) + 1;
    try {
      await Opslag.bewaarFoto({ id: id, naam: eigen || "Mijn foto " + nr, datum: Date.now(), w: r.w, h: r.h, kaart: r.kaart, kleuren: r.kleuren, duim: d.toDataURL("image/jpeg", .8) });
    } catch (e) { meld("De plaat kon niet worden bewaard."); $("maak").disabled = false; return; }
    if (!eigen) Opslag.schrijf("fotonummer", nr);
    $("fotovenster").close(); location.hash = "plaat/" + id;
  };

  // ── schermen ──
  var boek = Boek({ vraag: vraag, meld: meld, toon: toon, bewaar: bewaarBeeld });
  function route() {
    var m = location.hash.match(/^#plaat\/([\w-]+)$/), b = location.hash === "#stickers";
    sluitPlaat(); beurt++; $("boek").hidden = !b;
    if (b) { $("thuis").hidden = $("kleur").hidden = true; Stickers.haalIn().then(boek.open); return; }
    $("thuis").hidden = !!m; $("kleur").hidden = !m; $("hint").disabled = false; $("klaar").inert = false;
    if (m) openPlaat(m[1]); else overzicht();
  }
  window.addEventListener("hashchange", route);
  window.addEventListener("pagehide", function () { if (spel) bewaarDuim(); });
  ["gesturestart", "gesturechange"].forEach(function (g) { document.addEventListener(g, function (e) { e.preventDefault(); }, { passive: false }); });
  route();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () {});
})();

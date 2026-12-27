/* Voortgang in localStorage, fotoplaten in IndexedDB. Alles blijft op dit apparaat. */
window.Opslag = (function () {
  "use strict";
  var V = "kleurpret.";
  function lees(k) { try { return JSON.parse(localStorage.getItem(V + k)); } catch (e) { return null; } }
  function schrijf(k, w) { try { localStorage.setItem(V + k, JSON.stringify(w)); return true; } catch (e) { return false; } }
  function wis(k) { try { localStorage.removeItem(V + k); } catch (e) {} }
  var db;
  function open() {
    return db || (db = new Promise(function (ok, fout) {
      var r = indexedDB.open("kleurpret", 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("fotos", { keyPath: "id" }); };
      r.onsuccess = function () { ok(r.result); };
      r.onerror = function () { db = null; fout(r.error); };
    }));
  }
  function doe(stand, fn) {
    return open().then(function (d) {
      return new Promise(function (ok, fout) {
        var t = d.transaction("fotos", stand), r = fn(t.objectStore("fotos"));
        t.oncomplete = function () { ok(r.result); }; t.onerror = t.onabort = function () { fout(t.error); };
      });
    });
  }
  return {
    lees: lees, schrijf: schrijf, wis: wis,
    fotos: function () { return doe("readonly", function (s) { return s.getAll(); }); },
    foto: function (id) { return doe("readonly", function (s) { return s.get(id); }); },
    bewaarFoto: function (f) { return doe("readwrite", function (s) { return s.put(f); }); },
    wisFoto: function (id) { return doe("readwrite", function (s) { return s.delete(id); }); }
  };
})();

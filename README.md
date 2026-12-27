# KleurenPret

Kleuren op nummer voor kinderen, in de browser. Zes getekende platen, plus een kleurplaat maken van een eigen foto.

- **Spelen:** kies een potje, tik de gestreepte vlakken. Met het potlood aan kras je slepend, alleen binnen vlakken van de gekozen kleur; is een vlak voor 60% gekleurd, dan vult de rest zichzelf. Met het potlood uit verschuift slepen de plaat. Knijpen of scrollen is zoomen.
- **Opslag:** alles blijft op het apparaat (voortgang in localStorage, fotoplaten in IndexedDB). Er is geen server.
- **Mac-app:** `mac-app/bouw.sh` maakt `KleurenPret.app`, met alle bestanden erin.
- **Lokaal starten:** `python3 -m http.server 8746` in deze map.

| Bestand | Wat |
| --- | --- |
| `js/platen.js` | de tekeningen; een nieuwe plaat is een nieuwe `plaat(...)` |
| `js/vlakken.js` | verdeelt een plaat in genummerde vlakken |
| `js/foto.js` | zet een foto om in vlakken; niveaus staan bovenaan |
| `js/spel.js` | kleuren, slepen, zoomen, hint, film |
| `js/app.js` | schermen, palet, geluid |
| `sw.js` | offline spelen; bij elke wijziging `CACHE` ophogen, en ook `?v=` in `index.html` (anders mengt de browser oude en nieuwe bestanden) |

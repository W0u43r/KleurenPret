# KleurenPret

Kleuren op nummer voor kinderen, in de browser. Dertig getekende platen in vier niveaus, waaronder twaalf katten en zes met extra veel kleuren, plus een kleurplaat maken van een eigen foto.

- **Spelen:** kies een potje, tik de gestreepte vlakken. Op Kleuren kras je slepend, alleen binnen vlakken van de gekozen kleur; is een vlak voor 60% gekleurd, dan vult de rest zichzelf. Op Verschuiven beweegt slepen de plaat. Knijpen of scrollen is zoomen.
- **Glitter en patronen:** glitter, stippen, strepen, sterren en regenboog, per vlak gekozen. Ook achteraf: tik een gekleurd vlak aan, of kies Versieren als de plaat af is.
- **Stickers:** elke plaat die af is geeft een sticker voor in het stickerboek. Simpel heeft een witte rand, Gewoon zilver, Veel goud, Mega regenboog. Een fotoplaat geeft een ronde sticker.
- **Opslag:** alles blijft op het apparaat (voortgang in localStorage, fotoplaten in IndexedDB). Er is geen server.
- **Mac-app:** `mac-app/bouw.sh` maakt `KleurenPret.app`, met alle bestanden erin.
- **Lokaal starten:** `python3 -m http.server 8746` in deze map.

| Bestand | Wat |
| --- | --- |
| `js/platen.js` | de tekeningen; een nieuwe plaat is een nieuwe `plaat(...)` |
| `js/vlakken.js` | verdeelt een plaat in genummerde vlakken |
| `js/foto.js` | zet een foto om in vlakken; niveaus staan bovenaan |
| `js/spel.js` | kleuren, slepen, zoomen, hint, film |
| `js/effecten.js` | glitter en patronen |
| `js/stickers.js` | stickers uit de platen (`DEEL`: welke vormen het figuur zijn; een nieuwe plaat moet erbij) en de achtergronden |
| `js/boek.js` | het stickerboek: plakken, slepen, draaien |
| `js/app.js` | schermen, palet, geluid |
| `sw.js` | offline spelen; bij elke wijziging `CACHE` ophogen, en ook `?v=` in `index.html` (anders mengt de browser oude en nieuwe bestanden) |

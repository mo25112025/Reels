# Ablauf-Reel: Stand

- **Idee:** "Was passiert, bevor es klingelt?" Ein Paket vom Lager bis zur Haustuer, danach Buero, Fahrzeug-Check, Steuerberater, Klingel, Logo.
- **Logo:** `assets/logo.svg` ist ein Platzhalter ("IHR LOGO"). Echtes Logo als `assets/logo.png` oder `.svg` ablegen und den Standardwert der
  Variable `logo` in `index.html` und das `src` in `compositions/handy.html` anpassen. Firmenfarbe: Variable `color-accent`.
  Mit einem quadratischen blauen Testlogo geprueft: erscheint auf Kartons, Fahrzeugen, Tagesbericht, Handy, Ordner und Schlussbild.
- **Nicht gebaut:** (2) Fahrer erzaehlt seinen Tag, (3) echte Aufnahmen aus Lager und Fahrzeug mit Schrift.
- **Ton:** nur Geraeusche (Pixabay-Lizenz, `media-use`). Keine Musik; in Instagram hinzufuegen.
- **lib/three-bundle.js:** three 0.170 + n8ao, Zufall und Systemzeit durch feste Werte ersetzt, damit jedes Rendern gleich ist.
- **Entwurf gerendert (41,5 s, 1080x1920, 30 fps):** Bild je Sekunde angesehen, keine schwarzen Stellen. Ton gemessen, nicht gehoert: -15,6 LUFS, Spitze -1,0 dBFS.
- **Nach dem Entwurf geaendert, noch nicht gerendert:** Ordner bleibt laenger im Bild (vorher ca. 0,3 s leere Flaeche).

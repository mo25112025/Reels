# Ablauf-Reel Logitrans, Version 2

1080 x 1920, 30 Bilder/s, 69,8 s. Zuschauer: Kunden auf Instagram. Aussage: Hinter einem Klingeln steckt ein genau geplanter Ablauf.

| Szene | Zeit | Bild |
| --- | --- | --- |
| tuer | 0–5,9 | Fahrer klingelt, dann läuft die Zeit rückwärts |
| lager | 5,9–12,3 | Pakete werden gescannt, kontrolliert, Tour zugeteilt |
| hof | 12,3–14,9 | drei Transporter auf den Plätzen 1, 2, 3 fahren los |
| tour1 | 14,9–21,9 | ein Mann belädt, fährt, stellt zu |
| tour2 | 21,9–29,2 | zwei Mann tragen den Schrank und bauen ihn auf |
| express | 29,2–36,6 | Anfrage am Handy, Büro schickt Preisvorschlag |
| plan | 36,6–41,6 | Fahrer, Fahrzeug, Route, Beiladung am Tourenplan |
| weit | 41,6–45,7 | echter Autobahn-Clip, Übernachtung gebucht |
| doku | 45,7–52,4 | Tagesbericht wird ausgefüllt |
| check | 52,4–56,3 | Transporter auf der Hebebühne |
| steuer | 56,3–61,7 | Rechnungen, Belege, Stunden im Ordner |
| ende | 61,7–65,3 | es klingelt, die Tür geht auf |
| logo | 65,3–69,8 | Logo, Slogan, Webadresse, echtes Foto |

- Fahrzeug: 3D-Modell mit den echten Fotos des Transporters als Oberfläche (`lib/van.js`).
- Farben: Dunkelgrün #0C211E, Grün #14803C, Weiß. Schrift: Poppins 600.
- Alle Zeiten kommen aus der Sprachaufnahme (`lib/plan.js`). `python3 tools/bauen.py` schreibt daraus Untertitel und Ton neu.
- Nichts behaupten, was nicht im Ablaufplan der Firma steht: keine Preise, keine Lieferzeiten, keine Zahlen.
- Nicht verwenden: Platzhalter-Logo, Orange, Spielzeug-Fahrzeuge, erfundene Kundenstimmen.

# 🔒 CONTRACT – Referenzkopie (für spätere Wartung)

> Diese Datei ist eine **verbindliche Referenzkopie** des Contracts aus der
> `README.md`. Sie dient der Wartung: Wer später ein Modul ändert, muss sich
> exakt an die hier dokumentierten Namen halten. **Keine Abweichungen.**

## Thema des Projekts

Eine augenzwinkernde, übertrieben-bürokratische Single-Page-Webseite:
**„Das Bundesamt für angewandte Faulheit – Offizielle Zertifizierungsstelle“**.
Der Besucher klickt einen Button und durchläuft einen absurd-feierlichen
„Zertifizierungsprozess“, an dessen Ende ein animiertes, amtlich aussehendes
**„Zertifikat für herausragende Faulheit“** mit zufälligem Behörden-Kauderwelsch,
Konfetti und Sound erscheint. Ton: trocken-amtlich, ironisch, harmlos-lustig.

## Technische Rahmenbedingungen

- Vanilla **HTML/CSS/JS**, keine Build-Tools, keine CDNs, **offline lauffähig**.
- Keine externen Abhängigkeiten (kein npm, kein CDN, kein Framework).
- Jede Aufgabe schreibt **ausschließlich** in ihre eigenen Dateien.

## Datei-Zuständigkeiten (keine Überschneidung)

| Aufgabe | Datei(en) (nur diese anfassen) |
|--------:|--------------------------------|
| 1 | `index.html`, `assets/contract.md` |
| 2 | `css/base.css` |
| 3 | `css/certificate.css` |
| 4 | `js/jargon.js` |
| 5 | `js/loader.js` |
| 6 | `js/confetti.js` |
| 7 | `js/sound.js` |
| 8 | `js/main.js`, `ANLEITUNG.md` |

`index.html` gehört **ausschließlich Aufgabe 1**.

## DOM-Contract (IDs — Aufgabe 1 erzeugt sie, alle anderen nutzen sie)

| ID | Bedeutung |
|----|-----------|
| `#app` | Wurzel-Container der App |
| `#start-btn` | Button, der den Zertifizierungsprozess startet |
| `#stage-intro` | Intro-Bereich (Begrüßung + Start-Button), sichtbar bei Start |
| `#stage-loading` | Lade-/Prozess-Bereich, anfangs versteckt (`hidden`) |
| `#progress-bar` | innerer Balken-Div, dessen `style.width` (0–100 %) animiert wird |
| `#progress-label` | Textzeile für aktuellen Bürokratie-Schritt |
| `#stage-certificate` | Zertifikats-Bereich, anfangs versteckt (`hidden`) |
| `#cert-name` | Span mit dem (Platzhalter-)Namen des Geehrten |
| `#cert-title` | Überschrift des Zertifikats |
| `#cert-body` | Fließtext-Absatz des Zertifikats (wird mit Jargon befüllt) |
| `#cert-seal` | dekoratives „Amtssiegel“-Element |
| `#cert-id` | kleine Zeile mit Pseudo-Aktenzeichen |
| `#name-input` | Texteingabe für den Namen (im Intro) |
| `#sound-toggle` | Button zum An/Aus des Sounds (Label-Text via `data-state`) |
| `#restart-btn` | Button im Zertifikat, der zurück zum Intro führt |
| `#confetti-canvas` | `<canvas>`-Element für den Konfetti-Effekt (über allem) |

> **Hinweis Aufgabe 1:** `#progress-bar` liegt in einem Container-Div
> (`#progress-track`). Dieser Container ist **nicht** Teil des verbindlichen
> ID-Contracts, sondern eine Implementierungs-Hilfe von Aufgabe 1. Aufgabe 3
> darf ihn stylen, andere Module dürfen sich nicht darauf verlassen.

## CSS-Klassen-Contract

- Stage-Umschaltung erfolgt über das HTML-Attribut **`hidden`**
  (Aufgabe 8 setzt/entfernt es).
- `css/base.css` (Aufgabe 2) definiert: Grund-Layout, Typo, Farben, `#app`,
  beide Stages-Layout, `#start-btn`/`#restart-btn`/`#sound-toggle`
  Button-Styles, `#name-input`, sowie eine Utility-Klasse `.bounce` (kleine
  Hover/Klick-Animation) und `.amtsstempel` (rotierter, abgestempelter Look –
  wiederverwendbar). Muss sicherstellen, dass `hidden`-Elemente unsichtbar sind.
- `css/certificate.css` (Aufgabe 3) definiert NUR den `#stage-certificate`-Look:
  Urkunden-Rahmen, `#cert-seal` (animiertes rundes Siegel), `#cert-title`,
  `#cert-body`, `#cert-id`, plus `#progress-bar`/`#progress-label`-Styling
  (Lade-Optik). Greife dabei nur auf die o. g. IDs zu, erfinde keine neuen IDs.

## JS-Modul-Contract (globale Objekte am `window`, klassisches Script)

**KEIN `import`/`export`.** Alle JS-Dateien werden von `index.html` per
`<script src="...">` in dieser Reihenfolge geladen:
`jargon.js`, `loader.js`, `confetti.js`, `sound.js`, **dann** `main.js`.

### `window.Jargon` (Aufgabe 4)
- `Jargon.randomCertificateText(name)` → `string` — vollständiger,
  absurd-amtlicher Zertifikatstext (2–4 Sätze) mit eingebautem `name`.
- `Jargon.randomLoadingStep()` → `string` — eine zufällige, bürokratisch
  klingende Prozess-Statuszeile (z. B. „Formular A-37b wird gegengestempelt …“).
- `Jargon.randomAktenzeichen()` → `string` — zufälliges Pseudo-Aktenzeichen
  (z. B. „BAF-2026/Λ-0815/XQ“).
- `Jargon.randomTitle()` → `string` — eine zufällige pompöse Urkunden-Überschrift.

### `window.Loader` (Aufgabe 5)
- `Loader.run({ onStep, onProgress, onDone })` — simuliert einen ~4–7 s langen
  Prozess: ruft periodisch `onProgress(percent 0..100)` und `onStep(text)` auf
  (Text via `Jargon.randomLoadingStep()` falls vorhanden, sonst Fallback),
  am Ende genau einmal `onDone()`. Liefert ein Handle mit `.cancel()`.

### `window.Confetti` (Aufgabe 6)
- `Confetti.init(canvasEl)` — initialisiert/größt das Canvas.
- `Confetti.burst()` — feuert eine fröhliche Konfetti-Explosion ab
  (mehrere Sekunden, dann sauberes Ausklingen). Ohne Libraries.

### `window.Sound` (Aufgabe 7)
- `Sound.fanfare()` — kurze, alberne „Behörden-Fanfare“ via WebAudio
  (kein Asset-File).
- `Sound.blip()` — kurzer Klick-/Stempel-Sound für Prozess-Schritte.
- `Sound.setEnabled(bool)` / `Sound.isEnabled()` — globaler Mute-Schalter
  (Default: an). Bei „aus“ spielen `fanfare`/`blip` lautlos nichts ab.

### `window.App` (Aufgabe 8 in `main.js`)
Verkabelt alles. Bei `DOMContentLoaded`: Buttons binden, Stages über `hidden`
umschalten, `Loader.run` starten, Fortschritt in `#progress-bar`/
`#progress-label` schreiben, am Ende Zertifikat mit `Jargon`-Texten füllen,
`Confetti.burst()` + `Sound.fanfare()` auslösen, `#sound-toggle` an
`Sound.setEnabled` koppeln, `#restart-btn` setzt zurück.
**Alle Modul-Aufrufe defensiv** (`if (window.Confetti) …`), damit die Seite
auch funktioniert, falls ein Modul (noch) fehlt.

## Defensive-Fallback-Pflicht

Jedes JS-Modul muss eigenständig laden, ohne dass die anderen existieren.
`main.js` darf nie crashen, nur weil z. B. `Sound` fehlt — dann eben ohne Ton.

# Projekt-Aufgaben (modulares Web-Projekt)

Dies ist ein Vanilla-Web-Projekt (**HTML/CSS/JS, keine Build-Tools, keine CDNs, offline lauffähig**).
Die Arbeit ist in **8 unabhängige Aufgaben** aufgeteilt, die **gleichzeitig von je einem Agent**
erledigt werden können. Jede Aufgabe schreibt **ausschließlich in ihre eigenen Dateien** — so
gibt es keine Konflikte, auch wenn alle Agents parallel laufen.

## Wichtige Regeln für JEDEN Agent

1. **Schreibe nur in die Dateien, die deiner Aufgabe zugewiesen sind.** Lies oder erstelle
   keine fremden Aufgaben-Dateien. Verlasse dich für alles andere ausschließlich auf den
   **Contract** weiter unten.
2. **Defensiver Bootstrap:** Falls der benötigte Ordner (`css/`, `js/`, `assets/`) noch nicht
   existiert, lege ihn an. Erstelle aber **niemals** Dateien, die einer anderen Aufgabe gehören.
   `index.html` gehört **ausschließlich Aufgabe 1**.
3. **Keine externen Abhängigkeiten.** Kein npm, kein CDN, kein Framework. Nur Browser-Standard.
4. **Halte dich exakt an den Contract** (IDs, CSS-Klassen, globale JS-Objekte/Funktionen).
   Andere Agents bauen blind gegen genau diese Namen.
5. Schreibe sauberen, kommentierten Code. Das Endprodukt soll **funktionieren UND lustig sein** —
   übertreibe den Humor ruhig, sei kreativ, aber bleibe technisch korrekt.

---

## 🔒 CONTRACT (verbindlich für alle Aufgaben)

### Thema des Projekts
Eine augenzwinkernde, übertrieben-bürokratische Single-Page-Webseite:
**„Das Bundesamt für angewandte Faulheit – Offizielle Zertifizierungsstelle“**.
Der Besucher klickt einen Button und durchläuft einen absurd-feierlichen
„Zertifizierungsprozess“, an dessen Ende ein animiertes, amtlich aussehendes
**„Zertifikat für herausragende Faulheit“** mit zufälligem Behörden-Kauderwelsch,
Konfetti und Sound erscheint. Ton: trocken-amtlich, ironisch, harmlos-lustig.

### Datei-Zuständigkeiten (keine Überschneidung)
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

### DOM-Contract (IDs — Aufgabe 1 erzeugt sie, alle anderen nutzen sie)
- `#app` — Wurzel-Container der App
- `#start-btn` — Button, der den Zertifizierungsprozess startet
- `#stage-intro` — Intro-Bereich (Begrüßung + Start-Button), sichtbar bei Start
- `#stage-loading` — Lade-/Prozess-Bereich, anfangs versteckt (`hidden`)
- `#progress-bar` — innerer Balken-Div, dessen `style.width` (0–100 %) animiert wird
- `#progress-label` — Textzeile für aktuellen Bürokratie-Schritt
- `#stage-certificate` — Zertifikats-Bereich, anfangs versteckt (`hidden`)
- `#cert-name` — Span mit dem (Platzhalter-)Namen des Geehrten
- `#cert-title` — Überschrift des Zertifikats
- `#cert-body` — Fließtext-Absatz des Zertifikats (wird mit Jargon befüllt)
- `#cert-seal` — dekoratives „Amtssiegel“-Element
- `#cert-id` — kleine Zeile mit Pseudo-Aktenzeichen
- `#name-input` — Texteingabe für den Namen (im Intro)
- `#sound-toggle` — Button zum An/Aus des Sounds (Label-Text via `data-state`)
- `#restart-btn` — Button im Zertifikat, der zurück zum Intro führt
- `#confetti-canvas` — `<canvas>`-Element für den Konfetti-Effekt (über allem)

### CSS-Klassen-Contract
- Stage-Umschaltung erfolgt über das HTML-Attribut **`hidden`** (Aufgabe 8 setzt/entfernt es).
- `css/base.css` (Aufgabe 2) definiert: Grund-Layout, Typo, Farben, `#app`, beide
  Stages-Layout, `#start-btn`/`#restart-btn`/`#sound-toggle` Button-Styles,
  `#name-input`, sowie eine Utility-Klasse `.bounce` (kleine Hover/Klick-Animation)
  und `.amtsstempel` (rotierter, abgestempelter Look – wiederverwendbar).
- `css/certificate.css` (Aufgabe 3) definiert NUR den `#stage-certificate`-Look:
  Urkunden-Rahmen, `#cert-seal` (animiertes rundes Siegel), `#cert-title`,
  `#cert-body`, `#cert-id`, plus `#progress-bar`/`#progress-label`-Styling
  (Lade-Optik). Greife dabei nur auf die o. g. IDs zu, erfinde keine neuen IDs.

### JS-Modul-Contract (globale Objekte am `window`, klassisches Script — KEIN `import`/`export`)
Alle JS-Dateien werden von `index.html` per `<script src="...">` in dieser Reihenfolge
geladen: `jargon.js`, `loader.js`, `confetti.js`, `sound.js`, **dann** `main.js`.

- **`window.Jargon`** (Aufgabe 4):
  - `Jargon.randomCertificateText(name)` → `string` — vollständiger, absurd-amtlicher
    Zertifikatstext (2–4 Sätze) mit eingebautem `name`.
  - `Jargon.randomLoadingStep()` → `string` — eine zufällige, bürokratisch klingende
    Prozess-Statuszeile (z. B. „Formular A-37b wird gegengestempelt …“).
  - `Jargon.randomAktenzeichen()` → `string` — zufälliges Pseudo-Aktenzeichen
    (z. B. „BAF-2026/Λ-0815/XQ“).
  - `Jargon.randomTitle()` → `string` — eine zufällige pompöse Urkunden-Überschrift.
- **`window.Loader`** (Aufgabe 5):
  - `Loader.run({ onStep, onProgress, onDone })` — simuliert einen ~4–7 s langen
    Prozess: ruft periodisch `onProgress(percent 0..100)` und `onStep(text)` auf
    (Text via `Jargon.randomLoadingStep()` falls vorhanden, sonst Fallback),
    am Ende genau einmal `onDone()`. Liefert ein Handle mit `.cancel()`.
- **`window.Confetti`** (Aufgabe 6):
  - `Confetti.init(canvasEl)` — initialisiert/größt das Canvas.
  - `Confetti.burst()` — feuert eine fröhliche Konfetti-Explosion ab
    (mehrere Sekunden, dann sauberes Ausklingen). Muss ohne Libraries auskommen.
- **`window.Sound`** (Aufgabe 7):
  - `Sound.fanfare()` — kurze, alberne „Behörden-Fanfare“ via WebAudio (kein Asset-File).
  - `Sound.blip()` — kurzer Klick-/Stempel-Sound für Prozess-Schritte.
  - `Sound.setEnabled(bool)` / `Sound.isEnabled()` — globaler Mute-Schalter
    (Default: an). Bei „aus“ spielen `fanfare`/`blip` lautlos nichts ab.
- **`window.App`** (Aufgabe 8 in `main.js`): Verkabelt alles. Bei `DOMContentLoaded`:
  Buttons binden, Stages über `hidden` umschalten, `Loader.run` starten,
  Fortschritt in `#progress-bar`/`#progress-label` schreiben, am Ende Zertifikat
  mit `Jargon`-Texten füllen, `Confetti.burst()` + `Sound.fanfare()` auslösen,
  `#sound-toggle` an `Sound.setEnabled` koppeln, `#restart-btn` setzt zurück.
  **Alle Modul-Aufrufe defensiv** (`if (window.Confetti) …`), damit die Seite auch
  funktioniert, falls ein Modul (noch) fehlt.

### Defensive-Fallback-Pflicht
Jedes JS-Modul muss eigenständig laden, ohne dass die anderen existieren.
`main.js` darf nie crashen, nur weil z. B. `Sound` fehlt — dann eben ohne Ton.

---

## Die 8 Aufgaben

### Aufgabe 1 — Grundgerüst & Contract-Dokumentation
**Dateien:** `index.html`, `assets/contract.md`
Erstelle `index.html`: vollständiges HTML5-Dokument, deutsche Sprache, `<meta charset>`
und Viewport. Binde **in dieser Reihenfolge** ein: `css/base.css`, `css/certificate.css`,
dann am Body-Ende `js/jargon.js`, `js/loader.js`, `js/confetti.js`, `js/sound.js`,
`js/main.js`. Baue **exakt alle** im DOM-Contract gelisteten Elemente/IDs auf:
Intro-Stage (Begrüßungstext im Behörden-Ton, `#name-input`, `#start-btn`, `#sound-toggle`),
Loading-Stage (`#progress-bar` in einem Container, `#progress-label`) mit `hidden`,
Certificate-Stage (`#cert-title`, `#cert-name`, `#cert-body`, `#cert-seal`, `#cert-id`,
`#restart-btn`) mit `hidden`, sowie `#confetti-canvas`. Schreibe `assets/contract.md`
als Kopie/Referenz des Contracts (für spätere Wartung). Verlinke kein externes CSS/JS.
**Akzeptanz:** Datei öffnet im Browser ohne Fehler; alle Contract-IDs existieren im DOM
(auch wenn noch ungestylt/funktionslos).

### Aufgabe 2 — Basis-Styling & Layout
**Datei:** `css/base.css`
Style die gesamte Grundoptik: amtlich-seriös wirkende Behörden-Ästhetik mit ironischem
Twist (gedeckte Farben, „Formular“-Anmutung, vielleicht ein dezentes Briefkopf-Gefühl).
Zentriertes `#app`, responsives Layout (Handy bis Desktop), schöne Typo, Buttons
(`#start-btn`, `#restart-btn`, `#sound-toggle`) mit Hover/Active-Zustand, gestyltes
`#name-input`. Definiere die wiederverwendbaren Utility-Klassen `.bounce` (kleine,
verspielte Klick-/Hover-Animation) und `.amtsstempel` (schräg gestempelter Look).
Style **nicht** die Zertifikats-Innerei (das macht Aufgabe 3) — aber sorge dafür,
dass `hidden`-Elemente wirklich unsichtbar sind.
**Akzeptanz:** Seite sieht ohne JS schon ordentlich & thematisch aus; voll responsiv.

### Aufgabe 3 — Zertifikats- & Lade-Optik
**Datei:** `css/certificate.css`
Gestalte ausschließlich `#stage-certificate` und die Lade-Elemente. Das Zertifikat soll
wie eine pompöse Urkunde aussehen: dekorativer Rahmen/Bordüre (CSS-only), edler Hintergrund,
festliche Typo für `#cert-title`, klar lesbarer `#cert-body`, kleines `#cert-id`.
`#cert-seal` ist ein rundes, „amtlich“ aussehendes Siegel mit einer subtilen
Animation (z. B. langsames Pulsieren/Rotieren, CSS-Keyframes). Style außerdem
`#progress-bar` (animierbare Breite, hübscher Verlauf) und `#progress-label`.
Nutze nur Contract-IDs, erfinde keine neuen. Keine externen Schriftarten/Bilder.
**Akzeptanz:** Wenn man `#stage-certificate` testweise sichtbar schaltet, sieht es
nach einer feierlichen, witzig-übertriebenen Urkunde aus; Lade-Balken animiert sauber.

### Aufgabe 4 — Bürokratie-Textgenerator
**Datei:** `js/jargon.js`
Implementiere `window.Jargon` exakt nach Contract. Erfinde große, lustige Wortlisten
aus echtem-klingendem Behördendeutsch (Bandwurmwörter, Paragraphen, Formularnummern,
Amtsschimmel) und kombiniere sie zufällig. `randomCertificateText(name)` baut einen
2–4 Sätze langen, urkomisch-amtlichen Lobestext auf die Faulheit der Person `name`.
`randomLoadingStep()` liefert prozesshafte Statuszeilen. `randomAktenzeichen()` erzeugt
plausibel-absurde Aktenzeichen. `randomTitle()` pompöse Urkundentitel. Keine Abhängigkeit
zu anderen Modulen. Robuste Defaults, falls `name` leer ist (z. B. „Anonym. Antragsteller“).
**Akzeptanz:** In der Konsole liefern alle vier Funktionen wiederholt
abwechslungsreichen, lesbaren, lustigen Text ohne Fehler.

### Aufgabe 5 — Prozess-Simulator (Fake-Loader)
**Datei:** `js/loader.js`
Implementiere `window.Loader.run({onStep,onProgress,onDone})` nach Contract: ein
zeitlich gestaffelter, **nicht-linearer** Fortschritt (mal schnell, mal „hängt“ kurz
bei z. B. 87 % wie echte Behördensoftware), Gesamtdauer ~4–7 s, periodische
`onProgress(0..100)`- und `onStep(text)`-Aufrufe (Text bevorzugt aus
`Jargon.randomLoadingStep()`, sonst eingebauter Fallback), am Ende genau **einmal**
`onDone()`. Rückgabe-Handle mit funktionierendem `.cancel()` (stoppt alle Timer).
Keine Endlosschleifen, sauberes Aufräumen.
**Akzeptanz:** Testaufruf in der Konsole loggt steigenden Fortschritt bis 100 %,
ruft `onDone` einmalig; `.cancel()` stoppt zuverlässig.

### Aufgabe 6 — Konfetti-Effekt (Canvas, ohne Libraries)
**Datei:** `js/confetti.js`
Implementiere `window.Confetti.init(canvasEl)` und `window.Confetti.burst()` nach
Contract — reines Canvas-2D, **keine Library**. `burst()` erzeugt viele bunte Partikel
mit Schwerkraft, Rotation und Drift, die mehrere Sekunden fallen und dann sauber
aufhören (kein dauerhafter requestAnimationFrame-Leak). Canvas muss das ganze Fenster
abdecken, `pointer-events: none` per JS sicherstellen, korrektes Resize-Handling.
Mehrfaches `burst()` darf sich überlagern, ohne zu crashen.
**Akzeptanz:** Nach `Confetti.init($canvas); Confetti.burst()` regnet es Konfetti,
das nach einigen Sekunden vollständig verschwindet; keine CPU-Dauerlast danach.

### Aufgabe 7 — Sound-Gimmick (WebAudio, ohne Asset-Dateien)
**Datei:** `js/sound.js`
Implementiere `window.Sound` nach Contract komplett mit der WebAudio-API (Oszillatoren,
Gain-Envelopes) — **keine externen Audiodateien**. `fanfare()`: kurze, absichtlich
alberne „Amts-Fanfare“ (ein paar Töne). `blip()`: kurzer Klick/Stempel-Sound.
`setEnabled(bool)`/`isEnabled()`: Mute-Logik, Default an; bei aus passiert hörbar nichts.
AudioContext erst bei erster Nutzer-Interaktion erzeugen/resumen (Autoplay-Policy
beachten), nie crashen wenn WebAudio fehlt.
**Akzeptanz:** Nach einem Klick spielen `Sound.fanfare()` und `Sound.blip()` hörbare,
kurze Sounds; `setEnabled(false)` schaltet sie stumm; keine Konsolenfehler.

### Aufgabe 8 — Verkabelung & Anwender-Anleitung
**Dateien:** `js/main.js`, `ANLEITUNG.md`
Implementiere `window.App` in `main.js`: Bei `DOMContentLoaded` alle Contract-Elemente
holen, `#start-btn` startet den Ablauf — Intro ausblenden (`hidden`), Loading zeigen,
`Loader.run` starten und Fortschritt nach `#progress-bar` (`style.width`) +
`#progress-label` schreiben, bei Schritten optional `Sound.blip()`. Bei `onDone`:
Loading aus, `#stage-certificate` ein, `#cert-title` = `Jargon.randomTitle()`,
`#cert-name` = eingegebener Name (sonst Default), `#cert-body` =
`Jargon.randomCertificateText(name)`, `#cert-id` = `Jargon.randomAktenzeichen()`,
dann `Confetti.burst()` + `Sound.fanfare()`. `#sound-toggle` togglet
`Sound.setEnabled` und aktualisiert seinen Label-/`data-state`. `#restart-btn`
setzt zur Intro-Stage zurück (Loader ggf. `.cancel()`). **Jeder Modulaufruf
defensiv** (`if (window.X)`), Seite darf nie crashen. Schreibe `ANLEITUNG.md`:
freundliche, kurze Erklärung für den Anwender, wie man die Seite öffnet
(`index.html` einfach im Browser doppelklicken), was sie tut, und ein Hinweis,
dass alles offline & ohne Installation läuft.
**Akzeptanz:** Kompletter Durchlauf im Browser funktioniert end-to-end:
Name eingeben → Start → Ladeprozess mit wechselndem Text → animiertes Zertifikat
mit Konfetti & Sound → Sound-Toggle wirkt → Neustart funktioniert; keine Fehler.

---

**Gesamtzahl Aufgaben: 8.** Jede Aufgabe an einen eigenen Agent: „mach Aufgabe X“.

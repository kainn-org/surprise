/* =============================================================================
 * Aufgabe 5 — Prozess-Simulator (Fake-Loader)
 * Datei: js/loader.js
 *
 * Stellt window.Loader bereit. Simuliert die zähe, nicht-lineare Arbeitsweise
 * echter Behördensoftware: mal flutscht es, mal "hängt" der Balken minutenlang
 * gefühlt bei 87 %, weil Formular A-37b noch quer-gegengestempelt werden muss.
 *
 * Vertrag (siehe README / assets/contract.md):
 *   Loader.run({ onStep, onProgress, onDone }) -> Handle mit .cancel()
 *     - ruft periodisch onProgress(percent 0..100)
 *     - ruft periodisch onStep(text)  (Text bevorzugt aus Jargon, sonst Fallback)
 *     - ruft am Ende GENAU EINMAL onDone()
 *     - .cancel() stoppt alle Timer sauber (kein onDone mehr danach)
 *
 * Keine externen Abhängigkeiten. window.Jargon wird – falls vorhanden – nur
 * defensiv genutzt; fehlt es, greift ein eingebauter Fallback.
 * ===========================================================================*/
(function (global) {
  "use strict";

  /* --- Eingebaute Fallback-Statuszeilen ------------------------------------
   * Werden nur verwendet, wenn window.Jargon.randomLoadingStep() (Aufgabe 4)
   * (noch) nicht existiert. So bleibt das Modul eigenständig lauffähig.
   */
  var FALLBACK_STEPS = [
    "Antrag wird in Eingangsstempel-Warteschlange eingereiht …",
    "Formular A-37b wird gegengestempelt …",
    "Zuständigkeit wird an Unterreferat IV/b delegiert …",
    "Aktenzeichen wird mit Bleistift vorgemerkt …",
    "Sachbearbeiter sucht den passenden Stempel …",
    "Faulheitsnachweis wird amtlich gewürdigt …",
    "Rückfrage an Referat für Rückfragen gestellt …",
    "Kaffeepause des Sachbearbeiters wird abgewartet …",
    "Dreifachausfertigung wird gelocht und geheftet …",
    "Vorgang wird dem Vorgesetzten zur Kenntnisnahme vorgelegt …",
    "Plausibilitätsprüfung der Plausibilitätsprüfung läuft …",
    "Siegellack wird auf Betriebstemperatur gebracht …"
  ];

  /* Holt eine Statuszeile – bevorzugt aus dem Jargon-Modul, sonst Fallback. */
  function nextStepText() {
    try {
      if (global.Jargon && typeof global.Jargon.randomLoadingStep === "function") {
        var t = global.Jargon.randomLoadingStep();
        if (typeof t === "string" && t.length > 0) {
          return t;
        }
      }
    } catch (e) {
      /* Jargon-Modul defekt? Egal – wir haben einen Fallback. */
    }
    return FALLBACK_STEPS[Math.floor(Math.random() * FALLBACK_STEPS.length)];
  }

  /* Sicheres Aufrufen optionaler Callbacks. Ein Fehler im Callback darf den
   * Loader nicht aus dem Tritt bringen. */
  function safeCall(fn, arg) {
    if (typeof fn === "function") {
      try {
        fn(arg);
      } catch (e) {
        /* Callback-Fehler schlucken – der Prozess läuft weiter. */
      }
    }
  }

  /* --- Der eigentliche Lauf ------------------------------------------------
   * Wir bauen einen Plan aus "Etappen": Jede Etappe hat ein Zielprozent und
   * eine Dauer. Manche Etappen sind "Hänger" (kleiner Fortschritt, viel Zeit),
   * andere flutschen. So entsteht ein glaubwürdig nicht-linearer Verlauf mit
   * Gesamtdauer ~4–7 s.
   */
  function buildPlan() {
    // Gesamtdauer zufällig zwischen 4000 und 7000 ms.
    var total = 4000 + Math.floor(Math.random() * 3000);

    // Etappen als [zielProzent, zeitanteil]. Zeitanteile werden normiert.
    // Der "Hänger" kurz vor Schluss (Sprung von 78 -> 87) bekommt absichtlich
    // einen großen Zeitanteil, damit es bei ~87 % gefühlt klemmt.
    var raw = [
      [12, 0.8],   // flotter Start
      [34, 1.2],
      [55, 1.0],
      [62, 1.6],   // erstes kleines Stocken
      [78, 1.1],
      [87, 2.4],   // DER Behörden-Hänger
      [96, 0.9],
      [100, 0.6]   // Schlussspurt
    ];

    var sumWeights = 0;
    var i;
    for (i = 0; i < raw.length; i++) {
      sumWeights += raw[i][1];
    }

    var plan = [];
    for (i = 0; i < raw.length; i++) {
      plan.push({
        target: raw[i][0],
        duration: (raw[i][1] / sumWeights) * total
      });
    }
    return plan;
  }

  function run(opts) {
    opts = opts || {};
    var onStep = opts.onStep;
    var onProgress = opts.onProgress;
    var onDone = opts.onDone;

    var plan = buildPlan();

    var cancelled = false;     // .cancel() gerufen?
    var finished = false;      // onDone bereits ausgelöst?
    var tickTimer = null;      // Intervall für Fortschritt
    var stepTimer = null;      // Intervall für Statuszeilen

    var startPercent = 0;      // Prozent zu Beginn der aktuellen Etappe
    var currentPercent = 0;    // aktuell gemeldeter Prozentwert
    var stageIndex = 0;        // Index in plan[]
    var stageStartTs = now();  // Zeitstempel Etappenbeginn

    function now() {
      return (global.performance && typeof global.performance.now === "function")
        ? global.performance.now()
        : Date.now();
    }

    /* Alle Timer stoppen – zentrale Aufräumstelle. */
    function clearTimers() {
      if (tickTimer !== null) {
        clearInterval(tickTimer);
        tickTimer = null;
      }
      if (stepTimer !== null) {
        clearInterval(stepTimer);
        stepTimer = null;
      }
    }

    /* Fortschritts-Tick: ~25 ms für flüssige Balken-Animation. */
    function tick() {
      if (cancelled || finished) {
        return;
      }

      var stage = plan[stageIndex];
      var elapsed = now() - stageStartTs;
      var ratio = stage.duration > 0 ? (elapsed / stage.duration) : 1;
      if (ratio > 1) {
        ratio = 1;
      }

      // Sanftes Ease-out innerhalb der Etappe (fühlt sich organischer an).
      var eased = 1 - Math.pow(1 - ratio, 2);
      var pct = startPercent + (stage.target - startPercent) * eased;

      if (pct > currentPercent) {
        currentPercent = pct;
        safeCall(onProgress, Math.min(100, Math.round(currentPercent)));
      }

      // Etappe fertig? Zur nächsten weiterrücken.
      if (ratio >= 1) {
        startPercent = stage.target;
        currentPercent = stage.target;
        stageIndex++;

        if (stageIndex >= plan.length) {
          // Alles erledigt: exakt 100 %, genau einmal onDone().
          finished = true;
          clearTimers();
          safeCall(onProgress, 100);
          safeCall(onDone, undefined);
          return;
        }
        stageStartTs = now();
      }
    }

    /* Statuszeilen-Tick: deutlich seltener als der Fortschritt, damit der
     * Text lesbar bleibt. Erste Zeile sofort. */
    function emitStep() {
      if (cancelled || finished) {
        return;
      }
      safeCall(onStep, nextStepText());
    }

    // Sofort initialen Zustand melden, damit die UI nicht "leer" startet.
    safeCall(onProgress, 0);
    emitStep();

    tickTimer = setInterval(tick, 25);
    // Neue Statuszeile alle 750–1100 ms (leicht variabel wirkt lebendiger).
    stepTimer = setInterval(emitStep, 750 + Math.floor(Math.random() * 350));

    /* Öffentliches Handle. */
    return {
      cancel: function () {
        if (cancelled || finished) {
          return;
        }
        cancelled = true;
        clearTimers();
        // Bewusst KEIN onDone bei Abbruch – Aufgabe 8 entscheidet selbst,
        // was bei Neustart passiert.
      }
    };
  }

  global.Loader = { run: run };

})(typeof window !== "undefined" ? window : this);

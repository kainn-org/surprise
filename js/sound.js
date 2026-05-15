/* =====================================================================
 * Aufgabe 7 — Sound-Gimmick (WebAudio, ohne Asset-Dateien)
 * ---------------------------------------------------------------------
 * Bundesamt für angewandte Faulheit — Akustische Abteilung, Referat
 * VII-Töne ("Vertonung amtlicher Vorgänge gem. Lärmschutzverordnung").
 *
 * Stellt window.Sound bereit:
 *   - Sound.fanfare()              -> alberne Behörden-Fanfare
 *   - Sound.blip()                 -> kurzer Klick-/Stempel-Sound
 *   - Sound.setEnabled(bool)       -> globaler Mute-Schalter
 *   - Sound.isEnabled()            -> aktueller Zustand (bool)
 *
 * Grundsätze (siehe Contract & Akzeptanzkriterien):
 *   - Reine WebAudio-API: Oszillatoren + Gain-Envelopes, KEINE Audiodateien.
 *   - AudioContext wird LAZY angelegt und erst bei (oder nach) einer
 *     Nutzer-Interaktion resumed (Autoplay-Policy moderner Browser).
 *   - Niemals crashen: fehlt WebAudio komplett, werden alle Aufrufe
 *     stillschweigend zu No-Ops.
 *   - Bei deaktiviertem Sound passiert hörbar GAR NICHTS (kein Knacken).
 *   - Komplett eigenständig, keine Abhängigkeit zu anderen Modulen.
 * ===================================================================== */
(function (window) {
  "use strict";

  // ----- Interner Zustand -------------------------------------------------
  var enabled = true;          // Default: an (lt. Contract)
  var ctx = null;              // AudioContext, lazy erzeugt
  var masterGain = null;       // gemeinsamer Ausgangs-Gain
  var audioSupported = true;   // wird false, falls WebAudio fehlt/scheitert

  // Browser-übergreifender AudioContext-Konstruktor (Standard oder webkit-Prefix).
  var AudioCtor =
    window.AudioContext || window.webkitAudioContext || null;

  if (!AudioCtor) {
    // Kein WebAudio vorhanden -> wir bleiben stumm, crashen aber nie.
    audioSupported = false;
  }

  /**
   * Erzeugt den AudioContext beim ersten Bedarf und versucht, ihn zu
   * "resumen" (nötig, weil Browser den Context bis zur ersten echten
   * Nutzer-Geste oft suspendiert halten). Gibt den Context zurück oder
   * null, falls Audio nicht verfügbar ist.
   */
  function ensureContext() {
    if (!audioSupported) return null;

    if (!ctx) {
      try {
        ctx = new AudioCtor();
        masterGain = ctx.createGain();
        // Angenehme Grundlautstärke — die Behörde brüllt nicht, sie verwaltet.
        masterGain.gain.value = 0.5;
        masterGain.connect(ctx.destination);
      } catch (e) {
        // AudioContext-Erzeugung gescheitert -> dauerhaft stumm schalten.
        audioSupported = false;
        ctx = null;
        masterGain = null;
        return null;
      }
    }

    // Falls vom Browser suspendiert (Autoplay-Policy): höflich aufwecken.
    if (ctx.state === "suspended" && typeof ctx.resume === "function") {
      // .resume() ist asynchron; Fehler ignorieren wir bewusst — beim
      // nächsten Versuch (i. d. R. nach echter Nutzer-Geste) klappt es.
      try {
        ctx.resume();
      } catch (e) {
        /* absichtlich verschluckt — Aktenvermerk: kein Ton, kein Drama */
      }
    }

    return ctx;
  }

  /**
   * Spielt einen einzelnen Ton mit weicher Hüllkurve (Attack/Release),
   * damit nichts knackt. Alle Zeiten in Sekunden, relativ zu `startAt`.
   *
   * @param {AudioContext} context
   * @param {number} freq    Frequenz in Hz
   * @param {number} startAt absolute Startzeit (context.currentTime + offset)
   * @param {number} dur     Dauer des Tons in Sekunden
   * @param {string} type    Oszillator-Typ: 'sine'|'square'|'triangle'|'sawtooth'
   * @param {number} peak    Spitzen-Lautstärke (0..1)
   */
  function playTone(context, freq, startAt, dur, type, peak) {
    var osc = context.createOscillator();
    var g = context.createGain();

    osc.type = type || "square";
    osc.frequency.setValueAtTime(freq, startAt);

    var vol = typeof peak === "number" ? peak : 0.6;
    var attack = 0.012;                       // sanftes Einblenden
    var release = Math.max(0.03, dur * 0.5);  // weiches Ausklingen

    // Hüllkurve: 0 -> peak (Attack) -> ~0 (exponentielles Release).
    g.gain.setValueAtTime(0.0001, startAt);
    g.gain.exponentialRampToValueAtTime(vol, startAt + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, startAt + dur + release);

    osc.connect(g);
    g.connect(masterGain);

    osc.start(startAt);
    osc.stop(startAt + dur + release + 0.02);

    // Knoten nach Gebrauch abklemmen (verhindert Knoten-Leak bei Vielspielern).
    osc.onended = function () {
      try {
        osc.disconnect();
        g.disconnect();
      } catch (e) {
        /* schon getrennt — ignorieren */
      }
    };
  }

  // ----- Öffentliche API --------------------------------------------------

  var Sound = {
    /**
     * Kurze, absichtlich alberne "Amts-Fanfare": eine pompös-schiefe
     * Tonfolge, gekrönt von einem doppelten "Stempel"-Tiefton — so klingt
     * es, wenn die Bürokratie etwas Großes vollbracht hat (nämlich nichts).
     */
    fanfare: function () {
      if (!enabled) return;                 // stumm: hörbar nichts
      var context = ensureContext();
      if (!context) return;                 // kein Audio: still scheitern

      var t = context.currentTime;

      // Aufsteigende, leicht fanfarige Tonfolge (G4 - C5 - E5 - G5),
      // mit Trompeten-Anmutung dank 'square'.
      var melody = [
        { f: 392.0, at: 0.00, d: 0.14 }, // G4
        { f: 523.25, at: 0.13, d: 0.14 }, // C5
        { f: 659.25, at: 0.26, d: 0.14 }, // E5
        { f: 783.99, at: 0.39, d: 0.34 }  // G5 (Schlusston, länger)
      ];

      for (var i = 0; i < melody.length; i++) {
        var n = melody[i];
        playTone(context, n.f, t + n.at, n.d, "square", 0.5);
        // Zweite Stimme eine Oktave höher, leiser -> "blecherner" Glanz.
        playTone(context, n.f * 2, t + n.at, n.d, "triangle", 0.16);
      }

      // Abschließender amtlicher Doppel-"Stempel" (tiefer Plopp x2).
      playTone(context, 130.81, t + 0.74, 0.12, "sine", 0.55); // C3
      playTone(context, 110.0, t + 0.90, 0.16, "sine", 0.55); // A2
    },

    /**
     * Kurzer Klick-/Stempel-Sound für einzelne Prozess-Schritte —
     * der zufriedene "Tock" eines auf Papier niedergehenden Dienststempels.
     */
    blip: function () {
      if (!enabled) return;
      var context = ensureContext();
      if (!context) return;

      var t = context.currentTime;

      // Kurzer mittelhoher Klick mit leicht fallender Tonhöhe = "Tock".
      var osc = context.createOscillator();
      var g = context.createGain();

      osc.type = "square";
      osc.frequency.setValueAtTime(660, t);
      osc.frequency.exponentialRampToValueAtTime(420, t + 0.05);

      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.4, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);

      osc.connect(g);
      g.connect(masterGain);

      osc.start(t);
      osc.stop(t + 0.12);

      osc.onended = function () {
        try {
          osc.disconnect();
          g.disconnect();
        } catch (e) {
          /* bereits getrennt */
        }
      };
    },

    /**
     * Globaler Mute-Schalter. true = Sound an, false = komplett stumm.
     * Bei "aus" spielen fanfare()/blip() hörbar gar nichts ab.
     * @param {boolean} on
     */
    setEnabled: function (on) {
      enabled = !!on;
    },

    /**
     * @returns {boolean} aktueller Sound-Zustand (true = an).
     */
    isEnabled: function () {
      return enabled;
    }
  };

  // Global registrieren (klassisches Script, kein Modulsystem).
  window.Sound = Sound;
})(window);

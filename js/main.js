/* =============================================================================
 * Aufgabe 8 — Verkabelung (window.App)
 * -----------------------------------------------------------------------------
 * Bundesamt für angewandte Faulheit — zentrale Ablaufsteuerung.
 *
 * Dieses Modul hängt sich an `DOMContentLoaded`, holt alle Contract-Elemente
 * und verdrahtet die einzelnen Module (Jargon, Loader, Confetti, Sound) zu
 * einem durchgehenden „Zertifizierungsprozess“.
 *
 * WICHTIG (Contract): Jeder Aufruf eines fremden Moduls erfolgt DEFENSIV.
 * Fehlt z. B. `window.Sound`, läuft die Seite trotzdem — eben ohne Ton.
 * Es wird KEIN `import`/`export` verwendet (klassisches Script).
 * ===========================================================================*/
(function () {
  "use strict";

  // ---------------------------------------------------------------------------
  // Interner Zustand
  // ---------------------------------------------------------------------------
  var els = {};            // Cache aller DOM-Referenzen (per Contract-ID)
  var loaderHandle = null; // aktuelles Handle von Loader.run() (für .cancel())

  // Eingebaute Fallback-Texte, falls window.Jargon (noch) nicht geladen ist.
  // So bleibt die Seite auch ohne Aufgabe 4 voll bedienbar.
  var FALLBACK = {
    title: "Urkunde über vorbildliche Untätigkeit",
    body: function (name) {
      return (
        'Hiermit wird ' + name + ' amtlich bescheinigt, dass die hierorts ' +
        "vorgelegte Faulheit den strengen Anforderungen des Bundesamtes für " +
        "angewandte Faulheit in vollem Umfang genügt. Weitere Maßnahmen sind " +
        "ausdrücklich nicht vorgesehen."
      );
    },
    aktenzeichen: function () {
      return "BAF-2026/X-" + String(Math.floor(Math.random() * 9000) + 1000) + "/AA";
    },
    loadingStep: "Vorgang wird amtlich bearbeitet …"
  };

  var DEFAULT_NAME = "Anonym. Antragsteller";

  // ---------------------------------------------------------------------------
  // Hilfsfunktionen
  // ---------------------------------------------------------------------------

  /** Holt ein Element per ID; gibt null zurück, wenn es (noch) nicht existiert. */
  function byId(id) {
    return document.getElementById(id);
  }

  /** Element einblenden (hidden-Attribut entfernen) — null-sicher. */
  function show(el) {
    if (el) el.removeAttribute("hidden");
  }

  /** Element ausblenden (hidden-Attribut setzen) — null-sicher. */
  function hide(el) {
    if (el) el.setAttribute("hidden", "");
  }

  /** Liest den eingegebenen Namen oder liefert den amtlichen Default. */
  function readName() {
    var raw = els.nameInput && els.nameInput.value ? els.nameInput.value.trim() : "";
    return raw.length > 0 ? raw : DEFAULT_NAME;
  }

  /** Defensiver Jargon-Zugriff mit Fallback. */
  function jargonTitle() {
    if (window.Jargon && typeof window.Jargon.randomTitle === "function") {
      try { return window.Jargon.randomTitle(); } catch (e) {}
    }
    return FALLBACK.title;
  }

  function jargonBody(name) {
    if (window.Jargon && typeof window.Jargon.randomCertificateText === "function") {
      try { return window.Jargon.randomCertificateText(name); } catch (e) {}
    }
    return FALLBACK.body(name);
  }

  function jargonAktenzeichen() {
    if (window.Jargon && typeof window.Jargon.randomAktenzeichen === "function") {
      try { return window.Jargon.randomAktenzeichen(); } catch (e) {}
    }
    return FALLBACK.aktenzeichen();
  }

  // ---------------------------------------------------------------------------
  // Stage-Umschaltung (ausschließlich über das hidden-Attribut, lt. Contract)
  // ---------------------------------------------------------------------------

  function showIntro() {
    show(els.stageIntro);
    hide(els.stageLoading);
    hide(els.stageCertificate);
  }

  function showLoading() {
    hide(els.stageIntro);
    show(els.stageLoading);
    hide(els.stageCertificate);
  }

  function showCertificate() {
    hide(els.stageIntro);
    hide(els.stageLoading);
    show(els.stageCertificate);
  }

  // ---------------------------------------------------------------------------
  // Sound-Toggle: koppelt #sound-toggle an Sound.setEnabled/isEnabled
  // ---------------------------------------------------------------------------

  /** Aktualisiert Label-Text und data-state des Sound-Buttons. */
  function refreshSoundToggle() {
    if (!els.soundToggle) return;
    var enabled = true; // Default lt. Contract: Sound an
    if (window.Sound && typeof window.Sound.isEnabled === "function") {
      try { enabled = !!window.Sound.isEnabled(); } catch (e) {}
    }
    els.soundToggle.setAttribute("data-state", enabled ? "on" : "off");
    els.soundToggle.textContent = enabled ? "🔊 Ton: AN" : "🔇 Ton: AUS";
  }

  function toggleSound() {
    if (window.Sound && typeof window.Sound.setEnabled === "function") {
      var current = true;
      if (typeof window.Sound.isEnabled === "function") {
        try { current = !!window.Sound.isEnabled(); } catch (e) {}
      }
      try { window.Sound.setEnabled(!current); } catch (e) {}
    }
    refreshSoundToggle();
  }

  // ---------------------------------------------------------------------------
  // Defensive Modul-Aufrufe (Sound/Confetti)
  // ---------------------------------------------------------------------------

  function safeBlip() {
    if (window.Sound && typeof window.Sound.blip === "function") {
      try { window.Sound.blip(); } catch (e) {}
    }
  }

  function safeFanfare() {
    if (window.Sound && typeof window.Sound.fanfare === "function") {
      try { window.Sound.fanfare(); } catch (e) {}
    }
  }

  function safeConfettiBurst() {
    if (window.Confetti && typeof window.Confetti.burst === "function") {
      try { window.Confetti.burst(); } catch (e) {}
    }
  }

  // ---------------------------------------------------------------------------
  // Kern-Ablauf: Start → Loader → Zertifikat
  // ---------------------------------------------------------------------------

  /** Bricht einen evtl. laufenden Loader sauber ab. */
  function cancelLoader() {
    if (loaderHandle && typeof loaderHandle.cancel === "function") {
      try { loaderHandle.cancel(); } catch (e) {}
    }
    loaderHandle = null;
  }

  /** Schreibt Fortschritt in #progress-bar (style.width) — 0..100, geklemmt. */
  function applyProgress(percent) {
    if (!els.progressBar) return;
    var p = Math.max(0, Math.min(100, Number(percent) || 0));
    els.progressBar.style.width = p + "%";
  }

  /** Schreibt die aktuelle Bürokratie-Statuszeile in #progress-label. */
  function applyStep(text) {
    if (els.progressLabel) {
      els.progressLabel.textContent = text || FALLBACK.loadingStep;
    }
    // Pro Prozess-Schritt ein kleiner Stempel-Sound (defensiv).
    safeBlip();
  }

  /** Befüllt die Zertifikats-Stage mit frischem Behörden-Kauderwelsch. */
  function fillCertificate() {
    var name = readName();

    if (els.certTitle) els.certTitle.textContent = jargonTitle();
    if (els.certName) els.certName.textContent = name;
    if (els.certBody) els.certBody.textContent = jargonBody(name);
    if (els.certId) els.certId.textContent = jargonAktenzeichen();
  }

  /** Wird vom Loader genau einmal am Ende aufgerufen. */
  function onProcessDone() {
    loaderHandle = null;
    applyProgress(100);

    fillCertificate();
    showCertificate();

    // Großer Auftritt: Konfetti + Fanfare (beides defensiv).
    safeConfettiBurst();
    safeFanfare();
  }

  /** Startet den absurd-feierlichen Zertifizierungsprozess. */
  function startProcess() {
    // Falls jemand doppelt klickt: alten Lauf abbrechen.
    cancelLoader();

    // Sound-Engines erwachen oft erst bei echter Nutzer-Interaktion — der
    // Klick auf #start-btn ist genau dieser Moment. Ein stiller Blip „weckt“
    // den AudioContext (defensiv, schadet nie).
    safeBlip();

    applyProgress(0);
    applyStep(FALLBACK.loadingStep);
    showLoading();

    if (window.Loader && typeof window.Loader.run === "function") {
      try {
        loaderHandle = window.Loader.run({
          onProgress: applyProgress,
          onStep: applyStep,
          onDone: onProcessDone
        });
      } catch (e) {
        // Loader kaputt? Dann direkt zum Zertifikat, damit die Seite nutzbar bleibt.
        onProcessDone();
      }
    } else {
      // Aufgabe 5 fehlt komplett — kurzer Mini-Fake-Fortschritt als Notnagel,
      // damit der End-to-End-Flow trotzdem funktioniert.
      fallbackLoader();
    }
  }

  /**
   * Notfall-Loader, falls window.Loader nicht existiert.
   * Sehr simpel, aber sauber aufräumend (kein Endlos-Timer).
   */
  function fallbackLoader() {
    var p = 0;
    var timer = window.setInterval(function () {
      p += 12;
      applyProgress(p);
      applyStep(FALLBACK.loadingStep);
      if (p >= 100) {
        window.clearInterval(timer);
        onProcessDone();
      }
    }, 400);

    // Handle mit funktionierendem .cancel(), kompatibel zum Contract.
    loaderHandle = {
      cancel: function () {
        window.clearInterval(timer);
      }
    };
  }

  /** Setzt alles auf Anfang zurück (für #restart-btn). */
  function restart() {
    cancelLoader();
    applyProgress(0);
    if (els.progressLabel) els.progressLabel.textContent = "";
    showIntro();
    if (els.nameInput && typeof els.nameInput.focus === "function") {
      try { els.nameInput.focus(); } catch (e) {}
    }
  }

  // ---------------------------------------------------------------------------
  // Initialisierung
  // ---------------------------------------------------------------------------

  function cacheElements() {
    els.app = byId("app");
    els.startBtn = byId("start-btn");
    els.stageIntro = byId("stage-intro");
    els.stageLoading = byId("stage-loading");
    els.progressBar = byId("progress-bar");
    els.progressLabel = byId("progress-label");
    els.stageCertificate = byId("stage-certificate");
    els.certName = byId("cert-name");
    els.certTitle = byId("cert-title");
    els.certBody = byId("cert-body");
    els.certSeal = byId("cert-seal");
    els.certId = byId("cert-id");
    els.nameInput = byId("name-input");
    els.soundToggle = byId("sound-toggle");
    els.restartBtn = byId("restart-btn");
    els.confettiCanvas = byId("confetti-canvas");
  }

  function bindEvents() {
    if (els.startBtn) {
      els.startBtn.addEventListener("click", startProcess);
    }

    // Komfort: Enter im Namensfeld startet ebenfalls den Prozess.
    if (els.nameInput) {
      els.nameInput.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter") {
          ev.preventDefault();
          startProcess();
        }
      });
    }

    if (els.soundToggle) {
      els.soundToggle.addEventListener("click", toggleSound);
    }

    if (els.restartBtn) {
      els.restartBtn.addEventListener("click", restart);
    }

    // Canvas resize-fähig halten: bei Größenänderung neu initialisieren.
    window.addEventListener("resize", function () {
      if (
        els.confettiCanvas &&
        window.Confetti &&
        typeof window.Confetti.init === "function"
      ) {
        try { window.Confetti.init(els.confettiCanvas); } catch (e) {}
      }
    });
  }

  function initModules() {
    // Konfetti-Canvas vorbereiten (defensiv).
    if (
      els.confettiCanvas &&
      window.Confetti &&
      typeof window.Confetti.init === "function"
    ) {
      try { window.Confetti.init(els.confettiCanvas); } catch (e) {}
    }

    // Sound-Button-Beschriftung an den tatsächlichen Sound-Status anpassen.
    refreshSoundToggle();
  }

  function init() {
    cacheElements();
    bindEvents();
    initModules();

    // Sichtbarer Ausgangszustand: nur das Intro.
    showIntro();
  }

  // ---------------------------------------------------------------------------
  // Öffentliche API (window.App) — verkabelt alles, lt. Contract
  // ---------------------------------------------------------------------------
  window.App = {
    init: init,
    start: startProcess,
    restart: restart,
    toggleSound: toggleSound
  };

  // Start, sobald das DOM steht. Falls das Skript erst nach DOMContentLoaded
  // ausgeführt wird (Script am Body-Ende), sofort initialisieren.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

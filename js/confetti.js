/* =============================================================================
 * Aufgabe 6 — Konfetti-Effekt (Canvas-2D, KEINE Library)
 * Stellt window.Confetti bereit:
 *   - Confetti.init(canvasEl)  → initialisiert/größt das Canvas
 *   - Confetti.burst()         → fröhliche Konfetti-Explosion, klingt sauber aus
 *
 * Amtlicher Hinweis: Die Genehmigung zur Freisetzung von Partikeln gemäß
 * § 12 Abs. 3 Konfetti-Verordnung (KonfettiV) gilt als stillschweigend erteilt.
 * ===========================================================================*/
(function () {
  "use strict";

  // -- Modul-interner Zustand -------------------------------------------------
  var canvas = null;          // <canvas>-Element (vom Contract: #confetti-canvas)
  var ctx = null;             // 2D-Zeichenkontext
  var particles = [];         // aktive Konfetti-Partikel
  var rafId = null;           // laufender requestAnimationFrame-Handle (oder null)
  var lastTime = 0;           // Zeitstempel des letzten Frames (für dt)
  var resizeBound = false;    // Resize-Listener nur einmal registrieren

  // Fröhliche, gut sichtbare Behörden-untypische Farbpalette
  var COLORS = [
    "#e63946", "#f1c40f", "#2a9d8f", "#457b9d",
    "#e76f51", "#9b5de5", "#00bbf9", "#f15bb5",
    "#06d6a0", "#ffd166"
  ];

  // -- Canvas an Fenstergröße anpassen ---------------------------------------
  function sizeCanvas() {
    if (!canvas) return;
    // devicePixelRatio berücksichtigen, damit es auch auf HiDPI scharf bleibt.
    var dpr = window.devicePixelRatio || 1;
    var w = window.innerWidth;
    var h = window.innerHeight;

    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";

    if (ctx) {
      // Zeichnen in CSS-Pixeln, Skalierung übernimmt der Kontext.
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  // -- Öffentlich: Initialisierung -------------------------------------------
  function init(canvasEl) {
    if (!canvasEl || !canvasEl.getContext) {
      // Kein brauchbares Canvas → still aussteigen, niemals crashen.
      return;
    }
    canvas = canvasEl;
    ctx = canvas.getContext("2d");

    // Konfetti darf niemals Klicks abfangen — sicherheitshalber per JS setzen.
    canvas.style.pointerEvents = "none";
    // Falls Aufgabe 2/3 das CSS noch nicht stylt: sinnvolle Defaults.
    if (!canvas.style.position) canvas.style.position = "fixed";
    canvas.style.top = "0";
    canvas.style.left = "0";

    sizeCanvas();

    if (!resizeBound) {
      window.addEventListener("resize", sizeCanvas);
      resizeBound = true;
    }
  }

  // -- Ein einzelnes Partikel erzeugen ---------------------------------------
  function makeParticle(originX, originY) {
    var angle = Math.random() * Math.PI * 2;
    var speed = 4 + Math.random() * 7;
    return {
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 2,
      vy: Math.sin(angle) * speed - (4 + Math.random() * 4), // anfänglich nach oben
      size: 6 + Math.random() * 8,
      color: COLORS[(Math.random() * COLORS.length) | 0],
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.3,
      drift: (Math.random() - 0.5) * 0.6,        // horizontales Schwingen
      driftPhase: Math.random() * Math.PI * 2,
      life: 0,                                   // Sekunden seit Geburt
      ttl: 2.6 + Math.random() * 2.0             // Lebensdauer in Sekunden
    };
  }

  // -- Öffentlich: Konfetti-Explosion ----------------------------------------
  function burst() {
    if (!canvas || !ctx) return; // ohne init() passiert nichts (kein Crash)

    // Sicherstellen, dass die Maße stimmen (Fenster könnte sich geändert haben).
    sizeCanvas();

    var w = window.innerWidth;
    var count = 140 + Math.floor(Math.random() * 60);

    // Ursprung: leicht oberhalb der Bildschirmmitte, etwas Streuung.
    var ox = w * 0.5;
    var oy = window.innerHeight * 0.42;

    for (var i = 0; i < count; i++) {
      particles.push(
        makeParticle(
          ox + (Math.random() - 0.5) * w * 0.25,
          oy + (Math.random() - 0.5) * 60
        )
      );
    }

    // Animationsschleife nur starten, falls sie nicht schon läuft.
    // (Mehrfaches burst() überlagert sich so sauber.)
    if (rafId === null) {
      lastTime = (window.performance && performance.now)
        ? performance.now()
        : Date.now();
      rafId = window.requestAnimationFrame(tick);
    }
  }

  // -- Ein Animationsschritt --------------------------------------------------
  function tick(now) {
    // dt in Sekunden, gegen Ausreißer (Tab-Wechsel) gedeckelt.
    var dt = (now - lastTime) / 1000;
    if (dt > 0.05) dt = 0.05;
    if (dt < 0) dt = 0;
    lastTime = now;

    var w = window.innerWidth;
    var h = window.innerHeight;

    ctx.clearRect(0, 0, w, h);

    var gravity = 22;       // CSS-px / s² (gefühlt, nicht physikalisch exakt)
    var alive = [];

    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];

      p.life += dt;
      p.vy += gravity * dt;
      p.driftPhase += dt * 3;

      p.x += (p.vx + Math.sin(p.driftPhase) * p.drift * 6) * dt * 12;
      p.y += p.vy * dt * 12;
      p.rotation += p.spin;

      // Sanftes Ausblenden im letzten Drittel der Lebenszeit.
      var fadeStart = p.ttl * 0.66;
      var alpha = 1;
      if (p.life > fadeStart) {
        alpha = 1 - (p.life - fadeStart) / (p.ttl - fadeStart);
      }

      // Aussortieren: Lebenszeit vorbei oder weit unter dem Bildrand.
      if (p.life >= p.ttl || alpha <= 0 || p.y > h + 60) {
        continue;
      }

      // Rechteckiges Konfetti-Plättchen zeichnen.
      ctx.save();
      ctx.globalAlpha = alpha < 0 ? 0 : alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      // Leichtes "Flattern": Breite pulsiert mit der Rotation.
      var flutter = Math.abs(Math.cos(p.rotation)) * 0.6 + 0.4;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size * flutter, p.size);
      ctx.restore();

      alive.push(p);
    }

    particles = alive;

    if (particles.length > 0) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      // Sauberes Ende: Canvas leeren, Schleife stoppen — kein RAF-Leak,
      // keine CPU-Dauerlast nach dem Ausklingen.
      ctx.clearRect(0, 0, w, h);
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  // -- Modul exportieren ------------------------------------------------------
  window.Confetti = {
    init: init,
    burst: burst
  };
})();

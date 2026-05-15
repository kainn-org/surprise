/* ============================================================================
 * jargon.js — Aufgabe 4: Bürokratie-Textgenerator
 * ----------------------------------------------------------------------------
 * Stellt window.Jargon bereit. Klassisches Script, KEIN import/export.
 * Keine Abhängigkeit zu anderen Modulen. Lädt eigenständig.
 *
 * Contract:
 *   Jargon.randomCertificateText(name) -> string  (2–4 Sätze, amtlich-lustig)
 *   Jargon.randomLoadingStep()         -> string  (Prozess-Statuszeile)
 *   Jargon.randomAktenzeichen()        -> string  (Pseudo-Aktenzeichen)
 *   Jargon.randomTitle()               -> string  (pompöse Urkunden-Überschrift)
 * ==========================================================================*/
(function (global) {
  "use strict";

  // ---- Kleine Helfer -------------------------------------------------------

  /** Zufälliges Element aus einem Array (defensiv bei leerem/keinem Array). */
  function pick(arr) {
    if (!arr || arr.length === 0) return "";
    return arr[Math.floor(Math.random() * arr.length)];
  }

  /** Ganzzahl im Intervall [min, max] (inkl.). */
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /**
   * Bereinigt den eingegebenen Namen. Robuster Default, falls leer/Unsinn.
   * Schneidet auf eine vernünftige Länge zu, damit das Layout nicht platzt.
   */
  function cleanName(name) {
    var n = (name == null ? "" : String(name)).trim();
    if (n === "") return "Anonym. Antragsteller";
    if (n.length > 60) n = n.slice(0, 60).trim() + "…";
    return n;
  }

  // ---- Wortlisten: echt-klingendes Behördendeutsch -------------------------

  // Pompöse Bandwurm-Substantive rund um das Thema Faulheit.
  var FAULHEITS_SUBSTANTIVE = [
    "Liegenbleibekompetenz",
    "Aufschiebungsbeharrlichkeit",
    "Tiefenentspannungsbereitschaft",
    "Sofa-Standhaftigkeit",
    "Prokrastinationsexzellenz",
    "Müßiggangsdisziplin",
    "Untätigkeitsausdauer",
    "Nichtstuns-Souveränität",
    "Verzögerungsvirtuosität",
    "Pausenbewirtschaftungsfähigkeit",
    "Hängemattenamtsführung",
    "Schlummerverwaltungskompetenz",
    "Trödelpräzision",
    "Gemütlichkeitsgrundlagensicherung"
  ];

  // Amtsschimmel-Adjektive.
  var AMTS_ADJEKTIVE = [
    "vorschriftsmäßig",
    "rechtskräftig",
    "amtlich beglaubigt",
    "unter Vorbehalt sämtlicher Ruhepausen",
    "nach eingehender Nichtprüfung",
    "auf dem kleinen Dienstweg",
    "vollumfänglich",
    "in dreifacher Ausfertigung",
    "mit aufschiebender Wirkung",
    "im Rahmen der geltenden Trägheitsverordnung",
    "gebührenfrei (Antrag wurde nicht bearbeitet)",
    "unbeschadet etwaiger Nickerchen"
  ];

  // Pseudo-Paragraphen / Rechtsgrundlagen.
  var PARAGRAPHEN = [
    "§ 4 Abs. 2 FaulhG (Gesetz über angewandte Faulheit)",
    "§ 17b der Allgemeinen Trägheitsverordnung (ATrägV)",
    "Anlage 9 zur Durchführungsverordnung Müßiggang",
    "Ziffer 3.1.4 der Verwaltungsvorschrift Nickerchen",
    "Rundschreiben BAF/Sofa/2026 Nr. 12",
    "§ 1 Satz 1 des Grundgesetzes für entspanntes Verweilen",
    "Erlass über die Bewirtschaftung von Mittagspausen, 2. Fortschreibung",
    "§ 42 FaulhG i. V. m. der Hängematten-Durchführungsbestimmung",
    "Sammelverfügung „Gleitzeit für Liegezeiten“",
    "§ 0 der Vorschrift, die niemand je gelesen hat"
  ];

  // Plausibel-absurde Formularnummern.
  var FORMULARE = [
    "Formular A-37b (Antrag auf Antragsverzicht)",
    "Vordruck QZ-9/Faul",
    "Formblatt 0815-LMAA (Lass mich ausschlafen)",
    "Formular ZzZ-001 (Schlafbedarfsanzeige)",
    "Sammelantrag „Bitte später wiederkommen“",
    "Vordruck NIX-12 (Erklärung über unterlassene Tätigkeiten)",
    "Formular RUHE-7 mit Anlage Hängematte",
    "Vordruck B-42 (Bescheinigung über erfolgreiche Untätigkeit)"
  ];

  // Prozess-Verben für Loading-Schritte.
  var PROZESS_VERBEN = [
    "wird gegengestempelt",
    "wird in Triplikat abgeheftet",
    "wird der zuständigen Unterabteilung zugeleitet",
    "wird zur Mittagspause vertagt",
    "wird amtlich beglaubigt",
    "wird auf Vollständigkeit der Faulheit geprüft",
    "wird im Aktenkeller eingelagert",
    "wartet auf Unterschrift (Sachbearbeiter im Nickerchen)",
    "wird turnusmäßig liegen gelassen",
    "wird durch Rundschreiben ersetzt",
    "befindet sich in der Warteschleife der Warteschleife",
    "wird vom Faxgerät verschluckt"
  ];

  // Subjekte für Loading-Schritte.
  var PROZESS_SUBJEKTE = [
    "Formular A-37b",
    "Vorgang BAF/2026",
    "Antrag auf Ruhebescheinigung",
    "Dienstsiegel Nr. 4",
    "Aktenvermerk vom Vortag",
    "Vordruck QZ-9/Faul",
    "Eingangsstempel",
    "die Zweitschrift der Erstschrift",
    "Posteingangskorb 3",
    "Sachakte „Sofa“"
  ];

  // Eigenständige (komplette) Loading-Statuszeilen für zusätzliche Vielfalt.
  var PROZESS_KOMPLETT = [
    "Zuständigkeit wird ermittelt … niemand fühlt sich zuständig.",
    "Server wird hochgefahren (Sachbearbeiter sucht den Schalter).",
    "Kaffeemaschine wird konsultiert.",
    "Stempelkissen wird neu eingefärbt …",
    "Vorgang hängt bei 87 % (das ist hier völlig normal).",
    "Datenbank macht gerade Mittag.",
    "Aktenzeichen wird ausgewürfelt.",
    "Faulheit wird gegen Vergleichswerte abgeglichen … übertrifft alle.",
    "Bitte bleiben Sie gelangweilt in der Leitung.",
    "Ein Formular wird verlangt, das es nicht gibt.",
    "Genehmigung wird genehmigt (in Bearbeitung der Bearbeitung).",
    "Druckerpatrone leer — Vorgang ruht bis auf Weiteres."
  ];

  // Pompöse Urkunden-Titel.
  var TITEL = [
    "Ehrenurkunde für herausragende Faulheit",
    "Großes Bundesverdienstkissen am Bande",
    "Amtliches Zertifikat vorbildlicher Untätigkeit",
    "Goldene Hängematte 1. Klasse",
    "Urkunde über bestandene Tiefenentspannung",
    "Staatlich anerkannter Meisterbrief im Nichtstun",
    "Diplom der angewandten Prokrastination",
    "Ehrennadel für lebenslange Liegebereitschaft",
    "Großes Faulheitskreuz mit Sofakranz",
    "Approbation als geprüfte/r Müßiggänger/in"
  ];

  // Einleitende, feierliche Phrasen für den Zertifikatstext.
  var EINLEITUNGEN = [
    "Hiermit wird amtlich und unwiderruflich bescheinigt, dass",
    "Das Bundesamt für angewandte Faulheit beurkundet feierlich, dass",
    "Nach Aktenlage und gründlicher Nichtprüfung steht fest, dass",
    "Im Namen sämtlicher Ruhepausen wird hiermit verkündet, dass",
    "Auf Grundlage der einschlägigen Trägheitsverordnung wird festgestellt, dass"
  ];

  // Lob-Mittelteile (verwenden {n}=Name, {s}=Substantiv, {a}=Adjektiv).
  var LOBESTEILE = [
    "{n} eine {s} an den Tag legt, die selbst altgediente Sachbearbeiter zu Tränen rührt",
    "{n} die Disziplin des konsequenten Nichtstuns auf höchstem Niveau beherrscht",
    "{n} es vermag, jede Aufgabe {a} bis zur Selbstauflösung zu vertagen",
    "{n} mit beispielloser Hingabe die Kunst der Hängematte kultiviert hat",
    "{n} sämtliche Fristen mit souveräner Gelassenheit verstreichen ließ",
    "{n} im Fachgebiet „Aufschieben“ Maßstäbe gesetzt hat, an die niemand heranreicht"
  ];

  // Förmliche Abschluss-Sätze (verwenden {p}=Paragraph, {f}=Formular).
  var ABSCHLUESSE = [
    "Diese Auszeichnung erfolgt {a} gemäß {p}.",
    "Ein Widerspruch ist zwecklos und außerdem zu anstrengend ({p}).",
    "Die Urkunde gilt {a}; ein Nachweis war ausdrücklich nicht zu erbringen.",
    "Maßgeblich ist {f}, einzureichen frühestens irgendwann.",
    "Der Antrag wurde {a} bewilligt, ohne dass jemand ihn je gelesen hätte.",
    "Gegen diesen Bescheid kann innerhalb von nie ein Mittagsschlaf eingelegt werden."
  ];

  // Bausteine fürs Aktenzeichen.
  var AZ_GRIECHISCH = ["Λ", "Σ", "Ω", "Δ", "Φ", "Ψ", "Ξ", "Θ"];
  var AZ_BUCHSTABEN = "ABCDEFGHJKLMNPQRSTUVWXYZ"; // ohne I/O (Verwechslung)

  function azBlock(len) {
    var s = "";
    for (var i = 0; i < len; i++) {
      s += AZ_BUCHSTABEN.charAt(randInt(0, AZ_BUCHSTABEN.length - 1));
    }
    return s;
  }

  function fill(tpl, map) {
    return tpl.replace(/\{(\w)\}/g, function (_, key) {
      return Object.prototype.hasOwnProperty.call(map, key) ? map[key] : "";
    });
  }

  // ---- Öffentliche API -----------------------------------------------------

  /**
   * Vollständiger, absurd-amtlicher Zertifikatstext (2–4 Sätze).
   * Baut Einleitung + Lob + (optional Mittelsatz) + Abschluss zusammen.
   */
  function randomCertificateText(name) {
    var n = cleanName(name);
    var subst = pick(FAULHEITS_SUBSTANTIVE);
    var adj = pick(AMTS_ADJEKTIVE);

    var satz1 =
      pick(EINLEITUNGEN) +
      " " +
      fill(pick(LOBESTEILE), { n: n, s: subst, a: adj }) +
      ".";

    // 0–1 Zusatzsatz für Varianz (ergibt 2–4 Sätze insgesamt).
    var zusatz = "";
    if (Math.random() < 0.5) {
      zusatz =
        " Die nachgewiesene " +
        subst +
        " überschreitet die zulässigen Höchstwerte um ein Vielfaches und wurde dennoch wohlwollend ignoriert.";
    }

    var satz3 =
      " " +
      fill(pick(ABSCHLUESSE), {
        p: pick(PARAGRAPHEN),
        f: pick(FORMULARE),
        a: adj
      });

    return (satz1 + zusatz + satz3).trim();
  }

  /** Eine zufällige, bürokratisch klingende Prozess-Statuszeile. */
  function randomLoadingStep() {
    // Mischung aus „Subjekt + Verb“ und kompletten Phrasen.
    if (Math.random() < 0.55) {
      return pick(PROZESS_SUBJEKTE) + " " + pick(PROZESS_VERBEN) + " …";
    }
    return pick(PROZESS_KOMPLETT);
  }

  /**
   * Zufälliges Pseudo-Aktenzeichen, z. B. "BAF-2026/Λ-0815/XQ".
   * Format: BAF-<Jahr>/<griech>-<4 Ziffern>/<2 Buchstaben>
   */
  function randomAktenzeichen() {
    var jahr = randInt(2024, 2031);
    var nummer = String(randInt(0, 9999));
    while (nummer.length < 4) nummer = "0" + nummer;
    return (
      "BAF-" +
      jahr +
      "/" +
      pick(AZ_GRIECHISCH) +
      "-" +
      nummer +
      "/" +
      azBlock(2)
    );
  }

  /** Eine zufällige pompöse Urkunden-Überschrift. */
  function randomTitle() {
    return pick(TITEL);
  }

  // ---- Export ans globale Objekt ------------------------------------------

  global.Jargon = {
    randomCertificateText: randomCertificateText,
    randomLoadingStep: randomLoadingStep,
    randomAktenzeichen: randomAktenzeichen,
    randomTitle: randomTitle
  };
})(typeof window !== "undefined" ? window : this);

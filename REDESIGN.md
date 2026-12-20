# Dehn-Challenge 2.0 – Premium-Redesign

Die App funktioniert und der Nutzer mag die Grundidee. Jetzt soll sie aussehen und sich anfühlen wie eine teure Premium-App (Vorbilder für das *Niveau*, nicht zum Kopieren: Apple Fitness+, Oura, Whoop, Calm). Alles, was man sieht und anfasst, wird überarbeitet. Die Grundidee bleibt: zu zweit, mind. 3 Tage pro Woche, geführte Routine mit Timer.

Lies zuerst `PLAN.md` (ursprünglicher Plan) und den bestehenden Code. Dieser Plan ersetzt `PLAN.md` dort, wo er etwas anderes sagt.

---

## 0. Harte Grenzen (nicht verletzen)

- **Supabase-Schema bleibt unverändert.** Der Nutzer hat `schema.sql` schon ausgeführt, die Tabelle `sessions` mit ihren Spalten und RLS-Regeln läuft live. Alles Neue (Statistiken, Abzeichen, Duell) wird **im Client aus den vorhandenen Zeilen berechnet**. `duration_s` und `source` gibt es schon.
- **`js/config.js` nicht anfassen** (enthält die echten Zugangsdaten).
- **Bestehende Daten müssen weiter funktionieren:** gleiche `localStorage`-Schlüssel für Challenge-ID, Name, Geräte-ID und Offline-Warteschlange (oder eine Migration, die die alten liest). Wer die App schon auf dem iPhone hat, darf nach dem Update nichts verlieren.
- **Kein Build-Schritt**, weiter reines HTML/CSS/JS-Module, das GitHub Pages direkt ausliefert. Keine Frameworks.
- **Offline-fähig:** Alles Nötige liegt im Repo (keine Schriften oder Bibliotheken von fremden CDNs außer dem bestehenden Supabase-Client).
- Service-Worker-Cache-Version hochzählen (`dehn-v2`), damit iPhones die neue Version holen. Den Fehler „Service Worker lässt sich nicht registrieren“ untersuchen: Im eingebauten Browser schlug `navigator.serviceWorker.register('sw.js')` auf GitHub Pages mit „unknown error when fetching the script“ fehl, obwohl die Datei mit 200 ausgeliefert wird. Prüfen, ob das am Code liegt (z. B. Fehler in `sw.js` beim Installieren, falscher Pfad in der SHELL-Liste) oder nur am eingebauten Browser. Lokal unter `python3 -m http.server` testen.
- Nichts pushen, keine Konten anlegen. Lokal committen.

---

## 1. Designrichtung: „Nachtblau & Glut“

Dunkel, ruhig, edel. Die App soll sich wie ein Ritual am Abend anfühlen.

- **Nur Dark Mode**, konsequent durchgestaltet (`color-scheme: dark`, Theme-Farbe im Manifest und `<meta name="theme-color">` passend, Status-Bar `black-translucent`).
- **Hintergrund:** sehr dunkles Tintenblau (ca. `#07090f`) mit einem langsam wandernden, weichen Farbverlauf („Aurora“) aus zwei, drei großen unscharfen Farbflächen (Violett-Blau und warmes Korall/Glut). Per CSS-Animation, sehr langsam (30–60 s), dezent. Bei `prefers-reduced-motion` stehend.
- **Zwei Personenfarben**, die überall gleich bleiben: Person A z. B. Glut-Korall→Amber-Verlauf, Person B Eisblau→Violett-Verlauf. Die eigene Person bekommt immer Farbe A, die andere Farbe B (pro Gerät aus Sicht des Nutzers). Akzent für „geschafft“: ein leuchtendes Mint.
- **Glas-Karten:** halbtransparent mit `backdrop-filter: blur()`, feiner heller Rand (1px, 8 % Weiß), große Radien (24–28px), weiche Schatten. Nicht überall Glas, sonst wirkt es billig: Glas für schwebende Elemente (Tab-Leiste, Sheets, Hero-Karte), sonst ruhige gefüllte Flächen.
- **Typografie:** Systemschriften von Apple, keine Webfonts. `-apple-system` / SF Pro für Text, `ui-rounded` (SF Pro Rounded) für große Zahlen, Zähler und Timer, mit `font-variant-numeric: tabular-nums`. Klare Hierarchie: große, kräftige Titel (34px, Gewicht 800, enges Letter-Spacing), kleine Überschriften in Versalien mit Sperrung (11–12px, 0.08em, gedämpft).
- **Bewegung mit Feder-Gefühl:** Übergänge zwischen Ansichten mit der View Transitions API (`document.startViewTransition`, Fallback: einfaches Einblenden). Buttons skalieren beim Antippen leicht (`:active { transform: scale(.97) }`). Zahlen zählen beim Erscheinen hoch. Ringe füllen sich animiert. Alles mit `cubic-bezier(.2,.8,.2,1)` o. ä., 250–500 ms. `prefers-reduced-motion` respektieren.
- **Icons:** Eigene kleine Inline-SVG-Icons in einheitlichem Stil (2px Linie, runde Enden) für Tab-Leiste und Buttons. Keine Emojis als Icons.
- Touch-Flächen ≥ 44px, Safe Areas (`env(safe-area-inset-*)`) überall beachten, auch für Tab-Leiste und Vollbild-Player.

Die Wirkung muss auf einem echten iPhone-Bildschirm (375×812 und 430×932) stimmen. Nach jedem größeren Schritt Screenshots machen, ehrlich bewerten und nachbessern, bis es wirklich hochwertig aussieht. Häufige Fehler, die „billig“ wirken: zu viele Farben, zu kleine Abstände, unruhige Ränder, zentrierter Fließtext, Standard-Formularelemente, grelle Verläufe.

---

## 2. Navigation

Untere **Tab-Leiste** im iOS-Stil (schwebend, Glas, mit Safe Area), vier Tabs mit Icon + Beschriftung:

1. **Heute** – Startseite / Duell der Woche
2. **Verlauf** – Kalender, Statistik, Abzeichen
3. **Übungen** – Katalog
4. **Profil** – Einstellungen, Einladung

Der große Start-Button der Routine liegt auf „Heute“. Während der Routine ist die Tab-Leiste ausgeblendet (Vollbild).

---

## 3. Ansichten

### 3.1 Onboarding (erster Start)
- 3 wischbare Intro-Seiten (Scroll-Snap, Punkte-Indikator), jede mit großer Illustration und einem Satz:
  1. „Zu zweit. Dreimal pro Woche.“
  2. „Eine geführte Routine, 16 Minuten, vom Physio-Prinzip her ausgewogen.“
  3. „Seht euren Fortschritt gegenseitig.“
- Danach wie bisher: **Neue Challenge anlegen** oder **Einladungslink einfügen** → Name.
- Die Einladung bekommt eine schöne Karte mit großem „Link teilen“-Button (`navigator.share`) und „Kopieren“.
- Hinweis „Zum Home-Bildschirm hinzufügen“ als elegantes Sheet mit kleiner Schritt-Illustration (Teilen-Symbol → Zum Home-Bildschirm), nur in Safari außerhalb des Standalone-Modus.

### 3.2 Heute
- Begrüßung nach Tageszeit („Guten Abend, Lena“) und Datum, kleine Kalenderwoche.
- **Duell-Hero:** zwei konzentrische Fortschrittsringe (außen du, innen die andere), jeweils 0–3 Tage, mit Verlaufsstrich, abgerundeten Enden und leichtem Glühen. Die Ringe dürfen über 100 % hinaus weiterlaufen (4., 5. Tag als zweite Runde in hellerem Ton). In der Mitte groß: „2 / 3“ für dich. Darunter die Namen mit ihrer Farbe und ihrem Stand.
- **Wochenleiste:** Mo–So als 7 Spalten, je zwei kleine Punkte (du / die andere), heute hervorgehoben, Zukunft gedämpft.
- **Status-Satz**, der motiviert und sich nach der Lage richtet, z. B. „Noch 1 Tag bis zum Wochenziel“, „Ihr beide habt’s geschafft 🎉“ (hier darf ein Emoji), „Lena liegt vorn“, „Letzte Chance: heute ist Sonntag“.
- **Großer Start-Button** mit Verlauf und leichtem Puls/Schimmer: „Routine starten · 16 Min“. Darunter klein: „Kurz-Routine · 8 Min“ (siehe 4.) und „Ohne App gedehnt? Nachtragen“ (öffnet ein Sheet mit Datumswahl, letzte 7 Tage als Chips).
- **Serien:** „🔥 3 Wochen in Folge“ für beide nebeneinander.
- Aktualisiert beim Öffnen/Zurückkehren; Ziehen zum Aktualisieren ist optional.

### 3.3 Routine-Player (Herzstück, muss besonders gut sein)
- **Vor dem Start:** Übersichts-Sheet mit Dauer, Anzahl Übungen, horizontal scrollbaren Übungskarten, dem Sicherheitshinweis (einklappbar, beim ersten Mal offen) und „Los geht’s“.
- **Vollbild**, eigener tiefer Hintergrund, Aurora etwas kräftiger.
- **Oben:** Fortschritt als Segmentleiste (ein Segment pro Übung, das aktuelle füllt sich live), darunter „Übung 6 von 14“ und Schließen-Kreuz.
- **Mitte:** die Figur groß auf einer leicht leuchtenden Bodenellipse. Sie „atmet“ (sanftes Skalieren 1.00↔1.02 im Rhythmus 4 s ein / 6 s aus). Der gedehnte Muskel glüht in der Personenfarbe.
- **Timer:** großer Ring um bzw. unter der Figur mit Verlauf, verbleibende Sekunden in großer gerundeter Ziffer. Die letzten 3 Sekunden pulsieren.
- **Seiten-Pille** „Links“/„Rechts“ bei einseitigen Übungen, mit Wechselanimation.
- **Vorbereitungsphase** (10 s): ruhiger Bildschirm „Als Nächstes“ mit Name, Figur klein, ein Hauptpunkt der Ausführung. Seitenwechsel: 5 s „Seite wechseln“.
- **Unten:** Name, Zielmuskel und 2–3 Ausführungspunkte (aufklappbar: häufige Fehler, leichtere Variante, Video). Steuerung: Zurück · Pause/Weiter (groß, rund) · Überspringen.
- **Atem-Hinweis:** dezente Zeile „Einatmen … Ausatmen …“ im Atemrhythmus, abschaltbar.
- **Sprachansage** (deutsch, `speechSynthesis`, Stimme `de-DE`): „Als Nächstes: Hüftbeuger im Halbknien“, „Seite wechseln“, „Noch zehn Sekunden“, „Geschafft“. In Profil an/aus, Standard an. Dazu die bestehenden Töne, klanglich schöner (weiche Sinus-Töne mit kurzer Hüllkurve statt Piepen).
- **Wake Lock** und **Pause beim Verlassen der App** (`visibilitychange`) wie bisher.
- **Abschluss-Screen:** großer animierter Haken, Konfetti in den Personenfarben, Statistik (Minuten, Übungen, Tag x von 3 diese Woche, Serie), neu freigeschaltete Abzeichen, Button „Fertig“. Einheit wird eingetragen wie bisher.

### 3.4 Verlauf
- **Kalender-Heatmap** pro Monat (Monatsweise wischbar, ab Challenge-Start): Tage mit Einheit gefüllt; wenn beide am selben Tag gedehnt haben, besonderer Stil (z. B. beide Farben geteilt).
- **Statistik-Kacheln** je Person: Einheiten gesamt, Minuten gesamt (aus `duration_s`, manuelle Einträge zählen 0 oder als Schätzwert 15 Min, im Text kennzeichnen), längste Serie, Ziel-Wochen geschafft.
- **Wochen-Liste:** letzte Wochen mit Ergebnis beider (✓/✗ als schöne Badges).
- **Abzeichen** (aus den Daten berechnet, nur Anzeige, keine neue Tabelle): z. B. Erste Einheit, Erste Ziel-Woche, 3/5/10 Wochen in Folge, 10/25/50/100 Einheiten, Perfekte Woche (7 Tage), Frühaufsteher (Einheit vor 8 Uhr, aus `created_at`), Nachteule (nach 22 Uhr), Team-Woche (beide geschafft). Nicht erreichte als gedämpfte Umrisse mit Fortschritt. Eigene SVG-Abzeichen (Medaillen-Form, Verlauf, Glanz), keine Emojis.
- Eigene Einträge löschen bleibt (Wischen in der Liste der Einheiten oder im Tages-Sheet beim Antippen eines Kalendertags).

### 3.5 Übungen
- Raster aus Karten (2 Spalten) mit Figur, Name, Zielbereich, Dauer; Filter-Chips nach Körperregion (Nacken & Schultern, Rumpf, Hüfte, Beine).
- Detail als Sheet: große Figur, Beschreibung, häufige Fehler, leichtere Variante, Video-Button.

### 3.6 Profil
- Name ändern, Einladungslink teilen/kopieren, Einladungslink einfügen (Challenge wechseln, mit Warnung).
- Einstellungen: Sprachansage, Töne, Atem-Hinweis, Haltezeit (Standard / länger +15 s), Vorbereitungszeit (5/10/15 s).
- Sicherheitshinweis, kleine „Über“-Sektion mit Version.
- Verbindungsstatus dezent (grüner Punkt „Synchronisiert“ / „Offline – wird später hochgeladen“ / „Nur lokal“).

---

## 4. Routinen

- **Ganzkörper (16 Min)**: die bestehenden 14 Übungen, fachlich unverändert. Texte noch einmal sprachlich polieren (kurz, klar, Du-Form).
- **Kurz-Routine (~8 Min)**: Teilmenge, die trotzdem alle Regionen abdeckt, z. B. Aufwärmen, Nacken, Brust, Hüftbeuger, Beinrückseite, Figur 4, Wade, liegender Drehsitz (Haltezeiten 30 s je Seite). Zählt genauso als Dehn-Tag.
- Haltezeit-Einstellung aus dem Profil wirkt auf beide.

---

## 5. Figuren

Die bestehenden Strichfiguren funktionieren, wirken aber flach. Aufwerten, ohne die Haltungen zu verlieren:
- Gliedmaßen mit weichem Hell-Verlauf statt einfarbig, Kopf mit leichtem Glanz, hintere Gliedmaßen (`far`) deutlich dunkler/transparenter für Tiefe.
- Gedehnter Muskel als **leuchtender Bereich** (radialer Verlauf + Weichzeichner-Filter) in der Personenfarbe.
- Weicher Schatten/Leuchtellipse am Boden statt harter Bodenlinie.
- Requisiten (Wand, Türrahmen, Handtuch) zurückhaltend in Glas-Optik.
- Jede Figur im Katalog und im Player prüfen: Haltung muss sofort erkennbar sein.

Neues **App-Icon** (180/192/512 + maskable): Figur in Dehnhaltung, leuchtend, auf dem Nachtblau mit Glut-Verlauf. Passendes Start-Bild bzw. Hintergrund für den Ladeschirm.

---

## 6. Code-Struktur

Darf umgebaut werden. Vorschlag:

```
js/
  app.js          Start, Routing (Hash), Tab-Leiste, View Transitions
  views/          today.js, history.js, exercises.js, profile.js, onboarding.js, player.js
  ui/             icons.js, rings.js, sheet.js, toast.js, confetti.js, count-up.js
  data/           exercises.js, routines.js, badges.js
  store.js        unverändert in der Schnittstelle, ggf. ergänzt
  week.js         + Statistik/Serien/Abzeichen-Berechnung
  audio.js        Töne + Sprachansage
  figures.js
css/
  tokens.css      Farben, Abstände, Radien, Schatten, Typo
  base.css, components.css, views.css
```

`tests.html` erweitern: Serien, Abzeichen-Regeln, Statistik, Kurz-Routine-Dauer, Migration alter `localStorage`-Daten. Alle bestehenden Tests müssen grün bleiben.

---

## 7. Testen (Pflicht, vor dem Abschluss)

1. Lokal mit `python3 -m http.server` im Projektordner, im eingebauten Browser mit Viewport 375×812 und 430×932.
2. Jede Ansicht durchklicken, inkl. Onboarding, beiden Routinen im Schnellmodus (`?fast=1`) von Anfang bis Ende, Pause/Zurück/Überspringen/Abbrechen, Nachtragen, Löschen, Abzeichen-Freischaltung, Offline-Modus.
3. **Live gegen Supabase** testen (die Zugangsdaten sind eingetragen): mit einer **neuen, nur für den Test erzeugten** Challenge-ID (zufällige UUID), zwei Browser-Tabs/Profile mit zwei Namen, gegenseitige Sichtbarkeit prüfen. **Danach alle Testzeilen dieser Test-Challenge wieder löschen** (DELETE mit derselben `x-challenge-id`) und prüfen, dass nichts übrig ist. Niemals eine andere Challenge-ID verwenden oder fremde Zeilen anfassen.
4. Migration testen: Mit dem alten Code (Commit `064b43f`) Daten anlegen, dann neuen Code laden, alles noch da.
5. `tests.html` grün, keine Fehler in der Konsole.
6. **Screenshots** aller Hauptansichten (Onboarding, Heute leer und mit Daten, Player Vorbereitung und Halten, Abschluss, Verlauf, Abzeichen, Übungen, Detail, Profil) in 430×932 als PNG nach `screenshots/` speichern. Sie selbst kritisch ansehen und nachbessern, bevor du fertig meldest.
7. `README.md` um einen kurzen Abschnitt „Update hochladen“ ergänzen: welche Dateien/Ordner ins GitHub-Repo gezogen werden (alles außer `PLAN.md`, `REDESIGN.md`, `screenshots/`, `.git`), vorhandene Dateien werden dabei überschrieben; Dateien, die es nicht mehr gibt, auf GitHub löschen (konkrete Liste nennen, falls Dateien umbenannt/entfernt wurden). Hinweis, dass die App auf dem iPhone nach dem Update einmal geschlossen und neu geöffnet werden muss.
8. Lokal committen.

## 8. Abschlussbericht (kurz, Deutsch)

Was neu ist, was getestet wurde (ehrlich, auch was nicht ging), Pfad zum `screenshots/`-Ordner, Liste der Dateien für den Upload und der auf GitHub zu löschenden Dateien.

# Dehn-Challenge – Bauplan

Web-App (PWA) für eine Neujahrs-Challenge zu zweit: **mindestens 3× pro Woche dehnen**.
Gehostet kostenlos auf **GitHub Pages**, gemeinsame Daten kostenlos in **Supabase** (Free Tier).
Auf dem iPhone über Safari → Teilen → „Zum Home-Bildschirm“ installierbar.

Sprache der App: **Deutsch**. Zielgerät: iPhone (Safari, iOS 17+), sollte aber auf jedem Browser laufen.

---

## 1. Entscheidungen (mit dem Nutzer geklärt)

| Thema | Entscheidung |
|---|---|
| Plattform | Web-App/PWA, kein App Store, kein Apple-Developer-Account |
| Hosting | GitHub Pages (Repo vorhanden: Nutzer hat GitHub-Account) |
| Sync | Gemeinsam: beide sehen den Fortschritt beider → Supabase |
| Bilder | Eigene einheitliche SVG-Strichfiguren + Video-Link pro Übung |
| Ablauf | Eine feste, ausgewogene Ganzkörper-Routine (~15 Min), geführt mit Timer; nach Abschluss automatisch eingetragen |

Annahmen (vom Bauenden nicht ändern, ohne zu fragen):
- **Woche = Montag bis Sonntag**, Zeitzone des Geräts (Europe/Berlin).
- **Ziel = 3 verschiedene Tage pro Woche** mit mindestens einer Einheit. Zwei Einheiten am selben Tag zählen als ein Tag.
- Keine Logins mit Passwort. Jede Person wählt beim ersten Öffnen ihren Namen; die Challenge wird über einen geheimen Einladungslink verbunden (siehe 4.).

---

## 2. Technik

- **Kein Build-Schritt.** Reines HTML + CSS + JavaScript (ES-Module). Damit kann GitHub Pages die Dateien direkt ausliefern, und der Nutzer muss nichts installieren.
- Supabase-Client per CDN: `import { createClient } from "https://esm.sh/@supabase/supabase-js@2"`.
- Kein Framework. Kleine eigene Module statt React o. ä.
- **PWA:** `manifest.webmanifest` (Name „Dehn-Challenge“, `display: standalone`, Theme-Farbe, Icons 180/192/512 px), `apple-touch-icon`, `<meta name="apple-mobile-web-app-capable">`, Service Worker cacht die App-Shell, damit Routine und Timer offline laufen.
- **Offline-Warteschlange:** Wird eine Einheit offline beendet, landet sie in `localStorage` und wird beim nächsten Online-Start hochgeladen.
- **Wake Lock API** während der Routine (Bildschirm bleibt an; iOS Safari 16.4+), mit stillem Fallback, wenn nicht verfügbar.
- **Signalton** per Web Audio API (kurzer Piep 3-2-1 vor Ende, anderer Ton bei Seitenwechsel/Übungswechsel). Vibration gibt es in iOS Safari nicht → nicht darauf verlassen.

### Dateistruktur

```
dehn-challenge/
├── index.html
├── manifest.webmanifest
├── sw.js                    # Service Worker
├── css/style.css
├── js/
│   ├── app.js               # Routing zwischen Ansichten, Start
│   ├── config.js            # SUPABASE_URL + SUPABASE_ANON_KEY (öffentlich, ok)
│   ├── store.js             # Supabase-Zugriff + Offline-Warteschlange
│   ├── week.js              # Wochenlogik (Mo–So, Tage zählen, Streaks)
│   ├── routine.js           # Ablauf + Timer der geführten Routine
│   ├── exercises.js         # Übungsdaten (siehe 5.)
│   └── figures.js           # SVG-Strichfiguren je Übung
├── icons/                   # App-Icons (selbst als SVG→PNG erzeugt)
├── supabase/schema.sql      # Tabellen + RLS-Policies zum Einfügen im SQL-Editor
└── README.md                # Einrichtung Schritt für Schritt (Deutsch, für Laien)
```

---

## 3. Ansichten / Funktionen

1. **Erster Start (Onboarding)**
   - Öffnet man die App über den Einladungslink `…/#c=<challenge-uuid>`, wird die Challenge-ID in `localStorage` gespeichert und der Hash aus der URL entfernt.
   - Ohne gespeicherte Challenge-ID: Hinweis „Öffne den Einladungslink“ plus Button „Neue Challenge anlegen“ (erzeugt `crypto.randomUUID()`, zeigt den Einladungslink zum Kopieren/Teilen über `navigator.share`).
   - Danach: Name eingeben (z. B. „Paulinus“, „Lena“). Gespeichert lokal.
   - Hinweis-Karte, wie man die App zum Home-Bildschirm hinzufügt (nur anzeigen, wenn nicht im Standalone-Modus).

2. **Start / Challenge-Board** (Hauptansicht)
   - Diese Woche: pro Person 7 Tageskreise Mo–So, gefüllt an Tagen mit Einheit, Zähler „2/3“, grüner Haken bei ≥3.
   - Großer Button **„Dehnen starten“** (→ Routine).
   - Kleiner Button **„Ohne App gedehnt – eintragen“** (Datum wählbar, Standard heute, max. 7 Tage zurück).
   - Streak: „X Wochen in Folge geschafft“ je Person.
   - Verlauf: Liste der letzten Wochen (je Woche: wer hat’s geschafft), seit Challenge-Start (1. 1. 2027 oder erstes Eintragsdatum).
   - Eigene Einträge lassen sich löschen (Wischen oder Langdruck → bestätigen). Fremde nicht.
   - Aktualisiert sich beim Öffnen/Zurückkehren (`visibilitychange`), optional über Supabase Realtime.

3. **Routine (geführt)**
   - Übersicht vor dem Start: Liste der Übungen, Gesamtdauer, Hinweis-Text (siehe 6.).
   - Pro Übung: SVG-Figur groß, Name, Zielmuskel, 2–3 kurze Ausführungspunkte, Countdown-Ring, Anzeige „Links“/„Rechts“ bei einseitigen Übungen.
   - 10 s Vorbereitung vor jeder Übung („Als Nächstes: …“), 5 s bei Seitenwechsel.
   - Steuerung: Pause/Weiter, Übung überspringen, zurück.
   - Link „Video ansehen“ öffnet das Video in neuem Tab (Timer pausiert dabei automatisch).
   - Am Ende: Glückwunsch-Screen, Einheit wird eingetragen (auch wenn Übungen übersprungen wurden, solange ≥50 % der Zeit absolviert).
   - Abbruch fragt: „Trotzdem als gedehnt eintragen?“

4. **Übungskatalog**
   - Alle Übungen zum Nachschlagen: Figur, Beschreibung, häufige Fehler, Video-Link.

---

## 4. Supabase (Datenbank)

### Tabelle

```sql
create table public.sessions (
  id           uuid primary key default gen_random_uuid(),
  challenge_id uuid not null,
  person       text not null check (char_length(person) between 1 and 40),
  done_on      date not null,                 -- lokales Datum der Einheit
  source       text not null default 'routine' check (source in ('routine','manual')),
  duration_s   integer,
  client_id    uuid not null,                 -- zufällige Geräte-ID, für „eigene Einträge löschen“
  created_at   timestamptz not null default now()
);
create index on public.sessions (challenge_id, done_on);
alter table public.sessions enable row level security;
```

### Absicherung ohne Login

Der anon-Key liegt öffentlich im Repo (das ist bei Supabase so vorgesehen). Die **Challenge-ID steht nicht im Repo**, sondern nur im Einladungslink. Der Client schickt sie bei jeder Anfrage als Header `x-challenge-id` mit (`createClient(url, key, { global: { headers: { 'x-challenge-id': id } } })`). Die RLS-Policies erlauben nur Zeilen dieser Challenge:

```sql
create or replace function public.req_challenge() returns uuid
language sql stable as $$
  select nullif(current_setting('request.headers', true)::json->>'x-challenge-id','')::uuid
$$;

create policy "read own challenge"   on public.sessions for select to anon
  using (challenge_id = public.req_challenge());
create policy "insert own challenge" on public.sessions for insert to anon
  with check (challenge_id = public.req_challenge());
create policy "delete own challenge" on public.sessions for delete to anon
  using (challenge_id = public.req_challenge());
```

(Löschen nur eigener Einträge erzwingt der Client über `client_id`; für zwei Freundinnen reicht das.)
Das komplette SQL kommt nach `supabase/schema.sql`. Realtime für die Tabelle ist optional; Aktualisieren beim Öffnen reicht.

Hinweis für den README: Supabase pausiert Free-Projekte nach ~7 Tagen ohne Zugriff. Bei 3× Dehnen pro Woche passiert das nicht. Falls doch: im Dashboard auf „Restore“ klicken.

---

## 5. Die Routine (fachlicher Inhalt)

Ausgewogene Ganzkörper-Routine nach gängigen Empfehlungen (ACSM-Leitlinien: jede große Muskel-Sehnen-Gruppe, statisch 30–60 s gesamt pro Muskel, an mindestens 2–3 Tagen/Woche; Dehnspannung leicht ziehend, nie schmerzhaft). Reihenfolge so gewählt, dass man von **Stehen → Knien → Sitzen → Liegen** wechselt und nicht ständig auf- und abmuss. Eine leichte Mobilisation steht vorne als Aufwärmen.

| # | Übung | Zielbereich | Dauer | Position |
|---|---|---|---|---|
| 1 | Schulterkreisen & Armschwingen (Aufwärmen) | Schultern, Kreislauf | 45 s | Stehen |
| 2 | Nacken seitlich dehnen | Oberer Trapezmuskel | 30 s je Seite | Stehen |
| 3 | Brustdehnung im Türrahmen / an der Wand | Brustmuskel, vordere Schulter | 30 s je Seite | Stehen |
| 4 | Arm vor der Brust heranziehen | Hintere Schulter | 30 s je Seite | Stehen |
| 5 | Trizeps über Kopf | Trizeps, Latissimus | 30 s je Seite | Stehen |
| 6 | Oberschenkel vorne im Stand | Quadrizeps | 30 s je Seite | Stehen (festhalten) |
| 7 | Wadendehnung an der Wand | Wade (Gastrocnemius) | 30 s je Seite | Stehen |
| 8 | Hüftbeuger im Halbknien | Hüftbeuger (Iliopsoas) | 45 s je Seite | Knien |
| 9 | Katze-Kuh | Wirbelsäulen-Mobilisation | 45 s (langsam) | Vierfüßler |
| 10 | Kindhaltung mit langen Armen | Rücken, Latissimus | 45 s | Knien |
| 11 | Schmetterling | Adduktoren (Innenschenkel) | 45 s | Sitzen |
| 12 | Beinrückseite mit Handtuch | Hamstrings | 45 s je Seite | Rückenlage |
| 13 | Figur 4 (Knöchel aufs Knie) | Gesäß, Piriformis | 45 s je Seite | Rückenlage |
| 14 | Liegender Drehsitz | Rotation Wirbelsäule, Brustkorb, Gesäß | 30 s je Seite | Rückenlage |

Reine Haltezeit ≈ 14 Min, mit Übergängen ≈ 16–17 Min.

Für jede Übung in `exercises.js` hinterlegen:
`id`, `name`, `target`, `position`, `sided` (bool), `seconds`, `steps` (2–4 kurze Anweisungen, Du-Form), `mistakes` (1–2 häufige Fehler), `easier` (leichtere Variante), `videoUrl`.

**Ausführungsinhalte** fachlich korrekt formulieren, z. B.:
- Hüftbeuger: Becken leicht aufrichten (Po anspannen), nicht ins Hohlkreuz fallen; Dehnung vorne an der Hüfte des hinteren Beins.
- Beinrückseite: Knie darf leicht gebeugt sein, Rücken bleibt am Boden, Fußspitze zu dir.
- Nacken: Schulter aktiv nach unten, Kopf nur sanft zur Seite ziehen, nicht rotieren.
- Wade: hinteres Bein gestreckt, Ferse bleibt am Boden, Fußspitzen zeigen nach vorne.
- Allgemein: ruhig weiteratmen, nicht wippen.

**Video-Links:** Pro Übung eine YouTube-**Suche** als sicherer Standard, z. B.
`https://www.youtube.com/results?search_query=` + `encodeURIComponent("<Übungsname> dehnen Physiotherapie")`.
Diese Links gehen nie kaputt. Nur wenn der Bauende ein konkretes Video **tatsächlich geprüft** hat (von einem Physio-Kanal, passt zur Beschreibung), darf es die Suche ersetzen. Keine Video-URLs erfinden.

### SVG-Strichfiguren (`figures.js`)

- Einheitlicher Stil: Kopf als Kreis, Gliedmaßen als runde Linien (`stroke-linecap: round`, Strichstärke ~6 in viewBox 200×200), Boden als Linie, **gedehnter Muskel farbig hervorgehoben** (Akzentfarbe, halbtransparent).
- Hilfsfunktion `figure(joints)`: Gelenkpunkte (Kopf, Hals, Schultern, Ellbogen, Hände, Hüfte, Knie, Füße) → SVG. Pro Übung nur die Koordinaten definieren. So bleibt der Stil einheitlich.
- Requisiten bei Bedarf: Wand/Türrahmen (Rechteck), Handtuch (Linie).
- Jede Figur muss **erkennbar** die Haltung zeigen. Im Browser alle Figuren in einer Übersicht prüfen (Katalog-Ansicht) und nachbessern, bis jede passt.
- Farben über CSS-Variablen, damit Dark Mode funktioniert.

---

## 6. Sicherheits-/Hinweistext (in der App vor der ersten Routine und im Katalog)

> Dehnen soll ziehen, nicht wehtun. Geh nur so weit, dass du ruhig weiteratmen kannst, und wippe nicht. Bei Schmerzen, frischen Verletzungen, nach Operationen oder in der Schwangerschaft vorher ärztlich oder physiotherapeutisch abklären. Diese App ersetzt keine Beratung.

---

## 7. Design

- Ruhig, freundlich, gut lesbar auf dem iPhone: Systemschrift (`-apple-system`), große Touch-Flächen (≥44 px), Safe-Area-Abstände (`env(safe-area-inset-*)`), Dark Mode über `prefers-color-scheme`.
- Eine Akzentfarbe (z. B. Grün-Türkis) für „geschafft“, Fortschritt und hervorgehobene Muskeln.
- Kleine Belohnung, wenn jemand die Woche schafft (z. B. Konfetti-Animation in CSS, einmalig pro Woche).
- App-Icon: einfache Strichfigur in Dehnhaltung auf Akzentfarbe, als SVG entwerfen und in PNG 180/192/512 exportieren (z. B. mit `sips`/`rsvg-convert` oder per Canvas-Skript).

---

## 8. Umsetzungsschritte (für den Bauenden)

1. Ordnerstruktur und `index.html`, `css/style.css`, `js/app.js` mit einfachem Hash-Routing (`#/`, `#/routine`, `#/katalog`, `#/setup`) anlegen.
2. `exercises.js` mit allen 14 Übungen und Texten füllen; `figures.js` mit den Strichfiguren; Katalog-Ansicht bauen und die Figuren darin visuell prüfen.
3. `routine.js`: Ablauf, Countdown-Ring, Vorbereitungs-/Seitenwechsel-Phasen, Pause/Skip/Zurück, Töne, Wake Lock, Abschluss-Screen.
4. `week.js`: Woche Mo–So, Tage zählen, Ziel erreicht, Streaks, Verlauf. Kleine Testfälle in `tests.html` (im Browser lauffähig): Wochenwechsel, Sonntag/Montag-Grenze, Jahreswechsel 2026/27, zwei Einheiten an einem Tag.
5. `store.js` + `config.js`: Supabase-Anbindung mit Header, Offline-Warteschlange, Lokal-Modus als Fallback, solange `config.js` noch Platzhalter enthält (dann alles in `localStorage`, Banner „Noch nicht verbunden“). So ist die App sofort testbar.
6. Onboarding (Einladungslink, Name, Home-Bildschirm-Hinweis) und Challenge-Board.
7. PWA: Manifest, Icons, Service Worker (Cache-Version hochzählen bei Änderungen; relative Pfade, damit es unter `https://<user>.github.io/dehn-challenge/` funktioniert).
8. `supabase/schema.sql` und `README.md` (Deutsch, Schritt für Schritt, für Laien):
   - Supabase-Konto anlegen → Projekt erstellen (Region Frankfurt) → SQL-Editor → `schema.sql` einfügen → URL + anon-Key aus „Project Settings → API“ in `config.js` eintragen.
   - GitHub-Repo `dehn-challenge` anlegen, Dateien hochladen, Settings → Pages → Branch `main` / Ordner `/` → Link abwarten.
   - In der App „Neue Challenge anlegen“ → Einladungslink an die Freundin schicken.
   - iPhone: Link in Safari öffnen → Teilen → „Zum Home-Bildschirm“. Wichtig: erst den Einladungslink öffnen, **dann** zum Home-Bildschirm hinzufügen (die installierte App hat einen eigenen Speicher). Alternativ in der installierten App den Link in ein Feld „Einladungslink einfügen“ kopieren können → dieses Feld im Onboarding mit einbauen.
9. Lokal testen: `python3 -m http.server` im Ordner, im Browser in iPhone-Größe durchklicken (Onboarding, komplette Routine mit verkürzten Zeiten über `?fast=1`, Eintragen, Löschen, Offline-Modus, Dark Mode).
10. Git-Repo initialisieren und committen. **Nicht** selbst zu GitHub pushen oder Supabase-Konten anlegen. Das macht der Nutzer nach README (oder nach ausdrücklicher Bestätigung).

---

## 9. Fertig, wenn …

- Die App lokal ohne Supabase vollständig im Lokal-Modus funktioniert.
- Mit eingetragener Supabase-Config zwei Browser (verschiedene Namen, gleicher Einladungslink) gegenseitig ihre Einheiten sehen und ein Browser mit anderer Challenge-ID nichts sieht.
- Die Routine von Anfang bis Ende mit Timer, Tönen, Seitenwechseln läuft und die Einheit einträgt.
- Alle 14 Figuren erkennbar sind.
- `tests.html` grün ist.
- README einen Laien von null bis zur App auf zwei iPhones führt.

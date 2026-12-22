# Dehn-Challenge

Eine kleine App fürs iPhone: Ihr dehnt zu zweit **mindestens 3× pro Woche** und seht gegenseitig euren Fortschritt. Sie führt euch mit Timer und Figuren durch eine Routine von etwa 19 bis 20 Minuten (oder kurz in etwa 8 Minuten). Alles ist kostenlos.

Die Einrichtung macht **eine** von euch einmal am Computer (etwa 20 Minuten). Du brauchst deinen GitHub-Account.

---

## Schritt 1: Datenbank anlegen (Supabase)

Hier werden eure Einträge gespeichert.

1. Öffne <https://supabase.com> und klick auf **Start your project**. Am einfachsten meldest du dich mit **GitHub** an.
2. Klick auf **New project** und fülle aus:
   - **Name:** `dehn-challenge`
   - **Database Password:** auf „Generate“ klicken und das Passwort irgendwo sicher speichern (die App braucht es nicht)
   - **Region:** `Central EU (Frankfurt)`
   - Plan: **Free**. Alle anderen Einstellungen so lassen.
3. Warte ein bis zwei Minuten, bis das Projekt fertig ist.
4. Klick links auf **SQL Editor**.
5. Öffne auf deinem Computer die Datei `supabase/schema.sql` (mit TextEdit), markiere alles (⌘A), kopiere (⌘C) und füge es in das Feld in Supabase ein (⌘V).
6. Klick auf **Run**. Falls eine Warnung wegen „destructive operation“ erscheint, bestätige sie. Unten sollte **Success** stehen.
7. Jetzt brauchst du zwei Werte:
   - **Project URL:** oben im Projekt auf **Connect** klicken. Sie sieht so aus: `https://abcdefgh.supabase.co`
   - **Publishable key:** links unten **Project Settings** → **API Keys**. Er beginnt mit `sb_publishable_`

## Schritt 2: Die zwei Werte eintragen

Öffne die Datei `js/config.js` mit TextEdit. Ersetze die beiden Platzhalter, die Anführungszeichen bleiben stehen:

```js
export const SUPABASE_URL = "https://abcdefgh.supabase.co";
export const SUPABASE_ANON_KEY = "sb_publishable_…";
```

Speichern.

> Diese beiden Werte dürfen öffentlich sein. Den **Secret key** (`sb_secret_…` bzw. `service_role`) darfst du **niemals** in die App eintragen.

## Schritt 3: Ins Internet stellen (GitHub Pages)

1. Öffne <https://github.com/new>.
2. **Repository name:** `dehn-challenge`, Sichtbarkeit **Public** (nötig für das kostenlose Hosting). Dann **Create repository**.
3. Auf der neuen Seite auf den Link **uploading an existing file** klicken.
4. Öffne im Finder den Ordner `dehn-challenge`, markiere **alles darin** (⌘A) und zieh es in das Browserfenster. Die Unterordner (`js`, `css`, `icons`, `supabase`) müssen mitkommen.
5. Unten auf **Commit changes** klicken.
6. Oben auf **Settings** → links **Pages**. Bei **Branch** `main` und Ordner `/ (root)` wählen, **Save**.
7. Ein paar Minuten warten und die Seite neu laden. Oben erscheint deine Adresse:
   `https://DEIN-NAME.github.io/dehn-challenge/`

## Schritt 4: Auf beide iPhones bringen

Jede macht zuerst alles in **Safari** und legt die App **danach** auf den Home-Bildschirm. Nach der Anmeldung steht in der Adresse dein persönlicher Link, und den merkt sich das Symbol. So bist du immer angemeldet.

### Du (zuerst)

1. Öffne die Adresse aus Schritt 3 in Safari.
2. Wisch durch die kurze Einführung und tippe auf **Neue Challenge anlegen**.
3. Tippe auf **Link teilen**, schick den Einladungslink an deinen Buddy und gib deinen Namen ein.
4. Jetzt auf **Teilen** (Quadrat mit Pfeil, je nach iOS-Version erst auf **⋯**) → **Zum Home-Bildschirm** → **Hinzufügen**.

Der gelbe Hinweis „Noch nicht verbunden“ darf **nicht** zu sehen sein. Sonst stimmt etwas in Schritt 2 nicht.

### Dein Buddy

1. Den Einladungslink in Safari öffnen.
2. Einführung durchwischen und Namen eingeben (nehmt unterschiedliche Namen).
3. **Teilen** → **Zum Home-Bildschirm** → **Hinzufügen**.

**Zwei Links, nicht verwechseln:** Der **Einladungslink** (Button „Link teilen“) ist zum Weitergeben. Die Adresse in Safari nach der Anmeldung ist **dein persönlicher Link**: Wer ihn öffnet, kann sich als du anmelden. Nicht verschicken. Du kannst ihn für ein neues Handy aufheben.

## Die Übungen und ihr Wechsel

33 Dehnungen in 11 Muskelgruppen, je drei. Jede Routine nimmt pro Gruppe eine, immer in derselben Reihenfolge. Nach jeder gemachten Routine ist die nächste dran, nach drei Einheiten (A, B, C) beginnt es von vorn. Bei drei Einheiten pro Woche kommt also jede Dehnung einmal vor. Nachträge zählen dabei nicht. Die App merkt sich nichts extra: Sie zählt deine Routinen im Verlauf.

**Dosis:** Hüfte, Beine und Wade 60 Sekunden je Seite, sonst 45, Nacken 30. Eine Einheit dauert etwa 19 bis 20 Minuten, die Kurz-Routine (fünf Gruppen, höchstens 45 Sekunden je Seite) etwa 8 Minuten. Bei drei Einheiten sind das für die großen Muskeln 3 Minuten je Muskel und Seite pro Woche. Orientierung:

- [ACSM 2011](https://pubmed.ncbi.nlm.nih.gov/21694556/): insgesamt 60 Sekunden je Übung, mindestens 2 Tage pro Woche, alle großen Muskelgruppen. Der Nacken liegt hier mit 30 Sekunden darunter.
- [Ingram 2025](https://pubmed.ncbi.nlm.nih.gov/39614059/) (189 Studien): Der Nutzen steigt bis etwa 4 Minuten pro Einheit und 10 Minuten pro Woche, stärkeres Ziehen bringt nicht mehr. Wer mehr will: „Länger (+15 s)“ im Profil oder öfter dehnen.
- [Warneke 2025](https://pubmed.ncbi.nlm.nih.gov/40513717/) (Fachleute-Konsens): Dehnen verbessert die Beweglichkeit, aber nicht die Haltung, baut kaum Muskeln auf und ist kein allgemeiner Verletzungsschutz.

**Quellen der Übungen:** Merkblätter britischer Klinik-Physiotherapien (NHS), NHS-Ratgeber, AAOS OrthoInfo (US-Orthopädenverband), Hospital for Special Surgery, MyHealth Alberta, Northwestern Health Sciences University, Hinge Health, Physitrack und eine Vergleichsstudie zu Brustdehnungen. Die Quelle steht in der App bei jeder Übung, abgewandelte sind gekennzeichnet. Die deutschen Texte und Figuren sind eigene Umsetzungen. **Keine Ärztin und kein Physiotherapeut hat diese Zusammenstellung geprüft.** Bei Schmerzen, Verletzungen oder Vorerkrankungen vorher fachlich abklären.

## Kurz testen

Tragt beide etwas unter **Ohne App gedehnt? Nachtragen** ein. Nach dem erneuten Öffnen der App seht ihr euch gegenseitig. **Löscht die Testeinträge danach wieder** (Tab **Verlauf**, ganz unten auf den Papierkorb), sonst stehen sie im Verlauf.

---

## Update hochladen

Wenn die App schon im Internet steht und es eine neue Version gibt:

1. Öffne dein Repository auf GitHub → **Add file** → **Upload files**.
2. Zieh aus dem Ordner `dehn-challenge` diese Dateien und Ordner in das Fenster: `index.html`, `manifest.webmanifest`, `sw.js`, `tests.html`, `README.md` und die Ordner `css`, `js`, `icons`, `supabase`. Alles mit gleichem Namen wird überschrieben. **Nicht** hochladen: `PLAN.md`, `REDESIGN.md`, den Ordner `screenshots` und `.git`.
3. **Commit changes**.
4. Lösch auf GitHub die alten Dateien, die es nicht mehr gibt (Datei anklicken → **⋯** → **Delete file** → **Commit changes**):
   - `css/style.css`
   - `js/exercises.js`
   - `js/routine.js`
   - `js/ui.js`
   - `icons/make_icons.py`
5. Ein paar Minuten warten. Dann auf beiden iPhones die App **ganz schließen** (im App-Umschalter nach oben wegwischen) und neu öffnen, mit Internet. Falls noch die alte Version erscheint, ein zweites Mal.

**Die App nicht vom Home-Bildschirm löschen.** Dabei gingen Name und Challenge auf dem Gerät verloren. Das neue App-Symbol bekommt eine schon installierte App deshalb eventuell nicht, sie funktioniert aber genauso. Die Datenbank (Supabase) braucht keine Änderung.

## Gut zu wissen

- **Keine Töne oder Ansage?** Stummschalter am iPhone ausschalten, lauter stellen und im Tab **Profil** nachsehen, ob beides an ist.
- **Ohne Internet** laufen Routine und Timer weiter. Die Einheit wird beim nächsten Öffnen mit Netz hochgeladen.
- **Gezählt wird** jeder Tag mit mindestens einer Einheit, Woche von Montag bis Sonntag. Eine Routine zählt, wenn mindestens die Hälfte gedehnt wurde.
- **Wechselst du während der Routine die App** oder sperrst das iPhone, pausiert der Timer. Tippe auf **Weiter**.
- **Löschen** kannst du nur Einträge, die du auf demselben Gerät gemacht hast.
- **Der Einladungslink ist euer Schlüssel.** Wer ihn hat, kann eure Einträge sehen und verändern. Nicht öffentlich posten. Heb ihn auf, z. B. im Chat.
- **Supabase pausiert** kostenlose Projekte nach etwa einer Woche ohne Zugriff, etwa zwischen Einrichtung und Challenge-Start. Dann im Supabase-Dashboard auf **Restore** klicken.
- **Dehnen soll ziehen, nicht wehtun.** Bei Beschwerden vorher ärztlich oder physiotherapeutisch abklären.

## Für Änderungen (optional)

- Übungstexte und Zeiten: `js/data/exercises.js`. Kurz-Routine: `js/data/routines.js`. Figuren: `js/figures.js`, `js/figures-more.js`. Farben: `css/tokens.css`.
- Nach Änderungen in `sw.js` die Version (`dehn-v5`) hochzählen und neue Dateien in die Liste eintragen.
- Lokal ausprobieren: im Ordner `python3 -m http.server` starten und <http://localhost:8000> öffnen. `?fast=1` hinter der Adresse verkürzt alle Zeiten auf ein Zehntel (Vorsicht: Auch diese Einheiten werden gespeichert).
- Tests: <http://localhost:8000/tests.html>
- Die Video-Links sind YouTube-Suchen, damit sie nie ins Leere führen.

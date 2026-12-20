# Dehn-Challenge

Eine kleine App fürs iPhone: Ihr dehnt zu zweit **mindestens 3× pro Woche** und seht gegenseitig euren Fortschritt. Sie führt euch mit Timer und Figuren durch eine Routine von etwa 16 Minuten. Alles ist kostenlos.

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

**Wichtig:** Die App vom Home-Bildschirm merkt sich ihre Daten getrennt von Safari. Haltet euch deshalb an diese Reihenfolge.

### Du (zuerst)

1. Öffne die Adresse aus Schritt 3 **in Safari**.
2. Tippe auf **Teilen** (Quadrat mit Pfeil, je nach iOS-Version erst auf **⋯**) → **Zum Home-Bildschirm** → **Hinzufügen**.
3. Öffne jetzt die App über das neue Symbol **Dehnen**.
4. Tippe auf **Neue Challenge anlegen**.
5. Tippe beim Einladungslink auf **Teilen** und schick ihn deiner Freundin. Gib dann deinen Namen ein.

Der gelbe Hinweis „Noch nicht verbunden“ darf jetzt **nicht** mehr zu sehen sein. Sonst stimmt etwas in Schritt 2 nicht.

### Deine Freundin

1. Die Adresse aus Schritt 3 in Safari öffnen (der Teil **vor** dem `#`) und wie oben **zum Home-Bildschirm** hinzufügen.
2. In eurem Chat den **ganzen Einladungslink** lange drücken → **Kopieren** (nicht antippen).
3. Die App **Dehnen** öffnen, den Link ins Feld **Einladungslink einfügen** setzen → **Beitreten**.
4. Namen eingeben. Nehmt unterschiedliche Namen.

## Kurz testen

Tragt beide etwas unter **Ohne App gedehnt – eintragen** ein. Nach dem erneuten Öffnen der App seht ihr euch gegenseitig. **Löscht die Testeinträge danach wieder** (Eintrag gedrückt halten), sonst stehen sie im Verlauf.

---

## Gut zu wissen

- **Keine Töne?** Stummschalter am iPhone ausschalten und lauter stellen.
- **Ohne Internet** laufen Routine und Timer weiter. Die Einheit wird beim nächsten Öffnen mit Netz hochgeladen.
- **Gezählt wird** jeder Tag mit mindestens einer Einheit, Woche von Montag bis Sonntag. Eine Routine zählt, wenn mindestens die Hälfte gedehnt wurde.
- **Wechselst du während der Routine die App** oder sperrst das iPhone, pausiert der Timer. Tippe auf **Weiter**.
- **Löschen** kannst du nur Einträge, die du auf demselben Gerät gemacht hast.
- **Der Einladungslink ist euer Schlüssel.** Wer ihn hat, kann eure Einträge sehen und verändern. Nicht öffentlich posten. Heb ihn auf, z. B. im Chat.
- **Supabase pausiert** kostenlose Projekte nach etwa einer Woche ohne Zugriff, etwa zwischen Einrichtung und Challenge-Start. Dann im Supabase-Dashboard auf **Restore** klicken.
- **Dehnen soll ziehen, nicht wehtun.** Bei Beschwerden vorher ärztlich oder physiotherapeutisch abklären.

## Für Änderungen (optional)

- Übungstexte und Zeiten: `js/exercises.js`. Figuren: `js/figures.js`.
- Lokal ausprobieren: im Ordner `python3 -m http.server` starten und <http://localhost:8000> öffnen. `?fast=1` hinter der Adresse verkürzt alle Zeiten auf ein Zehntel (Vorsicht: Auch diese Einheiten werden gespeichert).
- Tests: <http://localhost:8000/tests.html>
- Die Video-Links sind YouTube-Suchen, damit sie nie ins Leere führen.

# Handschlag mit KI – PC-App

Die PC-App zeigt die Plattform (Digitaler Geselle, Büro, Verkauf) in einem
eigenen Fenster. Ein kleiner Server läuft dabei lokal auf `127.0.0.1:47815`.

## Offline-Betrieb

Die Daten liegen in Supabase. Die App hält eine lokale Kopie (IndexedDB) und
arbeitet ohne Internet weiter:

- Gelesenes (Aufträge, Kunden, Protokolle, Fotos, Büro-Daten) wird lokal
  gespeichert und offline angezeigt.
- Änderungen (neue Kunden/Aufträge, Status, Aufgaben, Protokolle, Fotos,
  Büro-Einträge) kommen in eine Warteschlange und werden in der erfassten
  Reihenfolge übertragen, sobald die Cloud wieder erreichbar ist.
- Sprachaufnahmen ohne Internet werden gespeichert und automatisch von der KI
  ausgewertet, sobald wieder Verbindung besteht (Protokoll als Entwurf).
- KI-Entwürfe im Büro und Verkauf brauchen Internet.
- Die erste Anmeldung braucht Internet; danach bleibt man auch offline
  angemeldet. Was nie online geöffnet wurde, ist offline nicht vorhanden.
- Lehnt die Cloud eine Änderung ab (z. B. fehlende Rechte), erscheint sie unten
  in der Statusanzeige.

Code: `src/platform/offline/`.

## Bauen

```bash
npm run build:desktop          # Web-App als Node-Server bauen, nach desktop/app-server kopieren
cd desktop && npm install
npm run dist:win               # Windows: Installer (NSIS) und ZIP, braucht Windows oder Wine
npm run dist:win:zip           # nur ZIP, geht auch unter Linux ohne Wine
```

Ohne Windows-PC: GitHub → Actions → „PC-App bauen“ → Run workflow.

## Erster Start

Beim ersten Start öffnet sich **Datei → Einstellungen**:

- **KI-API-Schlüssel**: Lovable-AI-Schlüssel oder Schlüssel eines anderen
  OpenAI-kompatiblen Anbieters (dann Adresse und Modelle eintragen).
- **Supabase-Projekt-Adresse und Publishable Key**: optional; leer lassen, um die
  Werte aus der Installation zu verwenden. Adresse und Key müssen zum selben
  Projekt gehören.
- **Supabase-Service-Role-Schlüssel**: für die KI-Protokollierung.

Beide werden nur auf dem PC gespeichert, mit Windows verschlüsselt
(`%APPDATA%\Handschlag mit KI\einstellungen.json`). Den Service-Role-Schlüssel
nur auf PCs eintragen, denen Sie voll vertrauen, denn er umgeht die Zugriffsregeln
der Datenbank.

Server-Protokoll: Hilfe → Protokoll öffnen.

## Lokale Entwicklung und Dummy-Zugang

Für lokale Entwicklung Supabase starten und die Entwicklungsdaten einspielen:

```bash
supabase start
supabase db reset
npm run dev
```

`.env` muss auf die lokale URL `http://127.0.0.1:54321` und den lokalen
Publishable Key aus `supabase status` zeigen. Auf der Anmeldeseite erscheint dann
**Als Entwicklungs-Dummy anmelden**. Zugangsdaten: `dev@handschlag.local` /
`HandschlagDev!2026`. Der Seed erstellt einen eigenen Entwicklungsbetrieb und
weist diesem Benutzer die Administratorrolle sowie alle drei Module zu.
Der Button ist nur in einem Vite-Entwicklungsbuild mit lokalem Supabase sichtbar;
portable und gehostete Builds enthalten diesen Zugang nicht. Neue lokale Konten
können direkt ohne Bestätigungs-Mail angelegt werden. Für gehostete Projekte
müssen SMTP und die E-Mail-Bestätigung in Supabase konfiguriert sein.

Für den aktuell benötigten Dummy in der portablen App muss der
Supabase-Service-Role-Key lokal in `.env` als `SUPABASE_SERVICE_ROLE_KEY` stehen.
Danach aus dem Projektordner `node scripts/provision-dev-dummy.mjs` starten.
Das Skript erstellt oder aktiviert den Dummy im fest eingetragenen Supabase-Projekt,
weist ihm dort Administratorrechte im Entwicklungsbetrieb zu und gibt den Key
nicht aus. Benutzername und Passwort entsprechen den lokalen Entwicklungsdaten.

## E-Mail- und Kalenderanbindung

Für IMAP/SMTP-Postfach und CalDAV-Kalender müssen die SQL-Migrationen
`supabase/migrations/20261230010000_postfach.sql` und danach
`supabase/migrations/20261230020000_postfach_kalender.sql` im verbundenen
Supabase-Projekt ausgeführt werden. Erst danach unter **Büro → Einstellungen**
die Postfachdaten eintragen und die Verbindung testen. Das Passwort wird nur
über rollenbeschränkte Datenbankfunktionen an berechtigte Büro- und Leitungsrollen
ausgegeben; es wird nicht im Einstellungsformular zurückgeladen. Neue E-Mails
werden abgerufen, solange die Anfragenseite geöffnet ist. Antworten werden erst
nach manueller Freigabe versendet.

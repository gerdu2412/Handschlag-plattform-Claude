# Architektur und Betrieb

**Stand:** 31. Dezember 2026 · **App-Version:** 1.4.5

Die Anwendung ist eine TypeScript-Webplattform mit TanStack Start, die zusätzlich in einem Electron-Fenster als Windows-App ausgeliefert wird. Die Windows-App führt den Webserver lokal aus; betriebliche Daten und Anmeldung liegen in Supabase. Serverrouten vermitteln zwischen Oberfläche, Supabase und externen Diensten.

## Systembild

```mermaid
flowchart LR
  U[Benutzer] --> E[Electron Fenster]
  E --> L[Lokaler TanStack Start / Nitro Server]
  U --> W[Webbrowser]
  W --> T[React Oberfläche]
  E --> T
  T -->|Supabase Client + Auth Token| S[(Supabase Auth / Postgres / Storage)]
  T -->|KI / Mail / Serveraktionen| A[Server API Routen]
  A -->|Service Role nur serverseitig| S
  A --> K[KI Anbieter]
  A --> M[IMAP / SMTP / CalDAV]
  T --> O[(IndexedDB Cache + Warteschlange)]
  O -->|bei Verbindung| S
```

## Technologiebausteine

| Baustein                | Aufgabe                                                   | Relevante Pfade                                             |
| ----------------------- | --------------------------------------------------------- | ----------------------------------------------------------- |
| React + TypeScript      | UI und fachliche Oberflächen                              | `src/routes/`, `src/modules/`, `src/components/`            |
| TanStack Start / Router | Datei-Routing, SSR und Serverhandler                      | `src/routes/`, generiert `src/routeTree.gen.ts`             |
| Tailwind und shadcn/ui  | Layout und wiederverwendbare Oberflächenbausteine         | `src/components/ui/`                                        |
| Supabase JS             | Anmeldung, Postgres, Storage und RLS                      | `src/integrations/supabase/`                                |
| Serverdienste           | KI, Mail, Einstellungen und privilegierte DB-Zugriffe     | `src/platform/ki/`, `src/platform/mail/`, `src/routes/api/` |
| Electron                | Windows-Fenster und lokale App-Konfiguration              | `desktop/main.cjs`, `desktop/`                              |
| Nitro Node Server       | lokaler Produktionsserver im Desktop-Paket                | `desktop/app-server/`                                       |
| IndexedDB               | gelesene Daten, Schreibwarteschlange und Offlineaufnahmen | `src/platform/offline/`                                     |
| Supabase Migrationen    | Tabellen, Rollen, RLS, Funktionen und Storage-Regeln      | `supabase/migrations/`                                      |

## Laufzeit und Datenfluss

### Anmeldung und Mandant

1. Supabase Auth authentifiziert den Benutzer.
2. `AuthProvider` lädt die Mitgliedschaft und den Betrieb.
3. Die ausgewählte Mitgliedschaft liefert Betriebs-ID, Name, Rolle und freigeschaltete Module.
4. Tabellendaten werden über den Supabase Client mit Benutzer-Token geladen. Row Level Security (RLS) und SQL-Policies begrenzen den Zugriff auf den Betrieb.

Die Oberfläche allein ist keine Sicherheitsgrenze. RLS und Servervalidierung müssen aktiv sein. Die Mitgliedschaft ist der Mandantenbezug der meisten Daten.

### KI-Aufruf

```text
UI -> /api/ki, /api/extract oder /api/transcribe
   -> Token und Mitgliedschaft prüfen
   -> Betriebsmodul und Tageskontingent prüfen
   -> aktiven Provider-/Schlüsseleintrag serverseitig laden
   -> Anbieter aufrufen
   -> Ausgabe validieren und an UI geben
   -> ai_runs / kpi_events protokollieren
```

Der Provideradapter unterstützt OpenAI-kompatible Chat-APIs, Anthropic Messages sowie Azure-spezifische Header/Deploymentpfade. Transkription wird für OpenAI, Azure und kompatible Audioanbieter unterstützt. Provider-Schlüssel werden nie über den Ladevorgang an den Browser zurückgegeben.

Die Konfigurationstabelle `betrieb_ki_anbieter` hat RLS eingeschaltet und gibt `anon` bzw. `authenticated` keine Tabellenrechte. Der Server greift mit Service Role darauf zu. Ein Supabase-Service-Role-Schlüssel darf daher nicht in Client-Code oder im Repository landen.

### Mail und Kalender

Die Mailserverrouten validieren Token und Mitgliedschaft, laden Zugangsdaten über geschützte Datenbankfunktionen und verbinden sich serverseitig mit IMAP, SMTP oder CalDAV. Der IMAP-Pollingzyklus wird von der geöffneten Anfragenansicht gesteuert. Antwortversand erfolgt erst nach dem Freigabeschritt der Oberfläche.

## Offline-Modell

Der Offline-Layer umschließt den Supabase-Fetch im Browser:

1. GET-/HEAD-Antworten werden nutzerbezogen in IndexedDB abgelegt.
2. Ohne Verbindung werden zuletzt gespeicherte Antworten verwendet.
3. Unterstützte Änderungen werden lokal in einer Warteschlange gespeichert und auf gecachte Zeilen überlagert.
4. Der Abgleich läuft bei Wiederverbindung sowie regelmäßig. Ein Eintrag wird nach erfolgreicher Serverantwort aus der Warteschlange entfernt.
5. Dauerhafte fachliche Ablehnungen werden im Statuspanel angezeigt. Bei wiederholten temporären Fehlern wird die Zahl der Versuche begrenzt.
6. Sprachaufnahmen können separat lokal gespeichert und später durch den KI-Server verarbeitet werden.

**Grenzen:**

- Erstlogin und Tokenerneuerung brauchen Netz. Offline-Wiederaufnahme funktioniert nur mit lokal gespeicherter Sitzung.
- Nicht besuchte oder nicht gecachte Datensätze sind offline nicht verfügbar.
- KI, Mail, CalDAV und andere externe APIs können nicht ohne Internet laufen.
- Offline-Schreibzugriff gilt nur für die in `src/platform/offline/fetch.ts` unterstützten REST-/RPC-Aktionen und Dateiuploads.
- Gleichzeitige Änderungen von mehreren Geräten können zu einem serverseitigen Konflikt oder einer Ablehnung führen; die Statusanzeige ist dann maßgeblich.

## Kern-Datenmodell

| Entität                                      | Verwendung                                                                |
| -------------------------------------------- | ------------------------------------------------------------------------- |
| `betriebe`                                   | Mandant, Modulfreischaltungen und KI-Einstellungen                        |
| `mitgliedschaften`                           | Benutzer, Betrieb, Rolle und Anzeigename                                  |
| `kunden`                                     | Kundenstammdaten                                                          |
| `projekte`                                   | Büro-Überordnung für Vorgänge                                             |
| `anfragen`                                   | manuelle und eingehende Kundenanfragen                                    |
| `angebote`                                   | Angebotsentwurf, Positionen, Status und Freigabe                          |
| `auftraege`                                  | Einsatz- und Auftragsdaten, Aufgaben, Team und Status                     |
| `lieferscheine`                              | projektbezogene Lieferdokumentation                                       |
| `termine`                                    | Betriebskalender, Projekt- und Ressourcenbezug                            |
| `rechnungen`                                 | Rechnungsentwurf, Positionen und offene Punkte                            |
| `buero_mitarbeiter`, `fahrzeuge`, `material` | Büroressourcen und Bestand                                                |
| `sprachprotokolle`, `fotos`                  | Baustellendokumentation                                                   |
| `postfaecher`                                | geschützte IMAP-/SMTP-/CalDAV-Konfiguration                               |
| `betrieb_ki_anbieter`                        | je Betrieb Provider, serverseitiger API-Schlüssel und Modellkonfiguration |
| `ai_runs`, `kpi_events`, `audit_log`         | KI-Nutzungs-, KPI- und Auditereignisse                                    |

Die konkreten Spalten und Policies stehen in den SQL-Migrationen und generierten Supabase-Typen. Migrationen sind die Schemaquelle; `src/integrations/supabase/types.ts` wird dazu passend geführt.

## Supabase-Migrationen

Alle noch fehlenden Migrationen müssen im richtigen Supabase-Projekt ausgeführt werden. Für ein bestehendes Projekt den aktuellen Stand prüfen und fehlende Dateien chronologisch anwenden. Nicht blind bereits ausgeführte Migrationen erneut im SQL Editor starten.

| Datei                                          | Inhalt                                                                                                    |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `20261216010000_plattform_fundament.sql`       | Betriebe, Mitgliedschaften, Kernrollen, Kunden, Aufträge, Protokolle, Fotos, Audit- und Storage-Grundlage |
| `20261216020000_buero_anfragen_angebote.sql`   | Anfragen, Angebote, Freigaben und RLS                                                                     |
| `20261216030000_buero_rechnungen_termine.sql`  | Rechnungen und Termine                                                                                    |
| `20261216040000_auftraege_kunden.sql`          | Auftrag-/Kundenfunktionen und Beispielanlage                                                              |
| `20261230010000_postfach.sql`                  | geschützte Postfachkonfiguration und Postfachfunktionen                                                   |
| `20261230020000_postfach_kalender.sql`         | CalDAV-Konfiguration und Kalenderfunktionen                                                               |
| `20261231010000_buero_projekte_ressourcen.sql` | Projekte, Lieferscheine, Material, Mitarbeiter und Fahrzeuge                                              |
| `20261231020000_ki_anbieter_schluessel.sql`    | Provider- und KI-Schlüsselablage                                                                          |

Nach Anwenden prüfen, dass das Projekt die Tabellen, Funktionen und RLS-Regeln enthält. UI-Fehler „Migration prüfen“ oder fehlende Schlüsselablage deuten häufig auf eine fehlende Migration oder ein falsches Supabase-Projekt hin.

## Konfiguration und Schlüssel

### Client-Konfiguration

Der Browser/Desktop-Client braucht die Supabase-Projektadresse und den Publishable/Anon-Key. Diese Werte dürfen clientseitig verfügbar sein; sie sind keine Service Role. Die Werte müssen auf dasselbe Supabase-Projekt zeigen.

### Server-Konfiguration

Serverdienste benötigen Supabase-URL, Publishable-Key zur nutzerbezogenen Prüfung und Service-Role-Key für geschützte Tabellenaktionen. Geheimnisse gehören in die Serverumgebung bzw. die geschützte Desktop-Konfiguration und niemals in `VITE_`-Variablen, die an den Browser ausgeliefert werden.

KI-Anbieter-Schlüssel für den Betrieb werden in **Büro → Einstellungen** gespeichert. Die neue Tabelle ist nur über den Server-Service-Role-Zugriff lesbar. Für bestehende Desktop-Konfigurationen kann der frühere globale KI-Schlüssel als Rückfallpfad weiter vorhanden sein; bevorzugt ist die getrennte Providerkonfiguration.

## Rollen und Zugriff

Rollenwerte: `administrator`, `geschaeftsfuehrer`, `buero`, `bauleiter`, `monteur`, `verkauf`. Rolle wird über `mitgliedschaften` dem Betrieb zugeordnet. Module werden in `betriebe.module` freigeschaltet. SQL-Funktionen `ist_mitglied` und `hat_rolle` sowie Tabellenpolicies steuern Datenzugriff.

Serverrouten sollen Token und Mitgliedschaft erneut validieren. Die KI-Einstellungsroute erlaubt aktuell Administrator, Geschäftsführer und Büro. Freigaben für Baustellenprotokolle verwenden Leitungsrollen. Geschäftliche Rechte deshalb nicht allein aus einer UI-Auswahl ableiten.

## Lokale Entwicklung

Voraussetzungen sind Node.js/npm und ein geeignetes Supabase-Projekt oder die lokale Supabase CLI-Umgebung.

```powershell
npm install
npm run dev
```

Die Entwicklungsumgebung braucht `.env` mit passender Supabase-URL und Publishable-Key. Geheimnisse nur lokal, nicht in Git eintragen. Die lokale Dummy-Anmeldung ist für lokale Entwicklungsumgebungen gedacht und darf nicht als Produktivkonto verwendet werden.

### Desktop bauen

```powershell
npm run build:desktop
cd desktop
npm install
npm run dist:win:zip
```

Das portable ZIP liegt danach unter `desktop/dist/`. Der Installer kann mit `npm run dist:win` erzeugt werden. Electron Builder kann beim ersten Lauf Electron aus dem Internet laden. Die App stellt den lokalen Server über `desktop/vorbereiten.mjs` bereit.

## Diagnose

- **App-Protokoll:** Desktopmenü **Hilfe → Protokoll öffnen**.
- **Supabase:** Projektadresse prüfen; Auth, Tabellen, Policies und Migrationen kontrollieren.
- **Offline:** Statusanzeige öffnen und Warteschlange bzw. Cloudablehnung lesen.
- **KI:** Provider, gespeicherten Schlüsselstatus, Modell und Basis-URL prüfen; keine echten Schlüssel in Fehlertexte kopieren.
- **Mail:** IMAP/SMTP/CalDAV einzeln über Verbindungstest verifizieren.
- **UI gegen DB:** Nach Änderungen an SQL-Schema Supabase-Typen und Migrationen synchron halten.

## Projektstruktur

```text
src/routes/                 Seiten und API-Routen
src/modules/buero/          Büro-Datenzugriff, Komponenten und Ablaufhelfer
src/modules/booster/        Verkauf und Visualisierungsfunktionen
src/platform/auth/          Anmeldung, Betriebskontext und Rollen
src/platform/data/          gemeinsame Stammdatenzugriffe
src/platform/ki/            Aufgabenkatalog, Provider, Client und Serverdienst
src/platform/mail/          IMAP, SMTP und CalDAV
src/platform/offline/       IndexedDB, Warteschlange und Synchronisation
src/integrations/supabase/  Client, Serverclient und Datenbanktypen
supabase/migrations/        versioniertes Datenbankschema
desktop/                    Electron-App und gebauter lokaler App-Server
docs/                       diese Produkt- und Technikdokumentation
```

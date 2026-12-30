# Remix of Digitaler Geselle

Projekt

Erstelle eine moderne, responsive Mobile-App (iOS & Android) für Handwerksunternehmen.

Die App soll Monteure auf der Baustelle und Büromitarbeiter im Büro unterstützen. Ziel ist es, möglichst viele manuelle Tätigkeiten durch KI zu automatisieren.

Die Anwendung soll zunächst als MVP entwickelt werden, aber von Anfang an modular und skalierbar aufgebaut sein.

Zielgruppe

Heizungsbauer

Sanitärbetriebe

Elektrobetriebe

Anlagenbauer

Service- und Wartungsunternehmen

Benutzerrollen:

Monteur

Bauleiter

Büromitarbeiter

Administrator

Design

Erstelle ein modernes UI im Stil von:

Linear

Notion

Apple

Microsoft Fluent

Eigenschaften:

sehr übersichtlich

große Buttons

dunkler und heller Modus

mobile first

wenige Eingaben

KI übernimmt möglichst viele Aufgaben

Dashboard

Nach dem Login sieht der Benutzer:

Heute:

heutige Aufträge

offene Aufgaben

aktuelle Arbeitszeit

letzte Sprachaufnahmen

neue Kundenanfragen

offene Angebote

Navigation unten:

Home

Aufträge

Kunden

KI

Profil

User Story US-002

Sprachbasierte Baustellendokumentation

Als Monteur möchte ich meine Arbeitszeiten, Tätigkeiten und Besonderheiten per Sprache erfassen, damit ich nach Feierabend keine Berichte mehr schreiben muss.

Funktionen:

Button:

"Sprachaufnahme starten"

Während der Aufnahme:

Timer

Pause

Stop

Nach der Aufnahme:

KI transkribiert automatisch.

Anschließend erkennt die KI automatisch:

Arbeitsbeginn

Arbeitsende

Tätigkeiten

eingesetzte Mitarbeiter

Besonderheiten

Probleme

Wetter (optional)

benötigte Nacharbeiten

Erzeuge automatisch strukturierte Felder.

Bearbeitung möglich.

Speichern zum Auftrag.

User Story US-003

Material und Fotos

Der Monteur kann:

Fotos aufnehmen

Fotos aus der Galerie auswählen

Material hinzufügen

QR-Code scannen

Barcode scannen

Material kann eingegeben werden über:

Sprache

Suche

Favoriten

Fotos erhalten automatisch:

Zeitstempel

GPS (optional)

Auftrag

Beschreibung

KI analysiert Fotos:

Material erkennen

Schäden erkennen

Montagefortschritt erkennen

Alle Daten werden dem Auftrag zugeordnet.

User Story US-004

Automatischer Baustellenbericht

Der Büromitarbeiter öffnet einen Auftrag.

Per Klick auf:

"Bericht erstellen"

kombiniert die KI:

Sprache

Material

Fotos

Zeiten

und erzeugt automatisch:

Baustellenbericht

mit:

Projekt

Datum

Arbeitszeit

Mitarbeiter

Tätigkeiten

Material

Besonderheiten

Fotodokumentation

Unterschrift

PDF erzeugen

Export:

PDF

Word

E-Mail

User Story US-005

Kundenanfragen automatisch bearbeiten

Neue E-Mails oder Formulare werden automatisch erkannt.

Die KI klassifiziert:

Angebot

Wartung

Störung

Reklamation

Termin

Rechnung

Sonstiges

Die KI schlägt vor:

Priorität

Verantwortlicher

Antwortentwurf

Der Mitarbeiter kann:

übernehmen

bearbeiten

versenden

User Story US-006

Angebots- und Auftragserstellung

Aus einer Kundenanfrage erzeugt die KI automatisch:

Angebotsentwurf

Auftragsentwurf

Erkannte Informationen:

Kunde

Adresse

Ansprechpartner

Leistungsumfang

Materialien

Termine

Besonderheiten

Der Mitarbeiter kann:

Positionen ändern

Preise ergänzen

Angebot freigeben

Export:

PDF

E-Mail

Direkte Auftragserstellung

Auftragsverwaltung

Ein Auftrag enthält:

Kunde

Adresse

Ansprechpartner

Status

Termine

Mitarbeiter

Material

Fotos

Dokumente

Sprachprotokolle

KI-Berichte

Status:

Neu

Geplant

Unterwegs

In Arbeit

Abgeschlossen

Abgerechnet

Kundenverwaltung

Kunde:

Stammdaten

Ansprechpartner

Standorte

Historie

Angebote

Aufträge

Rechnungen

KI-Assistent

Eigener Menüpunkt.

Der Assistent kann:

Fragen beantworten

Berichte schreiben

Kundenanfragen analysieren

Texte verbessern

Angebote vorbereiten

Termine zusammenfassen

Chat-Oberfläche ähnlich ChatGPT.

Benachrichtigungen

Push-Mitteilungen bei:

neuen Aufträgen

neuen Kundenanfragen

fertigen KI-Berichten

Freigaben

Terminen

Einstellungen

Sprache

Benutzer

Rollen

Datenschutz

Firmenlogo

Signaturen

KI-Einstellungen

Backend

Entwerfe ein skalierbares Backend.

Modelle:

User

Customer

Project

Order

Task

TimeEntry

Material

Photo

Document

Offer

Report

Mail

AIAnalysis

Notification

KI-Funktionen

Nutze KI für:

Speech-to-Text

OCR

Bilderkennung

Dokumentenanalyse

Textzusammenfassung

Angebotserstellung

Berichtserstellung

E-Mail-Klassifizierung

Antwortvorschläge

Nichtfunktionale Anforderungen

DSGVO-konform

Mehrmandantenfähig

Rollen- und Rechteverwaltung

Offline-Modus mit Synchronisation

Cloud-Speicherung

Verschlüsselte Datenübertragung

Hohe Performance

Erweiterbar durch REST-API

Ziel

Erzeuge einen vollständigen klickbaren High-Fidelity-Prototypen mit modernem UX/UI.

Zusätzlich soll Lovable:

die komplette Informationsarchitektur erstellen,

alle Screens entwerfen,

den Navigationsfluss definieren,

die Datenmodelle beschreiben,

Komponenten wiederverwendbar gestalten,

eine skalierbare App-Struktur vorbereiten und

eine Roadmap für die nächsten Ausbaustufen (MVP → Version 2 → Enterprise) liefern.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/703de63f-d911-47fa-858f-6b985a926c13).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

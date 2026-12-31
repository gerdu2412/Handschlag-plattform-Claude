# Funktionsübersicht

**Stand:** 31. Dezember 2026 · **App-Version:** 1.4.5

Handschlag mit KI bündelt drei Arbeitsbereiche in einer Anwendung: Baustellendokumentation, Büroorganisation und Verkaufsunterstützung. Kunden, Aufträge und Büroprozesse werden betriebsspezifisch in Supabase geführt. KI-Ergebnisse sind Vorschläge und bleiben vor Freigabe durch einen Menschen bearbeitbar.

## Arbeitsbereiche

| Bereich                       | Zweck                                                                          | Einstieg                                         |
| ----------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------ |
| Baustelle / Digitaler Geselle | Aufträge vor Ort dokumentieren, Sprache und Fotos erfassen, Berichte erstellen | Start, Aufträge, Kunden, KI, Profil              |
| Büro                          | Anfragen, Projekte, Angebote, Termine, Rechnungen und Ressourcen koordinieren  | Büro-Modulschalter, danach linke Navigation      |
| Verkauf / Kreativ-Booster     | Kundenprojekte und visuelle Verkaufsideen vorbereiten                          | Verkauf-Modulschalter, danach Booster-Navigation |

Welche Module zugänglich sind, hängt von der Betriebsfreischaltung ab. Die Anmeldung und Mitgliedschaft verknüpfen Benutzer, Rolle und Betrieb.

## Baustelle und Digitaler Geselle

| Funktion                          | Status                                     | Verhalten                                                                                                                                                                       |
| --------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Startübersicht                    | Produktiv / gemischt                       | Einstieg in Aufträge und zuletzt erfasste Arbeit; einzelne Kennzahlen oder Beispieldaten können aus der Demo stammen.                                                           |
| Auftragsliste und Auftragsdetails | Produktiv angebunden                       | Aufträge ansehen, Status und Aufgaben bearbeiten, Kundenbezug und Protokolle öffnen.                                                                                            |
| Auftrag anlegen                   | Produktiv angebunden                       | Kundenbezug und Auftragsdaten erfassen; Änderungen werden über Supabase gespeichert und offline vorgemerkt.                                                                     |
| Kunden                            | Produktiv angebunden                       | Kunden suchen, ansehen und anlegen.                                                                                                                                             |
| Sprachaufnahme                    | Produktiv angebunden, online KI-Auswertung | Aufnahme wird transkribiert. Fremdsprachige Aufnahme wird erkannt und zur Kontrolle als deutscher Text ausgegeben; danach kann die KI strukturierte Berichtsfelder vorschlagen. |
| Sprachaufnahme ohne Verbindung    | Teilweise offline                          | Die Aufnahme wird lokal vorgemerkt und bei Wiederverbindung zur Auswertung gesendet. Die KI-Auswertung selbst geschieht nicht ohne Internet.                                    |
| Fotos und Kamera                  | Produktiv angebunden                       | Foto aufnehmen oder auswählen und einem Auftrag zuordnen. Kamera benötigt Berechtigung und ein unterstütztes Gerät.                                                             |
| Baustellenbericht                 | Teilweise angebunden                       | Strukturierte Berichtsdaten aus dem Protokoll bearbeiten und speichern. Word- und E-Mail-Export sind als „folgt“ markiert; nicht als fertige Exportfunktion einplanen.          |
| KI-Assistent                      | Produktiv für definierte Aufgaben          | Erzeugt Entwürfe für unterstützte Aufgaben; freie allgemeine Chatfunktion ist nicht pauschal für alle Workflows verfügbar.                                                      |

Die Berichtsextraktion kann Beginn, Ende, Pause, Wetter, Team, Tätigkeiten, Material, Probleme und Nacharbeit strukturieren. Nicht genannte Angaben sollen leer bleiben; Zeitangaben werden nicht von der KI geschätzt.

## Büro

Die Büro-Navigation umfasst Dashboard, Maileingang, Projekte, Kunden, Angebote, Materialverwaltung, Tourenplanung, Mitarbeiter, Fahrzeuge, Rechnungen, Termine, Auswertungen und Einstellungen.

| Bereich                                  | Status                           | Hinweise                                                                                                                                                                                                  |
| ---------------------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Maileingang und Kundenanfragen           | Produktiv / teilweise angebunden | Anfrage bearbeiten, klassifizieren und KI-Entwürfe für Antwort, Angebot oder Termin erzeugen. IMAP-Abruf erfolgt beim Öffnen der Anfrageansicht und anschließend wiederholt, solange sie geöffnet bleibt. |
| Antworten versenden                      | Produktiv mit Freigabe           | Entwürfe werden nicht automatisch verschickt. Der Versand setzt konfigurierte SMTP-Daten und eine ausdrückliche Freigabe voraus.                                                                          |
| Kunden                                   | Produktiv angebunden             | Betriebskunden anzeigen, suchen und anlegen.                                                                                                                                                              |
| Projekte                                 | Produktiv angebunden             | Projekt ist die übergeordnete Klammer. Anfragen, Angebote, Lieferscheine, Aufträge, Termine und Rechnungen können einem Projekt zugeordnet werden.                                                        |
| Angebote                                 | Produktiv / KI unterstützt       | Angebote erfassen und Positionen bearbeiten; KI kann aus einer Anfrage einen Entwurf erzeugen. Freigabe bleibt beim Menschen.                                                                             |
| Termine und Kalenderübersicht            | Produktiv / teilweise angebunden | Termine werden in Supabase geführt und zusammengefasst. Optional kann CalDAV-Belegung geprüft und ein bestätigter Termin in einen CalDAV-Kalender geschrieben werden.                                     |
| Rechnungen                               | Produktiv / KI unterstützt       | Rechnungsentwurf aus Angebot und Baustellenbericht, offene Punkte und Freigabeprozess. Buchhaltung, Steuerlogik oder vollständiger Rechnungsversand sind nicht automatisch ersetzt.                       |
| Materialverwaltung                       | Produktiv angebunden             | Lagerbestand, Mindestbestand und Lagerort pflegen.                                                                                                                                                        |
| Mitarbeiterverwaltung                    | Produktiv für Betriebsressourcen | Mitarbeiterdatensätze pflegen; dies ist keine vollständige Benutzer-/Einladungsverwaltung für Supabase-Logins.                                                                                            |
| Fahrzeugverwaltung                       | Produktiv angebunden             | Fahrzeug, Kennzeichen, Typ, Kilometerstand und Prüftermin pflegen.                                                                                                                                        |
| Tourenplanung                            | Produktiv als Übersicht          | Zukünftige Termine mit Personal, Projekt und Fahrzeug anzeigen. Eine automatische Routenoptimierung oder Navigation ist nicht zugesagt.                                                                   |
| Dashboard und Auswertungen               | Teilweise Demo                   | Layout und Auswertungsansichten enthalten teilweise Beispieldaten. Zahlen vor einer betrieblichen Entscheidung mit den Primärlisten abgleichen.                                                           |
| Firmenstammdaten, Logo und Integrationen | Platzhalter / teilweise          | Einige Felder oder Integrationskarten sind noch nicht an echte Einstellungen angeschlossen.                                                                                                               |
| KI-Schlüssel und Anbieter                | Produktiv nach Migration         | Anbieter und Schlüssel je Betrieb hinterlegen. Schlüssel wird serverseitig verarbeitet und nicht wieder im Browser ausgegeben.                                                                            |

### Projektmodell

Ein Projekt fasst Vorgänge zusammen. Es ersetzt nicht zwingend jeden Vorgangstyp, sondern verknüpft bestehende Datensätze:

```text
Kunde
└── Projekt
    ├── Anfrage
    ├── Angebot
    ├── Lieferschein
    ├── Auftrag
    ├── Termine (mehrere möglich)
    └── Rechnung
```

Die Projektübersicht kann noch nicht zugeordnete Vorgänge zeigen, damit sie nachträglich verknüpft werden können. Die Terminübersicht bündelt projektübergreifende Termine.

## Verkauf / Kreativ-Booster

| Funktion                          | Status                     | Hinweise                                                                                                                                           |
| --------------------------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Kunden und Verkaufsprojekte       | Teilweise produktiv        | Kunden- und Projektdaten in der Booster-Oberfläche verwalten; einzelne Seiten nutzen Demo-/Beispieldaten.                                          |
| Ideenbibliothek und Verkaufstexte | Produktiv / KI unterstützt | Ideen und Textvorschläge für Gespräche und Visualisierungen.                                                                                       |
| Bildvisualisierung                | Demo / Platzhalter         | Die aktuell sichtbaren Varianten werden durch einen Beispielbildanbieter erzeugt. Eine produktive Bild-KI-Anbindung ist laut Quellcode noch offen. |
| Präsentation                      | Teilweise                  | Präsentationsansichten sind vorhanden; nicht mit einem vollständigen PowerPoint-Export gleichsetzen.                                               |
| Verkaufsanalyse und Integrationen | Teilweise Demo             | Ansichten existieren, einzelne Auswertungen und Integrationen verwenden Beispielwerte oder Platzhalter.                                            |

## KI-Funktionen

Der zentrale Serverdienst unterstützt diese fest definierten Aufgaben:

- Baustellenaufnahme transkribieren und Berichtsdaten extrahieren
- Kundenanfragen klassifizieren
- Antwortentwurf erstellen
- Angebotsentwurf erstellen
- Rechnungsentwurf mit offenen Punkten erstellen
- Terminvorschlag erstellen
- Verkaufstext verfassen

Unter Büro → Einstellungen werden **Text-KI** und **Transkription** getrennt ausgewählt. Text-KI kann OpenAI, Azure OpenAI, Anthropic, Gemini oder ein OpenAI-kompatibles Gateway verwenden. Für Transkription sind OpenAI, Azure OpenAI oder ein kompatibler Anbieter vorgesehen. Das konkrete Modell und – je nach Anbieter – eine Basisadresse bzw. ein Azure-Deployment müssen zum eigenen Anbieterzugang passen.

## Rollen und Freigaben

Die Datenbank kennt Administrator, Geschäftsführer, Büro, Bauleiter/Meister, Monteur und Verkauf. Die tatsächlichen Möglichkeiten werden durch Betrieb, Modulfreischaltung und Datenbank-RLS begrenzt. Die App verwendet Bauleiter, Administrator und Geschäftsführer als Leitungsrollen für bestimmte Freigaben. Die Rolle „Büro“ darf KI-Anbieter konfigurieren, aber nicht automatisch jede Leitungsfreigabe erteilen.

Eine vollständige Verwaltung von Benutzerkonten, Einladungen und individuellen Rechten ist nicht mit der Mitarbeiterliste gleichzusetzen. Mitarbeiterdatensatz und Anmeldekonto sind unterschiedliche Dinge.

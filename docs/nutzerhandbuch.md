# Nutzerhandbuch

**Stand:** 31. Dezember 2026 · **App-Version:** 1.4.5

Dieses Handbuch führt durch die typischen Abläufe für Baustelle, Büro und Verkauf. KI-Ergebnisse sind Entwürfe. Prüfen Sie Namen, Mengen, Preise, Termine und technische Aussagen, bevor Sie einen Entwurf speichern oder freigeben.

## 1. App starten und anmelden

1. Bei der portablen Windows-Version das ZIP vollständig in einen beschreibbaren Ordner entpacken.
2. `Handschlag mit KI.exe` starten. Ein Benutzerkonto und eine erfolgreiche erste Anmeldung benötigen Internet.
3. Mit einem für den Betrieb angelegten Supabase-Konto anmelden. Neue Konten können über die Anmeldeseite angelegt werden; ob eine Bestätigungs-Mail erforderlich ist, hängt von den Supabase-Auth-Einstellungen des Projekts ab.
4. Nach erfolgreicher Anmeldung wird die Sitzung lokal gespeichert. Beim nächsten Start kann die App die gespeicherte Sitzung offline weiterverwenden.
5. Über den Modulschalter zwischen Baustelle, Büro und Verkauf wechseln. Nicht freigeschaltete Module stehen nicht zur Verfügung.

Der lokale Entwicklungs-Dummy ist ausschließlich für passende Entwicklungsbuilds vorgesehen. Er ist kein Zugang zur portablen oder gehosteten Produktivumgebung.

## 2. Baustellenauftrag bearbeiten

1. **Aufträge** öffnen und einen vorhandenen Auftrag wählen oder **Neuer Auftrag** starten.
2. Kunde, Einsatzort, Beschreibung, Status, Team und geplante Informationen prüfen bzw. ergänzen.
3. Aufgaben und Status am Auftrag pflegen. Bei fehlender Verbindung werden unterstützte Änderungen unten in der Offline-Anzeige als ausstehend geführt.
4. Für den Tagesnachweis die Aufnahme öffnen, Auftrag auswählen und die Spracheingabe starten.
5. Aufnahme beenden und auf die Transkription warten. Bei Fremdsprachen zeigt die App den deutschen Kontrolltext.
6. Berichtsfelder und KI-Vorschläge prüfen, korrigieren und speichern. Unklare Zeiten oder Materialien selbst ergänzen; die KI soll fehlende Angaben nicht erraten.
7. Fotos im Auftrag aufnehmen oder auswählen und mit einer verständlichen Beschreibung versehen.
8. Bericht bzw. Protokoll zur Freigabe vorlegen. Freigaberechte hängen von der Rolle ab.

### Aufnahme ohne Internet

Die App kann eine Aufnahme lokal vormerken. Sie erscheint in der Offline-Anzeige unter den Aufnahmen ohne Auswertung. Nach Wiederverbindung startet die Auswertung automatisch. Bleibt ein Fehler stehen, **Erneut auswerten** verwenden oder den Eintrag bewusst verwerfen. Ein verworfener lokaler Eintrag wird nicht an die Cloud übertragen.

## 3. Kunden und Projekte im Büro

### Kunden anlegen

1. **Büro → Kunden** öffnen.
2. Name eintragen; Ansprechpartner, E-Mail, Telefon und Adresse ergänzen.
3. Speichern und anschließend den Datensatz kontrollieren.

### Projekt anlegen und Vorgänge zuordnen

1. **Büro → Projekte** öffnen und ein Projekt mit Kunde und aussagekräftigem Namen anlegen.
2. Noch nicht zugeordnete Anfrage, Angebot, Lieferschein, Auftrag, Termin oder Rechnung suchen.
3. Vorgang dem passenden Projekt zuordnen.
4. Im Projekt die verknüpften Vorgänge und Termine im Verlauf prüfen.

Ein Projekt ist die Sammelstruktur. Angebote, Aufträge und Rechnungen bleiben eigene Vorgänge mit eigenem Status.

## 4. Maileingang und Anfrage bearbeiten

1. **Büro → Einstellungen → E-Mail-Postfach und Kalender** öffnen.
2. IMAP-Server, Port, Postfach-Benutzer und Passwort erfassen. SMTP-Daten ergänzen, wenn Antworten versendet werden sollen.
3. Optional CalDAV-Adresse und Absendername eintragen.
4. **Speichern**, dann **Verbindung testen**.
5. **Büro → Maileingang** öffnen. Nachrichten werden beim Öffnen und wiederholt während die Ansicht offen ist abgerufen.
6. Anfrage öffnen und KI-Klassifizierung kontrollieren. Kunde, Kategorie, Priorität und erkannte Daten korrigieren.
7. Für eine Antwort **Entwurf erzeugen**, Text prüfen und bearbeiten. Erst nach manueller Freigabe wird die Mail über SMTP versendet.
8. Anfrage in ein Projekt überführen oder mit einem bestehenden Projekt verknüpfen.

Der automatische Mailabruf läuft nicht als dauerhaft zugesicherter Hintergrunddienst, wenn die Anfragenseite geschlossen ist. Google- und Microsoft-Kalender brauchen eigene OAuth-Anbindungen; das CalDAV-Feld ist dafür kein Ersatz.

## 5. Angebote, Termine und Rechnungen

### Angebot

1. Anfrage auswählen oder **Büro → Angebote** öffnen.
2. KI-Angebotsentwurf erstellen, falls passend.
3. Positionen, Mengen, Einheiten, Preise und Steuerangaben fachlich prüfen und anpassen.
4. Angebot speichern und dem Kunden/Projekt zuordnen.
5. Freigabe und Versand nach internem Prozess durchführen. Die KI erteilt keine Preis- oder Vertragsfreigabe.

### Termine und Kalender

1. **Büro → Termine** öffnen oder aus einer Anfrage einen Terminvorschlag erstellen.
2. Beginn, Ende, Ort, Kunde, Zuständigkeit und Projekt prüfen.
3. Termin speichern. Die Übersicht konsolidiert Termine über Projekte hinweg.
4. Wenn CalDAV konfiguriert ist, Belegung prüfen und den bestätigten Termin eintragen.
5. **Tourenplanung** verwenden, um anstehende Termine mit Personal und Fahrzeugen zu überblicken.

Die Tourenplanung zeigt Einsatzdaten; sie berechnet keine automatisch optimierte Route.

### Rechnung

1. Rechnung aus dem passenden Angebot bzw. Projekt anlegen.
2. Positionen und Summen prüfen.
3. Offene Baustellenprotokolle oder Freigabepunkte bearbeiten.
4. Rechnung speichern und den vorgesehenen Freigabe-/Abrechnungsprozess anwenden.

Die Funktion ersetzt kein Buchhaltungs-, Steuer- oder Forderungsmanagementsystem.

## 6. Material, Mitarbeiter und Fahrzeuge

- **Materialverwaltung:** Materialname, Einheit, Bestand, Mindestbestand und Lagerort eintragen. Bestandsänderungen sofort prüfen; fehlende Stammdaten in der Datenbank zuerst migrieren.
- **Mitarbeiter:** Personendatensatz mit Kontaktdaten und betrieblicher Rolle anlegen bzw. aktivieren. Für den App-Login ist separat ein Auth-Benutzer und eine Mitgliedschaft erforderlich.
- **Fahrzeuge:** Kennzeichen, Bezeichnung, Typ, Kilometerstand und Prüftermin pflegen.
- **Tourenplanung:** Termine, zuständige Personen, Projekte und Fahrzeuge in der kommenden Planung sichten.

## 7. KI-Anbieter und Schlüssel einrichten

Vorher muss die Migration `20261231020000_ki_anbieter_schluessel.sql` im verbundenen Supabase-Projekt ausgeführt worden sein.

1. **Büro → Einstellungen → KI-Provider & Rollen** öffnen.
2. Unter **Text-KI** den Anbieter wählen, der Textaufgaben bearbeitet.
3. Unter **Transkription** einen unterstützten Audioanbieter wählen.
4. Den API-Schlüssel im jeweiligen Anbieterfeld eingeben. Ein gespeicherter Schlüssel wird aus Sicherheitsgründen nicht wieder angezeigt. Das Feld leer lassen, um ihn beizubehalten.
5. Bei Bedarf Basis-URL und Modellnamen setzen. Azure braucht üblicherweise eine URL mit Deployment. Modellbezeichnungen und Endpunkte müssen dem Anbieteraccount entsprechen.
6. **Anbieter und Schlüssel speichern** drücken. Das Speichern benötigt Internet.
7. Erst danach mit einer kleinen, nicht sensiblen Anfrage testen.

Unterstützte Konfiguration: OpenAI, Azure OpenAI, Anthropic, Gemini und OpenAI-kompatibles Gateway für Text; OpenAI, Azure OpenAI oder kompatibler Audioanbieter für Transkription. Anthropic und Gemini sind in der aktuellen Anbindung nicht als Audio-Transkriptionsanbieter verfügbar.

**Schlüssel nie in Tickets, Screenshots, Git oder Dokumente kopieren.** Der Browser erhält nur den Status, ob ein Schlüssel gesetzt ist. Die serverseitige Ablage wird durch RLS für normale Browserclients gesperrt.

## 8. Offline-Anzeige und Synchronisierung

Die runde Statusanzeige am unteren Rand zeigt Verbindung, Anzahl wartender Änderungen, lokale Sprachaufnahmen und zurückgewiesene Cloud-Änderungen.

- **Offline:** zuletzt gelesene Daten und unterstützte Eingaben verwenden.
- **Änderungen warten:** beim Onlinegehen synchronisiert die App die Warteschlange in der erfassten Reihenfolge.
- **Jetzt abgleichen:** startet den Abgleich manuell, wenn die Verbindung wieder verfügbar ist.
- **Von der Cloud abgelehnt:** Meldung lesen. Häufige Ursachen sind fehlende Rechte, ungültige Daten oder nicht installierte Migrationen. Erst Fehlerursache beheben, dann erneut erfassen.
- **Aufnahme ohne Auswertung:** Verbindung wiederherstellen und automatische Auswertung abwarten; bei Fehler **Erneut auswerten** wählen.

Nicht jeder externe Dienst arbeitet offline: KI, IMAP/SMTP, CalDAV und nicht lokal gespeicherte Daten brauchen eine Verbindung. Eine Abmeldung löscht die lokale Supabase-Sitzung; danach ist erneute Anmeldung online erforderlich.

## 9. Häufige Probleme

| Problem                                                  | Prüfen                                                                                                                                     |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Beim Start erscheint Anmeldung                           | War der Benutzer zuvor online angemeldet? Sitzung lokal vorhanden? Nach Abmeldung muss online neu angemeldet werden.                       |
| Büro-KI-Einstellungen melden fehlende Schlüsselablage    | Migration `20261231020000_ki_anbieter_schluessel.sql` auf dem richtigen Supabase-Projekt anwenden.                                         |
| Anbieter speichert, KI-Aufruf scheitert                  | Anbieter, Modell, Basis-URL/Deployment und zugehörige Schlüssel prüfen; KI-Aufruf benötigt Internet und ausreichendes Anbieter-Kontingent. |
| Mail kommt nicht an                                      | IMAP-Host, Port, Benutzer, Passwort und Ordner prüfen. Die Maileingangsseite muss geöffnet sein. Verbindungstest nutzen.                   |
| Antwort wird nicht versendet                             | SMTP-Host, Port, Benutzer und Passwort prüfen; Antwort benötigt manuelle Freigabe.                                                         |
| CalDAV-Termin kann nicht geprüft oder eingetragen werden | CalDAV-URL und Kalenderberechtigungen prüfen; dann Verbindungstest durchführen.                                                            |
| Offline-Änderung wird abgelehnt                          | Statusanzeige öffnen und Cloudmeldung lesen. Rechte, Pflichtfelder und aktuelle DB-Migrationen prüfen.                                     |
| Kamera öffnet nicht                                      | Windows-/Browser-Kameraberechtigung, Gerätezugriff und ob die Kamera von einer anderen Anwendung belegt ist prüfen.                        |
| Daten fehlen offline                                     | Datensatz einmal online aufrufen und warten, bis der Cache aktualisiert wurde. Offline ist kein vollständiger Export der Datenbank.        |

## 10. Datenschutz im Alltag

Nur erforderliche Kundendaten aufnehmen. Vor dem Senden an einen KI-Anbieter prüfen, ob der betreffende Vorgang dafür freigegeben ist. KI-Ausgaben sorgfältig gegenprüfen. Passwörter und API-Schlüssel nicht in Protokolle oder Freitextnotizen schreiben. Berechtigungen bei Rollenwechsel und Austritt zeitnah im Supabase-Prozess entziehen.

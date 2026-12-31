# Handschlag mit KI Dokumentation

**Stand:** 31. Dezember 2026 · **App-Version:** 1.4.5

Diese Dokumentation beschreibt die aktuell vorhandene Anwendung aus drei Blickwinkeln: verfügbare Funktionen, technische Architektur und die tägliche Bedienung. Sie richtet sich an Betriebsleitung, Büro, Bauleitung, Monteure und technische Betreuung.

## Dokumente

- [Funktionsübersicht](funktionsuebersicht.md): Module, Datenflüsse, Reifegrad und bekannte Grenzen.
- [Nutzerhandbuch](nutzerhandbuch.md): Einrichtung, Anmeldung und Arbeitsabläufe Schritt für Schritt.
- [Architektur und Betrieb](architektur-und-betrieb.md): Komponenten, Datenbank, Offline-Abgleich, Sicherheit und Entwicklung.

## Funktionsstatus richtig lesen

Die Oberfläche enthält sowohl produktiv verdrahtete Funktionen als auch Beispielansichten. In den Dokumenten sind diese klar markiert:

- **Produktiv angebunden:** liest oder schreibt echte Betriebsdaten in Supabase oder ruft einen echten Serverdienst auf.
- **Teilweise angebunden:** Kernworkflow funktioniert; einzelne Exporte, Synchronisationswege oder Einstellungen fehlen.
- **Demo / Platzhalter:** zeigt einen Ablauf oder Beispieldaten, führt die Aktion aber nicht als vollständigen Betriebsprozess aus.

Der Status bezieht sich auf den Quellstand 1.4.5. Er kann sich nach weiteren Änderungen verschieben.

## Import in Notion oder OneNote

Eine Notion- oder OneNote-Verbindung zum Schreiben in den persönlichen Arbeitsbereich ist in dieser Sitzung nicht verfügbar. Die Dateien liegen deshalb als Markdown im Projektordner `docs/`. In Notion lassen sich Markdown-Dateien über **Importieren → Text & Markdown** übernehmen. In OneNote kann der Inhalt in eine Seite kopiert werden; alternativ lässt sich die Markdown-Datei mit Word oder einem Markdown-Editor öffnen und als PDF/Word ablegen.

## Kurzer Einstieg

1. App öffnen und mit einem bestehenden Benutzer anmelden. Die erste Anmeldung braucht Internet.
2. Gewünschten Arbeitsbereich über den Modulschalter öffnen: Baustelle, Büro oder Verkauf.
3. Vor dem produktiven Einsatz die in [Architektur und Betrieb](architektur-und-betrieb.md#supabase-migrationen) genannten Supabase-Migrationen auf das Zielprojekt anwenden.
4. KI-Anbieter in **Büro → Einstellungen** konfigurieren. Schlüsseländerungen und KI-Aufrufe benötigen Internet.
5. Offline genutzte Inhalte vorher online öffnen. Der Offline-Modus kann nur Daten anzeigen, die zuvor lokal gespeichert wurden.

# Changelog

Alle nennenswerten Änderungen an diesem Projekt werden in dieser Datei dokumentiert.

Das Format orientiert sich an [Keep a Changelog](https://keepachangelog.com/de/1.1.0/), die Versionsnummern folgen [Semantic Versioning](https://semver.org/lang/de/).

## [1.0.0] – 2026-08-04

Erstveröffentlichung.

### Added

- Interaktives Periodensystem als Elementspirale (Z = 1 bis 120) auf Basis der `Elementspiral.svg` von Mardeg, als eigenständige, offline lauffähige Single-File-HTML.
- Fünf Farbmodi: Pergament, Kategorie, Block, Aggregatzustand, Metall/Nichtmetall.
- Detailansicht mit rund 30 Datenfeldern pro Element, jeweils mit Quellenangabe und Datenstatus.
- Nuklidtabelle mit 3435 Isotopen, vollständig offline eingebettet.
- Bohrsches Schalenmodell und Pauli-Kästchendiagramm in der Detailansicht.
- Mini-Diagramme zum Vergleich innerhalb von Gruppe oder Periode.
- Filter nach Kategorie, Periode, Gruppe und Block mit UND/ODER-Logik, elf Schnellfilter-Pills, Freitextsuche.
- Vergleichsmodus und Merkliste mit lokaler Speicherung im Browser.
- Audit-Panel zur Datenqualität der aktuell sichtbaren Elemente.
- Export als SVG oder PNG, eigene Druckansicht, URL-Parameter für teilbare Sichten.
- Vollständige Tastaturbedienung, Pan/Zoom, Vollbildmodus, dunkles Theme.
- Build-Workflow: `Quellcode/build.py` konkateniert die Quellen unter `Quellcode/src/` zur ausgelieferten Single-File-HTML.

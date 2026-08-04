# Periodensystem-Elementspirale

Interaktives Periodensystem als Spirale, eigenständige HTML-Datei, offline lauffähig, Z = 1 bis 120.

Bildliche Grundlage ist die [`Elementspiral.svg`](https://commons.wikimedia.org/wiki/File:Elementspiral.svg) von Mardeg (Wikimedia Commons, CC BY-SA 3.0). Die Originalgeometrie bleibt erhalten und wird um ein reiches Datenmodell mit rund 30 Feldern pro Element, eingebettete Wikipedia-Isotopendaten, Pan/Zoom, Filter, Vergleich, Suche, Export und vollständige Tastaturbedienung ergänzt.

![Screenshot: Elementspirale im Farbmodus Kategorie, rechts Detailansicht zu Xenon mit Bohr-Schalenmodell und Mini-Diagrammen](screenshot.png)

## Schnellstart

**Live im Browser öffnen:**

→ **[matthiasscg.github.io/Periodensystem-Elementspirale/Quellcode/PSE_Elementspirale.html](https://matthiasscg.github.io/Periodensystem-Elementspirale/Quellcode/PSE_Elementspirale.html)**

Alternativ lokal nutzen, eine einzige Datei, keine Installation, keine externen CDN-Abhängigkeiten:

1. [`Quellcode/PSE_Elementspirale.html`](Quellcode/PSE_Elementspirale.html) herunterladen.
2. Im Browser öffnen, fertig.

Die Datei ist self-contained: SVG, CSS, JavaScript sowie Element- und Isotopendaten sind alle inline. Eine Internet-Verbindung ist nicht erforderlich.

## Funktionen im Überblick

- **Fünf Farbmodi:** Pergament, Kategorie, Block, Aggregatzustand, Metall/Nichtmetall.
- **Detailansicht** rechts mit rund 30 Feldern pro Element, jeweils mit Quellenangabe und Datenstatus (gesichert, theoretisch, prognostisch, variabel, quellenabhängig).
- **Mini-Diagramme** vergleichen das aktive Element innerhalb seiner Gruppe oder Periode.
- **Nuklidtabelle** mit 3435 Isotopen, vollständig offline eingebettet, sortierbar nach Neutronenzahl oder Halbwertszeit.
- **Bohrsches Schalenmodell** und **Pauli-Kästchendiagramm** in der Detailansicht.
- **Filter** nach Kategorie, Periode, Gruppe und Block mit UND/ODER-Logik, ergänzt um 11 Schnellfilter-Pills (Aggregatzustand, Stoffklasse, Vorkommen).
- **Suche** über Symbol, Name, Ordnungszahl, Kategorie und viele Detailfelder.
- **Vergleichsmodus** und **Merkliste** mit lokaler Speicherung im Browser.
- **Audit-Panel** wertet die aktuell sichtbaren Elemente nach Datenqualität aus.
- **Export** als SVG oder PNG sowie eigene Druckansicht.
- **URL-Parameter** für teilbare Sichten, z.B. `?element=O`, `?gruppe=17&farbmodus=block`, `?vergleich=O,S,Se`.
- **Vollständige Tastaturbedienung,** Vollbildmodus, dunkles Theme.

Eine vollständige Funktionsliste steht in [`Quellcode/PSE_Elementspirale_Funktionen.md`](Quellcode/PSE_Elementspirale_Funktionen.md).

## Tastaturkürzel

| Taste | Funktion |
|---|---|
| `/` | Suche fokussieren |
| `Esc` | Filter zurücksetzen oder Hilfe schließen |
| Pfeiltasten | vorheriges/nächstes sichtbares Element |
| `Enter` / `Leertaste` | fokussiertes Element auswählen |
| `+` / `-` | hinein-/herauszoomen |
| `0` | Ansicht zurücksetzen |
| `F` | Vollbild umschalten |
| `P` | Druckansicht öffnen |
| `E` / `Shift + E` | SVG- bzw. PNG-Export |
| `H` | Hilfe öffnen |

## Repository-Struktur

- `Quellcode/PSE_Elementspirale.html` — die ausgelieferte Single-File-Anwendung (generiert).
- `Quellcode/src/` — Quellen: HTML-Skelett, Styles, SVG-Geometrie, 14 JS-Module, JSON-Daten.
- `Quellcode/build.py` — Build-Skript, das alle Quellen zur Single-File-HTML konkateniert.
- `Quellcode/PSE_Elementspirale.md` — technische Dokumentation als Modifizier-Leitfaden.
- `Quellcode/PSE_Elementspirale_Funktionen.md` — fachlicher Funktionsumfang.
- `CHANGELOG.md` — Änderungsprotokoll seit der Erstveröffentlichung.
- `LICENSE` — Volltext der Lizenz CC BY-SA 4.0.

## Aus den Quellen bauen

Die ausgelieferte HTML wird aus den Quellen unter `Quellcode/src/` zusammengebaut:

```
python3 Quellcode/build.py
```

Pflege passiert immer in den Quellen. Nach jeder Änderung wird neu gebaut und beide Seiten gemeinsam committet (Quellen und gebaute HTML), sonst weicht die Auslieferung von den Quellen ab. Details siehe [Quellcode/PSE_Elementspirale.md](Quellcode/PSE_Elementspirale.md).

## Lizenz und Quellen

Das Projekt steht unter **Creative Commons Attribution-ShareAlike 4.0 International** (CC BY-SA 4.0). Vollständiger Lizenztext: [`LICENSE`](LICENSE).

### Bestandteile mit eigener Herkunft

- **Spirale-Geometrie:** abgeleitet von [`Elementspiral.svg`](https://commons.wikimedia.org/wiki/File:Elementspiral.svg) von Mardeg, ursprünglich CC BY-SA 3.0. Creative Commons hat CC BY-SA 4.0 offiziell als kompatible Lizenz für 3.0-Material anerkannt; die Weitergabe der abgeleiteten Form unter 4.0 ist damit zulässig.
- **Element- und Isotopendaten:** zusammengetragen aus der deutschsprachigen Wikipedia (CC BY-SA 4.0). Konkrete Quell-URLs pro Datenfeld liegen in `Quellcode/src/data/element_details.json` und werden im integrierten Hilfe-Dialog der Anwendung sichtbar.
- **Code, Datenmodell, Build-Workflow, Dokumentation:** Matthias Stumm, 2025–2026, gemeinsam mit ChatGPT entwickelt, CC BY-SA 4.0.

### Pflichten bei Weitergabe

Wer dieses Werk nutzt oder darauf aufbaut, muss:

- die Urheber namentlich nennen (Mardeg, Wikipedia-Autoren, Matthias Stumm),
- auf die Lizenz CC BY-SA 4.0 verweisen,
- abgeleitete Werke unter derselben Lizenz weitergeben (Share-Alike).

## Mitwirkende

- **Mardeg** für die Originalgeometrie der Elementspirale.
- **Autoren der deutschsprachigen Wikipedia** für die Element- und Isotopendaten.
- **Matthias Stumm** für Code, Datenmodell, Build-Workflow und Pflege.
- **ChatGPT** und **Claude** als KI-Sparringspartner während Entwicklung und Pflege.

# Funktionsumfang: PSE_Elementspirale.html

Fachliche Dokumentation der implementierten Funktionalitäten. Beschreibt, **was** die Datei kann — nicht, wie sie es technisch umsetzt. Für die technische Sicht und den Modifizier-Leitfaden siehe [PSE_Elementspirale.md](PSE_Elementspirale.md).

Grundlage dieser Liste ist das in der ChatGPT-Entwicklungsphase erstellte Funktions-Inventar. Diese kanonische Fassung wird gepflegt; das Original liegt als historisches Dokument im privaten Projektarchiv.

## Grunddarstellung

| Funktion | Umsetzung |
|---|---|
| Interaktive Elementspirale | Periodensystem als Spiralform auf Basis der ursprünglichen `Elementspiral.svg` von Mardeg |
| Originalgeometrie erhalten | Elemente gleicher Gruppe stehen radial korrekt zueinander, Ausstülpungen pro Schale |
| Periodische Trennlinie | Trennlinie zwischen Gruppe 18 und Gruppe 1 ergänzt, kennzeichnet den Übergang zur nächsten Periode |

## Elementanzeige

| Funktion | Umsetzung |
|---|---|
| Ordnungszahlen | Z direkt bei jedem Symbol, ein- und ausblendbar |
| Gruppennummern 1 bis 18 | außen an der Spirale platziert, ersetzen die alten gedrehten SVG-Texte |
| Deutsche Gruppennamen | Alkalimetalle, Erdalkalimetalle, Borgruppe, Kohlenstoffgruppe, Stickstoffgruppe, Chalkogene, Halogene, Edelgase |
| Deutsche Oberfläche | UI-Texte, Kategorien und Hinweise auf Deutsch |

## Interaktion

| Funktion | Umsetzung |
|---|---|
| Klick auf Element | Detailansicht rechts, gleiche Periode und Gruppe werden hervorgehoben; rechte Spalte schaltet automatisch auf den Element-Tab |
| Hover-Tooltip | gestalteter Tooltip-Block mit Grunddaten |
| Doppelklick | öffnet den deutschen Wikipedia-Artikel zum Element |
| Tabs in der rechten Spalte | „Element" (Detail-Karte) und „Tools" (alle übrigen Inhalte als Akkordeon: Legende, Vergleich, Merkliste, Aktive Filter, Datenprüfung, Erklärungen, Quellen, Bedienung); Legende per Default offen |
| Filter-Banner | gelblich abgesetzter Hinweis über den Tabs, sobald Filter aktiv sind; Klick öffnet den Tools-Tab und springt direkt zum Akkordeon „Aktive Filter" |
| Breite der rechten Spalte | per Mausdrag am linken Rand (Cursor `col-resize`) zwischen 320 px und 60 % Viewport veränderbar; Wert wird im Browser gespeichert (`localStorage`) |

## Detailbereich

| Funktion | Umsetzung |
|---|---|
| Erweiterte Elementdaten | Atommasse, Elektronenkonfiguration, Elektronegativität, Atomradius, Ionisierungsenergie, Elektronenaffinität, Oxidationszahlen, Standardzustand, Schmelzpunkt, Siedepunkt, Dichte, Elementklasse, Entdeckungsjahr |
| Wikipedia-Pill | im Detailblock „Datenquellen" linkt ein Pill direkt zur deutschen Wikipedia-Seite (öffnet neuen Tab); fehlt bei theoretischen Platzhaltern |
| Wikipedia per Doppelklick | Doppelklick auf ein Element öffnet ebenfalls den deutschen Wikipedia-Artikel |
| Kompakte Metadaten pro Feld | Quelle, Status und Hinweis aufklappbar |
| Datenstatus pro Feld | gesichert, quellenabhängig, variabel, prognostisch, theoretisch, nicht angegeben, nicht pauschal |
| Quellen pro Datenfeld | jedes Feld trägt seine eigene Quellenangabe |
| Mini-Diagramme | Vergleich des aktuellen Elements innerhalb seiner Gruppe oder Periode (sechs Kennwerte) |
| Nuklidtabelle | pro Element, mit Ergänzungen aus eingebetteten Wikipedia-Daten |
| Nuklid-Daten offline | vollständig in HTML eingebettet, kein API-Aufruf zur Laufzeit |
| Nuklid-Isomere | metastabile Isomere werden mit angezeigt |
| Nuklid-Sortierung | umschaltbar nach Neutronenzahl oder Halbwertszeit/Status |
| Nuklid-Halbwertszeit | farbliche Statusklasse plus Textlabel (Zugänglichkeit) |
| Nuklid-Zerfall | Zerfallsart als eigene Spalte |

## Filter

| Funktion | Umsetzung |
|---|---|
| Kategorie-Filter | nach Elementkategorie |
| Perioden-Filter | nach Periode 1 bis 7 (8 für theoretische Platzhalter) |
| Gruppen-Filter | nach Gruppe 1 bis 18 |
| Block-Filter | s, p, d, f, g (f-Block separat vom d-Block-Filter) |
| UND/ODER-Logik | Umschalter zwischen Verknüpfungslogiken |
| Filter zurücksetzen | Suche, Filter, Schnellfilter, Filterlogik und Theoretische-Sichtbarkeit gemeinsam |
| Theoretische Elemente | Schalter zum Ein- und Ausblenden (Z = 119, 120) |
| Ordnungszahlen anzeigen | Schalter für die Z-Beschriftungen |
| Schnellfilter-Pills | eigene Toolbar-Zeile mit 11 Pills in drei Gruppen: Aggregatzustand (Gas, Flüssig, Fest), Stoffklasse (Metall, Halbmetall, Nichtmetall, Edelgas, Halogen), Vorkommen (natürlich, künstlich, radioaktiv); innerhalb einer Gruppe ODER, zwischen Gruppen UND, kombiniert sich zusätzlich mit den Hauptfiltern via UND/ODER-Toggle |

## Suche

| Funktion | Umsetzung |
|---|---|
| Freitextsuche | Symbol, Name, Ordnungszahl, Kategorie, sowie viele Detailfelder |

## Farbe

| Funktion | Umsetzung |
|---|---|
| Farbmodi | Pergament, Kategorie, Block, Aggregatzustand, Metall/Nichtmetall |
| Flächen statt Textfarbe | Farbmodus färbt die Element-Cells (Polygone aus `spiral_zellen.svg`); im Pergament-Modus alle Cells gleichmäßig in warmem Beige (`#fdf6e3`) |

## Vergleich

| Funktion | Umsetzung |
|---|---|
| Vergleichsmodus | mehrere Elemente auswählen und rechts in Tabelle vergleichen |
| Vergleichstabelle | Periode, Gruppe, Block, Kategorie, Atommasse, Elektronegativität, Dichte, Schmelzpunkt, Siedepunkt, Oxidationszahlen |

## Merkliste

| Funktion | Umsetzung |
|---|---|
| Favoriten/Merkliste | Elemente können gemerkt werden |
| Lokale Speicherung | Merkliste wird im Browser unter `elementspirale.favoriten.v1` gespeichert |
| Visuelle Markierung | gemerkte Elemente werden in der Spirale markiert |

## Erklärung und Legende

| Funktion | Umsetzung |
|---|---|
| Gruppen-Erklärung | Gruppen 1 bis 18 beschrieben |
| Perioden-Erklärung | Perioden 1 bis 8 beschrieben |
| Block-Erklärung | s, p, d, f, g erklärt |
| Direkte HTML-Legende | Kategorien, Blöcke, Markierungen, Farbmodi |

## Hilfe

| Funktion | Umsetzung |
|---|---|
| Hilfeseite | integrierter Dialog mit Bedienung, Tastatur, Export, Quellen, Lizenz |
| Versionsnummer | sichtbar in der Hilfe |

## Datenqualität

| Funktion | Umsetzung |
|---|---|
| Datenprüfung | Auswertung fehlender, unsicherer oder quellenabhängiger Felder |
| Bezogen auf sichtbare Elemente | Audit reagiert auf den aktuellen Filter-Stand |
| Statuszusammenfassung | Aggregierte Übersicht nach Datenstatus |
| Offline-Quellendokumentation | Quellen und ihre Grenzen direkt in der Datei dokumentiert |

## Quellen

| Quelle | Zweck |
|---|---|
| PubChem | Grunddaten und chemisch-physikalische Daten |
| NIST/CIAAW | Atomgewichte und Isotopenbezug |
| Bowserinator/Periodic-Table-JSON | ergänzende Elementdaten |
| IAEA / Rdatasets / Nukliddaten | Nukliddaten |
| Wikipedia-Isotopenlisten | ergänzende Isotopendaten plus Lizenzhinweis |

## Lizenz

| Aspekt | Umsetzung |
|---|---|
| Elementspiral.svg | Wikimedia-Commons-Grundlage mit Autor, Quelle und Lizenz dokumentiert |
| HTML-Datei | abgeleitete Arbeit unter CC BY-SA 4.0, Share-Alike-Hinweis |

## URL

| Funktion | Umsetzung |
|---|---|
| URL-Parameter | direkte Aufrufe wie `?element=O`, `?gruppe=17`, `?periode=2`, `?block=d`, `?kategorie=Edelgas`, `?logik=oder`, `?farbmodus=block`, `?vergleich=O,S,Se` |
| Automatische Aktualisierung | URL passt sich bei Filter- und Selektionsänderungen an |

## Export

| Funktion | Umsetzung |
|---|---|
| SVG-Export | aktuelle Ansicht als SVG |
| PNG-Export | aktuelle Ansicht als PNG |
| Filterstatus im Export | aktive Filter, Markierungen, Selektion und Farbmodus werden mitgenommen |

## Druck

| Funktion | Umsetzung |
|---|---|
| Druckansicht | eigene Druckformatierung mit weißem Hintergrund |
| Filter im Ausdruck | aktive Filter werden im Ausdruck angezeigt |
| Reduzierte Oberfläche | Ausdruck ohne Bedienleiste und Detailpanel |

## Ansicht

| Funktion | Umsetzung |
|---|---|
| Zoom | Mausrad und Tastatur (`+`, `-`) |
| Verschieben | Drag auf freier Fläche |
| Ansicht zurücksetzen | Reset auf Ausgangs-ViewBox (`0`-Taste oder Button) |
| Vollbildmodus | per Button und `F`-Taste |

## Tastatur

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

## Responsivität und Barrierefreiheit

| Funktion | Umsetzung |
|---|---|
| Kleinere Bildschirme | Layout für mobile/schmale Ansichten angepasst (single column unter 980 px) |
| ARIA-Label | Element-Klickbereiche bleiben beschriftet, Tastaturfokus möglich |

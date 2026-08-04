# Technische Dokumentation: PSE_Elementspirale.html

Diese Datei ist ein Modifizier-Leitfaden, kein Tag-für-Tag-Inventar. Sie soll erklären, wo welche Dinge passieren und wo Änderungen leicht alles kippen lassen. Sie ist absichtlich kurz gehalten, damit sie auch dann noch nützlich bleibt, wenn der Quellcode sich weiterentwickelt.

Bei tiefen strukturellen Änderungen ist der Code immer die Wahrheit; diese Doku ist die Landkarte.

Zielgruppe: Entwicklung. Für eine fachliche Übersicht der Funktionen ohne Implementierungsdetails siehe [PSE_Elementspirale_Funktionen.md](PSE_Elementspirale_Funktionen.md).

## 1. Was diese Datei ist

`PSE_Elementspirale.html` ist eine eigenständige, vollständig offline lauffähige Webvisualisierung des Periodensystems als Spirale. Bildliche Grundlage ist die gemeinfreie `Elementspiral.svg` von Mardeg (Wikimedia Commons, CC BY-SA 3.0). Alle Daten, Stile und Skripte sind in der Single-File inline. Keine Netzwerk-Abrufe zur Laufzeit. Externe Links (Wikipedia, PubChem, NIST) dienen nur als Verweis, nicht als Datenquelle bei Aufruf.

Größenordnung: rund 4660 Zeilen, ~483 KB.

**Wichtig: Die ausgelieferte HTML wird gebaut, nicht direkt gepflegt.** Quellen liegen unter `src/`:

- `src/template.html` — HTML-Skelett mit zwei Marker-Typen
- `src/styles.css` — gesamtes Styling
- `src/spiral.svg` — Inline-SVG der Spirale (eigenständige, gültige SVG-Datei; öffnbar in Browser oder Inkscape)
- `src/js/*.js` — Skript-Logik in 13 thematischen Modulen (Konkatenations-Reihenfolge in `build.py`)
- `src/data/elements.json`, `src/data/element_details.json`, `src/data/nuclide_rows_compact.json`, `src/data/nuclide_supplements.json` — Daten-Quellen

Zwei Marker-Typen werden ersetzt:

- **`<!--{{INSERT:relativer/pfad}}-->`** — durch verbatim-Inhalt der Quelldatei. Im Template einmal für `styles.css`, einmal für `spiral.svg` und 13-mal für die JS-Module.
- **`/*<<INLINE:VARNAME>>*/null`** — durch JSON-Daten. In `js/data.js` für die fünf Daten-Variablen.

Build-Aufruf aus dem Repo-Wurzelverzeichnis:

```
python3 Quellcode/build.py
```

Das Skript verarbeitet zuerst INSERT (CSS und JS-Module werden ins Template gespiegelt), dann INLINE (JSON-Daten werden ins JS gespiegelt) und schreibt `Quellcode/PSE_Elementspirale.html`. Nach jeder Änderung an einer Quelldatei muss neu gebaut werden, sonst weicht die ausgelieferte HTML von den Quellen ab. **Beide Seiten gemeinsam committen** (Quellen + HTML).

### JS-Module im Überblick

Die Konkatenations-Reihenfolge ist in `build.py` festgelegt. `data.js` muss zuerst kommen (alle anderen Module hängen von den dort definierten Variablen ab), `init.js` zuletzt.

| Modul | Inhalt |
|---|---|
| `data.js` | Daten-Marker (`baseElements`, `extraElements`, `elementDetails`, `embeddedWikipediaNuclideSupplements`), Lookup-Maps (`bySymbol`, `byNumber`, `nodeBySymbol`, …), State-Variablen (`selected`, `svg`, `viewBox`, …) |
| `utils.js` | Kleine Helfer: `norm`, `ns`, `esc`, `parseMetricNumber`, `optionValue`, `loadFavorites`/`saveFavorites`, `getStateKey`/`getMetalKey` etc. |
| `urlstate.js` | `applyUrlParameters`, `updateUrlFromState` |
| `legend.js` | Farb-Maps (`categoryLegendColors` etc.), Beschreibungen (`groupDescriptions`, `blockDescriptions`), `applyColorMode`, `getElementColor`, `renderLegendAndExplanations`, `renderFilterExplanation`, `renderPrintFilterSummary` |
| `nuclide.js` | Nuklid-Pipeline: Daten-Aufbereitung, Sortierung, Halbwertszeit-Formatierung, `loadNuclideData`, `renderNuclideSection` |
| `detail.js` | Detail-Panel, Mini-Charts, Feld-Meta-Helfer (`fieldMeta`, `detailSection`, `updateDetail`) |
| `audit.js` | Datenprüfung, `sourceDocumentation`, `renderDataAuditPanel`, `renderSourceDocumentationPanel` |
| `compare_favorites.js` | Vergleich, Merkliste, `updateMarkerClasses` |
| `geometry.js` | SVG-Aufbau: `prepareSvg`, `createHitLayer`, `createGroupLabelLayer`, `spiralGroupLabels`, `hideOriginalGroupLabels` |
| `interaction.js` | Auswahl, Klick, Tooltip, `selectElement`, Pan/Zoom (`setupPanZoom`), Tastatur (`handleGlobalKeydown`), `openWiki` |
| `aside.js` | Tab-Umschaltung der rechten Spalte (`switchAsideTab`, `setupAsideTabs`), Resize-Griff (`setupAsideResize`, persistiert in `localStorage`), Filter-Banner (`updateFilterBanner`, `setupAsideFilterBanner`) |
| `filters.js` | `applyFilters`, `populateControls`, `resetFilters`, `resetView` |
| `export.js` | SVG-/PNG-Export, Druck, Hilfe-Dialog, Vollbild |
| `init.js` | `DOMContentLoaded`-Handler. Verkabelt alle UI-Controls. |

## 2. Aufbau auf einen Blick

Zeilenangaben beziehen sich auf die **gebaute** `PSE_Elementspirale.html`. Die Spalte "Quelle" zeigt, in welcher Quelldatei der Inhalt gepflegt wird. Der Script-Block enthält die Module in der oben genannten Reihenfolge — Funktions-Refs in den weiteren Abschnitten verwenden konsequent den Modulnamen statt einer Zeilennummer, weil die Verteilung über Module stabiler ist als die Position in der gebauten HTML.

| Bereich | Zeilen (ca.) | Quelle | Was steckt drin |
|---|---|---|---|
| `<head>` + Lizenznotiz | 1 – 15 | `src/template.html` | Meta, Lizenzangaben |
| `<style>` | 16 – 424 | `src/styles.css` | Komplettes Styling, inkl. Print, Fullscreen, Responsive |
| Header + Toolbar | 426 – 465 | `src/template.html` | Titel, Suchfeld, alle Filter- und Modus-Schalter |
| Inline-SVG (Mardeg) | 466 – 2565 | `src/spiral.svg` | Originalgeometrie der Spirale, alle Pfade und Element-Symbole als `<text>` |
| Aside (rechte Spalte) | 2571 – 2620 | `src/template.html` | Resize-Griff, Filter-Banner, Tabs „Element"/„Tools", Detail-Karte und Akkordeon-Sektionen (Legende, Vergleich, Merkliste, Aktive Filter, Audit, Erklärungen, Quellen, Bedienung) |
| Help-Dialog | 2616 – 2705 | `src/template.html` | `<dialog>` mit Bedienhinweisen und Tastatur-Übersicht |
| `<script>` | 2707 – 4659 | `src/js/*.js` (+ `src/data/*.json`) | Daten und gesamte Logik, in 13 Modulen konkateniert |

## 3. Datenmodell

> **Quelle der Wahrheit:** Die Daten werden im Build inline gestellt. Pflege immer in den JSON-Dateien unter `src/data/`, nicht in der gebauten HTML.

Drei JavaScript-Strukturen tragen alles in der gebauten HTML:

- **`baseElements`** (in `js/data.js`, Quelle: `src/data/elements.json` Schlüssel `base`): flache Liste der 118 offiziellen Elemente mit nur den kurzen Feldern, die für Geometrie und Filter gebraucht werden — `{number, symbol, name, period, group, category, block, official, isRadioactive, isSynthetic}`. Die beiden booleschen Klassifikationen werden für die Schnellfilter „natürlich", „künstlich", „radioaktiv" gebraucht (siehe Abschnitt 7).
- **`extraElements`** (in `js/data.js`, Quelle: `src/data/elements.json` Schlüssel `extra`): zwei theoretische Platzhalter Z=119 (Uue) und Z=120 (Ubn). `category: 'Theoretisch'`, `official: false`, `isRadioactive: true`, `isSynthetic: true`.
- **`elements = [...baseElements, ...extraElements]`** (in `js/data.js`): die Vereinigung. Alles weitere arbeitet mit dieser Liste.

Daneben:

- **`elementDetails`** (in `js/data.js`, Quelle: `src/data/element_details.json`): symbol-indiziertes Objekt mit der reichen Datenmenge pro Element. Pro Eintrag rund 30 – 40 Felder: `nameDe`, `nameEn`, `nameLatin`, `atomicMass`, `electronConfiguration`, `oxidationStates`, `electronegativityPauling`, `atomicRadius`, `ionizationEnergy`, `electronAffinity`, `meltingPoint`, `boilingPoint`, `density`, `molarHeat`, `yearDiscovered`, `discoveredBy`, `namedBy`, `isotopeNotice`, `abundanceCrust`, `abundanceHuman`, `hazardNotice`, sowie Quell-URLs (`pubchemUrl`, `nistUrl`, `sourceUrl`) und ein `dataNote`.
- **`embeddedNuclideRowsCompact`** (in `js/data.js`, Quelle: `src/data/nuclide_rows_compact.json`): 3435 Nuklid-Grundzustände im positionalen Kompakt-Format. Jede Zeile ist ein 5-Tupel:

  | Position | Bedeutung | Typ |
  |---|---|---|
  | 0 | Z (Ordnungszahl, Protonen) | int |
  | 1 | N (Neutronenzahl) | int |
  | 2 | Symbol (Element) | string |
  | 3 | Halbwertszeit in Sekunden | number oder `null` (`null` bedeutet stabil oder unbekannt — siehe Spalte 4) |
  | 4 | Zerfallsart | string (`"S"` = stabil, `"B-"`, `"B+"`, `"A"`, `"EC"`, `"SF"`, …) |

  In der JSON-Datei ist jede Zeile ein eigener Array-Eintrag (eine Datenzeile pro Textzeile), damit Diffs lesbar bleiben. Im JS-Build wird das Array kompakt eingesetzt.

- **`embeddedWikipediaNuclideSupplements`** (in `js/data.js`, Quelle: `src/data/nuclide_supplements.json`): in die Datei eingebettete Isotopendaten als Objekt-Liste mit Feldnamen, 17 Einträge (aktuell nur Rutherfordium). Werden zur Laufzeit ohne Netzzugriff durch `loadNuclideData()` aufbereitet.

Schnellzugriffs-Maps (alle in `js/data.js`):

- `bySymbol`, `byNumber` — für O(1)-Lookup.
- `nodeBySymbol`, `hitBySymbol`, `numberBySymbol`, `colorBgBySymbol` — Verbindungen zwischen einem Element-Symbol und seinem SVG-Knoten, dem Hit-Kreis, der Z-Beschriftung und dem Color-Background-Kreis. Diese Maps werden in `prepareSvg()` und `createHitLayer()` aufgebaut und sind das Rückgrat aller späteren Klassen-Toggles.

## 4. Geometrie: wie die Spirale entsteht

**Die Spiral-Geometrie wird nicht berechnet, sondern aus dem eingebetteten SVG übernommen.** Das ist die wichtigste Architekturentscheidung der Datei.

Ablauf in `prepareSvg()` (in `js/geometry.js`):

1. Das Inline-SVG wird gegriffen, `width`/`height` entfernt und `preserveAspectRatio="xMidYMid meet"` gesetzt, damit es responsiv skaliert.
2. Der ViewBox wird **fest überschrieben** auf `{x:40, y:0, w:655, h:535}` (gesetzt in `prepareSvg()` in `js/geometry.js`). Das SVG selbst hat `viewBox="80 10 580 494"`; dieser Override schafft Platz für die neuen horizontalen Gruppenbeschriftungen.
3. Über alle `<text>`-Knoten wird iteriert. Wenn der getrimmte Text-Inhalt einem Symbol aus `bySymbol` entspricht, gilt der Knoten als Element-Beschriftung: er bekommt die Klasse `element-label`, `tabindex`, `role`, `aria-label`, einen Klick-Handler und einen Tastatur-Handler. Die Verbindung Symbol→Knoten landet in `nodeBySymbol`.
4. `hideOriginalGroupLabels()` (in `js/geometry.js`) blendet drei spezifische Inkscape-IDs (`a676`, `a684`, `a4546`) aus. Das sind die alten gedrehten Gruppennamen-Beschriftungen, die durch die neue horizontale Variante ersetzt werden.
5. Per `requestAnimationFrame` wird dann `createHitLayer()` und `createGroupLabelLayer()` aufgerufen, anschließend das Standard-Element ausgewählt.

In `createHitLayer()` (in `js/geometry.js`) passiert die zweite Hälfte:

- Für jedes erkannte Element wird das Bounding Rect der originalen `<text>`-Beschriftung mit `getBBox()` gemessen.
- An derselben Stelle (Mittelpunkt der Beschriftung) werden drei Overlays gezeichnet, jeweils mit derselben `transform="matrix(...)"`-Eigenschaft wie die Originalbeschriftung, damit sie auf der gedrehten Spirale korrekt sitzen:
  1. ein `<circle class="element-color-bg">` im Layer `#elementColorLayer` für den Farbmodus-Hintergrund
  2. ein `<circle class="element-hit">` im Layer `#interactionLayer` als Klick-Treffer (transparenter Füll-Trick: `rgba(255,255,255,.001)`)
  3. ein `<text class="atomic-number">` mit der Ordnungszahl, oberhalb der Symbol-Beschriftung

Die Gruppenbeschriftungen außen herum kommen aus `spiralGroupLabels` (in `js/geometry.js`) — eine **fest hinterlegte Liste von Koordinaten** für die 18 roten Gruppen-Punkte. Pro Eintrag: Gruppennummer, x, y, optionaler Stoffgruppen-Name. Aufgebaut wird die Schicht in `createGroupLabelLayer()`.

## 5. Interaktivität

| Ereignis | Funktion | Wirkung |
|---|---|---|
| Klick auf ein Element | `selectFromClick` → `selectElement` | Element wird selektiert, Detail-Karte aktualisiert. Gleiche Periode und gleiche Gruppe werden als „related" hervorgehoben. Im Vergleichsmodus: Element wird zusätzlich in den Vergleich aufgenommen oder entfernt. |
| Doppelklick | `selectFromClick` (mit `dblclick`-Erkennung über `dragMoved`) | Öffnet den deutschen Wikipedia-Artikel über `openWiki()`. Funktioniert nur für `official: true`. |
| Hover | CSS `:hover` plus mouseenter/leave auf dem Hit-Kreis | Klassen `hover` werden gesetzt, Cursor wird zu pointer, Symbol wird betont. |
| Mausrad | `setupPanZoom` (in `js/interaction.js`) | Zoom um den Cursor herum durch Anpassung von `viewBox`. |
| Drag auf freier Fläche | `setupPanZoom` | Pan über pointerdown/move/up. `dragMoved` unterscheidet Klick und Drag. |
| Tastatur | `handleGlobalKeydown` (in `js/interaction.js`) | `/` fokussiert die Suche, `Esc` setzt Filter zurück, Pfeiltasten gehen zum nächsten/vorherigen sichtbaren Element, `+`/`-` zoomen, `0` setzt die Ansicht zurück, `F` Vollbild, `P` Druckansicht, `E` SVG-Export (`Shift+E` PNG), `H` Hilfe. |
| `Enter` / `Space` auf einem Element | `prepareSvg` setzt einen keydown-Listener pro Element-Beschriftung | Element wird ausgewählt (Tastatur-Bedienung). |

Selektion und Filter sind gekoppelt: Wenn `applyFilters()` (in `js/filters.js`) das aktuell selektierte Element wegfiltert, springt die Selektion auf das erste sichtbare. Das ist Absicht, ist aber bei Skripten oder Tests zu beachten.

## 6. Farbmodi

Fünf Modi, umschaltbar über das `colorMode`-Select in der Toolbar:

| Modus | Farbquelle |
|---|---|
| `original` | Pergament-Modus: alle Element-Cells in einem warmen, einheitlichen Beige (`#fdf6e3`). Keine Daten-basierte Färbung, nur die Cell-Outlines (dunkelgrau, `#1f2937`) gliedern die Spirale. Der interne Schlüssel `original` bleibt aus URL-Kompatibilitätsgründen erhalten; im UI heißt der Modus „Pergament". |
| `category` | `categoryLegendColors` (in `js/legend.js`) — pro Stoffgruppe eine Farbe. |
| `block` | `blockLegendColors` (in `js/legend.js`) — pro Orbital-Block. |
| `state` | `stateLegendColors` (in `js/legend.js`) — Aggregatzustand bei Standardbedingungen, abgeleitet aus `standardState`. |
| `metal` | `metalLegendColors` (in `js/legend.js`) — Metall, Halbmetall, Nichtmetall. |

**Architektur:** Die Cells aus `src/spiral_zellen.svg` werden im Build via `INSERT_INNER`-Marker hinter den Mardeg-Pfaden, aber vor den Element-Symbolen in die Spiral-SVG eingespiegelt. Jede Zelle trägt `id="cell-Symbol"` (z.B. `cell-H`, `cell-Og`, `cell-Uue`).

Die Umschaltung passiert in `applyColorMode()` (in `js/legend.js`). Pro Element wird die zugehörige Cell aus `cellBySymbol` (gesetzt in `prepareSvg()`) geholt und ihr `fill`-Style direkt gesetzt. Im Pergament-Modus liefert `getElementColor()` die Konstante `PARCHMENT_COLOR` (`#fdf6e3`); in den anderen Modi die jeweils zuständige Legenden-Map.

**Hinweis:** Frühere Versionen nutzten `<circle class="element-color-bg">` als Overlay für Farben — diese wurden mit dem Cell-Mechanismus ersetzt. Die `colorBgBySymbol`-Map bleibt aus Kompatibilitätsgründen im Code, ist aber nun leer und no-op.

## 7. Filter und Suche

Implementiert in `applyFilters()` (in `js/filters.js`). Eingaben:

- Freitext-Suche im Feld `#search`. Gesucht wird in einem zusammengesetzten Heuhaufen aus Symbol, Name, Z, Periode, Gruppe, Kategorie, Block sowie aus den Detailfeldern `nameEn`, `nameLatin`, `atomicMass`, `electronConfiguration`, `oxidationStates`, `standardState`, `yearDiscovered`, `discoveredBy`. Normalisiert per `norm()` (Lowercase, Diakritika entfernt).
- Vier Selektoren: Kategorie, Periode, Gruppe, Block.
- Verknüpfungslogik UND/ODER über `#filterMode`.
- Checkbox „theoretische Elemente anzeigen" (`#showTheoretical`) blendet Z=119/120 aus.
- **Schnellfilter-Pills** (Toolbar-Zeile unter den Selektoren), 11 Stück in drei Gruppen:
  - Aggregatzustand: Gas, Flüssig, Fest
  - Stoffklasse: Metall, Halbmetall, Nichtmetall (strikt), Edelgas, Halogen
  - Vorkommen: natürlich, künstlich, radioaktiv

Pro Element wird die Klasse `filtered` auf Beschriftung, Z-Label, Hit-Kreis und Color-Background gesetzt, wenn das Element nicht passt. Über CSS wird `opacity: 0` und `pointer-events: none` erzwungen.

### Schnellfilter-Logik

- **Konfiguration:** `quickFilterConfig` in `js/filters.js` (gruppiert nach `state`, `class`, `occurrence`); pro Schlüssel ein Prädikat über das Element.
- **Aktive Auswahl:** `activeQuickFilters` (Set in `js/data.js`).
- **Innen-/Außen-Logik:** `matchesQuickFilters(e)` — innerhalb einer Gruppe ODER (mehrere aktive Pills derselben Gruppe vereinigen sich), zwischen Gruppen UND (jede aktive Gruppe muss mit mindestens einer ihrer Pills matchen). Diese Logik ist unabhängig vom `#filterMode`-Toggle.
- **Kombination mit Hauptfiltern:** das Quickfilter-Ergebnis erscheint als zusätzliches Filter-Item `quickfilters` in der `activeFilters`-Liste und wird vom UND/ODER-Toggle wie die anderen Selektoren behandelt.
- **State-Synchronisation:** `syncQuickFilterButtons()` setzt die `.active`-Klasse pro Pill nach URL-Initialisierung. `resetFilters()` leert den Set und entfernt alle aktiven Klassen.

Ergebnis-Statistiken werden in `#status`, `#filterExplanation` und `#printFilterSummary` geschrieben. Außerdem wird das Audit-Panel auf den sichtbaren Scope eingeengt.

## 8. Rechte Spalte: Tabs, Akkordeon, Filter-Banner, Resize

Die rechte Spalte (`<aside id="aside">`) ist in drei feste horizontale Bänder plus Inhaltsbereich aufgeteilt (CSS in `src/styles.css`, Logik in `src/js/aside.js`):

1. **Resize-Griff** (`#asideResizer`, 6 px breit, am linken Rand der Aside, `cursor: col-resize`). Drag verändert die CSS-Variable `--aside-width` auf dem Aside-Element; das `.layout`-Grid nutzt `grid-template-columns: minmax(0,1fr) var(--aside-width, 460px)`. Min 320 px, max 60 % Viewport-Breite. Endwert wird in `localStorage` unter `elementspirale.asideWidth` gespeichert und beim Laden zurückgelesen.
2. **Filter-Banner** (`#filterBanner`, nur sichtbar wenn Filter aktiv, gelblich abgesetzt). Wird aus `renderFilterExplanation()` (in `js/legend.js`) heraus über `updateFilterBanner()` aktualisiert. Klick schaltet auf den Tools-Tab um und öffnet das Akkordeon „Aktive Filter".
3. **Tab-Leiste** (`.aside-tabs`) mit zwei Buttons:
   - **Element** (`#tabPanelElement`): enthält nur die Detail-Karte (`#detail`), gerendert durch `updateDetail()` (in `js/detail.js`). Symbol-Box, Pillrow, Mini-Charts, klappbare Datenfelder, Nuklid-Sektion.
   - **Tools** (`#tabPanelTools`): enthält acht `<details class="tool-section">`-Akkordeons, jeweils mit `<summary>` als Titelbalken (Klick toggled). Per Default ist nur „Legende" offen, alle anderen sind zu.

Akkordeon-Reihenfolge im Tools-Tab:
- **Legende** (`#legendPanel` → `#legendContent`) — `renderLegendAndExplanations()` in `js/legend.js`, wechselt mit dem Farbmodus.
- **Vergleich** (`#comparePanel` → `#compareContent`) — `renderComparePanel()` in `js/compare_favorites.js`. Tabelle der Vergleichselemente; Klicks fügen hinzu/entfernen.
- **Merkliste** (`#favoritesPanel` → `#favoritesContent`) — `renderFavoritesPanel()` in `js/compare_favorites.js`, persistiert unter `elementspirale.favoriten.v1`.
- **Aktive Filter** (`#filterInfo` → `#filterExplanation`) — Erklärungstext zu den aktuellen Filtern; das ist der Anker, auf den der Filter-Banner verweist.
- **Datenprüfung** (`#dataAuditPanel` → `#dataAuditContent`) — `renderDataAuditPanel()` in `js/audit.js`. Drei Klapp-Sektionen, Limit 90 Datensätze.
- **Erklärungen** (`#explanationPanel` → `#explanationContent`) — Block-, Stoffgruppen- und Periodenbeschreibungen.
- **Quellen offline** (`#sourceDocumentationPanel` → `#sourceDocumentationContent`) — `renderSourceDocumentationPanel()` in `js/audit.js`.
- **Bedienung** — statischer Hilfetext (Klick, Mausrad, Doppelklick, Tasten H und /).

**Tab-Auto-Switch.** `switchAsideTab('element')` wird an drei Stellen aufgerufen: `selectFromClick()` (in `js/interaction.js`), `selectAdjacentVisible()` (Pfeiltasten, ebenfalls `js/interaction.js`), Klick auf Element-Symbol via Tastatur (Enter/Leertaste in `js/geometry.js`), und Klick auf „Anzeigen" in der Merkliste (`js/compare_favorites.js`). Auto-Switch passiert also nur bei *expliziter* Benutzer-Selektion, nicht bei automatischen Selektionen aus Filter-Anwendung oder URL-Parametern.

Mini-Charts (`renderMiniCharts` in `js/detail.js`) zeigen sechs Kennwerte (Atomradius, Elektronegativität, Dichte, Schmelzpunkt, Siedepunkt, 1. Ionisierungsenergie). Skala wird aus der Gruppe abgeleitet, fallback auf Periode, fallback auf alle offiziellen Elemente. Einzelner Marker zeigt das aktuelle Element auf einer Min-Max-Range.

Nuklid-Sektion: `renderNuclideSection` ruft eingebettete Wikipedia-Daten ab (über `expandEmbeddedNuclideRows()`), kein API-Aufruf. Sortierung umschaltbar nach Neutronenzahl oder Halbwertszeit. Halbwertszeit ist farb- und textcodiert (Klassifikation in `nuclideHalfLifeClasses`).

## 9. Export, Druck, Vollbild

- **SVG-Export** (`exportAsSvg` in `js/export.js`): Klont das aktuelle SVG, hängt einen frischen `<style>`-Block ein (`exportSvgCss()` in `js/export.js`, ein deutlich verschlankter Auszug aus dem Haupt-CSS) und setzt feste Breite `2600`. Aktive Filter, Selektion, Vergleichsmarker, Favoriten, Farbmodus, Gruppenbeschriftungen werden mitgenommen.
- **PNG-Export** (`exportAsPng` in `js/export.js`): Lädt das exportierte SVG in ein `<img>`, zeichnet es auf ein Canvas mit weißem Hintergrund, gibt das Ergebnis als `image/png` aus. Bei Fehler eine Alert-Meldung.
- **Druckansicht** (`printView` in `js/export.js`): wendet Filter an, setzt View zurück, ruft `window.print()`. Print-Stylesheet (in `src/styles.css`) blendet Toolbar und Aside aus, zeigt nur die Spirale plus Filter-Zusammenfassung.
- **Vollbild** (`toggleFullscreen`): nutzt die Fullscreen-API auf dem `.stage`-Element, mit Fallback-Logik für `webkit`-Präfixe.

## 10. URL-State

`applyUrlParameters()` (in `js/urlstate.js`) liest beim Laden Query-Params: `element`, `kategorie`, `periode`, `gruppe`, `block`, `logik`, `farbmodus`, `q`, `ordnungszahlen`, `vergleich`, `theoretisch`, `schnellfilter` (Komma-Liste der aktiven Pill-Schlüssel; Kurzform `qf` wird auch akzeptiert). `updateUrlFromState()` (in `js/urlstate.js`) schreibt sie bei jedem Filter- und Selektions-Wechsel zurück über `history.replaceState()`. Das macht Direkt-Links auf bestimmte Sichten möglich.

## 11. Initialisierung

`DOMContentLoaded`-Handler (in `js/init.js`) ist der Lebenszyklus-Anker. Reihenfolge:

1. `populateControls()` befüllt die `<select>`-Dropdowns aus `categories`, Perioden, Gruppen, Blöcken.
2. `loadFavorites()` liest die Merkliste aus `localStorage`.
3. `renderLegendAndExplanations()` und `renderSourceDocumentationPanel()` füllen statische Karten.
4. `applyUrlParameters()` setzt UI-Status laut URL.
5. `renderComparePanel()`, `renderFavoritesPanel()`.
6. `prepareSvg()` — entscheidender Schritt: SVG annotieren, Layer aufbauen, initiale Selektion.
7. `setupPanZoom()`.
8. `toggleNumbers()`.
9. Event-Handler an alle Toolbar-Controls.
10. Globaler Tastatur-Handler.

Die Reihenfolge ist nicht trivial: Filter-Handler dürfen erst nach `prepareSvg()` greifen, weil sie sonst auf nicht existierende `nodeBySymbol`-Einträge zugreifen.

## 12. Risikostellen — wo Änderungen leicht alles kippen

Die folgenden Stellen sind besonders heikel. Vor Änderungen hier sollte man wirklich verstehen, was passiert.

1. **Vertrag SVG ↔ Daten.** `prepareSvg()` matched über `text.textContent.trim()` gegen `bySymbol`. Symbole sind case-sensitiv. Wenn Du in `baseElements` ein Symbol umbenennst, ohne den entsprechenden SVG-Text anzupassen, taucht das Element nirgends auf (kein Hit-Kreis, keine Z-Beschriftung). Umgekehrt: ein SVG-Text, dem kein Element entspricht, wird stillschweigend ignoriert.

2. **Hartcodierter ViewBox-Override.** `prepareSvg()` in `js/geometry.js` setzt `initialViewBox = {x:40, y:0, w:655, h:535}`, was den SVG-Original-`viewBox` überschreibt. Wenn Du am SVG arbeitest oder es austauschst, prüfe, ob dieser Override noch passt — sonst sind Teile abgeschnitten oder der Inhalt liegt außerhalb des sichtbaren Bereichs.

3. **Hartcodierte Gruppenbeschriftungs-Koordinaten.** `spiralGroupLabels` (in `js/geometry.js`) entstand aus einer Hardcopy mit 18 roten Punkten. Das ist nicht aus dem SVG abgeleitet, sondern handgemessen. Wenn Du SVG-Pfade verschiebst, sitzen die Gruppenlabels falsch.

4. **Falsche Datei editiert.** In der gebauten HTML liegt `elementDetails` als eine einzelne 200-KB-Zeile, sieht editierbar aus, ist es aber nicht — jeder Build überschreibt sie. Datenpflege immer in `src/data/element_details.json` (lesbar formatiert, gut diff-bar), danach `python3 Quellcode/build.py`. Gleiches gilt für `elements.json` und `nuclide_supplements.json`.

5. **`parseMetricNumber` ist tolerant, aber leicht überraschbar.** Es nimmt das erste numerische Token aus einem Wert-String. Bei zusammengesetzten Werten wie `"13.81 K / -259.34 °C"` wird nur die Kelvin-Zahl gelesen. Wechsel von Punkt auf Komma als Dezimaltrenner würde durch `replace(/,/g, '.')` zwar abgefangen, aber semantisch andere Probleme erzeugen.

6. **Filter ↔ Selektion gekoppelt.** Wenn `applyFilters()` das selektierte Element herausfiltert, springt die Selektion auf das erste sichtbare. Das wirkt automatisch. Bei Tests, die Filter setzen und dann mit der vorigen Selektion weiterarbeiten, beachten.

7. **Cell-Stroke und Pergament-Beige sind in `styles.css` festgenagelt.** Die Cell-Outlines werden über `#spiralContainer svg .element-cell { stroke: #1f2937; }` gesetzt (übersteuert das `stroke="#888"`-Attribut aus `spiral_zellen.svg`). Die Pergament-Füllfarbe steht als `PARCHMENT_COLOR = '#fdf6e3'` in `js/legend.js`. Beides sind isolierte, gut auffindbare Anker — ändert man einen, sollte man den anderen mit prüfen.

8. **Wikipedia-Link-Ableitung.** `openWiki()` und der Wikipedia-Pill in `sourceLinks()` bauen die URL aus `e.name` per `encodeURIComponent`. Schreibweisen mit Sonderzeichen müssen mit der deutschen Wikipedia-URL übereinstimmen, sonst landet man auf einer Suchseite. Beide Stellen prüfen `e.official` — bei den theoretischen Platzhaltern Z=119/120 wird kein Link erzeugt.

> Anmerkung zur Reichweite: Z = 1 bis 120 ist beabsichtigt und kein Bug. Z = 118 (Oganesson) ist das letzte experimentell bestätigte Element; Z = 119 und Z = 120 sind IUPAC-Platzhalter. Eine Erweiterung in den g-Block (Z = 121 – 168) ist nicht angestrebt.

## 13. Erweiterungs-Kandidaten im Datenmodell

Sinnvolle Richtungen für künftige Arbeit, alle im Datenmodell oder in der Auswertung — nicht in der Geometrie:

- **`abundanceCrust` und `abundanceHuman`** sind in `elementDetails` häufig leer. Datenbeschaffung steht aus.
- **Mini-Charts** zeigen nur sechs Kennwerte. Weitere können über `miniChartMetrics` (in `js/detail.js`) ergänzt werden, sofern entsprechende Felder in `elementDetails` vorhanden sind.
- **Einheiten** sind in `elementDetails` als String mitgespeichert (z.B. `"120 pm"`). Eine Trennung Wert/Einheit würde die Mini-Charts und Vergleichstabellen robuster machen.
- **Audit-Klassifikation und Quellen-Karte** lassen sich verfeinern (genauere Status-Schemata, dichtere Quellenangaben).

## 14. Lizenz

- Bildliche Grundlage: `Elementspiral.svg` von Mardeg (Wikimedia Commons), CC BY-SA 3.0 Unported oder GFDL 1.2+.
- Diese abgeleitete HTML-Datei: CC BY-SA 4.0 (wegen der eingebetteten Wikipedia-Isotopendaten).
- Nähere Angaben im Help-Dialog der Datei selbst und in der Quellen-Karte rechts.

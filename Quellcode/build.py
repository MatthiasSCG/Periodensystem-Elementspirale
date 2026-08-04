#!/usr/bin/env python3
"""
Build-Skript für PSE_Elementspirale.html.

Verarbeitet das Template `src/template.html` in zwei Schritten:

1. **INSERT-Marker** (`<!--{{INSERT:relative/pfad}}-->`)
   werden durch den verbatim-Inhalt der Quelldatei ersetzt.
   Genutzt, um CSS, JS und ähnliche Text-Bausteine aus eigenen
   Dateien einzubetten.

2. **INLINE-Marker** (`/*<<INLINE:VARNAME>>*/null`)
   werden durch JSON-Inhalte aus `src/data/*.json` ersetzt.
   Genutzt, um die JS-Variablen `baseElements`, `extraElements`,
   `elementDetails` und `embeddedWikipediaNuclideSupplements`
   zur Build-Zeit mit Daten zu füllen.

Schreibt das Ergebnis als `PSE_Elementspirale.html` in denselben
Ordner wie dieses Skript.

Aufruf (aus dem Repo-Wurzelverzeichnis):
    python3 Quellcode/build.py

oder direkt im Quellcode-Ordner:
    python3 build.py
"""
from __future__ import annotations
import json
import re
import sys
from pathlib import Path

# ---------------------------------------------------------------------------
# Konfiguration
# ---------------------------------------------------------------------------

ROOT     = Path(__file__).resolve().parent
SRC      = ROOT / "src"
DATA     = SRC / "data"
TEMPLATE = SRC / "template.html"
OUTPUT   = ROOT / "PSE_Elementspirale.html"

# Reihenfolge (Datei-Name, JS-Variablenname, optionaler Schlüssel im JSON).
# Bei Schlüssel != None wird nur der entsprechende Teil eingesetzt.
INLINES: list[tuple[str, str, str | None]] = [
    ("elements.json",             "baseElements",                          "base"),
    ("elements.json",             "extraElements",                         "extra"),
    ("element_details.json",      "elementDetails",                        None),
    ("nuclide_rows_compact.json", "embeddedNuclideRowsCompact",            None),
    ("nuclide_supplements.json",  "embeddedWikipediaNuclideSupplements",   None),
]

INSERT_MARKER       = re.compile(r'<!--\s*\{\{INSERT:([^}]+)\}\}\s*-->')
INSERT_INNER_MARKER = re.compile(r'<!--\s*\{\{INSERT_INNER:([^}]+)\}\}\s*-->')
INLINE_MARKER       = re.compile(r'/\*<<INLINE:([A-Za-z_][A-Za-z0-9_]*)>>\*/null')
SVG_INNER_PAT       = re.compile(r'<svg\b[^>]*>(.*)</svg>\s*$', re.DOTALL)

# ---------------------------------------------------------------------------
# Build
# ---------------------------------------------------------------------------

def js_literal(value) -> str:
    """JSON-Serialisierung, kompakt aber lesbar."""
    return json.dumps(value, ensure_ascii=False, separators=(", ", ": "))

def main() -> int:
    if not TEMPLATE.exists():
        sys.stderr.write(f"Fehler: Template fehlt: {TEMPLATE}\n")
        return 1

    text = TEMPLATE.read_text(encoding="utf-8")

    # ----- Schritt 1: INSERT-Marker (Text-Dateien) -----
    insert_log: list[str] = []
    def insert_repl(m: re.Match) -> str:
        rel = m.group(1).strip()
        path = SRC / rel
        if not path.exists():
            raise FileNotFoundError(f"INSERT-Quelle fehlt: {path}")
        insert_log.append(rel)
        # Trailing newline der Quelldatei strippen, damit das nachfolgende
        # Zeichen aus dem Template (typischerweise \n vor </style> oder
        # </script>) direkt anschließt und keine Leerzeile entsteht.
        return path.read_text(encoding="utf-8").rstrip("\n")
    text = INSERT_MARKER.sub(insert_repl, text)

    # ----- Schritt 1b: INSERT_INNER-Marker (Inhalt einer SVG ohne Wrapper) -----
    insert_inner_log: list[str] = []
    def insert_inner_repl(m: re.Match) -> str:
        rel = m.group(1).strip()
        path = SRC / rel
        if not path.exists():
            raise FileNotFoundError(f"INSERT_INNER-Quelle fehlt: {path}")
        insert_inner_log.append(rel)
        content = path.read_text(encoding="utf-8")
        inner_match = SVG_INNER_PAT.search(content)
        if not inner_match:
            raise ValueError(f"INSERT_INNER: kein <svg>...</svg>-Wrapper in {path}")
        return inner_match.group(1).strip("\n")
    text = INSERT_INNER_MARKER.sub(insert_inner_repl, text)

    # ----- Schritt 2: INLINE-Marker (JSON-Daten) -----
    loaded: dict[str, object] = {}
    for fname, _, _ in INLINES:
        if fname not in loaded:
            path = DATA / fname
            if not path.exists():
                sys.stderr.write(f"Fehler: Datendatei fehlt: {path}\n")
                return 1
            loaded[fname] = json.loads(path.read_text(encoding="utf-8"))
    by_name: dict[str, str] = {}
    for fname, var, key in INLINES:
        data = loaded[fname]
        if key is not None:
            data = data[key]
        by_name[var] = js_literal(data)

    inline_log: list[str] = []
    def inline_repl(m: re.Match) -> str:
        name = m.group(1)
        inline_log.append(name)
        if name not in by_name:
            raise KeyError(f"INLINE-Marker {name} ohne Daten-Konfiguration.")
        return by_name[name]
    text = INLINE_MARKER.sub(inline_repl, text)

    missing = set(by_name) - set(inline_log)
    if missing:
        sys.stderr.write(f"Fehler: INLINE-Marker fehlen im Template: {sorted(missing)}\n")
        return 1

    OUTPUT.write_text(text, encoding="utf-8")

    print(f"OK: {OUTPUT.relative_to(ROOT.parent)} geschrieben "
          f"({OUTPUT.stat().st_size:,} Bytes, {len(text.splitlines())} Zeilen)")
    if insert_log:
        print(f"    {len(insert_log)} INSERT: {', '.join(insert_log)}")
    if insert_inner_log:
        print(f"    {len(insert_inner_log)} INSERT_INNER: {', '.join(insert_inner_log)}")
    if inline_log:
        print(f"    {len(inline_log)} INLINE: {', '.join(inline_log)}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())

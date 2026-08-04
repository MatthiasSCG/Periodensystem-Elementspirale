// ===== audit.js - Datenprüfung und Quellendokumentation =====
const sourceDocumentation = [
  {
    name: 'Original-SVG Elementspiral.svg',
    fields: 'Bildliche Grundlage, Spiralgeometrie, räumliche Positionen und Grundform der Ausstülpungen',
    role: 'Geometrische und visuelle Grundlage der Darstellung. Die interaktive HTML-Datei ist eine abgeleitete, erweiterte Bearbeitung dieser Spiralform und ergänzt Daten, Filter, Detailansicht, Vergleich, Merkliste, Farbmodi, Export und Hilfe.',
    limits: 'Keine belastbare Quelle für Detailwerte wie Dichte, Atommasse oder Elektronegativität. Diese Werte stammen aus den separaten Datenquellen.',
    url: 'https://commons.wikimedia.org/wiki/File:Elementspiral.svg',
    urlLabel: 'Wikimedia Commons: File:Elementspiral.svg',
    author: 'Mardeg at English Wikipedia',
    license: 'CC BY-SA 3.0 Unported oder GNU Free Documentation License 1.2 oder später',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    note: 'Die Nutzung erfolgt mit Namensnennung, Quellenlink, Lizenzlink und Änderungshinweis. Diese abgeleitete HTML-Datei wird unter CC BY-SA 4.0 oder einer kompatiblen Lizenz weitergegeben.'
  },
  {
    name: 'Interner Elementdatensatz',
    fields: 'Ordnungszahl, Symbol, deutscher Name, Periode, Gruppe, Block, Kategorie, offizieller Status',
    role: 'Lokale Arbeitsstruktur für Filter, Suche, Gruppierung, Farbmodus und Detailansicht.',
    limits: 'Kategorien und Gruppennamen sind didaktisch vereinheitlicht. Grenzfälle bleiben fachlich diskutierbar.'
  },
  {
    name: 'PubChem Periodic Table CSV',
    fields: 'Atommasse, Elektronenkonfiguration, Oxidationszahlen, Elektronegativität, Atomradius, Ionisierungsenergie, Elektronenaffinität, Dichte, Schmelzpunkt, Siedepunkt, Standardzustand, Entdeckungsjahr',
    role: 'Primäre strukturierte Quelle für die meisten numerischen und chemischen Grunddaten.',
    limits: 'Einzelwerte können gerundet sein. Manche Felder fehlen bei sehr schweren oder theoretischen Elementen.'
  },
  {
    name: 'NIST/CIAAW-Referenzen',
    fields: 'Atomgewichte, Isotopenzusammensetzungen und relative Isotopenmassen',
    role: 'Referenz für Atomgewichte und Isotopendaten. In der Datei sind Links und Hinweise hinterlegt.',
    limits: 'Isotopentabellen sind nicht vollständig lokal eingebettet. Für Details muss die Referenz geöffnet werden.'
  },
  {
    name: 'Bowserinator Periodic-Table-JSON / Elementquelle',
    fields: 'Elektronenschalen, Kurzschreibweise der Elektronenkonfiguration, Folge-Ionisierungsenergien, Entdecker, Benennung, Zusatzdaten',
    role: 'Ergänzende strukturierte Datenquelle für Felder, die PubChem nicht vollständig abdeckt.',
    limits: 'Community- oder sekundär kuratierte Daten. Nicht als alleinige Primärquelle behandeln.'
  },
  {
    name: 'Eingebetteter Nukliddatensatz auf Grundlage von IAEA/Rdatasets',
    fields: 'Nuklide im Grundzustand, Massenzahl, Neutronenzahl, Halbwertszeit in Sekunden, qualitative Instabilitätsangaben aus Zerfallsarten, Hauptzerfallsarten',
    role: 'Offline-Datenquelle für den Nuklidabschnitt in der Detailansicht. Die Datei bettet den Datensatz direkt ein und filtert lokal auf das ausgewählte Element.',
    limits: 'Nicht alle Halbwertszeiten liegen als numerischer Sekundenwert vor. In solchen Fällen wird eine qualitative Instabilitätsangabe angezeigt, sofern die Zerfallsart das hergibt. Metastabile Isomere werden dort angezeigt, wo sie im ergänzenden Wikipedia-Datensatz lokal hinterlegt sind. Nicht jeder Wikipedia-Tabelleneintrag ist bereits vollständig in den lokalen Ergänzungsdatensatz übernommen.',
    url: 'https://vincentarelbundock.github.io/Rdatasets/doc/gt/nuclides.html',
    urlLabel: 'Rdatasets/gt: nuclides',
    note: 'Der Rdatasets-Datensatz dokumentiert 3.383 Nuklide und 29 Felder, unter anderem Protonenzahl, Neutronenzahl, Stabilität, Halbwertszeit, Zerfallsarten, Häufigkeit, Spin und Atommasse.'
  },
  {
    name: 'Wikipedia-Isotopenlisten',
    fields: 'Ergänzende Halbwertszeitangaben, qualitative Angaben wie p-instabil/n-instabil, Zerfallsarten, Isomere, natürliche Häufigkeit und Massenangaben je Nuklid',
    role: 'Ergänzende Quelle für Nuklide und metastabile Isomere. Werte können lokal eingebettet sein und dann Halbwertszeit und Zerfallsart direkt in der Detailtabelle ergänzen. Die Detailansicht verlinkt zusätzlich die passende Seite für den Ordnungszahlbereich.',
    limits: 'Die Wikipedia-Ergänzung ist als kuratierte lokale Ergänzungsschicht angelegt. Nicht jeder Wikipedia-Tabelleneintrag ist vollständig lokal übernommen. Für abweichende, unsichere oder nicht numerische Angaben ist die verlinkte Quellseite maßgeblich.',
    url: 'https://de.wikipedia.org/wiki/Liste_der_Isotope',
    urlLabel: 'Wikipedia: Liste der Isotope',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    note: 'Die Unterseiten sind nach Ordnungszahlbereichen gegliedert, zum Beispiel bis Ordnungszahl 10, 11 bis 20 und ab 101. Übernommene Werte wurden strukturiert, normalisiert und mit dem vorhandenen lokalen Nukliddatensatz zusammengeführt; die Bearbeitung ist im Quellenbereich dokumentiert.'
  },
  {
    name: 'Fachliche Hinweise in dieser Datei',
    fields: 'Toxikologie, Radioaktivität, theoretische Elemente, Datenstatus, Quellenhinweise',
    role: 'Didaktische Einordnung und Warnhinweise, damit Werte nicht pauschal oder außerhalb ihres Kontextes gelesen werden.',
    limits: 'Keine toxikologische Datenbank. Keine vollständige Sicherheitsbewertung für Stoffe oder Verbindungen.'
  }
];
const auditRelevantStatuses = new Set(['nicht angegeben','theoretisch','prognostisch','variabel','quellenabhängig','nicht pauschal','Referenz verlinkt']);
const auditStatusOrder = ['nicht angegeben','theoretisch','prognostisch','variabel','quellenabhängig','nicht pauschal','Referenz verlinkt','gesichert'];
function statusClassName(status) {
  const key = norm(status);
  if (key.includes('nicht angegeben')) return 'status-missing';
  if (key.includes('theoretisch')) return 'status-theoretical';
  if (key.includes('prognostisch')) return 'status-predicted';
  if (key.includes('variabel')) return 'status-variable';
  if (key.includes('quellenabhangig')) return 'status-source-dependent';
  if (key.includes('nicht pauschal')) return 'status-not-general';
  return '';
}
function auditFieldGroups(e, d) {
  const group = e.group ? e.group : 'keine feste Gruppenposition';
  return [
    ['Position und Klassifikation', [
      ['Ordnungszahl', e.number], ['Symbol', e.symbol], ['Deutscher Name', e.name], ['Englischer Name', d.nameEn], ['Lateinischer Name', d.nameLatin],
      ['Periode', e.period], ['Gruppe', group], ['Block', e.block], ['Kategorie', e.category], ['PubChem-Klasse', d.groupBlockPubChem], ['Standardzustand', d.standardState], ['Status', e.official ? 'offizielles Element' : 'theoretischer Platzhalter']
    ]],
    ['Atomdaten', [
      ['Atommasse', d.atomicMass], ['Isotope', d.isotopeNotice], ['Elektronenschalen', d.shells], ['Elektronenkonfiguration', d.electronConfiguration], ['Kurzschreibweise', d.electronConfigurationShort]
    ]],
    ['Chemische Eigenschaften', [
      ['Oxidationszahlen', d.oxidationStates], ['Elektronegativität nach Pauling', d.electronegativityPauling], ['Atomradius', d.atomicRadius], ['1. Ionisierungsenergie', d.ionizationEnergy], ['Folge-Ionisierungsenergien', d.ionizationEnergySeries], ['Elektronenaffinität', d.electronAffinity]
    ]],
    ['Physikalische Eigenschaften', [
      ['Dichte', d.density], ['Schmelzpunkt', d.meltingPoint], ['Siedepunkt', d.boilingPoint], ['Molwärme', d.molarHeat]
    ]],
    ['Vorkommen und Hinweise', [
      ['Häufigkeit Erdkruste', d.abundanceCrust], ['Häufigkeit Mensch', d.abundanceHuman], ['Gefahren/Toxikologie', d.hazardNotice]
    ]],
    ['Historie', [
      ['Entdeckungsjahr', d.yearDiscovered], ['Entdecker', d.discoveredBy], ['Benannt durch', d.namedBy]
    ]]
  ];
}
function collectAudit(scopeElements) {
  const counts = new Map();
  const records = [];
  const missingByField = new Map();
  let totalFields = 0;
  for (const e of scopeElements) {
    const d = elementDetails[e.symbol] || {};
    for (const [section, rows] of auditFieldGroups(e, d)) {
      for (const [label, value] of rows) {
        totalFields += 1;
        const meta = fieldMeta(label, value, e, d);
        const status = meta.status;
        counts.set(status, (counts.get(status) || 0) + 1);
        if (status === 'nicht angegeben') missingByField.set(label, (missingByField.get(label) || 0) + 1);
        if (auditRelevantStatuses.has(status)) records.push({e, section, label, value, source: meta.source, status, note: meta.note});
      }
    }
  }
  return {counts, records, missingByField, totalFields};
}
function renderDataAuditPanel(scopeElements) {
  const target = document.getElementById('dataAuditContent');
  if (!target) return;
  const scoped = (scopeElements && scopeElements.length ? scopeElements : visibleElements());
  const scope = scoped.length ? scoped : elements;
  const audit = collectAudit(scope);
  const chips = auditStatusOrder
    .filter(status => audit.counts.has(status))
    .map(status => `<div class="audit-chip"><strong>${esc(audit.counts.get(status))}</strong><span>${esc(status)}</span></div>`)
    .join('');
  const missingTop = [...audit.missingByField.entries()]
    .sort((a,b) => b[1] - a[1] || a[0].localeCompare(b[0], 'de'))
    .slice(0, 10);
  const missingHtml = missingTop.length
    ? `<div class="audit-list">${missingTop.map(([label,count]) => `<div class="audit-item"><div class="audit-item-main"><strong>${esc(label)}</strong><span class="muted">${esc(count)}× nicht angegeben</span></div></div>`).join('')}</div>`
    : '<div class="note">Keine fehlenden Felder in der aktuellen Auswahl.</div>';
  const listed = audit.records.slice(0, 90);
  const recordsHtml = listed.length
    ? `<div class="audit-list">${listed.map(r => `<div class="audit-item">
        <div class="audit-item-main"><strong>${esc(r.e.symbol)}</strong><span>${esc(r.e.name)}</span><span class="muted">${esc(r.section)} · ${esc(r.label)}</span><span class="audit-status ${statusClassName(r.status)}">${esc(r.status)}</span></div>
        <div class="audit-meta"><strong>Wert:</strong> ${displayValue(r.value)}<br><strong>Quelle:</strong> ${r.source}<br><strong>Hinweis:</strong> ${esc(r.note)}</div>
      </div>`).join('')}</div>${audit.records.length > listed.length ? `<div class="smallNote">Angezeigt werden die ersten ${esc(listed.length)} von ${esc(audit.records.length)} auffälligen Feldern. Filter eingrenzen, um weniger Treffer zu sehen.</div>` : ''}`
    : '<div class="note">Keine auffälligen Felder in der aktuellen Auswahl.</div>';
  target.innerHTML = `
    <details open><summary>Zusammenfassung</summary>
      <div class="smallNote">Ausgewertet werden die aktuell sichtbaren Elemente. Sichtbar: ${esc(scope.length)} Elemente, geprüfte Felder: ${esc(audit.totalFields)}.</div>
      <div class="audit-summary-grid">${chips}</div>
    </details>
    <details><summary>Häufig fehlende Felder</summary>${missingHtml}</details>
    <details><summary>Auffällige Felder</summary>${recordsHtml}</details>`;
}
function renderSourceDocumentationPanel() {
  const target = document.getElementById('sourceDocumentationContent');
  if (!target) return;
  target.innerHTML = `
    <details open><summary>Quellenstand und Abgrenzung</summary>
      <div class="smallNote">Diese Dokumentation ist vollständig in der HTML-Datei enthalten. Die Links dienen nur zur externen Prüfung. Ohne Internetverbindung bleiben Quelle, Rolle, Felder und Einschränkungen lesbar.</div>
    </details>
    <details open><summary>Verwendete Datenquellen</summary>
      <div class="source-doc-list">
        ${sourceDocumentation.map(src => `<div class="source-doc"><strong>${esc(src.name)}</strong><dl>${src.url ? `<dt>Link</dt><dd><a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(src.urlLabel || src.url)}</a></dd>` : ''}${src.author ? `<dt>Autor</dt><dd>${esc(src.author)}</dd>` : ''}${src.license ? `<dt>Lizenz</dt><dd>${esc(src.license)}${src.licenseUrl ? ` · <a href="${esc(src.licenseUrl)}" target="_blank" rel="noopener">Lizenztext</a>` : ''}</dd>` : ''}<dt>Felder</dt><dd>${esc(src.fields)}</dd><dt>Rolle</dt><dd>${esc(src.role)}</dd><dt>Grenzen</dt><dd>${esc(src.limits)}</dd>${src.note ? `<dt>Hinweis</dt><dd>${esc(src.note)}</dd>` : ''}</dl></div>`).join('')}
      </div>
    </details>
    <details><summary>Interpretationsregeln</summary>
      <div class="explain-list">
        <div class="explain-item"><strong>nicht angegeben:</strong> In der lokalen Datei ist kein belastbarer Wert hinterlegt.</div>
        <div class="explain-item"><strong>quellenabhängig:</strong> Wert kann je nach Quelle, Messbedingung oder historischer Zuordnung variieren.</div>
        <div class="explain-item"><strong>variabel:</strong> Wert hängt systematisch von Isotopenzusammensetzung oder Definitionskontext ab.</div>
        <div class="explain-item"><strong>prognostisch/theoretisch:</strong> Nicht als bestätigter Messwert behandeln.</div>
        <div class="explain-item"><strong>nicht pauschal:</strong> Gilt besonders für Gefahren und Toxikologie; Verbindung, Dosis und Aufnahmeweg sind entscheidend.</div>
      </div>
    </details>`;
}

// ===== detail.js - Detail-Panel und Mini-Diagramme =====
const miniChartMetrics = [
  { key: 'atomicRadius', label: 'Atomradius', unit: 'pm' },
  { key: 'electronegativityPauling', label: 'Elektronegativität', unit: 'Pauling' },
  { key: 'density', label: 'Dichte', unit: 'g/cm³' },
  { key: 'meltingPoint', label: 'Schmelzpunkt', unit: 'K' },
  { key: 'boilingPoint', label: 'Siedepunkt', unit: 'K' },
  { key: 'ionizationEnergy', label: '1. Ionisierungsenergie', unit: 'eV' }
];
function metricValueForElement(e, metricKey) {
  const d = elementDetails[e.symbol] || {};
  return parseMetricNumber(d[metricKey]);
}
function collectMetricScope(e, metricKey) {
  const groupValues = elements
    .filter(item => item.official && e.group && item.group === e.group)
    .map(item => ({ item, value: metricValueForElement(item, metricKey) }))
    .filter(row => row.value !== null);
  if (groupValues.length >= 2) return { label: 'Gruppe ' + e.group, values: groupValues };
  const periodValues = elements
    .filter(item => item.official && item.period === e.period)
    .map(item => ({ item, value: metricValueForElement(item, metricKey) }))
    .filter(row => row.value !== null);
  if (periodValues.length >= 2) return { label: 'Periode ' + e.period, values: periodValues };
  const allValues = elements
    .filter(item => item.official)
    .map(item => ({ item, value: metricValueForElement(item, metricKey) }))
    .filter(row => row.value !== null);
  return { label: 'alle offiziellen Elemente', values: allValues };
}
function averageMetric(values) {
  if (!values.length) return null;
  return values.reduce((sum, row) => sum + row.value, 0) / values.length;
}
let detailConfigTab = 'bohr';
const NOBLE_GAS_CONFIG = {
  'He': '1s2',
  'Ne': '1s2 2s2 2p6',
  'Ar': '1s2 2s2 2p6 3s2 3p6',
  'Kr': '1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6',
  'Xe': '1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6',
  'Rn': '1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6',
  'Og': '1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d10 7p6',
  'Uuo': '1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d10 7p6'
};
const SUBSHELL_BOXES = { s: 1, p: 3, d: 5, f: 7, g: 9 };
const AUFBAU_ORDER = ['1s','2s','2p','3s','3p','4s','3d','4p','5s','4d','5p','6s','4f','5d','6p','7s','5f','6d','7p','8s','5g','6f','7d','8p'];
function shellLetter(index) {
  const letters = ['K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R'];
  return letters[index] || ('Schale ' + (index + 1));
}
function expandElectronConfig(config) {
  if (!config) return '';
  const cleaned = String(config).replace(/\*/g, '').trim();
  return cleaned.replace(/^\[(\w+)\]\s*/, (_, sym) => {
    const expanded = NOBLE_GAS_CONFIG[sym];
    return expanded ? expanded + ' ' : '';
  });
}
function parseElectronConfig(config) {
  const expanded = expandElectronConfig(config);
  if (!expanded) return [];
  const tokens = expanded.split(/\s+/).filter(Boolean);
  const result = [];
  for (const tok of tokens) {
    const m = tok.match(/^(\d+)([spdfg])(\d+)$/);
    if (!m) continue;
    result.push({ key: m[1] + m[2], n: parseInt(m[1], 10), l: m[2], count: parseInt(m[3], 10) });
  }
  return result;
}
function renderShellModelBody(e, d) {
  const shellsRaw = d.shells;
  if (!hasDetailValue(shellsRaw)) {
    return `<div class="smallNote">Schalenbelegung ist lokal nicht hinterlegt.</div>`;
  }
  const shells = String(shellsRaw)
    .split(',')
    .map(s => parseInt(s.trim(), 10))
    .filter(n => Number.isFinite(n) && n > 0);
  if (!shells.length) {
    return `<div class="smallNote">Schalenbelegung ist lokal nicht hinterlegt.</div>`;
  }
  const cx = 120, cy = 120, rNuc = 18, rInner = 32, rMax = 110;
  const N = shells.length;
  const radii = N === 1
    ? [Math.round((rInner + rMax) / 2)]
    : shells.map((_, i) => rInner + (rMax - rInner) * i / (N - 1));
  const shellCircles = radii
    .map(r => `<circle cx="${cx}" cy="${cy}" r="${r.toFixed(2)}" fill="none" stroke="rgba(229,231,235,0.22)" stroke-width="1"/>`)
    .join('');
  const electronDots = shells.map((count, i) => {
    const r = radii[i];
    const phase = (i * Math.PI) / Math.max(count, 6);
    const dotSize = count > 24 ? 2.0 : count > 16 ? 2.4 : 2.8;
    const dots = [];
    for (let k = 0; k < count; k++) {
      const angle = phase + (2 * Math.PI * k) / count - Math.PI / 2;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      dots.push(`<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${dotSize}" fill="#60a5fa" stroke="#1e3a8a" stroke-width="0.4"/>`);
    }
    return dots.join('');
  }).join('');
  const numLabel = String(e.number);
  const nucFont = numLabel.length <= 2 ? 18 : 14;
  const totalElectrons = shells.reduce((sum, n) => sum + n, 0);
  const svg = `<svg class="shell-model-svg" viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bohrsches Schalenmodell für ${esc(e.symbol)}">
    ${shellCircles}
    <circle cx="${cx}" cy="${cy}" r="${rNuc}" fill="var(--accent)" stroke="rgba(0,0,0,0.45)" stroke-width="1"/>
    <text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="central" fill="#0b1220" font-size="${nucFont}" font-weight="700">${esc(numLabel)}</text>
    ${electronDots}
  </svg>`;
  const list = shells.map((count, i) =>
    `<div class="shell-row"><span class="shell-key">${shellLetter(i)} (n=${i + 1})</span><span class="shell-count">${count} e⁻</span></div>`
  ).join('');
  const note = (e.official && e.period <= 7)
    ? 'Schalenbelegung K, L, M, … aus dem Elementdatensatz. Die Punkte sind schematisch gleichverteilt; reale Orbitale sind keine Kreisbahnen.'
    : 'Prognostische Schalenbelegung für ein theoretisches Element. Werte sind nicht experimentell bestätigt.';
  return `<div class="shell-model">
      <div class="shell-model-figure">${svg}<div class="shell-model-caption">Z = ${esc(e.number)} · ${esc(totalElectrons)} e⁻</div></div>
      <div class="shell-model-list">${list}</div>
    </div>
    <div class="smallNote">${note}</div>`;
}
function renderPauliBody(e, d) {
  const cfgRaw = d.electronConfiguration;
  if (!hasDetailValue(cfgRaw)) {
    return `<div class="smallNote">Elektronenkonfiguration ist lokal nicht hinterlegt.</div>`;
  }
  const subshells = parseElectronConfig(cfgRaw);
  if (!subshells.length) {
    return `<div class="smallNote">Elektronenkonfiguration konnte nicht ausgewertet werden.</div>`;
  }
  const orderIndex = key => {
    const i = AUFBAU_ORDER.indexOf(key);
    return i === -1 ? 999 : i;
  };
  subshells.sort((a, b) => orderIndex(a.key) - orderIndex(b.key));
  const totalElectrons = subshells.reduce((sum, s) => sum + s.count, 0);
  const rows = subshells.map(s => {
    const numBoxes = SUBSHELL_BOXES[s.l] || Math.ceil(s.count / 2);
    const cap = numBoxes * 2;
    const filled = Math.min(s.count, cap);
    const ups = Math.min(filled, numBoxes);
    const downs = Math.max(0, filled - numBoxes);
    const boxes = [];
    for (let i = 0; i < numBoxes; i++) {
      const hasUp = i < ups;
      const hasDown = i < downs;
      const arrows = `${hasUp ? '<span class="pauli-up">↑</span>' : ''}${hasDown ? '<span class="pauli-down">↓</span>' : ''}`;
      boxes.push(`<span class="pauli-box">${arrows}</span>`);
    }
    return `<div class="pauli-row"><span class="pauli-label">${esc(s.key)}</span><span class="pauli-boxes">${boxes.join('')}</span><span class="pauli-count">${esc(s.count)}</span></div>`;
  }).join('');
  const note = (e.official && e.period <= 7)
    ? 'Subshells in Aufbau-Reihenfolge (Madelung). Hund\'sche Regel: erst alle Orbitale einfach besetzen (↑), dann mit Gegenspin auffüllen (↓). Anomalien wie Cr und Cu folgen direkt der hinterlegten Konfiguration.'
    : 'Prognostische Konfiguration für ein theoretisches Element. Werte sind nicht experimentell bestätigt.';
  return `<div class="pauli-diagram" aria-label="Pauli-Kästchendiagramm für ${esc(e.symbol)}">${rows}</div>
    <div class="pauli-foot">Gesamt: ${esc(totalElectrons)} e⁻</div>
    <div class="smallNote">${note}</div>`;
}
function renderConfigSection(e, d) {
  const bohrActive = detailConfigTab === 'bohr';
  return `<div class="detail-section">
    <h3>Elektronenkonfiguration</h3>
    <div class="config-tabs" role="tablist">
      <button type="button" class="config-tab ${bohrActive ? 'active' : ''}" data-cfg-tab="bohr" role="tab" aria-selected="${bohrActive}">Schalenmodell</button>
      <button type="button" class="config-tab ${!bohrActive ? 'active' : ''}" data-cfg-tab="pauli" role="tab" aria-selected="${!bohrActive}">Pauli-Diagramm</button>
    </div>
    <div class="config-panel ${bohrActive ? 'active' : ''}" data-cfg-panel="bohr" role="tabpanel">${renderShellModelBody(e, d)}</div>
    <div class="config-panel ${!bohrActive ? 'active' : ''}" data-cfg-panel="pauli" role="tabpanel">${renderPauliBody(e, d)}</div>
  </div>`;
}
function renderMiniCharts(e, d) {
  const cards = miniChartMetrics.map(metric => {
    const selectedValue = metricValueForElement(e, metric.key);
    if (selectedValue === null) {
      return `<div class="mini-chart"><div class="mini-chart-head"><div class="mini-chart-title">${esc(metric.label)}</div><div class="mini-chart-value">nicht angegeben</div></div><div class="mini-chart-empty">Für ${esc(e.symbol)} ist lokal kein belastbarer Zahlenwert hinterlegt.</div></div>`;
    }
    const scope = collectMetricScope(e, metric.key);
    const values = scope.values.map(row => row.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const avg = averageMetric(scope.values);
    const span = max - min;
    const pct = span === 0 ? 50 : Math.max(0, Math.min(100, ((selectedValue - min) / span) * 100));
    const sorted = [...scope.values].sort((a, b) => a.value - b.value || a.item.number - b.item.number);
    const rankIndex = sorted.findIndex(row => row.item.symbol === e.symbol);
    const rankText = rankIndex >= 0 ? `${rankIndex + 1} von ${sorted.length} aufsteigend` : `${scope.values.length} Vergleichswerte`;
    return `<div class="mini-chart">
      <div class="mini-chart-head"><div class="mini-chart-title">${esc(metric.label)}</div><div class="mini-chart-value">${esc(e.symbol)}: ${esc(formatMetricNumber(selectedValue))} ${esc(metric.unit)}</div></div>
      <div class="mini-range" aria-label="${esc(metric.label)} im Vergleich zu ${esc(scope.label)}"><div class="mini-range-fill"></div><div class="mini-marker" style="left:${pct.toFixed(1)}%"></div></div>
      <div class="mini-chart-axis"><span>min ${esc(formatMetricNumber(min))} ${esc(metric.unit)}</span><span>max ${esc(formatMetricNumber(max))} ${esc(metric.unit)}</span></div>
      <div class="mini-chart-foot">Vergleich: ${esc(scope.label)} · Ø ${esc(formatMetricNumber(avg))} ${esc(metric.unit)} · Rang ${esc(rankText)}.</div>
    </div>`;
  }).join('');
  return `<div class="detail-section"><h3>Mini-Diagramme</h3><div class="mini-charts">${cards}</div><div class="smallNote">Die Diagramme nutzen lokal hinterlegte Zahlenwerte. Bei Gruppen mit zu wenigen Werten wird die Periode oder die Gesamtauswahl offizieller Elemente verwendet.</div></div>`;
}
function linkHtml(label, url) {
  if (!url) return esc(label);
  return `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>`;
}
function fieldSource(label, d) {
  const internal = 'interner Elementdatensatz / Original-SVG';
  const pubchem = linkHtml('PubChem CSV', d.pubchemUrl);
  const nist = d.nistUrl ? linkHtml('NIST/CIAAW-Referenz', d.nistUrl) : 'NIST/CIAAW-Referenz';
  const elementSource = d.sourceUrl ? linkHtml('Elementquelle', d.sourceUrl) : 'Elementquelle';
  const pubchemLabels = new Set([
    'Ordnungszahl','Symbol','Deutscher Name','Englischer Name','Lateinischer Name','PubChem-Klasse','Standardzustand',
    'Atommasse','Oxidationszahlen','Elektronegativität nach Pauling','Atomradius','1. Ionisierungsenergie',
    'Elektronenaffinität','Dichte','Schmelzpunkt','Siedepunkt','Entdeckungsjahr'
  ]);
  const bowserLabels = new Set(['Elektronenschalen','Elektronenkonfiguration','Kurzschreibweise','Folge-Ionisierungsenergien','Molwärme','Entdecker','Benannt durch']);
  const internalLabels = new Set(['Periode','Gruppe','Block','Kategorie','Status']);
  if (label === 'Isotope') return nist;
  if (label === 'Atommasse') return `${pubchem}; ${nist}`;
  if (label === 'Häufigkeit Erdkruste' || label === 'Häufigkeit Mensch') return 'nicht lokal befüllt';
  if (label === 'Gefahren/Toxikologie') return 'fachlicher Hinweis im Datensatz';
  if (internalLabels.has(label)) return internal;
  if (bowserLabels.has(label)) return elementSource;
  if (pubchemLabels.has(label)) return pubchem;
  return d.dataNote ? esc(d.dataNote) : 'nicht angegeben';
}
function fieldStatus(label, value, e) {
  if (label === 'Gefahren/Toxikologie') return 'nicht pauschal';
  if (!hasDetailValue(value)) return 'nicht angegeben';
  const raw = norm(value);
  if (!e.official || e.period === 8 || e.category === 'Theoretisch') return 'theoretisch';
  if (raw.includes('voraussichtlich') || raw.includes('predicted') || raw.includes('probably') || raw.includes('*[')) return 'prognostisch';
  if (label === 'Isotope') return 'Referenz verlinkt';
  if (label === 'Atommasse') return 'variabel';
  if (['Dichte','Schmelzpunkt','Siedepunkt','Molwärme','Entdecker','Benannt durch','Entdeckungsjahr'].includes(label)) return 'quellenabhängig';
  return 'gesichert';
}
function fieldNote(label, value, e) {
  if (!hasDetailValue(value)) return 'Für dieses Element ist lokal kein belastbarer Wert hinterlegt.';
  if (label === 'Gefahren/Toxikologie') return 'Nicht auf das reine Element pauschalisieren. Entscheidend sind Verbindung, Dosis, Aufnahmeweg und Expositionsdauer.';
  if (!e.official || e.period === 8 || e.category === 'Theoretisch') return 'Theoretische oder prognostische Angabe. Nicht als bestätigter Messwert behandeln.';
  if (label === 'Atommasse') return 'Atomgewichte können je nach Isotopenzusammensetzung variieren.';
  if (label === 'Isotope') return 'Isotopendaten sind nicht vollständig lokal gespeichert, sondern über die Referenz verlinkt.';
  if (['Dichte','Schmelzpunkt','Siedepunkt','Molwärme'].includes(label)) return 'Physikalische Werte hängen von Messbedingungen, Allotropie und Quelle ab.';
  if (['Entdecker','Benannt durch','Entdeckungsjahr'].includes(label)) return 'Historische Zuordnungen können je nach Anerkennungskriterium variieren.';
  return 'Feldbezogene Quellen- und Statusangabe.';
}
function fieldMeta(label, value, e, d) {
  return {
    source: fieldSource(label, d),
    status: fieldStatus(label, value, e),
    note: fieldNote(label, value, e)
  };
}
function detailRows(rows, e, d) {
  return rows.map(([label, value]) => {
    const meta = fieldMeta(label, value, e, d);
    return `<details class="detail-field">
      <summary>
        <span class="detail-label">${esc(label)}</span>
        <span class="detail-value">${displayValue(value)}</span>
        <span class="meta-icon" aria-hidden="true">▶</span>
      </summary>
      <div class="field-meta">
        <div class="field-meta-label">Quelle</div><div class="field-meta-value">${meta.source}</div>
        <div class="field-meta-label">Status</div><div class="field-meta-value">${esc(meta.status)}</div>
        <div class="field-meta-label">Hinweis</div><div class="field-meta-value">${esc(meta.note)}</div>
      </div>
    </details>`;
  }).join('');
}
function detailSection(title, rows, e, d) {
  return `<div class="detail-section"><h3>${esc(title)}</h3><div class="detail-grid">${detailRows(rows, e, d)}</div></div>`;
}
function sourceLinks(e, d) {
  const links = [];
  if (e && e.official) {
    const wikiUrl = 'https://de.wikipedia.org/wiki/' + encodeURIComponent(e.name);
    links.push(`<a href="${wikiUrl}" target="_blank" rel="noopener">Wikipedia</a>`);
  }
  if (d.pubchemUrl) links.push(`<a href="${esc(d.pubchemUrl)}" target="_blank" rel="noopener">PubChem CSV</a>`);
  if (d.nistUrl) links.push(`<a href="${esc(d.nistUrl)}" target="_blank" rel="noopener">NIST Isotope</a>`);
  if (d.sourceUrl) links.push(`<a href="${esc(d.sourceUrl)}" target="_blank" rel="noopener">Elementquelle</a>`);
  return links.length ? `<div class="source-links">${links.join('')}</div>` : '';
}
function formatShortValue(value) {
  if (value === null || value === undefined || String(value).trim() === '') return '–';
  return esc(value);
}
function attachDetailActions(e) {
  document.getElementById('toggleFavoriteBtn')?.addEventListener('click', () => toggleFavorite(e.symbol));
  document.getElementById('toggleCompareBtn')?.addEventListener('click', () => toggleComparison(e.symbol));
  for (const btn of document.querySelectorAll('.config-tab')) {
    btn.addEventListener('click', () => {
      detailConfigTab = btn.dataset.cfgTab;
      for (const b of document.querySelectorAll('.config-tab')) {
        const isActive = b.dataset.cfgTab === detailConfigTab;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-selected', isActive ? 'true' : 'false');
      }
      for (const p of document.querySelectorAll('.config-panel')) {
        p.classList.toggle('active', p.dataset.cfgPanel === detailConfigTab);
      }
    });
  }
}
function updateDetail(e) {
  const d = elementDetails[e.symbol] || {};
  const group = e.group ? e.group : 'keine feste Gruppenposition';
  document.getElementById('detail').innerHTML = `
    <div class="detailHeader">
      <div class="symbolBox"><div class="atomicBig">${esc(e.number)}</div><div class="symbolBig">${esc(e.symbol)}</div></div>
      <div>
        <div class="nameBig">${esc(e.name)}</div>
        <div class="detailIntro">${displayValue(d.nameEn)} · ${displayValue(d.nameLatin)}</div>
        <div class="pillrow">
          <span class="pill">Periode ${esc(e.period)}</span>
          <span class="pill">${e.group ? 'Gruppe ' + esc(e.group) : 'ohne Gruppenfilter'}</span>
          <span class="pill">Block ${esc(e.block)}</span>
        </div>
      </div>
    </div>
    ${renderConfigSection(e, d)}
    ${renderMiniCharts(e, d)}
    ${detailSection('Position und Klassifikation', [
      ['Ordnungszahl', e.number],
      ['Symbol', e.symbol],
      ['Deutscher Name', e.name],
      ['Englischer Name', d.nameEn],
      ['Lateinischer Name', d.nameLatin],
      ['Periode', e.period],
      ['Gruppe', group],
      ['Block', e.block],
      ['Kategorie', e.category],
      ['PubChem-Klasse', d.groupBlockPubChem],
      ['Standardzustand', d.standardState],
      ['Status', e.official ? 'offizielles Element' : 'theoretischer Platzhalter']
    ], e, d)}
    ${detailSection('Atomdaten', [
      ['Atommasse', d.atomicMass],
      ['Isotope', d.isotopeNotice],
      ['Elektronenschalen', d.shells],
      ['Elektronenkonfiguration', d.electronConfiguration],
      ['Kurzschreibweise', d.electronConfigurationShort]
    ], e, d)}
    ${renderNuclideSection(e)}
    ${detailSection('Chemische Eigenschaften', [
      ['Oxidationszahlen', d.oxidationStates],
      ['Elektronegativität nach Pauling', d.electronegativityPauling],
      ['Atomradius', d.atomicRadius],
      ['1. Ionisierungsenergie', d.ionizationEnergy],
      ['Folge-Ionisierungsenergien', d.ionizationEnergySeries],
      ['Elektronenaffinität', d.electronAffinity]
    ], e, d)}
    ${detailSection('Physikalische Eigenschaften', [
      ['Dichte', d.density],
      ['Schmelzpunkt', d.meltingPoint],
      ['Siedepunkt', d.boilingPoint],
      ['Molwärme', d.molarHeat]
    ], e, d)}
    ${detailSection('Vorkommen und Hinweise', [
      ['Häufigkeit Erdkruste', d.abundanceCrust],
      ['Häufigkeit Mensch', d.abundanceHuman],
      ['Gefahren/Toxikologie', d.hazardNotice]
    ], e, d)}
    ${detailSection('Historie', [
      ['Entdeckungsjahr', d.yearDiscovered],
      ['Entdecker', d.discoveredBy],
      ['Benannt durch', d.namedBy]
    ], e, d)}
    <div class="actionrow">
      <button id="toggleFavoriteBtn">${favoriteSymbols.has(e.symbol) ? 'Von Merkliste entfernen' : 'Zur Merkliste hinzufügen'}</button>
      <button id="toggleCompareBtn">${comparisonSymbols.has(e.symbol) ? 'Aus Vergleich entfernen' : 'Zum Vergleich hinzufügen'}</button>
    </div>
    <div class="detail-section"><h3>Datenquellen</h3><div class="smallNote">${displayValue(d.dataNote)}</div>${sourceLinks(e, d)}</div>`;
  attachDetailActions(e);
}

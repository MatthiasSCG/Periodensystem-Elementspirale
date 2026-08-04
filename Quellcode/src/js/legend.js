// ===== legend.js - Farb-Maps, Beschreibungen, Legende, Farbmodus =====
const categoryLegendColors = {
  'Nichtmetall': '#86efac',
  'Edelgas': '#e5e7eb',
  'Alkalimetall': '#fb7185',
  'Erdalkalimetall': '#fed7aa',
  'Übergangsmetall': '#fca5a5',
  'Post-Übergangsmetall': '#d1d5db',
  'Halbmetall': '#bef264',
  'Halogen': '#fef08a',
  'Lanthanoid': '#f9a8d4',
  'Actinoid': '#f0abfc',
  'Theoretisch': '#bfdbfe'
};
const blockLegendColors = {
  s: '#38bdf8',
  p: '#a78bfa',
  d: '#fb923c',
  f: '#f472b6',
  g: '#93c5fd'
};
const stateLegendColors = {
  fest: '#94a3b8',
  fluessig: '#22d3ee',
  gas: '#60a5fa',
  unbekannt: '#cbd5e1'
};
const metalLegendColors = {
  metall: '#f59e0b',
  halbmetall: '#84cc16',
  nichtmetall: '#22c55e',
  theoretisch: '#93c5fd',
  unbekannt: '#cbd5e1'
};
const colorModeLabels = {
  original: 'Pergament',
  category: 'Kategorie',
  block: 'Block',
  state: 'Aggregatzustand',
  metal: 'Metall/Nichtmetall'
};
const colorModeDescriptions = {
  original: 'Alle Element-Zellen sind gleichmäßig in einem warmen Pergament-Beige eingefärbt — keine Daten-basierte Färbung.',
  category: 'Die Elementhintergründe werden nach Elementkategorie eingefärbt.',
  block: 'Die Elementhintergründe werden nach s-, p-, d-, f- oder g-Block eingefärbt.',
  state: 'Die Elementhintergründe werden nach Aggregatzustand eingefärbt, soweit Daten vorliegen.',
  metal: 'Die Elementhintergründe werden nach Metall, Halbmetall, Nichtmetall oder theoretischem Platzhalter eingefärbt.'
};
const PARCHMENT_COLOR = '#fdf6e3';
const groupDescriptions = {
  1: 'Alkalimetalle. Typisch ein Außenelektron, sehr reaktionsfreudig; Wasserstoff ist Sonderfall.',
  2: 'Erdalkalimetalle. Typisch zwei Außenelektronen, reaktionsfreudige Metalle.',
  3: 'Gruppe 3. Übergangsmetallbereich; die genaue Darstellung kann je nach Periodensystem variieren.',
  4: 'Gruppe 4. Übergangsmetalle mit ähnlichen d-Block-Eigenschaften.',
  5: 'Gruppe 5. Übergangsmetalle.',
  6: 'Gruppe 6. Übergangsmetalle.',
  7: 'Gruppe 7. Übergangsmetalle.',
  8: 'Gruppe 8. Übergangsmetalle.',
  9: 'Gruppe 9. Übergangsmetalle.',
  10: 'Gruppe 10. Übergangsmetalle.',
  11: 'Gruppe 11. Münzmetallbereich; in dieser Datei nur mit Gruppennummer geführt.',
  12: 'Gruppe 12. Zinkgruppe; in dieser Datei nur mit Gruppennummer geführt.',
  13: 'Borgruppe. p-Block-Gruppe mit Bor als Halbmetall und mehreren Metallen.',
  14: 'Kohlenstoffgruppe. p-Block-Gruppe mit Nichtmetallen, Halbmetallen und Metallen.',
  15: 'Stickstoffgruppe. p-Block-Gruppe mit stark unterschiedlichen chemischen Eigenschaften.',
  16: 'Chalkogene. Sauerstoffgruppe; wichtige Nichtmetalle und schwerere metallische Vertreter.',
  17: 'Halogene. Sehr reaktionsfreudige Nichtmetalle; bilden häufig Salze.',
  18: 'Edelgase. Sehr reaktionsträge Elemente mit abgeschlossenen Außenschalen; Oganesson ist Sonderfall.'
};
const blockDescriptions = {
  s: 'Auffüllung eines s-Orbitals. Umfasst Gruppen 1 und 2 sowie Helium.',
  p: 'Auffüllung eines p-Orbitals. Umfasst Gruppen 13 bis 18, außer Helium.',
  d: 'Übergangsmetalle. Auffüllung von d-Orbitalen.',
  f: 'Lanthanoide und Actinoide. Auffüllung von f-Orbitalen.',
  g: 'Theoretischer Erweiterungsbereich für mögliche Superactinoide der 8. Periode.'
};
const blockOrder = ['s','p','d','f','g'];
function activeColorLegendItems(mode) {
  if (mode === 'category') return categories.map(c => [categoryLegendColors[c] || '#64748b', c]);
  if (mode === 'block') return blockOrder.map(b => [blockLegendColors[b] || '#64748b', `${b}-Block`]);
  if (mode === 'state') return [
    [stateLegendColors.fest, 'fest'],
    [stateLegendColors.fluessig, 'flüssig'],
    [stateLegendColors.gas, 'gasförmig'],
    [stateLegendColors.unbekannt, 'nicht angegeben']
  ];
  if (mode === 'metal') return [
    [metalLegendColors.metall, 'Metall'],
    [metalLegendColors.halbmetall, 'Halbmetall'],
    [metalLegendColors.nichtmetall, 'Nichtmetall'],
    [metalLegendColors.theoretisch, 'theoretisch'],
    [metalLegendColors.unbekannt, 'nicht angegeben']
  ];
  return [];
}
function renderLegendAndExplanations() {
  const legend = document.getElementById('legendContent');
  const explanation = document.getElementById('explanationContent');
  const mode = optionValue('colorMode') || 'original';
  const activeItems = activeColorLegendItems(mode);
  if (legend) {
    legend.innerHTML = `
      <details open><summary>Aktiver Farbmodus</summary>
        <div class="explain-list"><div class="explain-item"><strong>${esc(colorModeLabels[mode] || mode)}:</strong> ${esc(colorModeDescriptions[mode] || '')}</div></div>
        ${activeItems.length ? `<div class="legend-grid">${activeItems.map(([color,label]) => `<div class="legend-item"><span class="legend-swatch" style="background:${esc(color)}"></span><span>${esc(label)}</span></div>`).join('')}</div>` : ''}
      </details>
      <details><summary>Elementkategorien</summary>
        <div class="legend-grid">
          ${categories.map(c => `<div class="legend-item"><span class="legend-swatch" style="background:${categoryLegendColors[c] || '#64748b'}"></span><span>${esc(c)}</span></div>`).join('')}
        </div>
      </details>
      <details><summary>Blöcke</summary>
        <div class="legend-grid">
          ${blockOrder.map(b => `<div class="legend-item"><span class="legend-swatch" style="background:${blockLegendColors[b] || '#64748b'}"></span><span>${esc(b)}-Block</span></div>`).join('')}
        </div>
      </details>
      <details><summary>Markierungen</summary>
        <div class="explain-list">
          <div class="explain-item"><strong>Rot:</strong> ausgewähltes Element.</div>
          <div class="explain-item"><strong>Blau:</strong> gleiche Gruppe oder gleiche Periode wie das ausgewählte Element.</div>
          <div class="explain-item"><strong>Violette Umrandung:</strong> Element ist im Vergleich.</div>
          <div class="explain-item"><strong>Orange gestrichelte Umrandung:</strong> Element ist in der Merkliste.</div>
          <div class="explain-item"><strong>Ausgeblendet:</strong> passt nicht zu den aktiven Filtern.</div>
        </div>
      </details>`;
  }
  if (explanation) {
    explanation.innerHTML = `
      <details open><summary>Gruppen</summary>
        <div class="explain-list">
          ${Object.entries(groupDescriptions).map(([g, txt]) => `<div class="explain-item"><strong>Gruppe ${esc(g)}:</strong> ${esc(txt)}</div>`).join('')}
        </div>
      </details>
      <details><summary>Perioden</summary>
        <div class="explain-list">
          ${[1,2,3,4,5,6,7,8].map(p => `<div class="explain-item">${esc(periodDescription(p))}</div>`).join('')}
        </div>
      </details>
      <details><summary>Blöcke</summary>
        <div class="explain-list">
          ${blockOrder.map(b => `<div class="explain-item"><strong>${esc(b)}-Block:</strong> ${esc(blockDescriptions[b])}</div>`).join('')}
        </div>
      </details>
      <details><summary>Direktlinks über URL-Parameter</summary>
        <div>Unterstützt werden unter anderem:</div>
        <div class="quick-links"><code>?element=O</code><code>?gruppe=17</code><code>?periode=2</code><code>?block=d</code><code>?kategorie=Edelgas</code><code>?logik=oder</code><code>?farbmodus=block</code><code>?vergleich=O,S,Se</code></div>
      </details>`;
  }
}
function renderFilterExplanation(visibleCount) {
  const target = document.getElementById('filterExplanation');
  if (!target) return;
  const parts = [];
  const q = document.getElementById('search').value.trim();
  const cat = optionValue('categoryFilter');
  const per = optionValue('periodFilter');
  const grp = optionValue('groupFilter');
  const block = optionValue('blockFilter');
  const mode = optionValue('filterMode');
  const colorMode = optionValue('colorMode') || 'original';
  if (q) parts.push(`<div class="explain-item"><strong>Suche:</strong> ${esc(q)}</div>`);
  if (cat) parts.push(`<div class="explain-item"><strong>Kategorie:</strong> ${esc(cat)}</div>`);
  if (per) parts.push(`<div class="explain-item"><strong>${esc(optionText('periodFilter'))}:</strong> ${esc(periodDescription(per))}</div>`);
  if (grp) parts.push(`<div class="explain-item"><strong>${esc(optionText('groupFilter'))}:</strong> ${esc(groupDescriptions[grp] || 'Gruppe ohne eigene Kurzbeschreibung.')}</div>`);
  if (block) parts.push(`<div class="explain-item"><strong>${esc(optionText('blockFilter'))}:</strong> ${esc(blockDescriptions[block] || 'Block ohne eigene Kurzbeschreibung.')}</div>`);
  if (activeQuickFilters.size) parts.push(`<div class="explain-item"><strong>Schnellfilter:</strong> ${esc([...activeQuickFilters].map(k => quickFilterLabels[k] || k).join(', '))}</div>`);
  if (!document.getElementById('showTheoretical').checked) parts.push('<div class="explain-item"><strong>Theoretische Elemente:</strong> ausgeblendet.</div>');
  const colorInfo = `<div class="explain-item"><strong>Farbmodus:</strong> ${esc(colorModeLabels[colorMode] || colorMode)}</div>`;
  const logic = mode === 'or' ? 'ODER-Verknüpfung. Ein Element bleibt sichtbar, wenn mindestens ein aktiver Filter passt.' : 'UND-Verknüpfung. Ein Element bleibt nur sichtbar, wenn alle aktiven Filter passen.';
  if (!parts.length) {
    target.innerHTML = `<div class="explain-list"><div class="explain-item">Keine Filter aktiv. ${esc(visibleCount ?? elements.length)} Elemente sichtbar.</div>${colorInfo}</div>`;
    updateFilterBanner(visibleCount ?? elements.length, false);
    return;
  }
  target.innerHTML = `<div class="explain-list">${parts.join('')}${colorInfo}<div class="explain-item"><strong>Filterlogik:</strong> ${logic}</div><div class="explain-item"><strong>Sichtbar:</strong> ${esc(visibleCount)} Elemente.</div></div>`;
  updateFilterBanner(visibleCount, true);
}
function renderPrintFilterSummary(visibleCount) {
  const target = document.getElementById('printFilterSummary');
  if (!target) return;
  const parts = [];
  const q = document.getElementById('search').value.trim();
  const cat = optionValue('categoryFilter');
  const per = optionValue('periodFilter');
  const grp = optionValue('groupFilter');
  const block = optionValue('blockFilter');
  const mode = optionValue('filterMode');
  const colorMode = optionValue('colorMode') || 'original';
  if (q) parts.push(`Suche: ${esc(q)}`);
  if (cat) parts.push(`Kategorie: ${esc(cat)}`);
  if (per) parts.push(`Periode: ${esc(per)}`);
  if (grp) parts.push(`Gruppe: ${esc(grp)}`);
  if (block) parts.push(`Block: ${esc(block)}-Block`);
  if (activeQuickFilters.size) parts.push(`Schnellfilter: ${esc([...activeQuickFilters].map(k => quickFilterLabels[k] || k).join(', '))}`);
  if (!document.getElementById('showTheoretical').checked) parts.push('theoretische Elemente ausgeblendet');
  if (colorMode !== 'original') parts.push(`Farbmodus: ${esc(colorModeLabels[colorMode] || colorMode)}`);
  const logic = mode === 'or' ? 'ODER' : 'UND';
  const filterText = parts.length ? parts.join('; ') : 'keine Filter aktiv';
  target.innerHTML = `<strong>Aktive Filter:</strong> ${filterText}<br><strong>Filterlogik:</strong> ${logic} · <strong>Sichtbar:</strong> ${esc(visibleCount ?? elements.length)} Elemente`;
}
function getElementColor(e, mode) {
  if (mode === 'category') return categoryLegendColors[e.category] || '#64748b';
  if (mode === 'block') return blockLegendColors[e.block] || '#64748b';
  if (mode === 'state') return stateLegendColors[getStateKey(e)] || stateLegendColors.unbekannt;
  if (mode === 'metal') return metalLegendColors[getMetalKey(e)] || metalLegendColors.unbekannt;
  if (mode === 'original') return PARCHMENT_COLOR;
  return '';
}
function applyColorMode() {
  if (!svg) return;
  const mode = optionValue('colorMode') || 'original';
  for (const e of elements) {
    const text = nodeBySymbol.get(e.symbol);
    const hit = hitBySymbol.get(e.symbol);
    const cell = cellBySymbol.get(e.symbol);
    if (!text) continue;
    if (hit) hit.style.removeProperty('fill');
    const color = getElementColor(e, mode);
    text.style.fill = '#111827';
    if (cell) cell.style.fill = color;
  }
}

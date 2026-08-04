// ===== filters.js - Filter-Logik und Such-Steuerung =====

// Quickfilter-Konfiguration: pro Gruppe ein Mapping Schlüssel -> Prädikat über Element.
// Schlüssel sind global eindeutig und werden in URL/State gespeichert.
// Logik: innerhalb einer Gruppe ODER, zwischen Gruppen UND.
const quickFilterConfig = {
  state: {
    gas:    e => ['Gas', 'voraussichtlich gasförmig'].includes((elementDetails[e.symbol] || {}).standardState),
    liquid: e => (elementDetails[e.symbol] || {}).standardState === 'Flüssig',
    solid:  e => ['Fest', 'voraussichtlich fest'].includes((elementDetails[e.symbol] || {}).standardState),
  },
  class: {
    metal:     e => ['Alkalimetall','Erdalkalimetall','Übergangsmetall','Post-Übergangsmetall','Lanthanoid','Actinoid'].includes(e.category),
    metalloid: e => e.category === 'Halbmetall',
    nonmetal:  e => e.category === 'Nichtmetall',
    noble:     e => e.category === 'Edelgas',
    halogen:   e => e.category === 'Halogen',
  },
  occurrence: {
    natural:     e => !e.isSynthetic,
    synthetic:   e => e.isSynthetic,
    radioactive: e => e.isRadioactive,
  },
};
const quickFilterLabels = {
  gas:'Gas', liquid:'Flüssig', solid:'Fest',
  metal:'Metall', metalloid:'Halbmetall', nonmetal:'Nichtmetall', noble:'Edelgas', halogen:'Halogen',
  natural:'natürlich', synthetic:'künstlich', radioactive:'radioaktiv',
};

function quickFilterGroupOf(key) {
  for (const [g, keys] of Object.entries(quickFilterConfig)) {
    if (key in keys) return g;
  }
  return null;
}
function matchesQuickFilters(e) {
  if (activeQuickFilters.size === 0) return true;
  for (const [groupKey, keys] of Object.entries(quickFilterConfig)) {
    const activeInGroup = Object.keys(keys).filter(k => activeQuickFilters.has(k));
    if (activeInGroup.length === 0) continue;
    if (!activeInGroup.some(k => keys[k](e))) return false;
  }
  return true;
}
function syncQuickFilterButtons() {
  for (const btn of document.querySelectorAll('.quickfilter')) {
    btn.classList.toggle('active', activeQuickFilters.has(btn.dataset.qfKey));
  }
}

function populateControls() {
  const cat = document.getElementById('categoryFilter');
  const per = document.getElementById('periodFilter');
  const grp = document.getElementById('groupFilter');
  const block = document.getElementById('blockFilter');
  for (const c of categories) {
    const o = document.createElement('option'); o.value = c; o.textContent = c; cat.appendChild(o);
  }
  for (let p=1; p<=8; p++) {
    const o = document.createElement('option'); o.value = String(p); o.textContent = 'Periode ' + p; per.appendChild(o);
  }
  for (let g=1; g<=18; g++) {
    const o = document.createElement('option'); o.value = String(g); o.textContent = 'Gruppe ' + g; grp.appendChild(o);
  }
  const blockLabels = {s:'s-Block', p:'p-Block', d:'d-Block', f:'f-Block', g:'g-Block'};
  const blocks = [...new Set(elements.map(e => e.block).filter(Boolean))].sort((a,b) => ['s','p','d','f','g'].indexOf(a) - ['s','p','d','f','g'].indexOf(b));
  for (const b of blocks) {
    const o = document.createElement('option'); o.value = b; o.textContent = blockLabels[b] || (b + '-Block'); block.appendChild(o);
  }
}
function applyFilters(keepSelection=true) {
  const q = norm(document.getElementById('search').value);
  const cat = document.getElementById('categoryFilter').value;
  const per = document.getElementById('periodFilter').value;
  const grp = document.getElementById('groupFilter').value;
  const block = document.getElementById('blockFilter').value;
  const mode = document.getElementById('filterMode').value;
  const showTheo = document.getElementById('showTheoretical').checked;
  const activeFilters = [
    ['search', q],
    ['category', cat],
    ['period', per],
    ['group', grp],
    ['block', block]
  ].filter(([, value]) => value !== '' && value !== null && value !== undefined);
  if (activeQuickFilters.size > 0) activeFilters.push(['quickfilters', true]);
  let visibleCount = 0;
  let firstVisible = null;
  const visibleItems = [];
  for (const e of elements) {
    const text = nodeBySymbol.get(e.symbol);
    const hit = hitBySymbol.get(e.symbol);
    const numberLabel = numberBySymbol.get(e.symbol);
    const bg = colorBgBySymbol.get(e.symbol);
    if (!text) continue;
    const d = elementDetails[e.symbol] || {};
    const hay = norm([e.symbol, e.name, e.number, e.period, e.group, e.category, e.block, d.nameEn, d.nameLatin, d.atomicMass, d.electronConfiguration, d.oxidationStates, d.standardState, d.yearDiscovered, d.discoveredBy].join(' '));
    const matches = {
      search: !q || hay.includes(q),
      category: !cat || e.category === cat,
      period: !per || String(e.period) === per,
      group: !grp || String(e.group || '') === grp,
      block: !block || e.block === block,
      quickfilters: matchesQuickFilters(e)
    };
    let ok = true;
    if (activeFilters.length > 0) {
      if (mode === 'or') {
        ok = activeFilters.some(([key]) => matches[key]);
      } else {
        ok = activeFilters.every(([key]) => matches[key]);
      }
    }
    if (!showTheo && !e.official) ok = false;
    text.classList.toggle('filtered', !ok);
    if (numberLabel) numberLabel.classList.toggle('filtered', !ok);
    if (hit) hit.classList.toggle('filtered', !ok);
    if (bg) bg.classList.toggle('filtered', !ok);
    const cellEl = cellBySymbol.get(e.symbol);
    if (cellEl) cellEl.classList.toggle('filtered', !ok);
    if (ok) { visibleCount++; visibleItems.push(e); if (!firstVisible) firstVisible = e; }
  }
  const logicLabel = mode === 'or' ? 'ODER' : 'UND';
  document.getElementById('status').textContent = visibleCount + ' Elemente sichtbar · Filterlogik: ' + logicLabel;
  renderFilterExplanation(visibleCount);
  renderPrintFilterSummary(visibleCount);
  renderDataAuditPanel(visibleItems);
  if (keepSelection && firstVisible && (!selected || nodeBySymbol.get(selected.symbol)?.classList.contains('filtered'))) selectElement(firstVisible);
}
function resetFilters() {
  document.getElementById('search').value = '';
  document.getElementById('categoryFilter').value = '';
  document.getElementById('periodFilter').value = '';
  document.getElementById('groupFilter').value = '';
  document.getElementById('blockFilter').value = '';
  document.getElementById('filterMode').value = 'and';
  document.getElementById('showTheoretical').checked = true;
  activeQuickFilters.clear();
  for (const btn of document.querySelectorAll('.quickfilter')) btn.classList.remove('active');
  applyFilters(true);
}
function resetView() {
  viewBox = {...initialViewBox};
  setViewBox();
}
function onFilterControlChange() {
  applyFilters(true);
  updateUrlFromState();
}
function onColorModeChange() {
  applyColorMode();
  renderLegendAndExplanations();
  applyFilters(false);
  updateUrlFromState();
}

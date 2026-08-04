// ===== urlstate.js - URL-Parameter lesen und schreiben =====
function applyUrlParameters() {
  const params = new URLSearchParams(window.location.search);
  if (![...params.keys()].length) return;
  suppressUrlSync = true;
  document.getElementById('search').value = params.get('q') || params.get('suche') || params.get('search') || '';
  setSelectByLooseValue('categoryFilter', params.get('kategorie') || params.get('category'));
  setSelectByLooseValue('periodFilter', params.get('periode') || params.get('period'));
  setSelectByLooseValue('groupFilter', params.get('gruppe') || params.get('group'));
  setSelectByLooseValue('blockFilter', params.get('block'));
  const logic = params.get('logik') || params.get('logic') || params.get('filterlogik') || params.get('filterLogic');
  if (logic && ['or','oder'].includes(norm(logic))) document.getElementById('filterMode').value = 'or';
  if (logic && ['and','und'].includes(norm(logic))) document.getElementById('filterMode').value = 'and';
  document.getElementById('showTheoretical').checked = boolParam(params.get('theoretisch') || params.get('theoretical'), true);
  document.getElementById('showNumbers').checked = boolParam(params.get('ordnungszahlen') || params.get('numbers'), true);
  setSelectByLooseValue('colorMode', params.get('farbmodus') || params.get('colorMode') || params.get('color'));
  const compareRaw = params.get('vergleich') || params.get('compare');
  if (compareRaw) {
    comparisonSymbols.clear();
    for (const part of compareRaw.split(',')) {
      const item = elementFromParam(part);
      if (item) comparisonSymbols.add(item.symbol);
    }
  }
  const qfRaw = params.get('schnellfilter') || params.get('qf');
  if (qfRaw) {
    activeQuickFilters.clear();
    for (const key of qfRaw.split(',').map(s => s.trim()).filter(Boolean)) {
      if (quickFilterGroupOf(key)) activeQuickFilters.add(key);
    }
  }
  const element = elementFromParam(params.get('element') || params.get('symbol'));
  if (element) { selected = element; userSelectedElement = true; }
  suppressUrlSync = false;
}
function updateUrlFromState() {
  if (suppressUrlSync) return;
  const params = new URLSearchParams();
  const search = document.getElementById('search').value.trim();
  const cat = optionValue('categoryFilter');
  const per = optionValue('periodFilter');
  const grp = optionValue('groupFilter');
  const block = optionValue('blockFilter');
  const mode = optionValue('filterMode');
  const showTheo = document.getElementById('showTheoretical').checked;
  const showNumbers = document.getElementById('showNumbers').checked;
  const colorMode = optionValue('colorMode');
  if (search) params.set('q', search);
  if (cat) params.set('kategorie', cat);
  if (per) params.set('periode', per);
  if (grp) params.set('gruppe', grp);
  if (block) params.set('block', block);
  if (mode === 'or') params.set('logik', 'oder');
  if (!showTheo) params.set('theoretisch', '0');
  if (!showNumbers) params.set('ordnungszahlen', '0');
  if (colorMode && colorMode !== 'original') params.set('farbmodus', colorMode);
  if (comparisonSymbols.size) params.set('vergleich', [...comparisonSymbols].join(','));
  if (activeQuickFilters.size) params.set('schnellfilter', [...activeQuickFilters].join(','));
  if (userSelectedElement && selected) params.set('element', selected.symbol);
  const next = window.location.pathname + (params.toString() ? '?' + params.toString() : '') + window.location.hash;
  try { window.history.replaceState(null, '', next); } catch (error) { /* Datei bleibt auch ohne URL-Synchronisierung funktionsfähig. */ }
}

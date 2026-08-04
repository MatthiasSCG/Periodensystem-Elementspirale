// ===== nuclide.js - Nuklid-Pipeline (Daten, Sortierung, Rendering) =====
function rowIsomer(row) {
  return String(pickNuclide(row, ['isomer','isomer_suffix','metastable']) || '').trim();
}
function nuclideMergeKey(row) {
  const symbol = rowSymbol(row);
  const a = rowA(row, null);
  const isomer = rowIsomer(row) || 'g';
  return `${symbol}|${a === null ? '' : a}|${isomer}`;
}
function mergeEmbeddedWikipediaNuclideSupplements(rows) {
  const map = new Map(rows.map(r => [nuclideMergeKey(r), r]));
  for (const w of embeddedWikipediaNuclideSupplements) {
    const supplement = {
      z: String(w.z),
      n: String(w.n),
      a: String(w.a),
      symbol: w.symbol,
      isomer: w.isomer || '',
      nuclide: w.nuclide || '',
      wikipedia_half_life: w.wikipedia_half_life || '',
      wikipedia_half_life_sec: w.wikipedia_half_life_sec || '',
      decay_energy: w.decay_energy || '',
      spin_parity: w.spin_parity || '',
      wikipedia_decay: w.wikipedia_decay || '',
      source: 'Wikipedia-Isotopenliste',
      source_url: w.source_url || wikipediaIsotopeIndexUrl,
      source_license: 'CC BY-SA 4.0',
      source_license_url: wikipediaNuclideLicenseUrl
    };
    const key = nuclideMergeKey(supplement);
    if (map.has(key)) {
      Object.assign(map.get(key), supplement, {wikipedia_preferred: '1'});
    } else {
      map.set(key, Object.assign({half_life_sec:'', half_life:'', decay_1:''}, supplement, {wikipedia_preferred: '1'}));
    }
  }
  return Array.from(map.values());
}
function expandEmbeddedNuclideRows() {
  const baseRows = embeddedNuclideRowsCompact.map(([z, n, symbol, sec, mode]) => ({
    z: String(z),
    n: String(n),
    a: String(Number(z) + Number(n)),
    symbol,
    isomer: '',
    half_life_sec: sec === null ? '' : String(sec),
    half_life: mode === 'S' ? 'stable' : '',
    decay_1: mode === 'S' ? '' : (mode || ''),
    source: 'eingebetteter Nukliddatensatz'
  }));
  return mergeEmbeddedWikipediaNuclideSupplements(baseRows);
}

const nuclideHalfLifeClasses = [
  {key:'stable', label:'stabil', css:'stable', min:null, max:null},
  {key:'primordial', label:'primordial > 50 Mio. Jahre', css:'primordial', min:50_000_000 * 365.2422 * 86400, max:Infinity},
  {key:'veryLong', label:'100.000 Jahre bis 50 Mio. Jahre', css:'very-long', min:100_000 * 365.2422 * 86400, max:50_000_000 * 365.2422 * 86400},
  {key:'long', label:'1.000 bis 100.000 Jahre', css:'long', min:1_000 * 365.2422 * 86400, max:100_000 * 365.2422 * 86400},
  {key:'medium', label:'10 bis 1.000 Jahre', css:'medium', min:10 * 365.2422 * 86400, max:1_000 * 365.2422 * 86400},
  {key:'short', label:'60 Tage bis 10 Jahre', css:'short', min:60 * 86400, max:10 * 365.2422 * 86400},
  {key:'days', label:'1 Tag bis 60 Tage', css:'days', min:86400, max:60 * 86400},
  {key:'hours', label:'1 Stunde bis 1 Tag', css:'hours', min:3600, max:86400},
  {key:'minutes', label:'1 Minute bis 1 Stunde', css:'minutes', min:60, max:3600},
  {key:'seconds', label:'< 1 Minute', css:'seconds', min:1e-10, max:60},
  {key:'ultrashort', label:'< 10⁻¹⁰ Sekunden', css:'ultrashort', min:0, max:1e-10},
  {key:'qualitative', label:'qualitativ / nicht numerisch', css:'unknown', min:null, max:null},
  {key:'unknown', label:'unbekannt', css:'unknown', min:null, max:null}
];
function normalizeCsvHeader(header) {
  return String(header || '').trim().toLowerCase().replace(/[\s\-\/]+/g, '_').replace(/[%()]/g, '').replace(/_+/g, '_').replace(/^_|_$/g, '');
}
function parseCsvRows(text) {
  const rows = [];
  let row = [], field = '', inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (ch === '"') {
      if (inQuotes && next === '"') { field += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      row.push(field); field = '';
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && next === '\n') i++;
      row.push(field); field = '';
      if (row.some(v => String(v).trim() !== '')) rows.push(row);
      row = [];
    } else {
      field += ch;
    }
  }
  row.push(field);
  if (row.some(v => String(v).trim() !== '')) rows.push(row);
  if (!rows.length) return [];
  const headers = rows[0].map(normalizeCsvHeader);
  return rows.slice(1).map(values => {
    const obj = {};
    headers.forEach((h, i) => { if (h) obj[h] = (values[i] || '').trim(); });
    return obj;
  });
}
function pickNuclide(row, keys) {
  for (const key of keys) {
    if (row[key] !== undefined && row[key] !== null && String(row[key]).trim() !== '') return String(row[key]).trim();
  }
  return '';
}
function numberFromNuclide(value) {
  if (value === null || value === undefined) return null;
  const cleaned = String(value).replace(/,/g, '.').replace(/[−–]/g, '-').replace(/#/g, '').trim();
  const match = cleaned.match(/[<>≈~]?\s*([-+]?\d+(?:\.\d+)?(?:e[-+]?\d+)?)/i);
  if (!match) return null;
  const n = Number(match[1]);
  return Number.isFinite(n) ? n : null;
}
function rowSymbol(row) {
  const raw = pickNuclide(row, ['symbol','name','element','el','zsym','z_symbol']);
  if (!raw) return '';
  return raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
}
function rowZ(row) { return numberFromNuclide(pickNuclide(row, ['z','protons','atomic_number'])); }
function rowN(row) { return numberFromNuclide(pickNuclide(row, ['n','neutrons'])); }
function rowA(row, element) {
  const explicit = numberFromNuclide(pickNuclide(row, ['a','mass_number','mass']));
  if (explicit !== null) return explicit;
  const n = rowN(row);
  const z = rowZ(row) ?? (element ? element.number : null);
  return (n !== null && z !== null) ? n + z : null;
}
function rowHalfLifeSeconds(row) {
  return numberFromNuclide(pickNuclide(row, ['wikipedia_half_life_sec','half_life_sec','half_life_seconds','halflife_sec','t12_sec']));
}
function isStableNuclide(row) {
  const combined = norm([
    pickNuclide(row, ['half_life','halflife','t12','t_1_2']),
    pickNuclide(row, ['unit_hl','hl_unit']),
    pickNuclide(row, ['decay_1','decay','decay_mode'])
  ].join(' '));
  return combined.includes('stable') || combined.includes('stabil');
}
function primaryDecayMode(row) {
  return pickNuclide(row, ['decay_1','decay','decay_mode','mode']).toUpperCase().trim();
}
function qualitativeNuclideInstability(row) {
  if (isStableNuclide(row)) return '';
  if (rowHalfLifeSeconds(row) !== null) return '';
  const mode = primaryDecayMode(row);
  const labels = {
    'P': 'protoneninstabil; keine numerische Halbwertszeit im eingebetteten Datensatz',
    '2P': '2p-instabil; keine numerische Halbwertszeit im eingebetteten Datensatz',
    'N': 'neutroneninstabil; keine numerische Halbwertszeit im eingebetteten Datensatz',
    '2N': '2n-instabil; keine numerische Halbwertszeit im eingebetteten Datensatz',
    'A': 'α-Zerfall angegeben; Halbwertszeit im eingebetteten Datensatz nicht numerisch vorhanden',
    'B+': 'β+-Zerfall angegeben; Halbwertszeit im eingebetteten Datensatz nicht numerisch vorhanden',
    'B-': 'β−-Zerfall angegeben; Halbwertszeit im eingebetteten Datensatz nicht numerisch vorhanden',
    'EC': 'Elektroneneinfang angegeben; Halbwertszeit im eingebetteten Datensatz nicht numerisch vorhanden',
    'SF': 'Spontanspaltung angegeben; Halbwertszeit im eingebetteten Datensatz nicht numerisch vorhanden'
  };
  return labels[mode] || '';
}
function isotopeListPageUrlForAtomicNumber(z) {
  const n = Number(z);
  const found = wikipediaIsotopePageRanges.find(r => n <= r.max);
  return found ? found.url : wikipediaIsotopeIndexUrl;
}
function isotopeListPageUrlForElement(e) {
  return isotopeListPageUrlForAtomicNumber(e && (e.number || e.atomicNumber));
}
function classifyNuclideHalfLife(row) {
  if (isStableNuclide(row)) return nuclideHalfLifeClasses[0];
  const sec = rowHalfLifeSeconds(row);
  if (sec === null && qualitativeNuclideInstability(row)) return nuclideHalfLifeClasses.find(c => c.key === 'qualitative') || nuclideHalfLifeClasses[nuclideHalfLifeClasses.length - 1];
  if (sec === null) return nuclideHalfLifeClasses[nuclideHalfLifeClasses.length - 1];
  for (const cls of nuclideHalfLifeClasses) {
    if (cls.min !== null && cls.max !== null && sec >= cls.min && sec < cls.max) return cls;
  }
  return nuclideHalfLifeClasses[nuclideHalfLifeClasses.length - 1];
}
function formatHalfLifeSeconds(sec) {
  if (sec === null) return '';
  const abs = Math.abs(sec);
  const year = 365.2422 * 86400;
  const units = [
    ['Jahre', year], ['Tage', 86400], ['Stunden', 3600], ['Minuten', 60], ['Sekunden', 1]
  ];
  for (const [label, factor] of units) {
    if (abs >= factor || label === 'Sekunden') {
      const v = sec / factor;
      if (Math.abs(v) >= 1000 || Math.abs(v) < 0.001) return `${v.toExponential(3)} ${label}`;
      return `${Number(v.toPrecision(4))} ${label}`;
    }
  }
  return `${sec} Sekunden`;
}
function formatNuclideHalfLife(row) {
  if (isStableNuclide(row)) return 'stabil';
  const wikiText = pickNuclide(row, ['wikipedia_half_life','wikipedia_halflife','wiki_half_life']);
  if (wikiText) return wikiText;
  const op = pickNuclide(row, ['operator_hl','hl_operator','operator']);
  const value = pickNuclide(row, ['half_life','halflife','t12','t_1_2']);
  const unit = pickNuclide(row, ['unit_hl','hl_unit','unit']);
  if (value && unit) return `${op ? op + ' ' : ''}${value} ${unit}`;
  const sec = rowHalfLifeSeconds(row);
  if (sec !== null) return `${op ? op + ' ' : ''}${formatHalfLifeSeconds(sec)}`;
  const qualitative = qualitativeNuclideInstability(row);
  if (qualitative) return qualitative;
  return 'unbekannt';
}
function formatNuclideHalfLifeHtml(row) {
  const text = formatNuclideHalfLife(row);
  const wikiText = pickNuclide(row, ['wikipedia_half_life','wikipedia_halflife','wiki_half_life']);
  if (wikiText) {
    const note = pickNuclide(row, ['source']) || 'Wikipedia-Isotopenliste';
    return `${esc(text)}<span class="nuclide-half-life-note">${esc(note)}</span>`;
  }
  const qualitative = qualitativeNuclideInstability(row);
  if (qualitative) {
    const mode = formatDecayModeCode(primaryDecayMode(row));
    return `${esc('nicht numerisch angegeben')}<span class="nuclide-half-life-note">${esc(mode)}; ${esc(qualitative.replace(/; keine numerische Halbwertszeit im eingebetteten Datensatz|; Halbwertszeit im eingebetteten Datensatz nicht numerisch vorhanden/g, ''))}</span>`;
  }
  return esc(text);
}
function formatDecayModeCode(code) {
  const c = String(code || '').trim();
  const labels = {
    'S': 'stabil',
    'B-': 'β−',
    'B+': 'β+',
    'EC': 'Elektroneneinfang',
    'EC+B+': 'Elektroneneinfang / β+',
    'A': 'α',
    'N': 'Neutronenemission',
    '2N': '2 Neutronen',
    'P': 'Protonenemission',
    '2P': '2 Protonen',
    'B-N': 'β− + Neutron',
    'B-2N': 'β− + 2 Neutronen',
    'B+P': 'β+ + Proton',
    '2B-': '2β−',
    '2EC': '2 Elektroneneinfänge',
    '2B+': '2β+',
    'SF': 'Spontanspaltung'
  };
  return labels[c] || c;
}
function formatDecayModes(row) {
  if (isStableNuclide(row)) return 'stabil';
  const wikiDecay = pickNuclide(row, ['wikipedia_decay','decay_modes_text','wiki_decay']);
  if (wikiDecay) return wikiDecay;
  const items = [];
  for (let i = 1; i <= 3; i++) {
    const decay = pickNuclide(row, [`decay_${i}`, `decay${i}`]);
    const pct = pickNuclide(row, [`decay_${i}_`, `decay_${i}_percent`, `decay_${i}_pct`, `branching_${i}`]);
    if (decay) items.push(pct ? `${formatDecayModeCode(decay)} (${pct} %)` : formatDecayModeCode(decay));
  }
  if (!items.length) {
    const decay = pickNuclide(row, ['decay','decay_mode','mode']);
    if (decay) items.push(formatDecayModeCode(decay));
  }
  return items.join(', ') || 'nicht angegeben';
}
function nuclideDisplayName(row, element) {
  const explicit = pickNuclide(row, ['nuclide','label','isotope']);
  if (explicit) return `<span class="nuclide-name">${esc(explicit)}</span>`;
  const a = rowA(row, element);
  const symbol = rowSymbol(row) || (element ? element.symbol : '');
  const isomer = rowIsomer(row);
  return a ? `<span class="nuclide-name"><sup>${esc(a + isomer)}</sup>${esc(symbol)}</span>` : `<span class="nuclide-name">${esc(symbol || 'Nuklid')}</span>`;
}
function sortNuclidesForDisplay(rows, element) {
  const sorted = [...rows];
  if (nuclideSortMode === 'neutron') {
    return sorted.sort((a, b) => {
      const na = rowN(a), nb = rowN(b);
      if (na !== null && nb !== null && na !== nb) return na - nb;
      const ia = rowIsomer(a) ? 1 : 0, ib = rowIsomer(b) ? 1 : 0;
      if (ia !== ib) return ia - ib;
      if (rowIsomer(a) !== rowIsomer(b)) return rowIsomer(a).localeCompare(rowIsomer(b), 'de');
      if (na === null && nb !== null) return 1;
      if (na !== null && nb === null) return -1;
      return (rowA(a, element) ?? 9999) - (rowA(b, element) ?? 9999);
    });
  }
  const order = new Map(nuclideHalfLifeClasses.map((c, i) => [c.key, i]));
  return sorted.sort((a, b) => {
    const ca = classifyNuclideHalfLife(a), cb = classifyNuclideHalfLife(b);
    const classDiff = (order.get(ca.key) ?? 99) - (order.get(cb.key) ?? 99);
    if (classDiff) return classDiff;
    const sa = rowHalfLifeSeconds(a), sb = rowHalfLifeSeconds(b);
    if (sa !== null && sb !== null && sb !== sa) return sb - sa;
    const aDiff = (rowA(a, element) ?? 9999) - (rowA(b, element) ?? 9999);
    if (aDiff) return aDiff;
    return rowIsomer(a).localeCompare(rowIsomer(b), 'de');
  });
}
function setNuclideSortMode(value) {
  nuclideSortMode = value === 'halfLife' ? 'halfLife' : 'neutron';
  if (selected) updateDetail(selected);
}
function buildNuclideMap(rows) {
  const map = new Map();
  for (const row of rows) {
    const symbol = rowSymbol(row);
    if (!symbol || !bySymbol.has(symbol)) continue;
    if (!map.has(symbol)) map.set(symbol, []);
    map.get(symbol).push(row);
  }
  return map;
}
function loadNuclideData(force=false) {
  if (nuclideLoadPromise && !force) return nuclideLoadPromise;
  nuclideLoadState = 'loading';
  nuclideLoadError = '';
  try {
    nuclideRowsBySymbol = buildNuclideMap(expandEmbeddedNuclideRows());
    nuclideLoadState = 'ready';
    nuclideLoadPromise = Promise.resolve();
  } catch (error) {
    nuclideLoadState = 'error';
    nuclideLoadError = error && error.message ? error.message : String(error);
    nuclideLoadPromise = Promise.reject(error);
  }
  if (selected) setTimeout(() => updateDetail(selected), 0);
  return nuclideLoadPromise;
}
function retryNuclideLoad() {
  nuclideLoadPromise = null;
  loadNuclideData(true);
}
function renderNuclideLegend() {
  const items = nuclideHalfLifeClasses.map(cls => `<div class="nuclide-legend-item"><span class="nuclide-swatch nuclide-badge ${esc(cls.css)}"></span><span>${esc(cls.label)}</span></div>`).join('');
  return `<details><summary>Halbwertszeit-Legende</summary><div class="nuclide-legend">${items}</div></details>`;
}
function renderNuclideSortToolbar() {
  return `<div class="nuclide-toolbar"><label>Sortierung <select id="nuclideSortSelect" onchange="setNuclideSortMode(this.value)"><option value="neutron" ${nuclideSortMode === 'neutron' ? 'selected' : ''}>Neutronenzahl</option><option value="halfLife" ${nuclideSortMode === 'halfLife' ? 'selected' : ''}>Halbwertszeit / Status</option></select></label></div>`;
}
function renderNuclideRows(e) {
  const rows = sortNuclidesForDisplay(nuclideRowsBySymbol.get(e.symbol) || [], e);
  if (!rows.length) return '<div class="nuclide-load-state">Für dieses Element wurden keine Nuklide oder Isomere im eingebetteten Datensatz gefunden.</div>';
  return `${renderNuclideSortToolbar()}<div class="nuclide-table-wrap"><table class="nuclide-table">
    <thead><tr><th>Nuklid</th><th>N</th><th>Halbwertszeit</th><th>Status</th><th>Zerfall</th></tr></thead>
    <tbody>${rows.map(row => {
      const cls = classifyNuclideHalfLife(row);
      const n = rowN(row);
      return `<tr><td>${nuclideDisplayName(row, e)}</td><td>${n === null ? 'nicht angegeben' : esc(n)}</td><td>${formatNuclideHalfLifeHtml(row)}</td><td class="nuclide-state-cell"><span class="nuclide-badge ${esc(cls.css)}">${esc(cls.label)}</span></td><td>${esc(formatDecayModes(row))}</td></tr>`;
    }).join('')}</tbody>
  </table></div>`;
}
function renderNuclideSection(e) {
  if (!e.official) {
    return `<div class="detail-section"><h3>Nuklide</h3><div class="nuclide-load-state">Für theoretische Platzhalterelemente werden keine Nuklide angezeigt.</div></div>`;
  }
  if (nuclideLoadState === 'idle') loadNuclideData();
  const wikiUrl = isotopeListPageUrlForElement(e);
  const source = `<div class="smallNote">Quelle: eingebetteter Offline-Datensatz auf Grundlage der IAEA/Rdatasets-Nuklidstruktur; ergänzt durch lokal eingebettete Werte aus Wikipedia-Isotopenlisten, soweit vorhanden. Ergänzende Nachschlagequelle für dieses Element: <a href="${esc(wikiUrl)}" target="_blank" rel="noopener">Wikipedia-Isotopenliste für den passenden Ordnungszahlbereich</a>. API-Dokumentation: <a href="${esc(nuclideApiGuideUrl)}" target="_blank" rel="noopener">IAEA LiveChart Data Download API</a>. Angezeigt werden Grundzustände und ergänzte metastabile Isomere.</div>`;
  if (nuclideLoadState === 'error') {
    return `<div class="detail-section"><h3>Nuklide</h3><div class="nuclide-load-state">Nukliddaten konnten nicht aus dem eingebetteten Datensatz geladen werden: ${esc(nuclideLoadError)}</div>${renderNuclideLegend()}${source}</div>`;
  }
  const rows = nuclideRowsBySymbol.get(e.symbol) || [];
  const sortLabel = nuclideSortMode === 'halfLife' ? 'Halbwertszeit / Status' : 'Neutronenzahl';
  const countNote = `<div class="smallNote">${esc(rows.length)} Nuklid${rows.length === 1 ? '' : 'e'} oder Isomer${rows.length === 1 ? '' : 'e'} für ${esc(e.symbol)} im eingebetteten Datensatz. Sortierung: ${esc(sortLabel)}.</div>`;
  return `<div class="detail-section"><h3>Nuklide</h3>${countNote}${renderNuclideRows(e)}${renderNuclideLegend()}${source}</div>`;
}

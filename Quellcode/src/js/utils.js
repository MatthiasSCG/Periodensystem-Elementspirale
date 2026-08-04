// ===== utils.js - Kleine wiederverwendbare Helfer =====
function periodDescription(period) {
  const p = Number(period);
  if (p === 8) return 'Periode 8 ist hier als theoretische Erweiterung dargestellt. Sie ist nicht Teil des offiziell bestätigten Periodensystems.';
  return `Periode ${p}: Elemente derselben Periode liegen auf derselben Spiralebene und besitzen dieselbe Hauptschale als äußerste besetzte Schale.`;
}
function optionValue(id) { return document.getElementById(id)?.value || ''; }
function optionText(id) {
  const el = document.getElementById(id);
  return el && el.selectedOptions && el.selectedOptions[0] ? el.selectedOptions[0].textContent : '';
}
function setSelectByLooseValue(id, raw) {
  if (raw === null || raw === undefined || raw === '') return;
  const select = document.getElementById(id);
  if (!select) return;
  const wanted = norm(String(raw).replace(/-block$/i, ''));
  for (const opt of select.options) {
    const valueNorm = norm(String(opt.value).replace(/-block$/i, ''));
    const textNorm = norm(String(opt.textContent).replace(/-block$/i, ''));
    if (valueNorm === wanted || textNorm === wanted) {
      select.value = opt.value;
      return;
    }
  }
}
function boolParam(value, defaultValue=true) {
  if (value === null || value === undefined) return defaultValue;
  return !['0','false','nein','no','aus'].includes(norm(value));
}
function elementFromParam(value) {
  if (!value) return null;
  const raw = String(value).trim();
  if (/^\d+$/.test(raw)) return byNumber.get(Number(raw)) || null;
  const symbolHit = bySymbol.get(raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase());
  if (symbolHit) return symbolHit;
  const n = norm(raw);
  return elements.find(e => norm(e.name) === n || norm(e.symbol) === n) || null;
}
function norm(value) {
  return String(value ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}
function ns(tag) { return document.createElementNS('http://www.w3.org/2000/svg', tag); }
function cleanLabel(node) { return node.textContent.replace(/\s+/g, ' ').trim(); }
function esc(value) {
  return String(value ?? '').replace(/[&<>'"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[ch]));
}
function displayValue(value) {
  if (value === null || value === undefined || String(value).trim() === '') return 'nicht angegeben';
  return esc(value);
}
function hasDetailValue(value) {
  return !(value === null || value === undefined || String(value).trim() === '');
}
function parseMetricNumber(value) {
  if (!hasDetailValue(value)) return null;
  const normalized = String(value).replace(/−/g, '-').replace(/,/g, '.');
  const match = normalized.match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/i);
  if (!match) return null;
  const number = Number(match[0]);
  return Number.isFinite(number) ? number : null;
}
function formatMetricNumber(value) {
  if (value === null || value === undefined || !Number.isFinite(value)) return 'nicht angegeben';
  if (Math.abs(value) >= 1000) return Math.round(value).toLocaleString('de-CH');
  if (Math.abs(value) >= 100) return Number(value.toFixed(1)).toLocaleString('de-CH');
  if (Math.abs(value) >= 10) return Number(value.toFixed(2)).toLocaleString('de-CH');
  if (Math.abs(value) >= 1) return Number(value.toFixed(3)).toLocaleString('de-CH');
  return Number(value.toPrecision(3)).toLocaleString('de-CH');
}
function storageAvailable() {
  try { return typeof localStorage !== 'undefined'; } catch { return false; }
}
function loadFavorites() {
  favoriteSymbols.clear();
  if (!storageAvailable()) return;
  try {
    const raw = JSON.parse(localStorage.getItem(storageKeyFavorites) || '[]');
    for (const symbol of raw) if (bySymbol.has(symbol)) favoriteSymbols.add(symbol);
  } catch { /* Merkliste bleibt leer, wenn gespeicherte Daten defekt sind. */ }
}
function saveFavorites() {
  if (!storageAvailable()) return;
  try { localStorage.setItem(storageKeyFavorites, JSON.stringify([...favoriteSymbols])); } catch { /* Weiter nutzbar ohne Speicherung. */ }
}
function getStateKey(e) {
  const d = elementDetails[e.symbol] || {};
  const state = norm(d.standardState || '');
  if (state.includes('gas')) return 'gas';
  if (state.includes('flussig') || state.includes('fluessig')) return 'fluessig';
  if (state.includes('fest')) return 'fest';
  return 'unbekannt';
}
function getMetalKey(e) {
  if (!e.official || e.category === 'Theoretisch') return 'theoretisch';
  if (e.category === 'Halbmetall') return 'halbmetall';
  if (['Nichtmetall','Halogen','Edelgas'].includes(e.category)) return 'nichtmetall';
  if (['Alkalimetall','Erdalkalimetall','Übergangsmetall','Post-Übergangsmetall','Lanthanoid','Actinoid'].includes(e.category)) return 'metall';
  return 'unbekannt';
}

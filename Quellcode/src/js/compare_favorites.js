// ===== compare_favorites.js - Vergleichsmodus, Merkliste, Marker-Klassen =====
function renderComparePanel() {
  const target = document.getElementById('compareContent');
  if (!target) return;
  const selectedItems = [...comparisonSymbols].map(symbol => bySymbol.get(symbol)).filter(Boolean).sort((a,b) => a.number - b.number);
  if (!selectedItems.length) {
    target.innerHTML = '<div class="note">Keine Elemente im Vergleich. Vergleichsmodus einschalten und Elemente anklicken oder im Detailbereich „Zum Vergleich“ nutzen.</div>';
    return;
  }
  target.innerHTML = `
    <div class="note">${selectedItems.length} Element${selectedItems.length === 1 ? '' : 'e'} im Vergleich.</div>
    <div class="compare-table-wrap"><table class="compare-table">
      <thead><tr><th>Element</th><th>Periode</th><th>Gruppe</th><th>Block</th><th>Kategorie</th><th>Atommasse</th><th>Elektroneg.</th><th>Dichte</th><th>Schmelzpunkt</th><th>Siedepunkt</th><th>Oxidationszahlen</th><th></th></tr></thead>
      <tbody>
        ${selectedItems.map(e => {
          const d = elementDetails[e.symbol] || {};
          return `<tr><td>${esc(e.symbol)} <span class="muted">${esc(e.name)}</span></td><td>${esc(e.period)}</td><td>${esc(e.group || '–')}</td><td>${esc(e.block)}</td><td>${esc(e.category)}</td><td>${formatShortValue(d.atomicMass)}</td><td>${formatShortValue(d.electronegativityPauling)}</td><td>${formatShortValue(d.density)}</td><td>${formatShortValue(d.meltingPoint)}</td><td>${formatShortValue(d.boilingPoint)}</td><td>${formatShortValue(d.oxidationStates)}</td><td><button class="mini-button" data-compare-remove="${esc(e.symbol)}">Entfernen</button></td></tr>`;
        }).join('')}
      </tbody>
    </table></div>
    <div class="panel-actions"><button id="clearCompare" class="mini-button">Vergleich leeren</button></div>`;
  target.querySelectorAll('[data-compare-remove]').forEach(btn => btn.addEventListener('click', () => {
    comparisonSymbols.delete(btn.dataset.compareRemove);
    updateMarkerClasses();
    renderComparePanel();
    updateDetail(selected);
    updateUrlFromState();
  }));
  target.querySelector('#clearCompare')?.addEventListener('click', () => {
    comparisonSymbols.clear();
    updateMarkerClasses();
    renderComparePanel();
    updateDetail(selected);
    updateUrlFromState();
  });
}
function renderFavoritesPanel() {
  const target = document.getElementById('favoritesContent');
  if (!target) return;
  const favs = [...favoriteSymbols].map(symbol => bySymbol.get(symbol)).filter(Boolean).sort((a,b) => a.number - b.number);
  if (!favs.length) {
    target.innerHTML = '<div class="note">Keine Elemente gemerkt.</div>';
    return;
  }
  target.innerHTML = `
    ${favs.map(e => `<div class="list-row"><div class="list-main"><strong>${esc(e.symbol)}</strong><span>${esc(e.name)} · ${esc(e.number)}</span></div><button class="mini-button" data-favorite-open="${esc(e.symbol)}">Anzeigen</button><button class="mini-button" data-favorite-remove="${esc(e.symbol)}">Entfernen</button></div>`).join('')}
    <div class="panel-actions"><button id="clearFavorites" class="mini-button">Merkliste leeren</button></div>`;
  target.querySelectorAll('[data-favorite-open]').forEach(btn => btn.addEventListener('click', () => {
    const e = bySymbol.get(btn.dataset.favoriteOpen);
    if (e) { userSelectedElement = true; selectElement(e); switchAsideTab('element'); updateUrlFromState(); }
  }));
  target.querySelectorAll('[data-favorite-remove]').forEach(btn => btn.addEventListener('click', () => {
    favoriteSymbols.delete(btn.dataset.favoriteRemove);
    saveFavorites();
    updateMarkerClasses();
    renderFavoritesPanel();
    updateDetail(selected);
  }));
  target.querySelector('#clearFavorites')?.addEventListener('click', () => {
    favoriteSymbols.clear();
    saveFavorites();
    updateMarkerClasses();
    renderFavoritesPanel();
    updateDetail(selected);
  });
}
function toggleFavorite(symbol) {
  if (!bySymbol.has(symbol)) return;
  if (favoriteSymbols.has(symbol)) favoriteSymbols.delete(symbol);
  else favoriteSymbols.add(symbol);
  saveFavorites();
  updateMarkerClasses();
  renderFavoritesPanel();
  updateDetail(selected);
}
function toggleComparison(symbol) {
  if (!bySymbol.has(symbol)) return;
  if (comparisonSymbols.has(symbol)) comparisonSymbols.delete(symbol);
  else comparisonSymbols.add(symbol);
  updateMarkerClasses();
  renderComparePanel();
  updateDetail(selected);
  updateUrlFromState();
}
function updateMarkerClasses() {
  for (const e of elements) {
    const text = nodeBySymbol.get(e.symbol);
    const hit = hitBySymbol.get(e.symbol);
    const numberLabel = numberBySymbol.get(e.symbol);
    const bg = colorBgBySymbol.get(e.symbol);
    const fav = favoriteSymbols.has(e.symbol);
    const comp = comparisonSymbols.has(e.symbol);
    if (text) { text.classList.toggle('favorite', fav); text.classList.toggle('compared', comp); }
    if (numberLabel) { numberLabel.classList.toggle('favorite', fav); numberLabel.classList.toggle('compared', comp); }
    if (hit) { hit.classList.toggle('favorite', fav); hit.classList.toggle('compared', comp); }
    if (bg) { bg.classList.toggle('favorite', fav); bg.classList.toggle('compared', comp); }
  }
}

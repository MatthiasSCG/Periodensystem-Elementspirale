// ===== export.js - SVG-/PNG-Export, Druck, Hilfe, Vollbild =====
function printView() {
  applyFilters(false);
  resetView();
  window.print();
}
function exportFileName(extension) {
  const selectedPart = selected ? '_' + selected.symbol : '';
  const date = new Date().toISOString().slice(0, 10);
  return `elementspirale${selectedPart}_${date}.${extension}`;
}
function activeFilterSummaryText() {
  const parts = [];
  const search = document.getElementById('search')?.value.trim();
  const cat = optionText('categoryFilter');
  const per = optionText('periodFilter');
  const grp = optionText('groupFilter');
  const block = optionText('blockFilter');
  const logic = optionValue('filterMode') === 'or' ? 'ODER' : 'UND';
  const color = optionText('colorMode') || 'Original';
  if (search) parts.push(`Suche=${search}`);
  if (optionValue('categoryFilter')) parts.push(`Kategorie=${cat}`);
  if (optionValue('periodFilter')) parts.push(`Periode=${per}`);
  if (optionValue('groupFilter')) parts.push(`Gruppe=${grp}`);
  if (optionValue('blockFilter')) parts.push(`Block=${block}`);
  if (activeQuickFilters.size) parts.push(`Schnellfilter=${[...activeQuickFilters].map(k => quickFilterLabels[k] || k).join(', ')}`);
  parts.push(`Filterlogik=${logic}`);
  parts.push(`Farbmodus=${color.replace(/^Farbmodus:\s*/i, '')}`);
  if (!document.getElementById('showTheoretical')?.checked) parts.push('theoretische Elemente=ausgeblendet');
  if (!document.getElementById('showNumbers')?.checked) parts.push('Ordnungszahlen=ausgeblendet');
  const visibleCount = visibleElements().length;
  parts.push(`sichtbare Elemente=${visibleCount}`);
  return parts.join('; ');
}
function exportSvgCss() {
  return `
    text.element-label { font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    text.element-label.filtered, text.atomic-number.filtered, .element-hit.filtered, .element-color-bg.filtered { opacity: 0 !important; pointer-events: none !important; }
    text.element-label.related { fill: #2563eb !important; font-weight: 700; opacity: 1; }
    text.element-label.selected { fill: #dc2626 !important; font-weight: 800; opacity: 1; }
    text.element-label.favorite:not(.selected):not(.related) { font-weight: 800; }
    text.element-label.compared:not(.selected):not(.related) { font-weight: 900; }
    text.atomic-number { font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; font-size: 4.8px; font-weight: 700; fill: #111827; pointer-events: none; paint-order: stroke; stroke: rgba(255,255,255,.92); stroke-width: .9px; stroke-linejoin: round; }
    text.atomic-number.related { fill: #2563eb !important; opacity: 1; }
    text.atomic-number.selected { fill: #dc2626 !important; opacity: 1; }
    text.atomic-number.favorite:not(.selected):not(.related) { fill: #92400e !important; }
    text.atomic-number.compared:not(.selected):not(.related) { fill: #5b21b6 !important; }
    .numbers-hidden text.atomic-number { display: none; }
    .element-hit { fill: rgba(255,255,255,.001); stroke: transparent; stroke-width: 1.2; }
    .element-hit.related { fill: rgba(37,99,235,.10); stroke: rgba(37,99,235,.85); }
    .element-hit.selected { fill: rgba(220,38,38,.16); stroke: rgba(220,38,38,.95); stroke-width: 2.1; }
    .element-hit.favorite { stroke: rgba(245,158,11,.95); stroke-width: 2; stroke-dasharray: 2.2 1.4; }
    .element-hit.compared { stroke: rgba(124,58,237,.98); stroke-width: 2.3; }
    #elementColorLayer { pointer-events: none; }
    #elementColorLayer .element-color-bg { stroke: rgba(15,23,42,.42); stroke-width: .45; opacity: .86; }
    #groupLabelsOverlay { pointer-events: none; }
    #groupLabelsOverlay text { font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; text-anchor: middle; dominant-baseline: central; fill: #000000; paint-order: stroke fill; stroke: rgba(255,255,255,.96); stroke-width: 2.8px; stroke-linejoin: round; }
    #groupLabelsOverlay .group-number { font-size: 17px; font-weight: 900; }
    #groupLabelsOverlay .group-name { font-size: 7.4px; font-weight: 800; }
  `;
}
function buildExportSvgString() {
  applyFilters(false);
  applyColorMode();
  const clone = svg.cloneNode(true);
  clone.classList.remove('dragging');
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  const exportViewBox = viewBox || initialViewBox || {x: 40, y: 0, w: 655, h: 535};
  clone.setAttribute('viewBox', `${exportViewBox.x} ${exportViewBox.y} ${exportViewBox.w} ${exportViewBox.h}`);
  const exportWidth = 2600;
  const exportHeight = Math.round(exportWidth * exportViewBox.h / exportViewBox.w);
  clone.setAttribute('width', String(exportWidth));
  clone.setAttribute('height', String(exportHeight));
  clone.setAttribute('role', 'img');
  clone.removeAttribute('tabindex');
  clone.querySelectorAll('[tabindex]').forEach(node => node.removeAttribute('tabindex'));
  clone.querySelectorAll('.hover').forEach(node => node.classList.remove('hover'));
  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  style.textContent = exportSvgCss();
  clone.insertBefore(style, clone.firstChild);
  const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
  title.textContent = 'Periodisches System der Elemente: Interaktive Elementspirale';
  clone.insertBefore(title, clone.firstChild);
  const desc = document.createElementNS('http://www.w3.org/2000/svg', 'desc');
  desc.textContent = `Export aus der interaktiven Elementspirale. ${activeFilterSummaryText()}`;
  clone.insertBefore(desc, title.nextSibling);
  return new XMLSerializer().serializeToString(clone);
}
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}
function exportAsSvg() {
  const svgText = buildExportSvgString();
  const blob = new Blob([svgText], {type: 'image/svg+xml;charset=utf-8'});
  downloadBlob(blob, exportFileName('svg'));
}
function exportAsPng() {
  const svgText = buildExportSvgString();
  const svgBlob = new Blob([svgText], {type: 'image/svg+xml;charset=utf-8'});
  const url = URL.createObjectURL(svgBlob);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || 2600;
    canvas.height = img.naturalHeight || Math.round(canvas.width * ((viewBox || initialViewBox).h / (viewBox || initialViewBox).w));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    canvas.toBlob(blob => {
      if (blob) downloadBlob(blob, exportFileName('png'));
    }, 'image/png');
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    alert('PNG-Export konnte nicht erzeugt werden. SVG-Export verwenden.');
  };
  img.src = url;
}
function openHelpDialog() {
  const dialog = document.getElementById('helpDialog');
  if (!dialog) return;
  if (typeof dialog.showModal === 'function') {
    if (!dialog.open) dialog.showModal();
  } else {
    dialog.setAttribute('open', '');
  }
}
function closeHelpDialog() {
  const dialog = document.getElementById('helpDialog');
  if (!dialog) return;
  if (typeof dialog.close === 'function' && dialog.open) dialog.close();
  else dialog.removeAttribute('open');
}
function updateFullscreenButton() {
  const btn = document.getElementById('fullscreenToggle');
  if (!btn) return;
  btn.textContent = document.fullscreenElement ? 'Vollbild beenden' : 'Vollbild';
}
function toggleFullscreen() {
  const target = document.querySelector('.stage');
  if (!target) return;
  if (document.fullscreenElement) {
    document.exitFullscreen?.();
  } else {
    target.requestFullscreen?.();
  }
}

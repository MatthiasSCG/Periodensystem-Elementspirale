// ===== interaction.js - Auswahl, Klick, Pan/Zoom, Tastatur =====
function showTooltip(e, ev) {
  const d = elementDetails[e.symbol] || {};
  const rows = [
    ['Ordnungszahl', e.number],
    ['Periode',      e.period],
    ['Gruppe',       e.group || '–'],
    ['Block',        e.block],
    ['Kategorie',    e.category],
    ['Atommasse',    d.atomicMass || '–'],
  ];
  const grid = rows.map(([label, value]) =>
    `<div>${esc(label)}</div><div>${esc(value)}</div>`).join('');
  tooltip.innerHTML = `<strong>${esc(e.symbol)} · ${esc(e.name)}</strong>` +
    `<div class="tooltip-grid">${grid}</div>`;
  tooltip.style.display = 'block';
  const frame = document.getElementById('svgFrame').getBoundingClientRect();
  tooltip.style.left = Math.min(ev.clientX - frame.left + 14, frame.width - 225) + 'px';
  tooltip.style.top  = Math.min(ev.clientY - frame.top + 14, frame.height - 175) + 'px';
}
function hideTooltip() { tooltip.style.display = 'none'; }
function stopElementDrag(ev) {
  drag = null;
  dragMoved = false;
  svg?.classList.remove('dragging');
  ev.stopPropagation();
}
function elementFromTarget(target) {
  const node = target?.closest?.('[data-symbol]');
  return node ? bySymbol.get(node.dataset.symbol) : null;
}
function selectFromClick(ev) {
  if (dragMoved) return;
  const element = elementFromTarget(ev.target);
  if (!element) return;
  ev.preventDefault();
  ev.stopPropagation();
  userSelectedElement = true;
  selectElement(element);
  switchAsideTab('element');
  if (document.getElementById('compareMode')?.checked) toggleComparison(element.symbol);
  updateUrlFromState();
}
function bindElementInteraction(node, e) {
  node.dataset.symbol = e.symbol;
  node.addEventListener('pointerdown', stopElementDrag);
  node.addEventListener('click', selectFromClick);
  node.addEventListener('dblclick', ev => { ev.preventDefault(); ev.stopPropagation(); openWiki(e); });
  node.addEventListener('mouseenter', ev => showTooltip(e, ev));
  node.addEventListener('mousemove', ev => showTooltip(e, ev));
  node.addEventListener('mouseleave', hideTooltip);
}
function selectElement(e) {
  if (!e) return;
  selected = e;
  updateDetail(e);
  for (const item of elements) {
    const text = nodeBySymbol.get(item.symbol);
    const hit = hitBySymbol.get(item.symbol);
    const numberLabel = numberBySymbol.get(item.symbol);
    const bg = colorBgBySymbol.get(item.symbol);
    if (!text) continue;
    const isSelected = item.symbol === e.symbol;
    const samePeriod = item.period === e.period;
    const sameGroup = e.group && item.group === e.group;
    const isRelated = !isSelected && (samePeriod || sameGroup);
    text.classList.toggle('selected', isSelected);
    text.classList.toggle('related', isRelated);
    if (numberLabel) {
      numberLabel.classList.toggle('selected', isSelected);
      numberLabel.classList.toggle('related', isRelated);
    }
    if (hit) {
      hit.classList.toggle('selected', isSelected);
      hit.classList.toggle('related', isRelated);
    }
    if (bg) {
      bg.classList.toggle('selected', isSelected);
      bg.classList.toggle('related', isRelated);
    }
  }
  applyFilters(false);
  updateMarkerClasses();
  applyColorMode();
}
function openWiki(e) {
  if (!e.official) return;
  window.open('https://de.wikipedia.org/wiki/' + encodeURIComponent(e.name), '_blank', 'noopener');
}
function setViewBox() { svg.setAttribute('viewBox', `${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`); }
function clientToSvg(ev) {
  const pt = svg.createSVGPoint();
  pt.x = ev.clientX; pt.y = ev.clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
}
function setupPanZoom() {
  svg.addEventListener('wheel', ev => {
    ev.preventDefault();
    const p = clientToSvg(ev);
    const factor = ev.deltaY > 0 ? 1.12 : 0.89;
    const nw = viewBox.w * factor;
    const nh = viewBox.h * factor;
    viewBox.x = p.x - (p.x - viewBox.x) * factor;
    viewBox.y = p.y - (p.y - viewBox.y) * factor;
    viewBox.w = nw; viewBox.h = nh;
    setViewBox();
  }, {passive:false});
  svg.addEventListener('pointerdown', ev => {
    if (ev.button !== 0) return;
    svg.setPointerCapture(ev.pointerId);
    const p = clientToSvg(ev);
    drag = {x:p.x, y:p.y};
    dragMoved = false;
    svg.classList.add('dragging');
  });
  svg.addEventListener('pointermove', ev => {
    if (!drag) return;
    const p = clientToSvg(ev);
    const dx = p.x - drag.x;
    const dy = p.y - drag.y;
    if (Math.hypot(dx, dy) > 0.35) dragMoved = true;
    viewBox.x -= dx;
    viewBox.y -= dy;
    setViewBox();
  });
  svg.addEventListener('pointerup', ev => { drag = null; svg.classList.remove('dragging'); });
  svg.addEventListener('pointercancel', ev => { drag = null; svg.classList.remove('dragging'); });
}
function toggleNumbers() {
  const show = document.getElementById('showNumbers').checked;
  svg.classList.toggle('numbers-hidden', !show);
}
function isTypingTarget(target) {
  const tag = target?.tagName?.toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable;
}
function zoomAtCenter(factor) {
  if (!viewBox || !svg) return;
  const p = {x: viewBox.x + viewBox.w / 2, y: viewBox.y + viewBox.h / 2};
  viewBox.x = p.x - (p.x - viewBox.x) * factor;
  viewBox.y = p.y - (p.y - viewBox.y) * factor;
  viewBox.w *= factor;
  viewBox.h *= factor;
  setViewBox();
}
function visibleElements() {
  return elements
    .filter(e => {
      const text = nodeBySymbol.get(e.symbol);
      return text && !text.classList.contains('filtered');
    })
    .sort((a, b) => a.number - b.number);
}
function selectAdjacentVisible(direction) {
  const list = visibleElements();
  if (!list.length) return;
  let idx = list.findIndex(e => selected && e.symbol === selected.symbol);
  if (idx < 0) idx = direction > 0 ? -1 : 0;
  const next = list[(idx + direction + list.length) % list.length];
  userSelectedElement = true;
  selectElement(next);
  switchAsideTab('element');
  updateUrlFromState();
}
function handleGlobalKeydown(ev) {
  if (ev.defaultPrevented || ev.ctrlKey || ev.metaKey || ev.altKey) return;
  const dialog = document.getElementById('helpDialog');
  const dialogOpen = !!dialog?.open;
  if (dialogOpen) {
    if (ev.key === 'Escape') { ev.preventDefault(); closeHelpDialog(); }
    return;
  }
  const typing = isTypingTarget(ev.target);
  if (typing && ev.key !== 'Escape') return;

  const key = ev.key.toLowerCase();
  if (ev.key === '/') {
    ev.preventDefault();
    const search = document.getElementById('search');
    search?.focus();
    search?.select?.();
    return;
  }
  if (ev.key === 'Escape') {
    ev.preventDefault();
    resetFilters();
    updateUrlFromState();
    return;
  }
  if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') {
    ev.preventDefault();
    selectAdjacentVisible(1);
    return;
  }
  if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') {
    ev.preventDefault();
    selectAdjacentVisible(-1);
    return;
  }
  if (ev.key === '+' || ev.key === '=') {
    ev.preventDefault();
    zoomAtCenter(0.89);
    return;
  }
  if (ev.key === '-') {
    ev.preventDefault();
    zoomAtCenter(1.12);
    return;
  }
  if (ev.key === '0') {
    ev.preventDefault();
    resetView();
    return;
  }
  if (key === 'f') {
    ev.preventDefault();
    toggleFullscreen();
    return;
  }
  if (key === 'p') {
    ev.preventDefault();
    printView();
    return;
  }
  if (key === 'e') {
    ev.preventDefault();
    if (ev.shiftKey) exportAsPng();
    else exportAsSvg();
    return;
  }
  if (key === 'h') {
    ev.preventDefault();
    openHelpDialog();
  }
}

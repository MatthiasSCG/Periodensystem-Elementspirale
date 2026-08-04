// ===== geometry.js - SVG-Geometrie und Hit-Layer =====
function createHitLayer() {
  const old = svg.querySelector('#interactionLayer');
  if (old) old.remove();
  hitBySymbol.clear();
  numberBySymbol.clear();
  // colorBgBySymbol bleibt leer — das frühere Color-Background ist jetzt durch
  // die per-Element-Cells aus spiral_zellen.svg ersetzt (cellBySymbol). Wir
  // legen die Map hier defensiv zurück, falls noch alter Code sie referenziert.
  colorBgBySymbol.clear();

  const layer = ns('g');
  layer.setAttribute('id', 'interactionLayer');
  svg.appendChild(layer);
  for (const [symbol, text] of nodeBySymbol.entries()) {
    const e = bySymbol.get(symbol);
    let box;
    try { box = text.getBBox(); } catch { continue; }
    const transform = text.getAttribute('transform');

    const centerX = box.x + box.width / 2;
    const centerY = box.y + box.height / 2;
    const radius = Math.max(9.5, box.width / 2 + 6, box.height / 2 + 4);

    const circle = ns('circle');
    circle.setAttribute('class', 'element-hit');
    circle.setAttribute('data-symbol', symbol);
    circle.setAttribute('cx', String(centerX));
    circle.setAttribute('cy', String(centerY));
    circle.setAttribute('r', String(radius));
    if (transform) circle.setAttribute('transform', transform);
    bindElementInteraction(circle, e);
    circle.addEventListener('mouseenter', () => circle.classList.add('hover'));
    circle.addEventListener('mouseleave', () => circle.classList.remove('hover'));
    hitBySymbol.set(symbol, circle);
    layer.appendChild(circle);

    const atomicNumber = ns('text');
    atomicNumber.setAttribute('class', 'atomic-number');
    atomicNumber.setAttribute('data-symbol', symbol);
    atomicNumber.setAttribute('text-anchor', 'middle');
    atomicNumber.setAttribute('x', String(centerX));
    atomicNumber.setAttribute('y', String(box.y - 1.6));
    if (transform) atomicNumber.setAttribute('transform', transform);
    atomicNumber.textContent = String(e.number);
    numberBySymbol.set(symbol, atomicNumber);
    layer.appendChild(atomicNumber);
  }
  updateMarkerClasses();
  applyColorMode();
}

const spiralGroupLabels = [
  // Zielkoordinaten aus der Nutzer-Hardcopy mit 18 roten Punkten.
  // Reihenfolge: Gruppe 1 oben in der Mitte, danach im Uhrzeigersinn bis Gruppe 18.
  // Koordinaten sind SVG-ViewBox-Koordinaten; die roten Punkte markieren die Mitte des gesamten Beschriftungsblocks.
  {n:1,  x:305.3, y:91.8,  lines:['Alkalimetalle']},
  {n:2,  x:370.3, y:115.4, lines:['Erdalkalimetalle']},
  {n:3,  x:468.5, y:143.4, lines:[]},
  {n:4,  x:581.2, y:273.4, lines:[]},
  {n:5,  x:601.7, y:282.1, lines:[]},
  {n:6,  x:625.9, y:297.2, lines:[]},
  {n:7,  x:617.2, y:358.8, lines:[]},
  {n:8,  x:581.7, y:452.7, lines:[]},
  {n:9,  x:511.1, y:507.9, lines:[]},
  {n:10, x:459.6, y:495.1, lines:[]},
  {n:11, x:419.1, y:479.9, lines:[]},
  {n:12, x:375.6, y:458.8, lines:[]},
  {n:13, x:337.3, y:454.7, lines:['Borgruppe']},
  {n:14, x:242.2, y:463.4, lines:['Kohlenstoffgruppe']},
  {n:15, x:134.3, y:414.0, lines:['Stickstoffgruppe']},
  {n:16, x:76.4,  y:326.3, lines:['Chalkogene']},
  {n:17, x:85.7,  y:213.7, lines:['Halogene']},
  {n:18, x:172.8, y:115.4, lines:['Edelgase']}
];
function createGroupLabelLayer() {
  svg.querySelectorAll('#groupLabelsOverlay').forEach(node => node.remove());
  const layer = ns('g');
  layer.setAttribute('id', 'groupLabelsOverlay');
  layer.setAttribute('aria-label', 'Gruppennummern 1 bis 18');
  for (const item of spiralGroupLabels) {
    const group = ns('g');
    group.setAttribute('class', 'group-label');
    group.setAttribute('id', `group-label-${item.n}`);
    group.setAttribute('transform', `translate(${item.x},${item.y})`);

    const text = ns('text');
    text.setAttribute('aria-hidden', 'true');

    const hasName = item.lines && item.lines.length > 0;

    const number = ns('tspan');
    number.setAttribute('class', 'group-number');
    number.setAttribute('x', '0');
    number.setAttribute('y', hasName ? '-5.2' : '0');
    number.textContent = String(item.n);
    text.appendChild(number);

    for (const line of item.lines) {
      const tspan = ns('tspan');
      tspan.setAttribute('class', 'group-name');
      tspan.setAttribute('x', '0');
      tspan.setAttribute('dy', '10.6');
      tspan.textContent = line;
      text.appendChild(tspan);
    }

    group.appendChild(text);
    layer.appendChild(group);
  }
  svg.appendChild(layer);
}
function prepareSvg() {
  svg = document.querySelector('#spiralContainer svg');
  tooltip = document.getElementById('tooltip');
  svg.removeAttribute('width');
  svg.removeAttribute('height');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  const vb = svg.getAttribute('viewBox').split(/\s+/).map(Number);
  // Erweitert, damit die neuen horizontalen Gruppenbeschriftungen an den Pfeilspitzen nicht abgeschnitten werden.
  initialViewBox = {x:40, y:0, w:655, h:535};
  viewBox = {...initialViewBox};
  for (const text of svg.querySelectorAll('text')) {
    const label = cleanLabel(text);
    const e = bySymbol.get(label);
    if (!e) continue;
    text.dataset.originalFill = text.getAttribute('fill') || '';
    text.classList.add('element-label');
    text.setAttribute('tabindex', '0');
    text.setAttribute('role', 'button');
    text.setAttribute('aria-label', `${e.name}, Ordnungszahl ${e.number}`);
    bindElementInteraction(text, e);
    text.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); selectElement(e); switchAsideTab('element'); } });
    nodeBySymbol.set(e.symbol, text);
  }
  // Cell-Pfade pro Element-Symbol einsammeln (von der per Build eingespiegelten spiral_zellen.svg)
  for (const cellPath of svg.querySelectorAll('.element-cell')) {
    const id = cellPath.getAttribute('id') || '';
    const sym = id.startsWith('cell-') ? id.slice(5) : id;
    if (bySymbol.has(sym)) {
      cellBySymbol.set(sym, cellPath);
    }
  }
  requestAnimationFrame(() => { createHitLayer(); createGroupLabelLayer(); selectElement(selected); });
}

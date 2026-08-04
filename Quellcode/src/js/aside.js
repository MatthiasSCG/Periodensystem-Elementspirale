// ===== aside.js - Tab-Umschaltung, Breite-Resize, Filter-Banner =====
const ASIDE_WIDTH_KEY = 'elementspirale.asideWidth';
const ASIDE_WIDTH_MIN = 320;

function switchAsideTab(name) {
  for (const btn of document.querySelectorAll('.aside-tab')) {
    const active = btn.dataset.tab === name;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  }
  for (const panel of document.querySelectorAll('.aside-tab-panel')) {
    panel.classList.toggle('active', panel.dataset.tab === name);
  }
}

function setupAsideTabs() {
  for (const btn of document.querySelectorAll('.aside-tab')) {
    btn.addEventListener('click', () => switchAsideTab(btn.dataset.tab));
  }
}

function setupAsideResize() {
  const aside = document.getElementById('aside');
  const handle = document.getElementById('asideResizer');
  const layout = document.querySelector('.layout');
  if (!aside || !handle || !layout) return;
  const stored = parseInt(localStorage.getItem(ASIDE_WIDTH_KEY) || '', 10);
  if (stored && stored >= ASIDE_WIDTH_MIN) {
    layout.style.setProperty('--aside-width', stored + 'px');
  }
  let dragging = false, startX = 0, startW = 0;
  handle.addEventListener('pointerdown', ev => {
    dragging = true;
    startX = ev.clientX;
    startW = aside.getBoundingClientRect().width;
    handle.classList.add('dragging');
    handle.setPointerCapture(ev.pointerId);
    document.body.style.cursor = 'col-resize';
    ev.preventDefault();
  });
  handle.addEventListener('pointermove', ev => {
    if (!dragging) return;
    const dx = ev.clientX - startX;
    const maxW = Math.floor(window.innerWidth * 0.6);
    let newW = startW - dx;
    if (newW < ASIDE_WIDTH_MIN) newW = ASIDE_WIDTH_MIN;
    if (newW > maxW) newW = maxW;
    layout.style.setProperty('--aside-width', newW + 'px');
  });
  function endDrag(ev) {
    if (!dragging) return;
    dragging = false;
    handle.classList.remove('dragging');
    try { handle.releasePointerCapture(ev.pointerId); } catch (_) {}
    document.body.style.cursor = '';
    const final = Math.round(aside.getBoundingClientRect().width);
    if (final >= ASIDE_WIDTH_MIN) localStorage.setItem(ASIDE_WIDTH_KEY, String(final));
  }
  handle.addEventListener('pointerup', endDrag);
  handle.addEventListener('pointercancel', endDrag);
}

function setupAsideFilterBanner() {
  const banner = document.getElementById('filterBanner');
  if (!banner) return;
  banner.addEventListener('click', () => {
    switchAsideTab('tools');
    const sec = document.getElementById('filterInfoSection');
    if (sec) {
      sec.open = true;
      sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
}

function updateFilterBanner(visibleCount, hasActiveFilters) {
  const banner = document.getElementById('filterBanner');
  if (!banner) return;
  if (!hasActiveFilters) {
    banner.hidden = true;
    return;
  }
  banner.hidden = false;
  banner.innerHTML = `<strong>Filter aktiv</strong> &middot; ${visibleCount} Elemente sichtbar &middot; <span style="text-decoration:underline">Details &rarr;</span>`;
}

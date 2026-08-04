// ===== init.js - Bootstrap (DOMContentLoaded) =====
document.addEventListener('DOMContentLoaded', () => {
  populateControls();
  loadFavorites();
  renderLegendAndExplanations();
  renderSourceDocumentationPanel();
  applyUrlParameters();
  syncQuickFilterButtons();
  renderLegendAndExplanations();
  renderSourceDocumentationPanel();
  renderComparePanel();
  renderFavoritesPanel();
  prepareSvg();
  setupPanZoom();
  setupAsideTabs();
  setupAsideResize();
  setupAsideFilterBanner();
  toggleNumbers();
  for (const id of ['search','categoryFilter','periodFilter','groupFilter','blockFilter','filterMode','showTheoretical']) {
    document.getElementById(id).addEventListener('input', onFilterControlChange);
    document.getElementById(id).addEventListener('change', onFilterControlChange);
  }
  document.getElementById('showNumbers').addEventListener('change', () => { toggleNumbers(); updateUrlFromState(); });
  document.getElementById('colorMode').addEventListener('change', onColorModeChange);
  document.getElementById('compareMode').addEventListener('change', () => updateUrlFromState());
  document.getElementById('resetFilters').addEventListener('click', () => { resetFilters(); updateUrlFromState(); });
  for (const btn of document.querySelectorAll('.quickfilter')) {
    btn.addEventListener('click', () => {
      const key = btn.dataset.qfKey;
      if (activeQuickFilters.has(key)) activeQuickFilters.delete(key);
      else activeQuickFilters.add(key);
      btn.classList.toggle('active', activeQuickFilters.has(key));
      applyFilters(true);
      updateUrlFromState();
    });
  }
  document.getElementById('printView').addEventListener('click', printView);
  document.getElementById('exportSvg').addEventListener('click', exportAsSvg);
  document.getElementById('exportPng').addEventListener('click', exportAsPng);
  document.getElementById('fullscreenToggle').addEventListener('click', toggleFullscreen);
  document.getElementById('helpButton').addEventListener('click', openHelpDialog);
  document.getElementById('closeHelp').addEventListener('click', closeHelpDialog);
  document.getElementById('helpDialog').addEventListener('click', ev => { if (ev.target === ev.currentTarget) closeHelpDialog(); });
  document.addEventListener('fullscreenchange', updateFullscreenButton);
  document.addEventListener('keydown', handleGlobalKeydown);
  updateFullscreenButton();
  document.getElementById('resetView').addEventListener('click', resetView);
});

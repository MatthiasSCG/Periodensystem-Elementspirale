// ===== data.js - Daten, Lookup-Maps, State-Variablen =====
const baseElements = /*<<INLINE:baseElements>>*/null;
const extraElements = /*<<INLINE:extraElements>>*/null;
const elements = [...baseElements, ...extraElements];
const elementDetails = /*<<INLINE:elementDetails>>*/null;
const categories = ['Nichtmetall','Edelgas','Alkalimetall','Erdalkalimetall','Übergangsmetall','Post-Übergangsmetall','Halbmetall','Halogen','Lanthanoid','Actinoid','Theoretisch'];
const bySymbol = new Map(elements.map(e => [e.symbol, e]));
const byNumber = new Map(elements.map(e => [e.number, e]));
const nodeBySymbol = new Map();
const hitBySymbol = new Map();
const numberBySymbol = new Map();
const colorBgBySymbol = new Map();
const cellBySymbol = new Map();
let selected = bySymbol.get('H');
let svg, tooltip, initialViewBox, viewBox;
let drag = null;
let dragMoved = false;
let suppressUrlSync = false;
let userSelectedElement = false;
const comparisonSymbols = new Set();
const favoriteSymbols = new Set();
const activeQuickFilters = new Set();
const storageKeyFavorites = 'elementspirale.favoriten.v1';
const nuclideApiGuideUrl = 'https://www-nds.iaea.org/relnsd/vcharthtml/api_v0_guide.html';
const wikipediaIsotopeIndexUrl = 'https://de.wikipedia.org/wiki/Liste_der_Isotope';
const wikipediaIsotopePageRanges = [
  {max:10, url:'https://de.wikipedia.org/wiki/Liste_der_Isotope/bis_Ordnungszahl_10'},
  {max:20, url:'https://de.wikipedia.org/wiki/Liste_der_Isotope/Ordnungszahl_11_bis_Ordnungszahl_20'},
  {max:30, url:'https://de.wikipedia.org/wiki/Liste_der_Isotope/Ordnungszahl_21_bis_Ordnungszahl_30'},
  {max:40, url:'https://de.wikipedia.org/wiki/Liste_der_Isotope/Ordnungszahl_31_bis_Ordnungszahl_40'},
  {max:50, url:'https://de.wikipedia.org/wiki/Liste_der_Isotope/Ordnungszahl_41_bis_Ordnungszahl_50'},
  {max:60, url:'https://de.wikipedia.org/wiki/Liste_der_Isotope/Ordnungszahl_51_bis_Ordnungszahl_60'},
  {max:70, url:'https://de.wikipedia.org/wiki/Liste_der_Isotope/Ordnungszahl_61_bis_Ordnungszahl_70'},
  {max:80, url:'https://de.wikipedia.org/wiki/Liste_der_Isotope/Ordnungszahl_71_bis_Ordnungszahl_80'},
  {max:90, url:'https://de.wikipedia.org/wiki/Liste_der_Isotope/Ordnungszahl_81_bis_Ordnungszahl_90'},
  {max:100, url:'https://de.wikipedia.org/wiki/Liste_der_Isotope/Ordnungszahl_91_bis_Ordnungszahl_100'},
  {max:Infinity, url:'https://de.wikipedia.org/wiki/Liste_der_Isotope/ab_Ordnungszahl_101'}
];
let nuclideLoadState = 'idle';
let nuclideLoadError = '';
let nuclideRowsBySymbol = new Map();
let nuclideLoadPromise = null;
let nuclideSortMode = 'neutron';
const embeddedNuclideRowsCompact = /*<<INLINE:embeddedNuclideRowsCompact>>*/null;
const wikipediaNuclideLicenseUrl = 'https://creativecommons.org/licenses/by-sa/4.0/';
const embeddedWikipediaNuclideSupplements = /*<<INLINE:embeddedWikipediaNuclideSupplements>>*/null;

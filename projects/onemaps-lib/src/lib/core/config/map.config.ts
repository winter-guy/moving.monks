export const MAP_URLS = {
  pmtiles: "https://pub-d1711e9183214f3082e53361214fddb3.r2.dev/basemap/city/durgapur.pmtiles",
  buildings: "https://pub-d1711e9183214f3082e53361214fddb3.r2.dev/buildings/city/durgapur.pmtiles",
  labels: "https://pub-d1711e9183214f3082e53361214fddb3.r2.dev/poi/city/durgapur.pmtiles"
};

export const LAYER_DEFAULTS = {
  buildings: "buildings",
  labels: "labels"
};

export const INITIAL_STATE = {
  center: [87.31857, 23.54025] as [number, number],
  zoom: 12.8,
  theme: 'light' as 'light' | 'dark',
  showBuildings: false,
  showPoi: true
};

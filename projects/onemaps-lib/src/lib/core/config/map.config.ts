export const MAP_URLS = {
  pmtiles: "https://pub-5b18755a9f3f4aed95e33810f414e0e5.r2.dev/_durgapur.pmtiles",
  buildings: "https://pub-5b18755a9f3f4aed95e33810f414e0e5.r2.dev/ms_google_osm_durgapur_buildings.pmtiles",
  labels: "https://pub-5b18755a9f3f4aed95e33810f414e0e5.r2.dev/osm/osm_durgapur.pmtiles"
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

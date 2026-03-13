import { Injectable } from '@angular/core';
import maplibregl, { Map, LayerSpecification, StyleSpecification } from 'maplibre-gl';
import { PMTiles, Protocol } from 'pmtiles';
import { layers, LIGHT, DARK } from '@protomaps/basemaps';
import { MAP_URLS, LAYER_DEFAULTS } from '../config/map.config';

type VectorLayerMeta = { id?: string };
type PMTilesMetadata = { vector_layers?: VectorLayerMeta[] };

@Injectable({
  providedIn: 'root'
})
export class MapService {
  private protocolAdded = false;
  private pmtiles: PMTiles;
  private buildingTiles: PMTiles;
  private labelTiles: PMTiles;

  private buildingLayerId = LAYER_DEFAULTS.buildings;
  private labelLayerId = LAYER_DEFAULTS.labels;

  constructor() {
    this.pmtiles = new PMTiles(MAP_URLS.pmtiles);
    this.buildingTiles = new PMTiles(MAP_URLS.buildings);
    this.labelTiles = new PMTiles(MAP_URLS.labels);
  }

  setupProtocol() {
    if (!this.protocolAdded) {
      const protocol = new Protocol();
      maplibregl.addProtocol("pmtiles", protocol.tile);

      protocol.add(this.pmtiles);
      protocol.add(this.buildingTiles);
      protocol.add(this.labelTiles);

      this.protocolAdded = true;
    }
  }

  async loadLayerIds() {
    const [buildingMeta, labelMeta] = await Promise.all([
      this.buildingTiles.getMetadata(),
      this.labelTiles.getMetadata(),
    ]);

    this.buildingLayerId = this.getFirstVectorLayerId(
      buildingMeta,
      LAYER_DEFAULTS.buildings
    );

    this.labelLayerId = this.getFirstVectorLayerId(
      labelMeta,
      LAYER_DEFAULTS.labels
    );
  }

  private getFirstVectorLayerId(metadata: unknown, fallbackId: string): string {
    const typedMeta = metadata as PMTilesMetadata;
    return typedMeta?.vector_layers?.[0]?.id ?? fallbackId;
  }

  getStyleConfig(theme: 'light' | 'dark', showBuildings: boolean, showPoi: boolean): StyleSpecification {
    const baseFlavor = theme === 'light' ? LIGHT : DARK;
    const baseLayers = layers("protomaps", baseFlavor, { lang: "en" });

    const buildingLayer: LayerSpecification = {
      id: "buildings",
      type: "fill",
      source: "buildings",
      "source-layer": this.buildingLayerId,
      minzoom: 14,
      layout: {
        visibility: showBuildings ? "visible" : "none",
      },
      paint: {
        "fill-color": theme === 'light' ? "#d9d9d9" : "#111",
        "fill-outline-color": theme === 'light' ? "#888" : "#2b2b2b",
        "fill-opacity": [
          "interpolate",
          ["exponential", 1.5],
          ["zoom"],
          14, 0,
          15, 1
        ]
      },
    };

    const labelLayer: LayerSpecification = {
      id: "poi-labels",
      type: "symbol",
      source: "labels",
      "source-layer": this.labelLayerId,
      minzoom: 14,
      layout: {
        visibility: showPoi ? "visible" : "none",
        "text-field": ["get", "name"],
        "text-font": ["Noto Sans Regular"],
        "text-size": [
          "interpolate",
          ["linear"],
          ["zoom"],
          15, 10,
          18, 14,
        ],
        "icon-image": [
          "case",
          ["has", "leisure"], "park",
          ["==", ["get", "amenity"], "restaurant"], "restaurant",
          ["==", ["get", "amenity"], "fast_food"], "fast_food",
          ["==", ["get", "amenity"], "school"], "school",
          ["==", ["get", "amenity"], "university"], "university",
          ["==", ["get", "amenity"], "hospital"], "building",
          ["==", ["get", "amenity"], "college"], "school",
          ["==", ["get", "amenity"], "clinic"], "building",
          ["==", ["get", "amenity"], "bank"], "building",
          ["==", ["get", "amenity"], "toilets"], "toilets",
          ["==", ["get", "shop"], "mall"], "supermarket",
          ["==", ["get", "shop"], "clothes"], "clothes",
          ["==", ["get", "shop"], "books"], "books",
          ["==", ["get", "shop"], "convenience"], "convenience",
          ["==", ["get", "shop"], "electronics"], "electronics",
          ["==", ["get", "shop"], "beauty"], "beauty",
          ["==", ["get", "office"], "insurance"], "post_office",
          ["==", ["get", "building"], "commercial"], "building",
          ["==", ["get", "leisure"], "fitness_centre"], "aerodrome",
          ["has", "amenity"], "cafe",
          ["has", "shop"], "supermarket",
          ["has", "tourism"], "attraction",
          ""
        ],
        "icon-size": 0.8,
        "icon-anchor": "bottom",
        "text-anchor": "top",
        "text-offset": [0, 0.2],
        "icon-allow-overlap": false,
      },
      paint: {
        "text-color": [
          "case",
          ["has", "leisure"], theme === 'light' ? "#1A6B3B" : (baseFlavor.pois?.green || "#20834D"),
          ["has", "shop"], theme === 'light' ? "#115F8C" : (baseFlavor.pois?.blue || "#1A8CBD"),
          ["has", "healthcare"], theme === 'light' ? "#C22047" : (baseFlavor.pois?.red || "#F2567A"),
          ["has", "tourism"], theme === 'light' ? "#C22792" : (baseFlavor.pois?.pink || "#EF56BA"),
          ["has", "amenity"], theme === 'light' ? "#A65403" : (baseFlavor.pois?.tangerine || "#CB6704"),
          theme === 'light' ? "#2c2c2c" : (baseFlavor.city_label || "#5c5c5c")
        ],
        // "text-halo-color": theme === 'light' ? "rgba(255, 255, 255, 0.95)" : (baseFlavor.earth || "#e2dfda"),
        // "text-halo-width": theme === 'light' ? 1.5 : 1.2,
      },
    };

    const finalLayers = baseLayers.filter(
      (l) => !["earth", "buildings", "pois", "places"].includes(l.id)
    );

    finalLayers.push(buildingLayer);
    finalLayers.push(labelLayer);

    return {
      version: 8,
      glyphs: "https://protomaps.github.io/basemaps-assets/fonts/{fontstack}/{range}.pbf",
      sprite: `https://protomaps.github.io/basemaps-assets/sprites/v4/${theme}`,
      sources: {
        protomaps: {
          type: "vector",
          url: `pmtiles://${MAP_URLS.pmtiles}`,
        },
        buildings: {
          type: "vector",
          url: `pmtiles://${MAP_URLS.buildings}`,
        },
        labels: {
          type: "vector",
          url: `pmtiles://${MAP_URLS.labels}`,
        },
      },
      layers: finalLayers as LayerSpecification[],
    };
  }
}

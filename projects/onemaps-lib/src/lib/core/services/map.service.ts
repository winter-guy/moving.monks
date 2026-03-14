import { Injectable } from '@angular/core';
import maplibregl, { Map, LayerSpecification, StyleSpecification } from 'maplibre-gl';
import { PMTiles, Protocol } from 'pmtiles';
import { layers, LIGHT, DARK } from '@protomaps/basemaps';
import { MAP_URLS, LAYER_DEFAULTS } from '../config/map.config';
import mapLayersConfig from '../config/map-layers.json';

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


  private getPoiStyleWrapper(theme: 'light' | 'dark', baseFlavor: any): any {
    const pois = baseFlavor.pois || {
      green: "#20834D",
      blue: "#1A8CBD",
      red: "#F2567A",
      pink: "#EF56BA",
      tangerine: "#ff7566",
      slategray: "#6A5B8F",
    };

    const colorExpr = [
      "case",
      ["has", "shop"], pois.blue,
      ["has", "tourism"], pois.blue,
      ["==", ["get", "office"], "government"], pois.blue,
      ["==", ["get", "office"], "insurance"], pois.blue,
      ["==", ["get", "building"], "commercial"], pois.blue,
      ["==", ["get", "building"], "apartments"], pois.blue,
      ["==", ["get", "amenity"], "hospital"], pois.red,
      ["==", ["get", "leisure"], "fitness_centre"], pois.red,
      ["==", ["get", "amenity"], "fuel"], pois.tangerine,
      ["==", ["get", "amenity"], "theatre"], pois.pink,
      ["==", ["get", "amenity"], "cinema"], pois.pink,
      ["==", ["get", "amenity"], "clinic"], pois.red,
      ["==", ["get", "amenity"], "library"], pois.blue,
      ["==", ["get", "amenity"], "university"], pois.blue,
      ["==", ["get", "building"], "university"], pois.blue,
      ["==", ["get", "leisure"], "sports_centre"], pois.red,
      ["==", ["get", "name"], "Ferry Park"], pois.green,
      ["==", ["get", "name"], "Oval Cricket Park"], pois.blue,
      ["==", ["get", "amenity"], "school"], pois.blue,
      ["==", ["get", "amenity"], "student_accomodation"], pois.blue,
      ["==", ["get", "building"], "dormitory"], pois.blue,
      ["==", ["get", "amenity"], "college"], pois.blue,
      ["==", ["get", "amenity"], "food_court"], pois.tangerine,
      ["==", ["get", "building"], "college"], pois.blue,
      ["==", ["get", "leisure"], "park"], pois.green,

      baseFlavor.city_label || "#5c5c5c"
    ];

    const haloColor = baseFlavor.earth || "#e2dfda";
    const haloWidth = theme === 'light' ? 1.5 : 1.2;

    return {
      "text-color": colorExpr,
      "icon-color": colorExpr,
      "icon-halo-color": haloColor,
      "icon-halo-width": haloWidth,
    };
  }

  getStyleConfig(theme: 'light' | 'dark', showBuildings: boolean, showPoi: boolean): StyleSpecification {
    const baseFlavor = theme === 'light' ? LIGHT : DARK;
    const baseLayers = layers("protomaps", baseFlavor, { lang: "en" });

    const buildingLayer: LayerSpecification = {
      ...(mapLayersConfig.buildings as any),
      "source-layer": this.buildingLayerId,
      layout: {
        visibility: showBuildings ? "visible" : "none",
      },
      paint: {
        ...(mapLayersConfig.buildings.paint as any),
        "fill-color": theme === 'light' ? "#d9d9d9" : "#111",
        "fill-outline-color": theme === 'light' ? "#888" : "#2b2b2b",
      },
    };

    const labelLayer: LayerSpecification = {
      ...(mapLayersConfig.poiLabels as any),
      "source-layer": this.labelLayerId,
      layout: {
        ...(mapLayersConfig.poiLabels.layout as any),
        visibility: showPoi ? "visible" : "none",
      },
      paint: {
        ...this.getPoiStyleWrapper(theme, baseFlavor)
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

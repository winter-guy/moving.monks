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
        "text-color": [
          "case",
          ["has", "leisure"], theme === 'light' ? "#1A6B3B" : (baseFlavor.pois?.green || "#20834D"),
          ["has", "shop"], theme === 'light' ? "#115F8C" : (baseFlavor.pois?.blue || "#1A8CBD"),
          ["has", "healthcare"], theme === 'light' ? "#C22047" : (baseFlavor.pois?.red || "#F2567A"),
          ["has", "tourism"], theme === 'light' ? "#C22792" : (baseFlavor.pois?.pink || "#EF56BA"),
          ["has", "amenity"], theme === 'light' ? "#A65403" : (baseFlavor.pois?.tangerine || "#CB6704"),
          theme === 'light' ? "#2c2c2c" : (baseFlavor.city_label || "#5c5c5c")
        ],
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

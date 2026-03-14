import { Injectable } from '@angular/core';
import maplibregl, { Map, LayerSpecification, StyleSpecification } from 'maplibre-gl';
import { PMTiles, Protocol } from 'pmtiles';
import { layers, LIGHT, DARK } from '@protomaps/basemaps';
import { MAP_URLS, LAYER_DEFAULTS } from '../config/map.config';
import mapLayersConfig from '../config/map-layers.json';
import { POI_MAPPINGS } from '../config/poi.config';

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

    const colorExpr: any[] = ["case"];
    const iconImageExpr: any[] = ["case"];

    for (const mapping of POI_MAPPINGS) {
      const colorValue = pois[mapping.colorCategory] || baseFlavor.city_label || "#5c5c5c";
      colorExpr.push(mapping.match, colorValue);
      if (mapping.icon) {
        iconImageExpr.push(mapping.match, mapping.icon);
      }
    }
    colorExpr.push(baseFlavor.city_label || "#5c5c5c");
    iconImageExpr.push(""); // default empty string if no match found

    const haloColor = baseFlavor.earth || "#e2dfda";
    const haloWidth = theme === 'light' ? 1.5 : 1.2;

    return {
      paint: {
        "text-color": colorExpr,
        "icon-color": colorExpr,
        "icon-halo-color": haloColor,
        "icon-halo-width": haloWidth,
      },
      layout: {
        "icon-image": iconImageExpr
      }
    };
  }

  getStyleConfig(theme: 'light' | 'dark', showBuildings: boolean, showPoi: boolean, includeExtraLayers: boolean = true): StyleSpecification {
    const baseFlavor = theme === 'light' ? LIGHT : DARK;
    const baseLayers = layers("protomaps", baseFlavor, { lang: "en" });

    const finalLayers = baseLayers.filter(
      (l) => !["earth", "buildings", "pois", "places"].includes(l.id)
    ).map(layer => {
      if (layer.id.startsWith('roads_bridges_')) {
        const isCasing = layer.id.includes('_casing');
        return {
          ...layer,
          paint: {
            ...(layer.paint as any),
            'line-color': isCasing ? '#cc8400' : '#ffa500'
          }
        };
      }
      return layer;
    });

    const sources: any = {
      protomaps: {
        type: "vector",
        url: `pmtiles://${MAP_URLS.pmtiles}`,
      }
    };

    if (includeExtraLayers) {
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

      const poiWrapper = this.getPoiStyleWrapper(theme, baseFlavor);

      const labelLayer: LayerSpecification = {
        ...(mapLayersConfig.poiLabels as any),
        "source-layer": this.labelLayerId,
        layout: {
          ...(mapLayersConfig.poiLabels.layout as any),
          "icon-image": poiWrapper.layout["icon-image"],
          visibility: showPoi ? "visible" : "none",
        },
        paint: {
          ...poiWrapper.paint
        },
      };

      finalLayers.push(buildingLayer);
      finalLayers.push(labelLayer);

      sources.buildings = {
        type: "vector",
        url: `pmtiles://${MAP_URLS.buildings}`,
      };
      sources.labels = {
        type: "vector",
        url: `pmtiles://${MAP_URLS.labels}`,
      };
    }

    return {
      version: 8,
      glyphs: "https://protomaps.github.io/basemaps-assets/fonts/{fontstack}/{range}.pbf",
      sprite: `https://protomaps.github.io/basemaps-assets/sprites/v4/${theme}`,
      sources,
      layers: finalLayers as LayerSpecification[],
    };
  }
}

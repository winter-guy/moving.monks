import { Component, AfterViewInit, OnDestroy } from "@angular/core";
import maplibregl, {
  Map,
  LayerSpecification,
  SymbolLayerSpecification,
} from "maplibre-gl";
import { PMTiles, Protocol } from "pmtiles";
import { layers, LIGHT } from "@protomaps/basemaps";

type VectorLayerMeta = { id?: string };
type PMTilesMetadata = { vector_layers?: VectorLayerMeta[] };

const PMTILES_URL =
  "https://pub-5b18755a9f3f4aed95e33810f414e0e5.r2.dev/_durgapur.pmtiles";

const BUILDING_URL =
  "https://pub-5b18755a9f3f4aed95e33810f414e0e5.r2.dev/ms_google_osm_durgapur_buildings.pmtiles";

const LABELS_URL =
  "https://pub-5b18755a9f3f4aed95e33810f414e0e5.r2.dev/osm/osm-durgapur_labels.pmtiles";

const DEFAULT_BUILDING_LAYER_ID = "buildings";
const DEFAULT_LABEL_LAYER_ID = "labels";

const protocol = new Protocol();
const pmtiles = new PMTiles(PMTILES_URL);
const buildingTiles = new PMTiles(BUILDING_URL);
const labelTiles = new PMTiles(LABELS_URL);

let protocolAdded = false;

@Component({
  selector: "app-root",
  template: `<div id="map"></div>`,
  styles: [
    `
:host { display:block;height:100% }
#map { position:absolute;top:0;bottom:0;width:100% }
`,
  ],
})
export class AppComponent implements AfterViewInit, OnDestroy {
  private map?: Map;
  private buildingLayerId = DEFAULT_BUILDING_LAYER_ID;
  private labelLayerId = DEFAULT_LABEL_LAYER_ID;

  ngAfterViewInit(): void {
    this.initializeMap();
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  private async initializeMap() {
    this.setupProtocol();

    await this.loadLayerIds();

    this.createMap();

    this.map?.on("load", () => {
      this.addLabelLayer();
    });
  }

  private setupProtocol() {
    if (!protocolAdded) {
      maplibregl.addProtocol("pmtiles", protocol.tile);
      protocolAdded = true;
    }

    protocol.add(pmtiles);
    protocol.add(buildingTiles);
    protocol.add(labelTiles);
  }

  private async loadLayerIds() {
    const [buildingMeta, labelMeta] = await Promise.all([
      buildingTiles.getMetadata(),
      labelTiles.getMetadata(),
    ]);

    this.buildingLayerId = this.getFirstVectorLayerId(
      buildingMeta,
      DEFAULT_BUILDING_LAYER_ID
    );

    this.labelLayerId = this.getFirstVectorLayerId(
      labelMeta,
      DEFAULT_LABEL_LAYER_ID
    );
  }

  private getFirstVectorLayerId(metadata: unknown, fallbackId: string): string {
    const typedMeta = metadata as PMTilesMetadata;
    return typedMeta?.vector_layers?.[0]?.id ?? fallbackId;
  }

  private createMap() {
    const baseLayers = layers("protomaps", LIGHT, { lang: "en" });

    const buildingLayer: LayerSpecification = {
      id: "buildings",
      type: "fill",
      source: "buildings",
      "source-layer": this.buildingLayerId,
      minzoom: 12,
      paint: {
        "fill-color": "#d9d9d9",
        "fill-outline-color": "#888",
      },
    };

    const finalLayers = baseLayers.map((l) =>
      l.id === "buildings" ? buildingLayer : l
    );

    this.map = new maplibregl.Map({
      container: "map",
      center: [87.31857, 23.54025],
      zoom: 12.8,
      style: {
        version: 8,
        glyphs:
          "https://protomaps.github.io/basemaps-assets/fonts/{fontstack}/{range}.pbf",

        sprite: "https://protomaps.github.io/basemaps-assets/sprites/v4/light",
        sources: {
          protomaps: {
            type: "vector",
            url: `pmtiles://${PMTILES_URL}`,
          },
          buildings: {
            type: "vector",
            url: `pmtiles://${BUILDING_URL}`,
          },
          labels: {
            type: "vector",
            url: `pmtiles://${LABELS_URL}`,
          },
        },
        layers: finalLayers as LayerSpecification[],
      },
    });

    this.map.addControl(new maplibregl.NavigationControl(), "top-right");
  }

  private addLabelLayer() {
    if (!this.map) return;

    const labelLayer: LayerSpecification = {
      id: "poi-labels",
      type: "symbol",
      source: "labels",
      "source-layer": this.labelLayerId,
      minzoom: 14,
      layout: {
        "text-field": ["get", "name"],
        "text-font": ["Noto Sans Regular"],
        "text-size": [
          "interpolate",
          ["linear"],
          ["zoom"],
          15, 10,
          18, 14,
        ],
      },
      paint: {
        "text-color": [
          "case",
          ["has", "leisure"],
          "#20834D",
          "#5c5c5c"
        ],
        "text-halo-color": "#e2dfda",
        "text-halo-width": 1,
      },
    };

    this.map.addLayer(labelLayer);
  }
}

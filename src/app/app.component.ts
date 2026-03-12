import { Component, AfterViewInit, OnDestroy, ViewChild, ElementRef } from "@angular/core";
import maplibregl, {
  Map,
  LayerSpecification,
  StyleSpecification,
} from "maplibre-gl";
import { PMTiles, Protocol } from "pmtiles";
import { layers, LIGHT, DARK } from "@protomaps/basemaps";
import { MapControlsComponent } from "./map-controls/map-controls.component";

type VectorLayerMeta = { id?: string };
type PMTilesMetadata = { vector_layers?: VectorLayerMeta[] };

const PMTILES_URL =
  "https://pub-5b18755a9f3f4aed95e33810f414e0e5.r2.dev/_durgapur.pmtiles";

const BUILDING_URL =
  "https://pub-5b18755a9f3f4aed95e33810f414e0e5.r2.dev/ms_google_osm_durgapur_buildings.pmtiles";

const LABELS_URL =
  "https://pub-5b18755a9f3f4aed95e33810f414e0e5.r2.dev/osm/osm_durgapur.pmtiles";

const DEFAULT_BUILDING_LAYER_ID = "buildings";
const DEFAULT_LABEL_LAYER_ID = "labels";

const protocol = new Protocol();
const pmtiles = new PMTiles(PMTILES_URL);
const buildingTiles = new PMTiles(BUILDING_URL);
const labelTiles = new PMTiles(LABELS_URL);

let protocolAdded = false;

@Component({
  selector: "app-root",
  standalone: true,
  imports: [MapControlsComponent],
  template: `
    <div #customControl>
      <app-map-controls 
        [showBuildings]="showBuildings" 
        [showPoi]="showPoi" 
        [theme]="theme"
        (onLayerToggle)="toggleLayerClick($event)"
        (onThemeToggle)="changeTheme($event)">
      </app-map-controls>
    </div>
    <div id="map"></div>
  `,
  styles: [
    `
:host { display:block;height:100%; font-family: 'Roboto', 'Inter', system-ui, sans-serif; }
#map { position:absolute;top:0;bottom:0;width:100% }
    `,
  ],
})
export class AppComponent implements AfterViewInit, OnDestroy {
  @ViewChild('customControl', { static: true }) customControl!: ElementRef<HTMLDivElement>;

  private map?: Map;
  private buildingLayerId = DEFAULT_BUILDING_LAYER_ID;
  private labelLayerId = DEFAULT_LABEL_LAYER_ID;

  showBuildings = true;
  showPoi = true;
  theme: 'light' | 'dark' = 'dark';

  toggleLayerClick(layerId: string) {
    if (!this.map) return;

    let isChecked = false;
    if (layerId === 'buildings') {
      this.showBuildings = !this.showBuildings;
      isChecked = this.showBuildings;
    }
    if (layerId === 'poi-labels') {
      this.showPoi = !this.showPoi;
      isChecked = this.showPoi;
    }

    if (this.map.getLayer(layerId)) {
      this.map.setLayoutProperty(layerId, 'visibility', isChecked ? 'visible' : 'none');
    }
  }

  changeTheme(newTheme: 'light' | 'dark') {
    if (!this.map || this.theme === newTheme) return;
    this.theme = newTheme;
    this.map.setStyle(this.getStyleConfig(), { diff: true });
  }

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

  private getStyleConfig(): StyleSpecification {
    const baseFlavor = this.theme === 'light' ? LIGHT : DARK;
    const baseLayers = layers("protomaps", baseFlavor, { lang: "en" });

    const buildingLayer: LayerSpecification = {
      id: "buildings",
      type: "fill",
      source: "buildings",
      "source-layer": this.buildingLayerId,
      minzoom: 14,
      layout: {
        visibility: this.showBuildings ? "visible" : "none",
      },
      paint: {
        "fill-color": this.theme === 'light' ? "#d9d9d9" : "#111",
        "fill-outline-color": this.theme === 'light' ? "#888" : "#2b2b2b",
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
        visibility: this.showPoi ? "visible" : "none",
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
          ["has", "leisure"], baseFlavor.pois?.green || "#20834D",
          ["has", "shop"], baseFlavor.pois?.blue || "#1A8CBD",
          ["has", "healthcare"], baseFlavor.pois?.red || "#F2567A",
          ["has", "tourism"], baseFlavor.pois?.pink || "#EF56BA",
          ["has", "amenity"], baseFlavor.pois?.tangerine || "#CB6704",
          baseFlavor.city_label || "#5c5c5c"
        ],
        "text-halo-color": baseFlavor.earth || "#e2dfda",
        "text-halo-width": 1.2,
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
      sprite: `https://protomaps.github.io/basemaps-assets/sprites/v4/${this.theme}`,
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
    };
  }

  private createMap() {
    this.map = new maplibregl.Map({
      container: "map",
      center: [87.31857, 23.54025],
      zoom: 12.8,
      style: this.getStyleConfig(),
    });

    this.map.addControl({
      onAdd: () => {
        const el = this.customControl.nativeElement;
        el.classList.add('maplibregl-ctrl');
        return el;
      },
      onRemove: () => { }
    }, 'top-right');

    this.map.addControl(new maplibregl.NavigationControl(), "top-right");
  }
}

import { Component, AfterViewInit, OnDestroy } from '@angular/core';
import { NgIf } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import maplibregl, { Map, IControl } from 'maplibre-gl';
import { PMTiles, Protocol, TileType } from 'pmtiles';
import { layers, LIGHT } from '@protomaps/basemaps';

const PMTILES_URL =
  'https://pub-5b18755a9f3f4aed95e33810f414e0e5.r2.dev/_durgapur.pmtiles';

const BUILDING_URL =
  'https://pub-5b18755a9f3f4aed95e33810f414e0e5.r2.dev/durgapur_buildings.pmtiles';

const SOURCE_ID = 'durgapur-pmtiles';

const protocol = new Protocol();
const pmtiles = new PMTiles(PMTILES_URL);
const buildingTiles = new PMTiles(BUILDING_URL);

let protocolAdded = false;

class ResetControl implements IControl {
  private _map?: maplibregl.Map;
  private _container?: HTMLElement;
  private _center: [number, number];
  private _zoom: number;

  constructor(center: [number, number], zoom: number) {
    this._center = center;
    this._zoom = zoom;
  }

  onAdd(map: maplibregl.Map) {
    this._map = map;
    this._container = document.createElement('div');
    this._container.className = 'maplibregl-ctrl maplibregl-ctrl-group';

    const button = document.createElement('button');
    button.className = 'maplibregl-ctrl-icon';
    button.type = 'button';
    button.title = 'Reset to default view';
    button.innerHTML = '<svg style="width: 15px; height: 15px; margin: 7px auto; display: block; color: #333;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>';

    button.onclick = () => {
      this._map?.flyTo({ center: this._center, zoom: this._zoom });
    };

    this._container.appendChild(button);
    return this._container;
  }

  onRemove() {
    this._container?.parentNode?.removeChild(this._container);
    this._map = undefined;
  }
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NgIf],
  template: `
    <div id="map"></div>

    <div class="map-overlay">
      <strong>MapLibre + PMTiles</strong>

      <div>
        PMTiles URL:
        <code style="word-wrap: break-word;">{{ pmtilesUrl }}</code>
      </div>

      <div *ngIf="tileTypeLabel">
        Tile type: <code>{{ tileTypeLabel }}</code>
      </div>

      <div *ngIf="sourceLayer; else loadingLayer">
        Source layer: <code>{{ sourceLayer }}</code>
      </div>

      <div *ngIf="vectorLayers.length">
        All layers: <code>{{ vectorLayers.join(', ') }}</code>
      </div>

      <ng-template #loadingLayer>
        <div>Detecting source layer…</div>
      </ng-template>

      <div *ngIf="statusMessage">{{ statusMessage }}</div>
    </div>

    <router-outlet />
  `,
  styles: `
    :host {
      display: block;
      height: 100%;
    }
  `
})
export class AppComponent implements AfterViewInit, OnDestroy {
  title = 'moving.monkeys';

  pmtilesUrl = PMTILES_URL;

  sourceLayer?: string;
  vectorLayers: string[] = [];
  tileTypeLabel?: string;
  statusMessage?: string;

  private map?: Map;

  ngAfterViewInit(): void {
    this.initializeMap();
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  private async initializeMap(): Promise<void> {
    try {
      this.setupProtocol();

      const { metadata, header, buildingLayer } = await this.loadTileInfo();

      const isVector = this.detectVectorTiles(metadata, header);
      this.setTileTypeLabel(header?.tileType);

      this.createMap(buildingLayer);

      this.map?.addControl(new ResetControl([87.31857, 23.54025], 12.76), 'top-right');
      this.map?.addControl(new maplibregl.NavigationControl(), 'top-right');

      this.map?.on('load', () => {
        if (isVector) {
          this.extractVectorLayers(metadata);
        }
      });

      this.map?.on('error', (event) => {
        const message =
          (event?.error as { message?: string })?.message ??
          'Unknown map error.';
        this.statusMessage = `Map error: ${message}`;
      });
    } catch (error) {
      const message =
        (error as { message?: string })?.message ??
        'Failed to load PMTiles.';
      this.statusMessage = message;

      console.error(error);
    }
  }

  private setupProtocol(): void {
    if (!protocolAdded) {
      maplibregl.addProtocol('pmtiles', protocol.tile);
      protocolAdded = true;
    }

    protocol.add(pmtiles);
    protocol.add(buildingTiles);
  }

  private async loadTileInfo() {
    const [metadata, header, buildingMeta] = await Promise.all([
      pmtiles.getMetadata(),
      pmtiles.getHeader(),
      buildingTiles.getMetadata()
    ]);

    const buildingLayer = (buildingMeta as any)?.vector_layers?.[0]?.id ?? "buildings";

    return { metadata, header, buildingLayer };
  }

  private setTileTypeLabel(tileType?: TileType): void {
    if (tileType !== undefined) {
      this.tileTypeLabel = TileType[tileType] ?? 'Unknown';
    }
  }

  private detectVectorTiles(metadata: any, header: any): boolean {
    const format =
      metadata?.format ?? metadata?.tilejson?.format;

    return (
      header?.tileType === TileType.Mvt ||
      format === 'pbf' ||
      format === 'mvt'
    );
  }

  private extractVectorLayers(metadata: any): void {
    const vectorLayers = metadata?.vector_layers ?? [];

    this.vectorLayers = vectorLayers.map((layer: any) => layer.id);

    if (this.vectorLayers.length) {
      this.sourceLayer = this.vectorLayers[0];
    }
  }

  private createMap(buildingLayer: string): void {
    const baseLayers = layers('protomaps', LIGHT, { lang: 'en' });
    const customBuildingLayer = {
      id: "buildings",
      type: "fill",
      source: "buildings",
      "source-layer": buildingLayer,
      minzoom: 12,
      paint: {
        "fill-color": "#d9d9d9",
        "fill-outline-color": "#888"
      }
    };

    let finalLayers = baseLayers.map(l => l.id === "buildings" ? customBuildingLayer : l);
    if (!baseLayers.some(l => l.id === "buildings")) {
      finalLayers.push(customBuildingLayer);
    }

    this.map = new maplibregl.Map({
      container: 'map',

      style: {
        version: 8,

        glyphs:
          'https://protomaps.github.io/basemaps-assets/fonts/{fontstack}/{range}.pbf',

        sprite:
          'https://protomaps.github.io/basemaps-assets/sprites/v4/light',

        sources: {
          protomaps: {
            type: 'vector',
            url: `pmtiles://${PMTILES_URL}`,
            attribution:
              '<a href="https://protomaps.com">Protomaps</a> © <a href="https://openstreetmap.org">OpenStreetMap</a>'
          },
          buildings: {
            type: 'vector',
            url: `pmtiles://${BUILDING_URL}`
          }
        },

        layers: finalLayers as any
      },

      center: [87.31857, 23.54025],
      zoom: 12.76
    });
  }
}
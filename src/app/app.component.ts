import { Component, AfterViewInit, OnDestroy } from '@angular/core';
import { NgIf } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import maplibregl, { Map, IControl } from 'maplibre-gl';
import { PMTiles, Protocol, TileType } from 'pmtiles';
import { layers, LIGHT, DARK } from '@protomaps/basemaps';

const PMTILES_URL =
  'https://pub-5b18755a9f3f4aed95e33810f414e0e5.r2.dev/_durgapur.pmtiles';

const BUILDING_URL =
  'https://pub-5b18755a9f3f4aed95e33810f414e0e5.r2.dev/ms_google_osm_durgapur_buildings.pmtiles';
// 'https://pub-5b18755a9f3f4aed95e33810f414e0e5.r2.dev/durgapur_buildings.pmtiles';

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

class ThemeToggleControl implements IControl {
  private _map?: maplibregl.Map;
  private _container?: HTMLElement;
  private _button?: HTMLButtonElement;
  private toggleCallback: () => void;
  private isDark: boolean;

  constructor(isDark: boolean, toggleCallback: () => void) {
    this.isDark = isDark;
    this.toggleCallback = toggleCallback;
  }

  onAdd(map: maplibregl.Map) {
    this._map = map;
    this._container = document.createElement('div');
    this._container.className = 'maplibregl-ctrl maplibregl-ctrl-group';

    this._button = document.createElement('button');
    this._button.className = 'maplibregl-ctrl-icon';
    this._button.type = 'button';
    this._button.title = 'Toggle Theme';
    this._updateIcon();

    this._button.onclick = () => {
      this.isDark = !this.isDark;
      this._updateIcon();
      this.toggleCallback();
    };

    this._container.appendChild(this._button);
    return this._container;
  }

  onRemove() {
    this._container?.parentNode?.removeChild(this._container);
    this._map = undefined;
  }

  private _updateIcon() {
    if (!this._button) return;

    // Sun icon for dark mode (switch to light), Moon icon for light mode (switch to dark)
    if (this.isDark) {
      this._button.innerHTML = '<svg style="width: 15px; height: 15px; margin: 7px auto; display: block; color: #333;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>';
    } else {
      this._button.innerHTML = '<svg style="width: 15px; height: 15px; margin: 7px auto; display: block; color: #333;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
    }
  }
}

class InfoToggleControl implements IControl {
  private _map?: maplibregl.Map;
  private _container?: HTMLElement;
  private _button?: HTMLButtonElement;
  private toggleCallback: () => void;

  constructor(toggleCallback: () => void) {
    this.toggleCallback = toggleCallback;
  }

  onAdd(map: maplibregl.Map) {
    this._map = map;
    this._container = document.createElement('div');
    this._container.className = 'maplibregl-ctrl maplibregl-ctrl-group';

    this._button = document.createElement('button');
    this._button.className = 'maplibregl-ctrl-icon';
    this._button.type = 'button';
    this._button.title = 'Toggle Info Panel';

    this._button.innerHTML = '<svg style="width: 15px; height: 15px; margin: 7px auto; display: block; color: #333;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>';

    this._button.onclick = () => {
      this.toggleCallback();
    };

    this._container.appendChild(this._button);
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



    <div class="map-overlay" *ngIf="isInfoVisible">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
        <strong>MapLibre + PMTiles</strong>
        <button (click)="toggleInfo()" style="cursor: pointer; background: none; border: none; font-size: 16px; line-height: 1;">&times;</button>
      </div>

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
      position: relative;
    }

    .map-overlay {
      position: absolute;
      bottom: 20px;
      left: 20px;
      background: rgba(255, 255, 255, 0.9);
      padding: 15px;
      border-radius: 4px;
      box-shadow: 0 1px 4px rgba(0,0,0,0.3);
      z-index: 1000;
      font-family: sans-serif;
      font-size: 13px;
      max-width: 300px;
      pointer-events: auto;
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
  isDarkTheme = false;
  isInfoVisible = false;
  private buildingLayerId?: string;

  private map?: Map;

  ngAfterViewInit(): void {
    this.initializeMap();
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  toggleInfo(): void {
    this.isInfoVisible = !this.isInfoVisible;
  }

  private async initializeMap(): Promise<void> {
    try {
      this.setupProtocol();

      const { metadata, header, buildingLayer } = await this.loadTileInfo();
      this.buildingLayerId = buildingLayer;

      const isVector = this.detectVectorTiles(metadata, header);
      this.setTileTypeLabel(header?.tileType);

      this.createMap();

      this.map?.addControl(new InfoToggleControl(() => this.toggleInfo()), 'top-right');
      this.map?.addControl(new ThemeToggleControl(this.isDarkTheme, () => this.toggleTheme()), 'top-right');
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

  toggleTheme(): void {
    this.isDarkTheme = !this.isDarkTheme;
    if (this.map && this.buildingLayerId) {
      this.map.setStyle(this.getMapStyle(this.buildingLayerId, this.isDarkTheme ? 'dark' : 'light'));
    }
  }

  private getMapStyle(buildingLayer: string, theme: 'light' | 'dark'): any {
    const basemapTheme = theme === 'dark' ? DARK : LIGHT;
    const baseLayers = layers('protomaps', basemapTheme, { lang: 'en' });

    const buildingFill = theme === 'dark' ? '#333' : '#d9d9d9';
    const buildingOutline = theme === 'dark' ? '#111' : '#888';

    const customBuildingLayer = {
      id: "buildings",
      type: "fill",
      source: "buildings",
      "source-layer": buildingLayer,
      minzoom: 12,
      paint: {
        "fill-color": buildingFill,
        "fill-outline-color": buildingOutline
      }
    };

    const commercialBuildings = {
      id: "commercial-buildings",
      type: "fill",
      source: "buildings",
      "source-layer": buildingLayer,
      minzoom: 13,
      filter: [
        "in",
        ["get", "building"],
        ["literal", ["commercial", "retail", "office"]]
      ],
      paint: {
        "fill-color": "#ff8c00",
        "fill-opacity": 0.7,
        "fill-outline-color": "#cc6e00"
      }
    };

    const poiLayer: maplibregl.LayerSpecification = {
      id: "commercial-poi",
      type: "symbol",
      source: "protomaps",
      "source-layer": buildingLayer,
      minzoom: 14,
      filter: [
        "in",
        ["get", "kind"],
        ["literal", ["restaurant", "bank", "hospital", "school", "shop"]]
      ],
      paint: {
        "text-color": "#333"
      }
    };



    let finalLayers = baseLayers.map(l => l.id === "buildings" ? customBuildingLayer : l);
    if (!baseLayers.some(l => l.id === "buildings")) {
      finalLayers.push(customBuildingLayer);
    }
    finalLayers.push(commercialBuildings);
    // finalLayers.push(poiLayer);

    return {
      version: 8,
      glyphs: 'https://protomaps.github.io/basemaps-assets/fonts/{fontstack}/{range}.pbf',
      sprite: `https://protomaps.github.io/basemaps-assets/sprites/v4/${theme}`,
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
    };
  }

  private createMap(): void {
    if (!this.buildingLayerId) return;

    this.map = new maplibregl.Map({
      container: 'map',
      style: this.getMapStyle(this.buildingLayerId, this.isDarkTheme ? 'dark' : 'light'),
      center: [87.31857, 23.54025],
      zoom: 12.76
    });
  }
}
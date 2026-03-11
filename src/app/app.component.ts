import { Component, AfterViewInit, OnDestroy } from '@angular/core';
import { NgIf } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import maplibregl, { Map } from 'maplibre-gl';
import { PMTiles, Protocol, TileType } from 'pmtiles';
import { layers, LIGHT } from '@protomaps/basemaps';

const PMTILES_URL =
  'https://pub-5b18755a9f3f4aed95e33810f414e0e5.r2.dev/_durgapur.pmtiles';

const SOURCE_ID = 'durgapur-pmtiles';

const protocol = new Protocol();
const pmtiles = new PMTiles(PMTILES_URL);

let protocolAdded = false;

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

      const { metadata, header } = await this.loadTileInfo();

      const isVector = this.detectVectorTiles(metadata, header);
      this.setTileTypeLabel(header?.tileType);

      this.createMap();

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
  }

  private async loadTileInfo() {
    const [metadata, header] = await Promise.all([
      pmtiles.getMetadata(),
      pmtiles.getHeader()
    ]);

    return { metadata, header };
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

  private createMap(): void {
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
          }
        },

        layers: layers('protomaps', LIGHT, { lang: 'en' })
      },

      center: [87.31857, 23.54025],
      zoom: 12.76
    });
  }
}
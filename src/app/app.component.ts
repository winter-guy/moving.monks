import { Component } from '@angular/core';
import { NgIf } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import maplibregl, { Map } from 'maplibre-gl';
import { PMTiles, Protocol, TileType } from 'pmtiles';
import { layers, LIGHT } from '@protomaps/basemaps';

const PMTILES_URL = 'https://pub-5b18755a9f3f4aed95e33810f414e0e5.r2.dev/_durgapur.pmtiles';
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
      <div>PMTiles URL: <code>{{ pmtilesUrl }}</code></div>
      <div *ngIf="tileTypeLabel">Tile type: <code>{{ tileTypeLabel }}</code></div>
      <div *ngIf="sourceLayer; else loadingLayer">
        Source layer: <code>{{ sourceLayer }}</code>
      </div>
      <div *ngIf="vectorLayers.length">All layers: <code>{{ vectorLayers.join(', ') }}</code></div>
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
  `,
})
export class AppComponent {
  title = 'moving.monkeys';
  pmtilesUrl = PMTILES_URL;
  sourceLayer?: string;
  vectorLayers: string[] = [];
  tileTypeLabel?: string;
  statusMessage?: string;

  private map?: Map;

  ngAfterViewInit(): void {
    void this.initializeMap();
  }

  private async initializeMap(): Promise<void> {
    try {
      if (!protocolAdded) {
        maplibregl.addProtocol('pmtiles', protocol.tile);
        protocolAdded = true;
      }
      protocol.add(pmtiles);

      const [metadata, header] = await Promise.all([pmtiles.getMetadata(), pmtiles.getHeader()]);
      const tileType = header?.tileType ?? TileType.Unknown;
      this.tileTypeLabel = TileType[tileType] ?? 'Unknown';

      const format =
        (metadata as { format?: string })?.format ||
        (metadata as { tilejson?: { format?: string } })?.tilejson?.format;
      const isVector = tileType === TileType.Mvt || format === 'pbf' || format === 'mvt';

      const bounds = (metadata as { bounds?: string | number[] })?.bounds;
      const parsedBounds =
        typeof bounds === 'string'
          ? bounds.split(',').map((value) => Number(value.trim()))
          : Array.isArray(bounds)
            ? bounds
            : null;

      const rasterLayer: maplibregl.RasterLayerSpecification = {
        id: 'pmtiles-raster',
        type: 'raster',
        source: SOURCE_ID,
        paint: {
          'raster-opacity': 1
        }
      };

      this.map = new maplibregl.Map({
        container: 'map',
        style: {
          version: 8,
          glyphs: 'https://protomaps.github.io/basemaps-assets/fonts/{fontstack}/{range}.pbf',
          sprite: 'https://protomaps.github.io/basemaps-assets/sprites/v4/light',
          sources: {
            'protomaps': {
              type: 'vector',
              url: `pmtiles://${PMTILES_URL}`,
              attribution: '<a href="https://protomaps.com">Protomaps</a> © <a href="https://openstreetmap.org">OpenStreetMap</a>'
            }
          },
          layers: layers('protomaps', LIGHT, { lang: 'en' })
        },
        center: [87.3119, 23.5204],
        zoom: 13
      });

      this.map.on('load', () => {
        /* if (parsedBounds && parsedBounds.length === 4 && parsedBounds.every((value) => Number.isFinite(value))) {
          const [minLon, minLat, maxLon, maxLat] = parsedBounds;
          this.map?.fitBounds(
            [
              [minLon, minLat],
              [maxLon, maxLat]
            ],
            { padding: 40, duration: 800 }
          );
        } */

        if (isVector && metadata) {
          const vectorLayers = (metadata as { vector_layers?: Array<{ id: string }> })?.vector_layers;
          this.vectorLayers = vectorLayers?.map((layer) => layer.id) ?? [];
        }
      });

      this.map.on('error', (event) => {
        const message = (event?.error as { message?: string })?.message ?? 'Unknown map error.';
        this.statusMessage = `Map error: ${message}`;
      });
    } catch (error) {
      const message = (error as { message?: string })?.message ?? 'Failed to load PMTiles.';
      this.statusMessage = message;
      // eslint-disable-next-line no-console
      console.error(error);
    }
  }



  ngOnDestroy(): void {
    this.map?.remove();
  }
}

import { Component, AfterViewInit, OnDestroy, ViewChild, ElementRef, inject, Input, Output, EventEmitter, NgZone } from "@angular/core";
import maplibregl, { Map } from "maplibre-gl";
import MaplibreInspect from "@maplibre/maplibre-gl-inspect";

import { MapControlsComponent } from "./map-controls/map-controls.component";
import { MapService } from "./core/services/map.service";
import { INITIAL_STATE } from "./core/config/map.config";
import { IconService } from "./core/services/icon.service";

@Component({
  selector: "lib-onemaps-lib",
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
:host { display:block;height:100%; font-family: 'Roboto', 'Inter', system-ui, sans-serif; position: relative;}
#map { position:absolute;top:0;bottom:0;width:100%; }
    `,
  ],
})
export class OnemapsLibComponent implements AfterViewInit, OnDestroy {
  @ViewChild('customControl', { static: true }) customControl!: ElementRef<HTMLDivElement>;

  @Output() mapClick = new EventEmitter<any>();
  @Output() mapDblClick = new EventEmitter<any>();

  private mapService = inject(MapService);
  private iconService = inject(IconService);
  private ngZone = inject(NgZone);
  private map?: Map;

  showBuildings = INITIAL_STATE.showBuildings;
  showPoi = INITIAL_STATE.showPoi;
  theme: 'light' | 'dark' = INITIAL_STATE.theme;

  public getMap(): Map | undefined {
    return this.map;
  }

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

  async changeTheme(newTheme: 'light' | 'dark') {
    if (!this.map || this.theme === newTheme) return;
    this.theme = newTheme;
    this.map.setStyle(
      this.mapService.getStyleConfig(this.theme, this.showBuildings, this.showPoi, true), 
      { diff: true }
    );
    await this.loadIcons();
  }

  ngAfterViewInit(): void {
    this.initializeMap();
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  private async initializeMap() {
    this.mapService.setupProtocol();
    
    // Pre-warm the workers before map instantiation to eliminate startup latency
    maplibregl.prewarm();

    // First: Initialize the map with ONLY the basemap for faster first render.
    this.createMap();

    // Second: Fetch PMTiles metadata for buildings & POIs in the background without blocking render.
    this.mapService.loadLayerIds().then(() => {
      if (this.map) {
        // Once metadata is loaded, gracefully update the style to include the extra layers.
        this.map.setStyle(
          this.mapService.getStyleConfig(this.theme, this.showBuildings, this.showPoi, true),
          { diff: true }
        );
      }
    });
  }

  private createMap() {
    this.ngZone.runOutsideAngular(() => {
      this.map = new maplibregl.Map({
        container: "map",
        center: INITIAL_STATE.center,
        zoom: INITIAL_STATE.zoom,
        hash: true,
        doubleClickZoom: false,
        // Performance optimizations
        fadeDuration: 50,
        crossSourceCollisions: false,
        localIdeographFontFamily: "'Noto Sans', 'Noto Sans CJK SC', sans-serif",
        // Pass false to explicitly omit extra heavy layers at startup
        style: this.mapService.getStyleConfig(this.theme, this.showBuildings, this.showPoi, false),
      });

      this.map.on('style.load', async () => {
        // Add Maki icons automatically for POI usage natively
        await this.loadIcons();
      });

      this.map.on('click', (e) => {
        const features = this.map!.queryRenderedFeatures(e.point);
        this.ngZone.run(() => {
          this.mapClick.emit({
            lngLat: e.lngLat,
            features: features
          });
        });
      });

      this.map.on('dblclick', (e) => {
        e.preventDefault();
        const features = this.map!.queryRenderedFeatures(e.point);
        this.ngZone.run(() => {
          this.mapDblClick.emit({
            lngLat: e.lngLat,
            features: features
          });
        });
      });

      this.map.on('mousemove', (e) => {
        const features = this.map!.queryRenderedFeatures(e.point, { layers: ['poi-labels'] });
        this.map!.getCanvas().style.cursor = features.length ? 'pointer' : '';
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

      this.map.addControl(
        new MaplibreInspect({
          showInspectMapPopupOnHover: true,
          showMapPopupOnHover: false,
          showMapPopup: false,
          popup: new maplibregl.Popup({
            closeButton: false,
            closeOnClick: false
          }),
          toggleCallback: (showInspectMap) => {
            if (this.map) {
              this.map.getCanvas().style.cursor = showInspectMap ? "crosshair" : "";
            }
          }
        }),
        "top-right"
      );
    });
  }
  
  private async loadIcons() {
    if (!this.map) return;
    await this.iconService.loadIcons(this.map, this.theme);
  }
}

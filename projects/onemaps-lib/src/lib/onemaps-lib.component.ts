import { Component, AfterViewInit, OnDestroy, ViewChild, ElementRef, inject, Input } from "@angular/core";
import maplibregl, { Map } from "maplibre-gl";
import MaplibreInspect from "@maplibre/maplibre-gl-inspect";

import { MapControlsComponent } from "./map-controls/map-controls.component";
import { MapService } from "./core/services/map.service";
import { INITIAL_STATE } from "./core/config/map.config";
import { makiIcons } from "./maki-icons";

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

  private mapService = inject(MapService);
  private map?: Map;

  showBuildings = INITIAL_STATE.showBuildings;
  showPoi = INITIAL_STATE.showPoi;
  theme: 'light' | 'dark' = INITIAL_STATE.theme;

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
    this.map.setStyle(
      this.mapService.getStyleConfig(this.theme, this.showBuildings, this.showPoi), 
      { diff: true }
    );
  }

  ngAfterViewInit(): void {
    this.initializeMap();
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  private async initializeMap() {
    this.mapService.setupProtocol();
    await this.mapService.loadLayerIds();
    this.createMap();
  }

  private createMap() {
    this.map = new maplibregl.Map({
      container: "map",
      center: INITIAL_STATE.center,
      zoom: INITIAL_STATE.zoom,
      style: this.mapService.getStyleConfig(this.theme, this.showBuildings, this.showPoi),
    });

    this.map.on('style.load', async () => {
      // Add Maki icons automatically for POI usage natively
      if (this.map) {
        for (const [iconName, base64Svg] of Object.entries(makiIcons)) {
          await this.loadAndAddImage(iconName, base64Svg);
        }
      }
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
  }
  
  private loadAndAddImage(name: string, url: string): Promise<void> {
    return new Promise((resolve) => {
        if (!this.map) {
            resolve();
            return;
        }
        
        const img = new Image(15, 15);
        img.onload = () => {
            if (this.map) {
                if (this.map.hasImage(name)) {
                    this.map.removeImage(name);
                }
                this.map.addImage(name, img, { sdf: true });
            }
            resolve();
        };
        img.onerror = () => {
            console.error('Failed to load Maki SVG image: ' + name);
            resolve();
        };
        img.src = url;
    });
  }
}

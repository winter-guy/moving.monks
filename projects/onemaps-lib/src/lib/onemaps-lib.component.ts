import { Component, AfterViewInit, OnDestroy, ViewChild, ElementRef, inject, Input } from "@angular/core";
import maplibregl, { Map } from "maplibre-gl";
import MaplibreInspect from "@maplibre/maplibre-gl-inspect";

import { MapControlsComponent } from "./map-controls/map-controls.component";
import { MapService } from "./core/services/map.service";
import { INITIAL_STATE } from "./core/config/map.config";
import { LIGHT, DARK } from '@protomaps/basemaps';
import { layouts, svgArray } from '@mapbox/maki';

const ICON_COLOR_MAP: Record<string, string> = {
  'clothing-store': 'blue', 'convenience': 'blue', 'grocery': 'blue', 'jewelry-store': 'blue',
  'laundry': 'blue', 'supermarket': 'blue', 'bakery': 'blue', 'beauty': 'blue', 'bicycle': 'blue',
  'bicycle-share': 'blue', 'books': 'blue', 'car-rental': 'blue', 'car-repair': 'blue',
  'hardware': 'blue', 'hairdresser': 'blue', 'shoes': 'blue',
  'dentist': 'red', 'doctor': 'red', 'hospital': 'red', 'pharmacy': 'red', 'veterinary': 'red',
  'fitness-centre': 'red',
  'art-gallery': 'pink', 'attraction': 'pink', 'campsite': 'pink', 'castle': 'pink', 'chalet': 'pink',
  'guest-house': 'pink', 'hostel': 'pink', 'hotel': 'pink', 'information': 'pink', 'monument': 'pink',
  'museum': 'pink', 'picnic-site': 'pink', 'viewpoint': 'pink',
  'fuel': 'tangerine', 'cafe': 'tangerine', 'fast-food': 'tangerine', 'restaurant': 'tangerine',
  'bar': 'tangerine', 'beer': 'tangerine', 'bbq': 'tangerine',
  'bank': 'green', 'park': 'green', 'school': 'green', 'university': 'green', 'college': 'green',
};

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

  async changeTheme(newTheme: 'light' | 'dark') {
    if (!this.map || this.theme === newTheme) return;
    this.theme = newTheme;
    this.map.setStyle(
      this.mapService.getStyleConfig(this.theme, this.showBuildings, this.showPoi), 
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
      await this.loadIcons();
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
  
  private async loadIcons() {
    if (!this.map) return;
    const baseFlavor = this.theme === 'light' ? LIGHT : DARK;
    const pois = (baseFlavor as any).pois || {
      green: "#20834D",
      blue: "#1A8CBD",
      red: "#F2567A",
      pink: "#EF56BA",
      tangerine: "#CB6704",
      slategray: "#6A5B8F",
    };
    const defaultColor = (baseFlavor as any).city_label || "#5c5c5c";

    for (let i = 0; i < layouts.length; i++) {
      const iconName = layouts[i];
      
      // Skip the 'arrow' icon
      if (iconName === 'arrow') {
        continue;
      }
      
      const rawSvg = (svgArray as string[])[i];
      const color = this.getIconColor(iconName, pois, defaultColor);
      let coloredSvg = rawSvg.replace('<svg ', `<svg fill="${color}" `);
      
      const plainSvgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(coloredSvg)}`;
      await this.loadAndAddImage(iconName, plainSvgUrl);
    }
  }

  private getIconColor(iconName: string, pois: any, defaultColor: string): string {
    const colorCategory = ICON_COLOR_MAP[iconName];
    return colorCategory && pois[colorCategory] ? pois[colorCategory] : defaultColor;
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
                this.map.addImage(name, img, { sdf: false });
            }
            resolve();
        };
        img.onerror = () => {
            console.error('Failed to load SVG image: ' + name);
            resolve();
        };
        img.src = url;
    });
  }
}

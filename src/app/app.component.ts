import { Component, AfterViewInit, OnDestroy, ViewChild, ElementRef, inject } from "@angular/core";
import maplibregl, { Map } from "maplibre-gl";
import { MapControlsComponent } from "./map-controls/map-controls.component";
import { MapService } from "./core/services/map.service";
import { INITIAL_STATE } from "./core/config/map.config";
import MaplibreInspect from "@maplibre/maplibre-gl-inspect";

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
}

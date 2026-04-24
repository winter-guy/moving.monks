import { Component, AfterViewInit, OnDestroy, ViewChild, ElementRef, inject, Input, Output, EventEmitter, NgZone } from "@angular/core";
import maplibregl, { Map } from "maplibre-gl";
import MaplibreInspect from "@maplibre/maplibre-gl-inspect";

import { MapService } from "./core/services/map.service";
import { INITIAL_STATE } from "./core/config/map.config";
import { IconService } from "./core/services/icon.service";

@Component({
  selector: "lib-onemaps-lib",
  standalone: true,
  imports: [],
  template: `
    <div id="map"></div>
  `,
  styles: [
    `
:host { display:block;height:100%; font-family: 'Roboto', 'Inter', system-ui, sans-serif; position: relative;}
#map { position:absolute;top:0;bottom:0;width:100%; cursor: crosshair; }
    `,
  ],
})
export class OnemapsLibComponent implements AfterViewInit, OnDestroy {
  @Output() mapClick = new EventEmitter<any>();

  private mapService = inject(MapService);
  private iconService = inject(IconService);
  private ngZone = inject(NgZone);
  private map?: Map;
  private inspectControl?: any;

  isInspectActive = true;
  showBuildings = INITIAL_STATE.showBuildings;
  showPoi = INITIAL_STATE.showPoi;
  theme: 'light' | 'dark' = INITIAL_STATE.theme;

  public getMap(): Map | undefined {
    return this.map;
  }

  public toggleInspect() {
    if (this.inspectControl && typeof this.inspectControl._toggle === 'function') {
      this.inspectControl._toggle();
    }
  }

  public zoomIn() {
    this.map?.zoomIn();
  }

  public zoomOut() {
    this.map?.zoomOut();
  }

  public toggle3D() {
    if (!this.map) return;
    const currentPitch = this.map.getPitch();
    const is3D = currentPitch > 0;

    this.map.easeTo({
      pitch: is3D ? 0 : 60,
      bearing: is3D ? 0 : -20,
      duration: 1000
    });

    // Sync buildings with 3D mode
    if (is3D) {
      if (this.showBuildings) this.toggleLayerClick('buildings');
    } else {
      if (!this.showBuildings) this.toggleLayerClick('buildings');
    }
  }

  public resetNorth() {
    this.map?.easeTo({ bearing: 0, duration: 500 });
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
        doubleClickZoom: true,
        // Performance optimizations
        fadeDuration: 50,
        crossSourceCollisions: false,
        localIdeographFontFamily: "'Noto Sans', 'Noto Sans CJK SC', sans-serif",
        // Pass false to explicitly omit extra heavy layers at startup
        style: this.mapService.getStyleConfig(this.theme, this.showBuildings, this.showPoi, false),
      });

      this.inspectControl = new MaplibreInspect({
        showInspectMap: true,
        showInspectButton: false,
        showInspectMapPopupOnHover: false,
        showInspectMapPopup: true,
        showMapPopupOnHover: false,
        showMapPopup: false,
        popup: new maplibregl.Popup({
          closeButton: false,
          closeOnClick: true
        }),
        toggleCallback: (showInspectMap) => {
          this.isInspectActive = showInspectMap;
          (this as any)._isInspectMode = showInspectMap;
          if (this.map) {
            this.map.getCanvas().style.cursor = showInspectMap ? "crosshair" : "";
          }
        },
        renderPopup: (features: any[]) => {
          if (!features || features.length === 0) return `<div class="inspect-popup-widget">No features</div>`;
          
          let tabsHtml = '';
          let headerHtml = '<div class="tabs-header">';
          let contentHtml = '';
          let styleHtml = '<style>';
          
          features.forEach((f, idx) => {
            const isChecked = idx === 0 ? 'checked' : '';
            const layerId = f.layer.id;
            const tabId = `tab-${idx}`;
            
            tabsHtml += `<input type="radio" id="${tabId}" name="inspect-tabs" ${isChecked} style="display:none;">`;
            headerHtml += `<label for="${tabId}">${layerId}</label>`;
            
            let propsHtml = '<div class="inspect-props-table">';
            for (const key in f.properties) {
              propsHtml += `<div class="inspect-prop-row"><span class="prop-key">${key}</span><span class="prop-val">${f.properties[key]}</span></div>`;
            }
            propsHtml += '</div>';
            
            contentHtml += `<div class="inspect-content-${idx}">${propsHtml}</div>`;
            
            styleHtml += `
              #${tabId}:checked ~ .inspect-tabs-content-area .inspect-content-${idx} { display: block; }
              #${tabId}:checked ~ .tabs-header label[for="${tabId}"] { border-bottom: 2px solid #FF5A00; color: #111; font-weight: 500; }
            `;
          });
          
          headerHtml += '</div>';
          styleHtml += '</style>';

          return `
            ${styleHtml}
            <div class="inspect-popup-widget custom-tabs-widget">
              <div class="widget-header">
                <span class="widget-id">32763625352</span>
                <div class="widget-actions">
                  <button><span class="material-symbols-outlined">open_in_new</span></button>
                  <button class="close-popup-btn" onclick="document.querySelector('.maplibregl-popup').remove()"><span class="material-symbols-outlined">close</span></button>
                </div>
              </div>
              
              <div class="illustration-placeholder">
                 <svg width="120" height="120" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M50 150 L150 150 L150 160 L50 160 Z" stroke="#333" stroke-width="1.5" fill="none"/>
                    <path d="M60 150 L60 90 L80 90 L80 150" stroke="#333" stroke-width="1.5" fill="none"/>
                    <path d="M140 150 L140 110 L120 110 L120 150" stroke="#333" stroke-width="1.5" fill="none"/>
                    <circle cx="130" cy="110" r="10" stroke="#333" stroke-width="1.5" fill="none"/>
                    <path d="M130 100 L70 60" stroke="#333" stroke-width="1.5" fill="none"/>
                    <path d="M70 60 L60 80" stroke="#333" stroke-width="1.5" fill="none"/>
                    <path d="M70 60 C80 40 100 50 130 100" stroke="#333" stroke-width="1.5" fill="none" stroke-dasharray="2 2"/>
                    <path d="M100 150 L100 180" stroke="#333" stroke-width="1.5" fill="none"/>
                    <path d="M90 180 L110 180" stroke="#333" stroke-width="1.5" fill="none"/>
                 </svg>
                 <div class="glow-effect"></div>
              </div>
              
              <div class="widget-footer">
                <div class="widget-info">
                  <h3>La Salle<br>23-001</h3>
                  <span class="tag tag-held">Held by Production <span class="dot green"></span></span>
                </div>
                <div class="coords">
                  <span class="coord-val">28.3456</span><br>
                  <span class="coord-val">-99.4567</span>
                </div>
              </div>
              
              <div class="inspect-tabs-container" style="margin-top: 24px;">
                ${tabsHtml}
                ${headerHtml}
                <div class="inspect-tabs-content-area">
                  ${contentHtml}
                </div>
              </div>
              
              <div class="widget-bottom-actions">
                <button class="active"><span class="material-symbols-outlined">shopping_bag</span></button>
                <button><span class="material-symbols-outlined">chat_bubble</span></button>
                <button><span class="material-symbols-outlined">qr_code_scanner</span></button>
              </div>
            </div>
          `;
        }
      });
      this.map.addControl(this.inspectControl, "top-right");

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

      this.map.on('mousemove', (e) => {
        const features = this.map!.queryRenderedFeatures(e.point, { layers: ['poi-labels'] });
        const inspectMode = (this as any)._isInspectMode ?? true;
        this.map!.getCanvas().style.cursor = features.length ? 'pointer' : (inspectMode ? 'crosshair' : '');
      });
    });
  }
  
  private async loadIcons() {
    if (!this.map) return;
    await this.iconService.loadIcons(this.map, this.theme);
  }
}

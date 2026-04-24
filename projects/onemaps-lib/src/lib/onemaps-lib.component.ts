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
.maplibregl-popup-content { background: none !important; box-shadow: none !important; padding: 0 !important; }
.maplibregl-popup-tip { display: none !important; }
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

  public highlightFeature(feature: any) {
    if (!this.map || !feature) return;
    
    if (this.map.getLayer('feature-highlight')) {
      this.map.removeLayer('feature-highlight');
      this.map.removeSource('feature-highlight');
    }

    this.map.addSource('feature-highlight', {
      type: 'geojson',
      data: feature
    });

    this.map.addLayer({
      id: 'feature-highlight',
      type: 'line',
      source: 'feature-highlight',
      paint: {
        'line-color': '#FF5A00',
        'line-width': 4,
        'line-blur': 2
      }
    });
  }

  public exportGeoJSON(feature: any) {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(feature));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", (feature.properties?.id || 'feature') + ".geojson");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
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
          const pumpImagePath = 'file:///Users/winter/.gemini/antigravity/brain/ff0d32e9-aba3-45c8-94cf-9ce6f889647f/oil_pump_isometric_lineart_1777016010473.png';


          return `
            <style>
              .inspect-popup-wrapper {
                position: relative;
                width: 320px;
                display: flex;
                flex-direction: column;
                align-items: flex-end;
                gap: 8px;
                font-family: 'Inter', sans-serif;
              }
              .main-card {
                background: rgba(255, 255, 255, 0.95);
                backdrop-filter: blur(50px) saturate(180%);
                border-radius: 0;
                width: 320px;
                min-height: 320px;
                padding: 20px;
                box-sizing: border-box;
                box-shadow: 0 40px 80px rgba(0,0,0,0.15);
                border: 1px solid rgba(255,255,255,0.5);
                position: relative;
                overflow: hidden;
              }
              .card-header {
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
              }
              .well-id-top {
                color: #A0A0A0;
                font-size: 13px;
                font-weight: 500;
                letter-spacing: -0.01em;
              }
              .header-actions {
                display: flex;
                flex-direction: column;
                gap: 12px;
                align-items: center;
                position: absolute;
                top: 20px;
                right: 20px;
              }
              .header-actions .icon-btn {
                background: none;
                border: none;
                color: #888;
                cursor: pointer;
                padding: 0;
                transition: color 0.2s;
              }
              .header-actions .icon-btn:hover { color: #111; }
              .illustration-container {
                height: 160px;
                display: flex;
                align-items: center;
                justify-content: center;
                position: relative;
                margin: 10px -20px 20px -20px;
              }
              .corner-glow {
                position: absolute;
                top: -80px;
                right: -80px;
                width: 200px;
                height: 200px;
                background: radial-gradient(circle, rgba(255,90,0,0.3) 0%, rgba(255,90,0,0) 70%);
                filter: blur(30px);
                z-index: 1;
              }
              .pump-svg-main {
                width: 120px;
                height: auto;
                z-index: 2;
                opacity: 0.8;
              }
              .card-footer {
                display: flex;
                justify-content: space-between;
                align-items: flex-end;
              }
              .footer-left h1 {
                margin: 0;
                font-size: 34px;
                line-height: 1;
                font-weight: 600;
                color: #1a1a1a;
                letter-spacing: -0.02em;
              }
              .footer-left h1 span { font-weight: 400; color: #333; }
              .status-tag-box {
                background: #F2F2F2;
                padding: 6px 10px;
                border-radius: 0;
                display: inline-flex;
                align-items: center;
                gap: 6px;
                margin-top: 12px;
                font-size: 13px;
                color: #555;
              }
              .status-sq {
                width: 6px;
                height: 6px;
                background: #4CC366;
                border-radius: 0;
              }
              .footer-right {
                text-align: right;
                color: #888;
                font-size: 13px;
                line-height: 1.4;
                font-weight: 400;
              }
              .action-bar-island {
                background: #242424;
                border-radius: 0;
                display: flex;
                padding: 8px 16px;
                gap: 24px;
                box-shadow: 0 12px 32px rgba(0,0,0,0.2);
                width: fit-content;
              }
              .action-bar-island button {
                background: none;
                border: none;
                color: #FFF;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                opacity: 0.8;
              }
              .action-bar-island button span { font-size: 20px; }
              .action-bar-island button:hover { opacity: 1; }
              ${styleHtml}
            </style>
            <div class="inspect-popup-wrapper">
              <div class="main-card">
                <div class="corner-glow"></div>
                <div class="card-header">
                  <span class="well-id-top">32763625352</span>
                  <div class="header-actions">
                    <button class="icon-btn"><span class="material-symbols-outlined" style="font-size: 22px;">open_in_new</span></button>
                    <button class="icon-btn" onclick="document.querySelector('.maplibregl-popup').remove()">
                      <span class="material-symbols-outlined" style="font-size: 22px;">close</span>
                    </button>
                  </div>
                </div>
                
                <div class="illustration-container">
                  <svg class="pump-svg-main" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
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
                </div>
                
                <div class="card-footer">
                  <div class="footer-left">
                    <h1>La Salle<br><span>23-001</span></h1>
                    <div class="status-tag-box">
                      Held by Production <div class="status-sq"></div>
                    </div>
                  </div>
                  <div class="footer-right">
                    28.3456<br>-99.4567
                  </div>
                </div>
                
                <div class="tabs-data-container" style="margin-top: 20px; border-top: 1px solid rgba(0,0,0,0.06);">
                   ${tabsHtml}
                   <div class="tabs-header" style="padding: 0; border: none; margin-bottom: 0;">${headerHtml}</div>
                   <div class="inspect-tabs-content-area">${contentHtml}</div>
                </div>
              </div>
              
              <div class="action-bar-island">
                <button><span class="material-symbols-outlined">shopping_bag</span></button>
                <button><span class="material-symbols-outlined">chat_bubble</span></button>
                <button onclick="window.dispatchEvent(new CustomEvent('export-geojson', {detail: ${JSON.stringify(features[0])}}))">
                  <span class="material-symbols-outlined">qr_code_scanner</span>
                </button>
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

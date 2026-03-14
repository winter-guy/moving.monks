import { Component, ViewChild, ElementRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OnemapsLibComponent } from '../../projects/onemaps-lib/src/public-api';
import maplibregl from 'maplibre-gl';
import { PhotonSearchComponent } from './photon-search.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, OnemapsLibComponent, PhotonSearchComponent],
  template: `
    <div class="app-container">
      <div style="position:absolute; top: 12px; left: 12px; z-index: 2;">
        <app-photon-search (locationSelected)="onSearchResult($event)"></app-photon-search>
      </div>
      <div class="map-container" [class.sidebar-open]="selectedFeature && isMajorFeature()">
        <lib-onemaps-lib #onemaps (mapClick)="onMapClick($event)" (mapDblClick)="onMapDblClick($event)"></lib-onemaps-lib>
      </div>
      
      <div class="sidebar right-sidebar" *ngIf="selectedFeature && isMajorFeature()">
        <div class="sidebar-header">
          <h3>{{ getFeatureName() }}</h3>
          <button class="close-btn" (click)="closeSidebar()">×</button>
        </div>
        <div class="sidebar-content">
          <p class="category">{{ getFeatureCategory() }}</p>
          
          <div class="info-group" *ngIf="selectedFeature.properties['address'] || selectedFeature.properties['addr:street']">
            <h4>Address</h4>
            <p>{{ getAddress() }}</p>
          </div>

          <div class="info-group">
            <h4>Coordinates</h4>
            <p>{{ selectedLngLat.lat.toFixed(6) }}, {{ selectedLngLat.lng.toFixed(6) }}</p>
          </div>
          
          <div class="properties-list">
            <h4>Details</h4>
            <div class="property-item" *ngFor="let prop of getPropertiesList()">
              <span class="prop-key">{{ prop.key }}</span>
              <span class="prop-value">{{ prop.value }}</span>
            </div>
          </div>
        </div>
      </div>
      
      <div class="bottom-snackbar" *ngIf="selectedFeature && !isMajorFeature()">
        <div class="snackbar-content">
          <div class="snackbar-info">
            <strong>{{ getFeatureName() }}</strong>
            <span>{{ selectedLngLat.lat.toFixed(6) }}, {{ selectedLngLat.lng.toFixed(6) }}</span>
          </div>
          <button class="close-btn snackbar-close" (click)="closeSidebar()">×</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      height: 100vh;
      width: 100vw;
      overflow: hidden;
      font-family: 'Roboto', 'Inter', system-ui, sans-serif;
    }
    
    .app-container {
      display: flex;
      height: 100%;
      width: 100%;
      position: relative;
    }
    
    .map-container {
      flex: 1;
      height: 100%;
      transition: margin-right 0.3s ease;
    }
    
    .map-container.sidebar-open {
      /* When sidebar is open, it compresses the map slightly or just overlaps */
    }
    
    .right-sidebar {
      width: 350px;
      height: 100%;
      background: white;
      box-shadow: -2px 0 10px rgba(0,0,0,0.1);
      position: absolute;
      right: 0;
      top: 0;
      z-index: 1000;
      display: flex;
      flex-direction: column;
      animation: slideIn 0.3s ease;
    }
    
    @keyframes slideIn {
      from { transform: translateX(100%); }
      to { transform: translateX(0); }
    }
    
    .bottom-snackbar {
      position: absolute;
      bottom: 24px;
      left: 50%;
      transform: translateX(-50%);
      background: white;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 1000;
      padding: 12px 20px;
      min-width: 300px;
      animation: slideUp 0.3s ease;
    }
    
    @keyframes slideUp {
      from { transform: translate(-50%, 100%); opacity: 0; }
      to { transform: translate(-50%, 0); opacity: 1; }
    }
    
    @keyframes bounceDrop {
      0% { transform: translateY(-40px); opacity: 0; }
      50% { transform: translateY(0); opacity: 1; }
      65% { transform: translateY(-10px); }
      80% { transform: translateY(0); }
      90% { transform: translateY(-4px); }
      100% { transform: translateY(0); }
    }
    
    .snackbar-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
    }
    
    .snackbar-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    
    .snackbar-info strong {
      color: #333;
      font-size: 0.95rem;
    }
    
    .snackbar-info span {
      color: #666;
      font-size: 0.8rem;
    }
    
    .snackbar-close {
      width: 24px;
      height: 24px;
      padding: 0;
      font-size: 1.2rem;
    }
    
    .sidebar-header {
      padding: 20px;
      border-bottom: 1px solid #eee;
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #f8f9fa;
    }
    
    .sidebar-header h3 {
      margin: 0;
      font-size: 1.25rem;
      color: #333;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    
    .close-btn {
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      color: #666;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
    }
    
    .close-btn:hover {
      background: #eee;
      color: #333;
    }
    
    .sidebar-content {
      padding: 20px;
      overflow-y: auto;
      flex: 1;
    }
    
    .category {
      color: #0066cc;
      font-weight: 500;
      text-transform: capitalize;
      margin-top: 0;
      margin-bottom: 20px;
    }
    
    .info-group {
      margin-bottom: 20px;
    }
    
    .info-group h4 {
      margin: 0 0 8px 0;
      color: #666;
      font-size: 0.875rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .info-group p {
      margin: 0;
      color: #333;
      line-height: 1.5;
    }
    
    .properties-list h4 {
      margin: 0 0 12px 0;
      color: #666;
      font-size: 0.875rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .property-item {
      display: flex;
      flex-direction: column;
      margin-bottom: 12px;
      background: #f8f9fa;
      padding: 10px;
      border-radius: 6px;
    }
    
    .prop-key {
      font-size: 0.75rem;
      color: #666;
      margin-bottom: 4px;
      font-family: monospace;
    }
    
    .prop-value {
      font-size: 0.875rem;
      color: #333;
      word-break: break-word;
    }

    /* Dark mode support */
    @media (prefers-color-scheme: dark) {
      .right-sidebar {
        background: #242424;
        box-shadow: -2px 0 10px rgba(0,0,0,0.5);
      }
      .sidebar-header {
        background: #1a1a1a;
        border-bottom-color: #333;
      }
      .sidebar-header h3 {
        color: #fff;
      }
      .close-btn {
        color: #aaa;
      }
      .close-btn:hover {
        background: #333;
        color: #fff;
      }
      .bottom-snackbar {
        background: #242424;
        box-shadow: 0 4px 12px rgba(0,0,0,0.5);
      }
      .snackbar-info strong {
        color: #fff;
      }
      .snackbar-info span {
        color: #aaa;
      }
      .category {
        color: #4da6ff;
      }
      .info-group h4, .properties-list h4 {
        color: #aaa;
      }
      .info-group p {
        color: #eee;
      }
      .property-item {
        background: #333;
      }
      .prop-key {
        color: #aaa;
      }
      .prop-value {
        color: #eee;
      }
    }
  `]
})
export class AppComponent {
  @ViewChild('onemaps') onemaps!: OnemapsLibComponent;
  
  selectedFeature: any = null;
  selectedLngLat: any = null;
  private currentMarker: maplibregl.Marker | null = null;
  
  onSearchResult(feature: any) {
    const map = this.onemaps?.getMap();
    if (!map) return;
    const [lng, lat] = feature.geometry.coordinates;
    const extent = feature.properties.extent; // [minLon, minLat, maxLon, maxLat]
    
    if (extent) {
      map.fitBounds([
        [extent[0], extent[1]], // southwestern corner
        [extent[2], extent[3]]  // northeastern corner
      ], { padding: 40, maxZoom: 16 });
    } else {
      map.flyTo({ center: [lng, lat], zoom: 16 });
    }
  }
  
  onMapClick(event: any) {
    const { lngLat, features } = event;
    
    // We prioritize POI layers
    let targetFeature = features.find((f: any) => f.layer.id === 'poi-labels' || f.layer.id === 'places');
    
    // Fallback to building layer
    if (!targetFeature) {
      targetFeature = features.find((f: any) => f.layer.id === 'buildings');
    }
    
    if (targetFeature) {
      this.selectedFeature = targetFeature;
      this.selectedLngLat = lngLat;
      
      // Remove dropped pin if we selected a footprint/poi
      if (this.currentMarker) {
        this.currentMarker.remove();
        this.currentMarker = null;
      }
    } else {
      // Single click on empty space clears selection
      this.closeSidebar();
    }
  }

  onMapDblClick(event: any) {
    const { lngLat, features } = event;
    const map = this.onemaps.getMap();
    if (!map) return;

    let targetFeature = features.find((f: any) => f.layer.id === 'poi-labels' || f.layer.id === 'places');
    if (!targetFeature) {
      targetFeature = features.find((f: any) => f.layer.id === 'buildings');
    }

    if (targetFeature) {
      // Double clicking a footprint shouldn't drop a pin, just select it
      this.onMapClick(event);
      return;
    }

    // Double clicking empty space creates a Dropped Pin
    this.selectedFeature = {
      properties: {
        name: 'Dropped Pin',
        kind: 'Location'
      }
    };
    this.selectedLngLat = lngLat;

    // Add or move marker
    if (this.currentMarker) {
      this.currentMarker.setLngLat([lngLat.lng, lngLat.lat]);
      const el = this.currentMarker.getElement();
      el.style.animation = 'none';
      void el.offsetWidth; // trigger reflow
      el.style.animation = 'bounceDrop 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94) both';
    } else {
      const el = document.createElement('div');
      el.style.animation = 'bounceDrop 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94) both';
      el.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#F2567A" class="size-6" width="32" height="32" style="filter: drop-shadow(0px 4px 4px rgba(0,0,0,0.25)); margin-top: -16px;">
  <path fill-rule="evenodd" d="m11.54 22.351.07.04.028.016a.76.76 0 0 0 .723 0l.028-.015.071-.041a16.975 16.975 0 0 0 1.144-.742 19.58 19.58 0 0 0 2.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 0 0-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 0 0 2.682 2.282 16.975 16.975 0 0 0 1.145.742ZM12 13.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" clip-rule="evenodd" />
</svg>`;
      
      this.currentMarker = new maplibregl.Marker({ element: el })
        .setLngLat([lngLat.lng, lngLat.lat])
        .addTo(map);
    }
  }
  
  closeSidebar() {
    this.selectedFeature = null;
    if (this.currentMarker) {
      this.currentMarker.remove();
      this.currentMarker = null;
    }
  }

  isMajorFeature(): boolean {
    if (!this.selectedFeature?.properties) return false;
    const props = this.selectedFeature.properties;
    return !!(props.amenity || props.leisure || props.shop || props.tourism || props.building);
  }
  
  getFeatureName(): string {
    if (!this.selectedFeature) return '';
    const props = this.selectedFeature.properties;
    return props.name || props.name_en || props.title || 'Unknown Location';
  }
  
  getFeatureCategory(): string {
    if (!this.selectedFeature) return '';
    const props = this.selectedFeature.properties;
    return props.amenity || props.shop || props.leisure || props.tourism || props.kind || props.class || 'Point of Interest';
  }
  
  getAddress(): string {
    if (!this.selectedFeature) return '';
    const props = this.selectedFeature.properties;
    const parts = [];
    if (props['addr:housenumber']) parts.push(props['addr:housenumber']);
    if (props['addr:street']) parts.push(props['addr:street']);
    if (props.address) return props.address;
    return parts.join(' ');
  }
  
  getPropertiesList(): {key: string, value: string}[] {
    if (!this.selectedFeature) return [];
    const props = this.selectedFeature.properties;
    const skipKeys = ['name', 'name_en', 'name_int'];
    
    return Object.keys(props)
      .filter(key => !skipKeys.includes(key) && props[key] !== null && props[key] !== '')
      .map(key => ({
        key,
        value: String(props[key])
      }))
      .sort((a, b) => a.key.localeCompare(b.key));
  }
}

import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OnemapsLibComponent } from '../../projects/onemaps-lib/src/public-api';
import maplibregl from 'maplibre-gl';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, OnemapsLibComponent],
  template: `
    <div class="app-wrapper">
      <div class="scale-bar">
        <div class="scale-labels"><span>3,000</span><span>2,000</span><span>1,000</span><span>0</span></div>
        <div class="scale-line"><span></span><span></span><span></span></div>
      </div>
      
      <div class="bottom-control-bar">
        <button class="active-icon" style="background:#FFF8B0;"><span class="material-symbols-outlined">auto_awesome</span></button>
        <button><span class="material-symbols-outlined">menu</span></button>
        <button><span class="material-symbols-outlined">location_on</span></button>
        <button><span class="material-symbols-outlined">layers</span></button>
        <button><span class="material-symbols-outlined">public</span></button>
        <button (click)="onemaps.resetNorth()"><span class="material-symbols-outlined">navigation</span></button>
        <button (click)="onemaps.toggle3D()"><span class="material-symbols-outlined">3d_rotation</span></button>
        <button><span class="material-symbols-outlined">crop_free</span></button>
        <div class="v-divider"></div>
        <button (click)="onemaps.zoomIn()"><span class="material-symbols-outlined">add</span></button>
        <button (click)="onemaps.zoomOut()"><span class="material-symbols-outlined">remove</span></button>
      </div>
      
      <!-- LEFT OVERLAY -->
      <div class="left-overlay">
        <!-- Top Row -->
        <div class="logo-box">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="#333">
             <circle cx="6" cy="6" r="1.5" /><circle cx="12" cy="6" r="1.5" /><circle cx="18" cy="6" r="1.5" />
             <circle cx="6" cy="12" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="18" cy="12" r="1.5" />
             <circle cx="6" cy="18" r="1.5" /><circle cx="12" cy="18" r="1.5" /><circle cx="18" cy="18" r="1.5" />
          </svg>
        </div>
        <div class="search-container">
          <span class="material-symbols-outlined">search</span>
          <input type="text" placeholder="Search">
        </div>
        
        <!-- Title Row -->
        <button class="back-btn">
          <span class="material-symbols-outlined" style="font-size: 18px;">arrow_back</span>
        </button>
        <!-- Combined Panel -->
        <div class="combined-panel">
          <!-- Icon Sidebar -->
          <div class="icon-sidebar">
            <button class="nav-item"><span class="material-symbols-outlined">home</span></button>
            <button class="nav-item"><span class="material-symbols-outlined">pageview</span></button>
            <button class="nav-item active"><span class="material-symbols-outlined">map</span></button>
            <button class="nav-item"><span class="material-symbols-outlined">change_history</span></button>
            <button class="nav-item"><span class="material-symbols-outlined">swap_horiz</span></button>
            <button class="nav-item"><span class="material-symbols-outlined">bar_chart</span></button>
            <button class="nav-item"><span class="material-symbols-outlined">description</span></button>
            <button class="nav-item"><span class="material-symbols-outlined">calendar_today</span></button>
            <button class="nav-item"><span class="material-symbols-outlined">account_tree</span></button>
            <button class="nav-item"><span class="material-symbols-outlined">location_on</span></button>
            
            <div class="nav-bottom">
              <button class="nav-item"><span class="material-symbols-outlined">notifications</span></button>
              <button class="nav-item"><span class="material-symbols-outlined">settings</span></button>
            </div>
          </div>
          
          <!-- Tract Widget Area -->
          <div class="tract-widget-area">
            <div class="tract-widget">
              <div class="widget-header">
                <span class="widget-subtitle">Tract in La Salle, TX</span>
                <div class="widget-actions">
                  <button><span class="material-symbols-outlined">open_in_new</span></button>
                  <button><span class="material-symbols-outlined">close</span></button>
                </div>
              </div>
              
              <h2 class="widget-title">Rancho<br>De La Tierra Roja 1H</h2>
              <div class="status-tags">
                <span class="tag tag-oil">OIL <span class="dot blue"></span></span>
                <span class="tag tag-active">Active <span class="dot green"></span></span>
              </div>
              
              <div class="stats-grid">
                <div class="stat-box">
                  <span class="stat-label">BOPD</span>
                  <div class="sparkline-placeholder">
                    <svg width="60" height="15" viewBox="0 0 60 15"><path d="M0,10 L10,12 L20,8 L30,10 L40,5 L50,8 L60,2" stroke="#111" stroke-width="1.5" fill="none"/><rect x="40" y="0" width="20" height="15" fill="#FFF8B0" opacity="0.5"/></svg>
                  </div>
                  <div class="stat-value">500 <span class="stat-unit">/Day</span></div>
                </div>
                <div class="stat-box">
                  <span class="stat-label">OPEX</span>
                  <div class="sparkline-placeholder">
                     <svg width="60" height="15" viewBox="0 0 60 15"><circle cx="5" cy="10" r="1" fill="#111"/><circle cx="15" cy="12" r="1" fill="#111"/><circle cx="25" cy="8" r="1" fill="#111"/><circle cx="35" cy="10" r="1.5" fill="#111"/><circle cx="45" cy="5" r="2" fill="#111"/><circle cx="55" cy="3" r="2" fill="#111"/></svg>
                  </div>
                  <div class="stat-value">$15.50 <span class="stat-unit">/bbl</span></div>
                </div>
                <div class="stat-box full-width" style="border-bottom: 1px solid rgba(0,0,0,0.06); padding-bottom: 24px;">
                  <div style="display: flex; justify-content: space-between; align-items:flex-end; width: 100%;">
                    <div>
                      <span class="stat-label">P1 Oil</span>
                    </div>
                    <div class="stat-value large">3.5 <span class="stat-unit">M/bbls</span></div>
                  </div>
                  <div class="bar-chart-placeholder">
                    <div class="bar"></div><div class="bar"></div><div class="bar"></div><div class="bar"></div><div class="bar"></div>
                    <div class="bar"></div><div class="bar"></div><div class="bar"></div><div class="bar"></div><div class="bar"></div>
                    <div class="bar"></div><div class="bar"></div><div class="bar"></div><div class="bar highlight"></div><div class="bar highlight"></div>
                    <div class="bar highlight"></div><div class="bar highlight"></div><div class="bar highlight"></div><div class="bar highlight"></div><div class="bar highlight"></div>
                  </div>
                </div>
                <div class="stat-box" style="padding-top: 8px;">
                  <span class="stat-label">Wells</span>
                  <div class="pie-placeholder">
                    <div class="square-dot"></div>
                  </div>
                  <div class="stat-value">15</div>
                </div>
                <div class="stat-box" style="padding-top: 8px; border-left: 1px solid rgba(0,0,0,0.06); padding-left: 16px;">
                  <span class="stat-label">Uptime</span>
                  <div class="gauge-placeholder">
                     <svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="none" stroke="#EAEAEA" stroke-width="3"/><path d="M12 2 a10 10 0 0 1 10 10" fill="none" stroke="#FFD700" stroke-width="3"/><circle cx="12" cy="12" r="3" fill="#111"/></svg>
                  </div>
                  <div class="stat-value">98.5</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Map Area -->
      <div class="map-area">
        <div class="map-container">
          <lib-onemaps-lib #onemaps (mapClick)="onMapClick($event)"></lib-onemaps-lib>
        </div>
        
        <!-- Top Map Controls removed -->
        
        
        
        <!-- Bottom Control Bar -->
      </div>

      <!-- Right Panel -->
      <div class="right-panel">
        <div class="panel-header">
          <span class="panel-subtitle">Well in La Salle, Tx</span>
          <div class="panel-actions">
            <button><span class="material-symbols-outlined">open_in_new</span></button>
            <button><span class="material-symbols-outlined">close</span></button>
          </div>
        </div>
        
        <h1 class="panel-title">
          {{ selectedFeature?.properties?.name || 'La Salle' }}<br>
          <span class="title-light">{{ selectedFeature?.properties?.id || '23-001' }}</span>
        </h1>
        
        <div class="legend-tags">
          <div class="legend-item"><span>Owned</span><div class="dot blue"></div></div>
          <div class="legend-item"><span>RI</span><div class="dot orange"></div></div>
          <div class="legend-item"><span>Held by Production</span><div class="dot green"></div></div>
        </div>

        <!-- New Tabs Section -->
        <div class="sidebar-tabs-container">
          <div class="sidebar-tab active">Properties</div>
          <div class="sidebar-tab">Insights</div>
          <div class="sidebar-tab">History</div>
        </div>

        <div class="dynamic-properties-list" *ngIf="selectedFeature">
          <div class="prop-item" *ngFor="let prop of selectedFeature.properties | keyvalue">
            <span class="prop-label">{{ prop.key }}</span>
            <span class="prop-value">{{ prop.value }}</span>
          </div>
        </div>
        
        <div class="stats-row" style="margin-top: 40px;">
          <div class="stat-item">
            <span class="stat-label">Interests</span>
            <span class="stat-value">02</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Investments</span>
            <span class="stat-value">$ 2.1 m</span>
          </div>
        </div>
        <div class="stats-row">
          <div class="stat-item">
            <span class="stat-label">Net Acres</span>
            <span class="stat-value">628.1</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Royalty Acres</span>
            <span class="stat-value">0.0000</span>
          </div>
        </div>
        
        <div class="well-actions-container">
           <button class="action-btn">Well actions <span class="material-symbols-outlined" style="font-size: 18px; margin-left: 8px;">expand_more</span></button>
        </div>
        
        <div class="orange-section">
          <div class="orange-bg-lines"></div>
          <div class="orange-content">
            <div class="orange-header">
              <span class="orange-label">Survey</span>
              <h2>I&GN RR CO 23 -001</h2>
              <span class="lease-info">1 active lease</span>
            </div>
            
            <div class="depth-chart-v2">
              <div class="scale-container">
                <div class="scale-label-row">
                  <span>{{ selectedFeature?.properties?.total_depth || '3,000' }}</span>
                  <span>{{ (selectedFeature?.properties?.total_depth / 1.5).toFixed(0) || '2,000' }}</span>
                  <span>{{ (selectedFeature?.properties?.total_depth / 3).toFixed(0) || '1,000' }}</span>
                  <span>0</span>
                </div>
                <div class="scale-line">
                  <div class="tick"></div>
                  <div class="tick"></div>
                  <div class="tick"></div>
                  <div class="tick"></div>
                </div>
              </div>
              
              <div class="depth-profile-graph">
                 <svg width="100%" height="80" viewBox="0 0 300 80" preserveAspectRatio="none">
                    <path [attr.d]="getDepthPath(selectedFeature, 1)" stroke="rgba(255,255,255,0.6)" stroke-width="2" fill="none" />
                    <path [attr.d]="getDepthPath(selectedFeature, 2)" stroke="rgba(255,255,255,0.4)" stroke-width="1.5" fill="none" />
                 </svg>
              </div>
            </div>
            
            <div class="orange-details">
              <div class="detail-row"><span class="label">Code</span><span class="value">{{ selectedFeature?.properties?.code || 'ND1- EagleFord' }}</span></div>
              <div class="detail-row"><span class="label">Type</span><span class="value">{{ selectedFeature?.properties?.type || 'Royalty' }}</span></div>
              <div class="detail-row"><span class="label">Ownership</span><span class="value">{{ selectedFeature?.properties?.ownership || '0.7500000000' }}</span></div>
              <div class="detail-row"><span class="label">Net Acres</span><span class="value">{{ selectedFeature?.properties?.net_acres || '480.00' }}</span></div>
              <div class="detail-row"><span class="label">Status</span><span class="value">{{ selectedFeature?.properties?.status || 'Active' }}</span></div>
            </div>
            
            <div class="orange-bottom-actions">
              <button><span class="material-symbols-outlined">arrow_back</span></button>
              <button><span class="material-symbols-outlined">arrow_forward</span></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200');
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

    :host {
      display: block;
      height: 100vh;
      width: 100vw;
      overflow: hidden;
      font-family: 'Inter', system-ui, sans-serif;
      background: #EAEAEA;
      color: #1a1a1a;
    }
    
    .material-symbols-outlined {
      font-size: 20px;
      font-weight: 300;
    }
    
    button {
      background: none;
      border: none;
      cursor: pointer;
      padding: 0;
      color: inherit;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .app-wrapper {
      display: flex;
      height: 100vh;
      width: 100vw;
      position: relative;
    }
    
    /* LEFT OVERLAY STYLES */
    .left-overlay {
      position: absolute;
      top: 0;
      left: 0;
      bottom: 0;
      width: 440px;
      pointer-events: none;
      z-index: 100;
    }
    .left-overlay > * { pointer-events: auto; }

    .logo-box {
      position: absolute;
      top: 12px;
      left: 12px;
      width: 56px;
      height: 56px;
      background: #FAF1BC;
      border-radius: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 12px rgba(0,0,0,0.05);
    }
    
    .search-container {
      position: absolute;
      top: 30px;
      left: 92px;
      display: flex;
      align-items: center;
      gap: 12px;
      color: #666;
    }
    
    .search-container input {
      background: none;
      border: none;
      font-size: 18px;
      font-family: inherit;
      outline: none;
      color: #111;
      width: 150px;
    }
    
    .search-container input::placeholder { color: #888; }
    
    .back-btn {
      position: absolute;
      top: 68px;
      left: 12px;
      width: 56px;
      height: 44px; /* match line height of title roughly for centering */
      color: #333;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .page-title {
      position: absolute;
      top: 140px;
      left: 104px;
      font-size: 42px;
      font-weight: 700;
      line-height: 1.05;
      letter-spacing: -1px;
      margin: 0;
      color: #222;
    }
    
    .combined-panel {
      position: absolute;
      top: 112px;
      left: 12px;
      bottom: 12px;
      display: flex;
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(50px);
      border-radius: 0;
      box-shadow: 0 12px 40px rgba(0,0,0,0.06);
    }
    
    .icon-sidebar {
      width: 56px;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 24px 0;
      border-right: 1px solid rgba(0,0,0,0.05);
    }
    
    .nav-item {
      width: 40px;
      height: 40px;
      color: #777;
      margin-bottom: 12px;
      transition: all 0.2s;
      position: relative;
    }
    
    .nav-item:hover { color: #111; }
    
    .nav-item.active {
      color: #111;
    }
    
    .nav-item.active::before {
      content: '';
      position: absolute;
      left: -8px;
      top: 50%;
      transform: translateY(-50%);
      width: 2px;
      height: 16px;
      background: #111;
      border-radius: 0 2px 2px 0;
    }
    
    .nav-bottom { margin-top: auto; }
    
    .tract-widget-area {
      width: 320px;
      display: flex;
      flex-direction: column;
      overflow-y: auto;
    }
    
    .tract-widget {
      padding: 24px;
    }
    
    .widget-header, .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }
    
    .widget-subtitle, .panel-subtitle {
      font-size: 11px;
      color: #666;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .widget-actions button, .panel-actions button {
      color: #999;
      margin-left: 8px;
    }
    
    .widget-actions button:hover, .panel-actions button:hover {
      color: #111;
    }
    
    .widget-title {
      font-size: 20px;
      font-weight: 600;
      line-height: 1.2;
      margin: 0 0 16px 0;
    }
    
    .status-tags {
      display: flex;
      gap: 12px;
      margin-bottom: 24px;
    }
    
    .tag {
      font-size: 11px;
      color: #666;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    
    .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      display: inline-block;
    }
    
    .dot.blue { background: #2A60FF; }
    .dot.green { background: #22C55E; }
    .dot.orange { background: #FF5A00; }
    
    .stats-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px 16px;
    }
    
    .stat-box {
      display: flex;
      flex-direction: column;
    }
    
    .stat-box.full-width {
      grid-column: 1 / -1;
    }
    
    .stat-label {
      font-size: 11px;
      color: #666;
      margin-bottom: 8px;
    }
    
    .stat-value {
      font-size: 18px;
      font-weight: 500;
      margin-top: 8px;
    }
    
    .stat-value.large {
      font-size: 24px;
      margin-top: 0;
    }
    
    .stat-unit {
      font-size: 11px;
      color: #666;
      font-weight: 400;
    }
    
    .sparkline-placeholder {
      height: 20px;
      display: flex;
      align-items: center;
    }
    
    .bar-chart-placeholder {
      display: flex;
      align-items: flex-end;
      height: 40px;
      gap: 2px;
      margin-top: 8px;
    }
    
    .bar-chart-placeholder .bar {
      flex: 1;
      background: #EAEAEA;
      height: 20%;
    }
    .bar-chart-placeholder .bar:nth-child(even) { height: 40%; }
    .bar-chart-placeholder .bar:nth-child(3n) { height: 60%; }
    .bar-chart-placeholder .bar.highlight { background: #FFF8B0; height: 80%; }
    
    .pie-placeholder {
      height: 24px;
      display: flex;
      align-items: center;
    }
    
    .square-dot {
      width: 12px;
      height: 12px;
      background: #FFF8B0;
    }
    
    .gauge-placeholder {
      height: 24px;
      display: flex;
      align-items: center;
    }
    
    /* MAP AREA */
    .map-area {
      flex: 1;
      position: relative;
      background: #E1E1E1; /* Placeholder map background */
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    
    .map-container {
      position: absolute;
      inset: 0;
      z-index: 1;
    }
    
    .map-top-controls {
      position: absolute;
      top: 24px;
      right: 24px;
      left: 24px;
      display: flex;
      justify-content: space-between;
      z-index: 10;
    }
    
    .scale-bar {
      position: absolute;
      top: 36px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      flex-direction: column;
      align-items: center;
      z-index: 5;
    }
    
    .scale-labels {
      display: flex;
      justify-content: space-between;
      width: 300px; /* Wider */
      font-size: 10px;
      color: #666;
      margin-bottom: 2px;
    }
    
    .scale-line {
      display: flex;
      width: 300px; /* Wider */
      height: 4px;
    }
    .scale-line span {
      height: 1px;
      background: #666;
      flex: 1; /* Distribute width evenly */
      position: relative;
    }
    .scale-line span::after {
      content: '';
      position: absolute;
      right: 0;
      top: -3px;
      height: 7px;
      width: 1px;
      background: #666;
    }
    .scale-line span:first-child::before {
      content: '';
      position: absolute;
      left: 0;
      top: -3px;
      height: 7px;
      width: 1px;
      background: #666;
    }
    
    .zoom-controls {
      position: absolute;
      top: 0;
      right: 0;
      display: flex;
      background: #FFFFFF;
      border-radius: 0;
      overflow: hidden;
      box-shadow: -2px 4px 12px rgba(0,0,0,0.06);
    }
    
    .zoom-controls button {
      width: 44px;
      height: 44px;
      border-right: 1px solid #F0F0F0;
      color: #555;
    }
    .zoom-controls button:last-child {
      border-right: none;
    }
    .zoom-controls button:hover {
      background: #F8F8F8;
      color: #111;
    }
    .zoom-controls button.active {
      color: #FF5A00;
      background: #FFF8B0;
    }
    

    /* BOTTOM CONTROL BAR */
    .bottom-control-bar {
      position: absolute;
      bottom: 12px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      align-items: center;
      background: #FAFAFA;
      border-radius: 0;
      padding: 6px;
      gap: 2px;
      box-shadow: 0 4px 24px rgba(0,0,0,0.1);
      z-index: 10;
    }
    
    .bottom-control-bar button {
      width: 40px;
      height: 40px;
      border-radius: 0;
      color: #666;
      transition: all 0.2s;
    }
    
    .v-divider {
      width: 1px;
      height: 24px;
      background: rgba(0,0,0,0.1);
      margin: 0 6px;
    }
    
    .bottom-control-bar button:hover {
      background: #F1F1F1;
      color: #111;
    }
    
    .bottom-control-bar button.active-icon {
      color: #111;
    }
    
    /* RIGHT PANEL */
    .right-panel {
      position: absolute;
      top: 12px;
      right: 12px;
      bottom: 12px;
      width: 360px;
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(50px);
      border-radius: 0;
      display: flex;
      flex-direction: column;
      z-index: 90;
      box-shadow: 0 8px 32px rgba(0,0,0,0.08);
    }
    
    .panel-header {
      padding: 24px 24px 0 24px;
    }
    
    .panel-title {
      font-size: 48px;
      font-weight: 700;
      line-height: 1;
      letter-spacing: -1px;
      margin: 16px 24px 32px 24px;
    }
    
    .panel-title .title-light {
      font-weight: 300;
    }
    
    .legend-tags {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 12px;
      padding: 0 24px;
      position: absolute;
      top: 120px;
      right: 24px;
    }
    
    .legend-item {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 10px;
      color: #666;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .stats-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      padding: 0 24px;
      margin-bottom: 24px;
      gap: 24px;
    }
    
    .stat-item {
      display: flex;
      flex-direction: column;
    }
    
    .stat-item .stat-label {
      font-size: 11px;
      color: #666;
      margin-bottom: 8px;
    }
    
    .stat-item .stat-value {
      font-size: 20px;
      font-weight: 400;
    }
    
    .well-actions-container {
      padding: 0 24px;
      margin-bottom: 24px;
      display: flex;
      justify-content: flex-end;
    }
    
    .action-btn {
      background: #242424;
      color: #FFF;
      padding: 12px 20px;
      border-radius: 0;
      font-size: 13px;
      font-weight: 500;
      transition: background 0.2s;
    }
    
    .action-btn:hover {
      background: #111;
    }
    
    .orange-section {
      margin-top: auto;
      background: #FF5A00;
      color: #FFF;
      flex: 1;
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    
    .sidebar-tabs-container {
      display: flex;
      margin-top: 24px;
      border-bottom: 1px solid rgba(0,0,0,0.05);
      gap: 20px;
    }
    
    .sidebar-tab {
      padding: 10px 0;
      font-size: 13px;
      font-weight: 500;
      color: #888;
      cursor: pointer;
      position: relative;
    }
    
    .sidebar-tab.active {
      color: #1a1a1a;
    }
    
    .sidebar-tab.active::after {
      content: '';
      position: absolute;
      bottom: -1px;
      left: 0;
      right: 0;
      height: 2px;
      background: #FF5A00;
    }
    
    .dynamic-properties-list {
      margin-top: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      max-height: 300px;
      overflow-y: auto;
      padding-right: 8px;
    }
    
    .prop-item {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      padding-bottom: 8px;
      border-bottom: 1px solid rgba(0,0,0,0.03);
    }
    
    .prop-label {
      font-size: 12px;
      color: #666;
      font-family: 'JetBrains Mono', monospace;
      text-transform: uppercase;
      letter-spacing: 0.02em;
    }
    
    .prop-value {
      font-size: 13px;
      font-weight: 500;
      color: #1a1a1a;
      text-align: right;
      word-break: break-all;
    }
    
    .orange-bg-lines {
      position: absolute;
      inset: 0;
      opacity: 0.2;
      background-image: 
        linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px);
      background-size: 40px 40px;
      pointer-events: none;
    }
    
    .orange-content {
      position: relative;
      z-index: 1;
      padding: 32px 24px;
      display: flex;
      flex-direction: column;
      height: 100%;
      box-sizing: border-box;
    }
    
    .orange-header {
      margin-bottom: 32px;
    }
    
    .orange-label {
      font-size: 13px;
      font-weight: 500;
      display: block;
      margin-bottom: 4px;
    }
    
    .orange-header h2 {
      font-size: 20px;
      font-weight: 600;
      margin: 0 0 8px 0;
    }
    
    .lease-info {
      font-size: 13px;
      opacity: 0.8;
    }
    
    .depth-chart {
      position: relative;
      margin-bottom: 40px;
      padding: 20px 0;
      flex: 1;
    }
    
    .depth-line {
      height: 1px;
      background: rgba(255,255,255,0.3);
      width: 100%;
      position: absolute;
    }
    
    .depth-line.top { top: 0; }
    .depth-line.bottom { bottom: 0; }
    
    .depth-marker {
      position: absolute;
      left: 0;
      display: flex;
      align-items: center;
      gap: 16px;
    }
    
    .depth-marker.top-marker { top: -12px; }
    .depth-marker.bottom-marker { bottom: -12px; }
    
    .depth-marker .depth-label {
      font-size: 11px;
      opacity: 0.8;
      width: 40px;
    }
    
    .depth-marker .depth-value {
      font-size: 24px;
      font-weight: 300;
    }
    
    .depth-marker .unit {
      font-size: 14px;
    }
    
    .orange-details {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-bottom: 32px;
    }
    
    .detail-row {
      display: grid;
      grid-template-columns: 100px 1fr;
      font-size: 11px;
    }
    
    .detail-row .label {
      opacity: 0.7;
    }
    
    .detail-row .value {
      font-weight: 500;
    }
    
    .orange-bottom-actions {
      display: flex;
      justify-content: flex-end;
      gap: 2px;
      margin-top: auto;
    }
    
    .orange-bottom-actions button {
      width: 48px;
      height: 48px;
      background: #242424;
      color: #FFF;
    }
    
    .orange-bottom-actions button:first-child {
      border-radius: 0;
    }
    
    .orange-bottom-actions button:last-child {
      border-radius: 0;
    }
    
    .orange-bottom-actions button:hover {
      background: #111;
    }

  `]
})
export class AppComponent {
  @ViewChild('onemaps') onemaps!: OnemapsLibComponent;
  selectedFeature: any = null;

  onMapClick(event: any) {
    if (event.features && event.features.length > 0) {
      this.selectedFeature = event.features[0];
      this.onemaps.highlightFeature(this.selectedFeature);
    }
  }

  constructor() {
    // Listen for the custom export event from the popup
    window.addEventListener('export-geojson', (e: any) => {
      if (this.onemaps) this.onemaps.exportGeoJSON(e.detail);
    });
  }

  getDepthPath(feature: any, layer: number): string {
    if (!feature) return layer === 1 ? "M0,40 Q75,20 150,50 T300,30" : "M0,60 Q100,40 200,70 T300,50";
    const id = feature.properties?.id || "1";
    const seed = id.split('').reduce((a:any, b:any) => a + b.charCodeAt(0), 0);
    
    if (layer === 1) {
      const h = 20 + (seed % 40);
      return `M0,40 Q75,${h} 150,50 T300,30`;
    } else {
      const h = 40 + (seed % 30);
      return `M0,60 Q100,${h} 200,70 T300,50`;
    }
  }
}

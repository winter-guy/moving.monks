import { Component, EventEmitter, Input, Output, ElementRef, HostListener } from '@angular/core';

@Component({
  selector: 'app-map-controls',
  standalone: true,
  template: `
    <div class="gm-layer-wrapper">
      <button class="gm-layer-button" [class.active]="isMenuOpen" title="Map Controls" (click)="isMenuOpen = !isMenuOpen">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M11.99 18.54l-7.37-5.73L3 14.07l9 7 9-7-1.63-1.27-7.38 5.74zM12 16l7.36-5.73L21 9l-9-7-9 7 1.63 1.27L12 16z"/></svg>
      </button>

      <div class="gm-layer-menu" [class.open]="isMenuOpen">
        <div class="gm-menu-header">Map Theme</div>
        <div class="gm-options-grid" style="margin-bottom: 16px;">
          <button class="gm-option-btn theme-btn" [class.active]="theme === 'light'" (click)="toggleTheme('light')">
            <div class="gm-option-icon" style="background:#e0e0e0; border:2px solid #fff;">
               <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="#fbc02d"><path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58c-.39-.39-1.03-.39-1.41 0-.39.39-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37c-.39-.39-1.03-.39-1.41 0-.39.39-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0 .39-.39.39-1.03 0-1.41l-1.06-1.06zm1.06-10.96c.39-.39.39-1.03 0-1.41-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.36c.39-.39.39-1.03 0-1.41-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z"/></svg>
            </div>
            <span>Light</span>
          </button>
          <button class="gm-option-btn theme-btn" [class.active]="theme === 'dark'" (click)="toggleTheme('dark')">
            <div class="gm-option-icon" style="background:#2d2e30; border:2px solid #555;">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="22" height="22" fill="#90caf9"><path d="M9.37,5.51C9.19,6.15,9.1,6.82,9.1,7.5c0,4.08,3.32,7.4,7.4,7.4c0.68,0,1.35-0.09,1.99-0.27C17.45,17.19,14.93,19,12,19 c-3.86,0-7-3.14-7-7C5,9.07,6.81,6.55,9.37,5.51z M12,3c-4.97,0-9,4.03-9,9s4.03,9,9,9s9-4.03,9-9c0-0.46-0.04-0.92-0.1-1.36 c-0.98,1.37-2.58,2.26-4.4,2.26c-2.98,0-5.4-2.42-5.4-5.4c0-1.81,0.89-3.42,2.26-4.4C12.92,3.04,12.46,3,12,3L12,3z"/></svg>
            </div>
            <span>Dark</span>
          </button>
        </div>

        <div class="gm-menu-header">Map details</div>
        <div class="gm-options-grid">
          <button class="gm-option-btn" [class.active]="showBuildings" (click)="toggleLayer('buildings')">
            <div class="gm-option-icon">
               <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M17 11V3H7v4H3v14h18V11h-4zm-8-6h6v14h-6V5zm-4 6h2v8H5v-8zm14 8h-2v-6h2v6z"/></svg>
            </div>
            <span>Buildings</span>
          </button>
          <button class="gm-option-btn" [class.active]="showPoi" (click)="toggleLayer('poi-labels')">
            <div class="gm-option-icon">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
            </div>
            <span>POIs</span>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
.gm-layer-wrapper {
  position: absolute;
  bottom: 24px;
  left: 18px;
  z-index: 10;
  font-family: 'Roboto', 'Inter', system-ui, sans-serif;
}

.gm-layer-button {
  width: 44px;
  height: 44px;
  background: white;
  border: none;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.3);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
  transition: background 0.2s, color 0.2s;
  padding: 0;
}

.gm-layer-button:hover, .gm-layer-button.active {
  background: #f8f9fa;
  color: #1a73e8;
}

.gm-layer-menu {
  position: absolute;
  bottom: 0;
  left: 54px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.2);
  width: 250px;
  padding: 16px;
  opacity: 0;
  visibility: hidden;
  transform: translateX(-10px);
  transition: opacity 0.2s ease, transform 0.2s ease, visibility 0.2s ease;
  pointer-events: none;
}

.gm-layer-menu.open {
  opacity: 1;
  visibility: visible;
  transform: translateX(0);
  pointer-events: auto;
}

.gm-menu-header {
  font-size: 15px;
  font-weight: 500;
  color: #202124;
  margin-bottom: 12px;
}

.gm-options-grid {
  display: flex;
  gap: 12px;
}

.gm-option-btn {
  flex: 1;
  background: none;
  border: 2px solid transparent;
  border-radius: 8px;
  padding: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  color: #3c4043;
}

.gm-option-btn:hover {
  background: #f1f3f4;
}

.gm-option-btn.active {
  background: #e8f0fe;
  border-color: #1a73e8;
  color: #1a73e8;
}

.gm-option-icon {
  width: 44px;
  height: 44px;
  background: #f1f3f4;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s ease;
  color: #70757a;
}

.gm-option-btn.active .gm-option-icon {
  background: white;
  color: #1a73e8;
}

.theme-btn.active .gm-option-icon {
  background: inherit;
}

.gm-option-btn span {
  font-size: 13px;
  font-weight: 500;
}
  `]
})
export class MapControlsComponent {
  @Input() showBuildings = true;
  @Input() showPoi = true;
  @Input() theme: 'light' | 'dark' = 'light';

  @Output() onLayerToggle = new EventEmitter<string>();
  @Output() onThemeToggle = new EventEmitter<'light' | 'dark'>();

  isMenuOpen = false;

  constructor(private eRef: ElementRef) {}

  @HostListener('document:click', ['$event'])
  clickout(event: Event) {
    if (this.isMenuOpen && !this.eRef.nativeElement.contains(event.target)) {
      this.isMenuOpen = false;
    }
  }

  toggleLayer(layerId: string) {
    this.onLayerToggle.emit(layerId);
    this.isMenuOpen = false;
  }

  toggleTheme(t: 'light' | 'dark') {
    this.onThemeToggle.emit(t);
    this.isMenuOpen = false;
  }
}

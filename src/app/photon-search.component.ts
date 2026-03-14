import { Component, EventEmitter, Output, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-photon-search',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="search-container">
      <div class="input-wrapper">
        <svg class="search-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="#666"><path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
        <input type="text" [value]="query" placeholder="Search for places..." (input)="onInput($event)" (focus)="onFocus()" />
        <button *ngIf="query" class="clear-btn" (click)="clear()">×</button>
      </div>
      
      <ul class="results-list" *ngIf="showDropdown && results.length > 0">
        <li *ngFor="let res of results" (click)="selectResult(res)">
          <div class="res-title">{{ getTitle(res) }}</div>
          <div class="res-subtitle">{{ getSubtitle(res) }}</div>
        </li>
      </ul>
      <div class="results-list empty-state" *ngIf="showDropdown && query.length > 2 && results.length === 0">
        No results found.
      </div>
    </div>
  `,
  styles: [`
    .search-container {
      position: relative;
      width: 320px;
      font-family: 'Roboto', 'Inter', system-ui, sans-serif;
    }
    
    .input-wrapper {
      display: flex;
      align-items: center;
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 6px rgba(0,0,0,0.2);
      padding: 0 12px;
      height: 48px;
      transition: box-shadow 0.2s;
    }

    .input-wrapper:focus-within {
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    }
    
    .search-icon {
      margin-right: 12px;
      flex-shrink: 0;
    }
    
    input {
      flex: 1;
      border: none;
      outline: none;
      font-size: 15px;
      background: transparent;
      color: #333;
      width: 100%;
    }
    
    input::placeholder {
      color: #999;
    }
    
    .clear-btn {
      background: none;
      border: none;
      font-size: 20px;
      color: #999;
      cursor: pointer;
      padding: 0;
      line-height: 1;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
    }

    .clear-btn:hover {
      background: #f1f3f4;
      color: #333;
    }
    
    .results-list {
      position: absolute;
      top: 56px;
      left: 0;
      right: 0;
      background: white;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      margin: 0;
      padding: 8px 0;
      list-style: none;
      max-height: 320px;
      overflow-y: auto;
      z-index: 1000;
      animation: slideDown 0.2s ease;
    }
    
    @keyframes slideDown {
      from { opacity: 0; transform: translateY(-10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    
    .results-list li {
      padding: 10px 16px;
      cursor: pointer;
      transition: background 0.15s;
      border-bottom: 1px solid #f1f3f4;
    }

    .results-list li:last-child {
      border-bottom: none;
    }
    
    .results-list li:hover {
      background: #f8f9fa;
    }
    
    .res-title {
      font-size: 14px;
      font-weight: 500;
      color: #202124;
      margin-bottom: 4px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    
    .res-subtitle {
      font-size: 12px;
      color: #70757a;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .empty-state {
      padding: 16px;
      text-align: center;
      color: #70757a;
      font-size: 14px;
    }

    /* Dark Mode Defaults */
    @media (prefers-color-scheme: dark) {
      .input-wrapper { background: #242424; box-shadow: 0 2px 6px rgba(0,0,0,0.5); }
      .input-wrapper:focus-within { box-shadow: 0 4px 12px rgba(0,0,0,0.6); }
      input { color: #eee; }
      .search-icon { fill: #aaa; }
      .results-list { background: #242424; box-shadow: 0 4px 12px rgba(0,0,0,0.6); }
      .results-list li { border-bottom-color: #333; }
      .results-list li:hover { background: #333; }
      .res-title { color: #eee; }
      .res-subtitle { color: #aaa; }
      .empty-state { color: #aaa; }
      .clear-btn:hover { background: #333; color: #fff; }
    }
  `]
})
export class PhotonSearchComponent {
  query = '';
  results: any[] = [];
  showDropdown = false;
  private debounceTimer: any;

  @Output() locationSelected = new EventEmitter<any>();

  constructor(private eRef: ElementRef) {}

  @HostListener('document:click', ['$event'])
  clickout(event: Event) {
    if (this.showDropdown && !this.eRef.nativeElement.contains(event.target)) {
      this.showDropdown = false;
    }
  }

  onInput(e: any) {
    this.query = e.target.value;
    
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }
    
    if (this.query.length < 2) {
      this.results = [];
      this.showDropdown = false;
      return;
    }

    this.debounceTimer = setTimeout(() => {
      this.search();
    }, 300);
  }

  async search() {
    try {
      // Restrict search to Durgapur using bounding box parameter (minLon, minLat, maxLon, maxLat)
      const bbox = '87.15,23.45,87.45,23.65';
      const url = 'https://photon.komoot.io/api/?q=' + encodeURIComponent(this.query) + '&limit=5&bbox=' + bbox;
      const response = await fetch(url);
      const data = await response.json();
      this.results = data.features || [];
      this.showDropdown = true;
    } catch (err) {
      console.error('Photon search failed', err);
    }
  }

  onFocus() {
    if (this.results.length > 0) {
      this.showDropdown = true;
    }
  }

  clear() {
    this.query = '';
    this.results = [];
    this.showDropdown = false;
  }

  selectResult(res: any) {
    this.query = this.getTitle(res);
    this.showDropdown = false;
    this.locationSelected.emit(res);
  }

  getTitle(res: any): string {
    const props = res.properties;
    return props.name || props.street || props.city || 'Unknown';
  }

  getSubtitle(res: any): string {
    const props = res.properties;
    const parts = [];
    if (props.street && props.name !== props.street) parts.push(props.street);
    if (props.city && props.name !== props.city) parts.push(props.city);
    if (props.state) parts.push(props.state);
    if (props.country) parts.push(props.country);
    return parts.join(', ');
  }
}

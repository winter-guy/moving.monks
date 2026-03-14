import { Injectable } from '@angular/core';
import { Map } from 'maplibre-gl';
import { layouts, svgArray } from '@mapbox/maki';
import { LIGHT, DARK } from '@protomaps/basemaps';

import { POI_MAPPINGS } from '../config/poi.config';

@Injectable({
  providedIn: 'root'
})
export class IconService {
  async loadIcons(map: Map, theme: 'light' | 'dark') {
    const baseFlavor = theme === 'light' ? LIGHT : DARK;
    const pois = (baseFlavor as any).pois || {
      green: "#20834D",
      blue: "#1A8CBD",
      red: "#F2567A",
      pink: "#EF56BA",
      tangerine: "#CB6704",
      slategray: "#6A5B8F",
      yellow: "#FFD700",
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
      await this.loadAndAddImage(map, iconName, plainSvgUrl);
    }
  }

  private getIconColor(iconName: string, pois: any, defaultColor: string): string {
    const mapping = POI_MAPPINGS.find(m => m.icon === iconName);
    const colorCategory = mapping?.colorCategory;
    return colorCategory && pois[colorCategory] ? pois[colorCategory] : defaultColor;
  }

  private loadAndAddImage(map: Map, name: string, url: string): Promise<void> {
    return new Promise((resolve) => {
        const img = new Image(15, 15);
        img.onload = () => {
            if (map.hasImage(name)) {
                map.removeImage(name);
            }
            map.addImage(name, img, { sdf: false });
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

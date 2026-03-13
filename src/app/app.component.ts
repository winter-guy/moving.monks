import { Component } from '@angular/core';
import { OnemapsLibComponent } from '../../projects/onemaps-lib/src/public-api';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [OnemapsLibComponent],
  template: `
    <lib-onemaps-lib></lib-onemaps-lib>
  `,
  styles: [`
    :host {
      display: block;
      height: 100%;
      width: 100%;
    }
  `]
})
export class AppComponent { }

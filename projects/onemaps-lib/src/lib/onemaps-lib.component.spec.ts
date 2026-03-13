import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OnemapsLibComponent } from './onemaps-lib.component';

describe('OnemapsLibComponent', () => {
  let component: OnemapsLibComponent;
  let fixture: ComponentFixture<OnemapsLibComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OnemapsLibComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OnemapsLibComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

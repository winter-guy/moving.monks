import { TestBed } from '@angular/core/testing';

import { OnemapsLibService } from './onemaps-lib.service';

describe('OnemapsLibService', () => {
  let service: OnemapsLibService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(OnemapsLibService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

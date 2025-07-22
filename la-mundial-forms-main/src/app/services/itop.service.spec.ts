import { TestBed } from '@angular/core/testing';

import { ItopService } from './itop.service';

describe('ItopService', () => {
  let service: ItopService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ItopService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

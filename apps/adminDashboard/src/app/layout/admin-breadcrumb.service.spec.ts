import { TestBed } from '@angular/core/testing';
import { AdminBreadcrumbService } from './admin-breadcrumb.service';

describe('AdminBreadcrumbService', () => {
  let service: AdminBreadcrumbService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AdminBreadcrumbService);
  });

  it('starts without a label', () => {
    expect(service.label()).toBeNull();
  });

  it('sets and clears the label', () => {
    service.setLabel('Rose');
    expect(service.label()).toBe('Rose');

    service.setLabel(null);
    expect(service.label()).toBeNull();
  });
});
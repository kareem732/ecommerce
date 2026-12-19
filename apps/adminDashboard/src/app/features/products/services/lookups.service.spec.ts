import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import ProductsEndPoint from '../enums/end-points';
import { LookupItem, LookupsResponse } from '../interfaces/lookups.res';
import { LookupsService } from './lookups.service';

const item = (id: string): LookupItem => ({ id, title: `Title ${id}` });

const response = (data: LookupItem[], page: number, totalPages: number): LookupsResponse => ({
  status: true,
  code: 200,
  payload: { data, metadata: { page, limit: 100, total: data.length, totalPages } },
});

describe('LookupsService', () => {
  let service: LookupsService;
  let http: HttpTestingController;

  const expectPage = (url: string, page: number) =>
    http.expectOne((r) => r.url === url && r.params.get('page') === String(page));

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(LookupsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('requests categories with a large page size', () => {
    service.getAllCategories().subscribe();

    const req = expectPage(ProductsEndPoint.CATEGORIES, 1);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('limit')).toBe('100');
    req.flush(response([item('c1')], 1, 1));
  });

  it('returns the items of a single page', () => {
    let result: LookupItem[] = [];
    service.getAllCategories().subscribe((items) => (result = items));

    expectPage(ProductsEndPoint.CATEGORIES, 1).flush(response([item('c1'), item('c2')], 1, 1));

    expect(result.map((i) => i.id)).toEqual(['c1', 'c2']);
  });

  it('fetches the remaining pages and merges them in order', () => {
    let result: LookupItem[] = [];
    service.getAllCategories().subscribe((items) => (result = items));

    expectPage(ProductsEndPoint.CATEGORIES, 1).flush(response([item('c1')], 1, 3));
    expectPage(ProductsEndPoint.CATEGORIES, 2).flush(response([item('c2')], 2, 3));
    expectPage(ProductsEndPoint.CATEGORIES, 3).flush(response([item('c3')], 3, 3));

    expect(result.map((i) => i.id)).toEqual(['c1', 'c2', 'c3']);
  });

  it('uses the occasions endpoint for occasions', () => {
    let result: LookupItem[] = [];
    service.getAllOccasions().subscribe((items) => (result = items));

    expectPage(ProductsEndPoint.OCCASIONS, 1).flush(response([item('o1')], 1, 1));

    expect(result.map((i) => i.id)).toEqual(['o1']);
  });

  it('propagates http errors', () => {
    let failed = false;
    service.getAllOccasions().subscribe({ error: () => (failed = true) });

    expectPage(ProductsEndPoint.OCCASIONS, 1).flush('fail', {
      status: 500,
      statusText: 'Server Error',
    });

    expect(failed).toBe(true);
  });
});

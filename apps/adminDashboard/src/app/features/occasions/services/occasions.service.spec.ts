import { HttpContext, HttpContextToken, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SKIP_ERROR_NOTIFICATION, SKIP_SUCCESS_NOTIFICATION } from '@org/auth-service';
import OccasionsEndPoint from '../enums/end-points';
import { OCCASION, OCCASIONS_RESPONSE } from '../testing/occasions.fixture';
import { OccasionsService } from './occasions.service';

describe('OccasionsService', () => {
  let service: OccasionsService;
  let http: HttpTestingController;

  const expectList = () =>
    http.expectOne((r) => r.url === OccasionsEndPoint.OCCASIONS && r.method === 'GET');

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(OccasionsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('GET occasions with query params, skipping empty values', () => {
    service.getOccasions({ page: 2, limit: 10, search: 'wed' }).subscribe();

    const req = expectList();
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('limit')).toBe('10');
    expect(req.request.params.get('search')).toBe('wed');
    req.flush(OCCASIONS_RESPONSE);
  });

  it('skips empty search strings', () => {
    service.getOccasions({ search: '' }).subscribe();

    const req = expectList();
    expect(req.request.params.has('search')).toBe(false);
    req.flush(OCCASIONS_RESPONSE);
  });

  it('GET occasion by id', () => {
    service.getOccasionById('o1').subscribe();

    const req = http.expectOne(OccasionsEndPoint.byId('o1'));
    expect(req.request.method).toBe('GET');
    req.flush({ status: true, code: 200, payload: { occasion: OCCASION } });
  });

  it('GET product count reads metadata.total and skips the error toast', () => {
    let count: number | undefined;
    service.getProductCount('o1').subscribe((c) => (count = c));

    const req = http.expectOne((r) => r.url === OccasionsEndPoint.PRODUCTS);
    expect(req.request.params.get('occasionId')).toBe('o1');
    expect(req.request.params.get('limit')).toBe('1');
    expect(req.request.context.get(SKIP_ERROR_NOTIFICATION)).toBe(true);
    req.flush({
      status: true,
      code: 200,
      payload: { data: [], metadata: { page: 1, limit: 1, total: 8, totalPages: 8 } },
    });

    expect(count).toBe(8);
  });

  it('POST creates an occasion and skips the success toast', () => {
    const body = { title: 'Wedding', description: 'Wedding', image: 'https://cdn/x.png' };
    service.createOccasion(body).subscribe();

    const req = http.expectOne((r) => r.url === OccasionsEndPoint.OCCASIONS && r.method === 'POST');
    expect(req.request.body).toEqual(body);
    expect(req.request.context.get(SKIP_SUCCESS_NOTIFICATION)).toBe(true);
    req.flush({ status: true, code: 201, payload: OCCASION });
  });

  it('PATCH updates an occasion and skips the success toast', () => {
    service.updateOccasion('o1', { title: 'New' }).subscribe();

    const req = http.expectOne(OccasionsEndPoint.byId('o1'));
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ title: 'New' });
    expect(req.request.context.get(SKIP_SUCCESS_NOTIFICATION)).toBe(true);
    req.flush({ status: true, code: 200, payload: OCCASION });
  });

  it('DELETE removes an occasion and skips the success toast', () => {
    service.deleteOccasion('o1').subscribe();

    const req = http.expectOne(OccasionsEndPoint.byId('o1'));
    expect(req.request.method).toBe('DELETE');
    expect(req.request.context.get(SKIP_SUCCESS_NOTIFICATION)).toBe(true);
    req.flush({ status: true, code: 200 });
  });

  it('forwards a custom http context', () => {
    const token = new HttpContextToken<boolean>(() => false);
    service.getOccasions({}, new HttpContext().set(token, true)).subscribe();

    const req = expectList();
    expect(req.request.context.get(token)).toBe(true);
    req.flush(OCCASIONS_RESPONSE);
  });

  it('propagates http errors', () => {
    let failed = false;
    service.getOccasions().subscribe({ error: () => (failed = true) });

    expectList().flush('fail', { status: 500, statusText: 'Server Error' });

    expect(failed).toBe(true);
  });
});

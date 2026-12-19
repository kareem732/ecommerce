import { HttpContext, HttpContextToken, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import CategoriesEndPoint from '../enums/end-points';
import { CATEGORIES_RESPONSE, CATEGORY } from '../testing/categories.fixture';
import { CategoriesService } from './categories.service';

describe('CategoriesService', () => {
  let service: CategoriesService;
  let http: HttpTestingController;

  const expectList = () => http.expectOne((r) => r.url === CategoriesEndPoint.CATEGORIES);

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CategoriesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('GET categories with query params and skips empty values', () => {
    service.getCategories({ page: 2, limit: 10, search: 'flo' }).subscribe();

    const req = expectList();
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('limit')).toBe('10');
    expect(req.request.params.get('search')).toBe('flo');
    req.flush(CATEGORIES_RESPONSE);
  });

  it('skips empty search strings', () => {
    service.getCategories({ search: '' }).subscribe();

    const req = expectList();
    expect(req.request.params.has('search')).toBe(false);
    req.flush(CATEGORIES_RESPONSE);
  });

  it('GET category by id', () => {
    service.getCategoryById('c1').subscribe();

    const req = http.expectOne(CategoriesEndPoint.byId('c1'));
    expect(req.request.method).toBe('GET');
    req.flush({ status: true, code: 200, payload: CATEGORY });
  });

  it('POST creates a category with the body', () => {
    const body = { title: 'Flowers', image: '/api/upload/temp/x' };
    service.createCategory(body).subscribe();

    const req = http.expectOne(CategoriesEndPoint.CATEGORIES);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(body);
    req.flush({ status: true, code: 201, payload: CATEGORY });
  });

  it('PATCH updates a category', () => {
    service.updateCategory('c1', { title: 'Gifts' }).subscribe();

    const req = http.expectOne(CategoriesEndPoint.byId('c1'));
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ title: 'Gifts' });
    req.flush({ status: true, code: 200, payload: CATEGORY });
  });

  it('DELETE removes a category', () => {
    service.deleteCategory('c1').subscribe();

    const req = http.expectOne(CategoriesEndPoint.byId('c1'));
    expect(req.request.method).toBe('DELETE');
    req.flush({ status: true, code: 200 });
  });

  it('forwards the http context', () => {
    const token = new HttpContextToken<boolean>(() => false);
    service.getCategories({}, new HttpContext().set(token, true)).subscribe();

    const req = expectList();
    expect(req.request.context.get(token)).toBe(true);
    req.flush(CATEGORIES_RESPONSE);
  });

  it('propagates http errors', () => {
    let failed = false;
    service.getCategories().subscribe({ error: () => (failed = true) });

    expectList().flush('fail', { status: 500, statusText: 'Server Error' });

    expect(failed).toBe(true);
  });
});

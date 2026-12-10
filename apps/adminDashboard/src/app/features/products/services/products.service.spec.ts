import { HttpContext, HttpContextToken, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import ProductsEndPoint from '../enums/end-points';
import { PRODUCT, PRODUCTS_RESPONSE } from '../testing/products.fixture';
import { ProductsService } from './products.service';

describe('ProductsService', () => {
  let service: ProductsService;
  let http: HttpTestingController;

  const expectList = () => http.expectOne((r) => r.url === ProductsEndPoint.PRODUCTS);

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ProductsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('GET products with query params and skips empty values', () => {
    service
      .getProducts({
        page: 2,
        limit: 20,
        search: 'rose',
        sortBy: 'price',
        sortOrder: 'desc',
        minPrice: undefined,
      })
      .subscribe();

    const req = expectList();
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('limit')).toBe('20');
    expect(req.request.params.get('search')).toBe('rose');
    expect(req.request.params.get('sortBy')).toBe('price');
    expect(req.request.params.get('sortOrder')).toBe('desc');
    expect(req.request.params.has('minPrice')).toBe(false);
    req.flush(PRODUCTS_RESPONSE);
  });

  it('skips empty search strings', () => {
    service.getProducts({ search: '' }).subscribe();

    const req = expectList();
    expect(req.request.params.has('search')).toBe(false);
    req.flush(PRODUCTS_RESPONSE);
  });

  it('GET deleted products', () => {
    service.getDeletedProducts({ page: 1 }).subscribe();

    const req = http.expectOne((r) => r.url === ProductsEndPoint.DELETED);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('page')).toBe('1');
    req.flush(PRODUCTS_RESPONSE);
  });

  it('GET product by id', () => {
    let result: unknown;
    service.getProductById('p1').subscribe((res) => (result = res));

    const req = http.expectOne(ProductsEndPoint.byId('p1'));
    expect(req.request.method).toBe('GET');
    req.flush({ status: true, code: 200, payload: { product: PRODUCT } });

    expect(result).toEqual({ status: true, code: 200, payload: { product: PRODUCT } });
  });

  it('POST creates a product with the body', () => {
    const body = {
      title: 'Rose',
      description: 'desc',
      stock: 5,
      price: 10,
      categoryId: 'c1',
      cover: '/api/upload/temp/x',
      gallery: [],
    };
    service.createProduct(body).subscribe();

    const req = http.expectOne(ProductsEndPoint.PRODUCTS);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(body);
    req.flush({ status: true, code: 201, payload: PRODUCT });
  });

  it('PATCH updates a product', () => {
    service.updateProduct('p1', { stock: 100 }).subscribe();

    const req = http.expectOne(ProductsEndPoint.byId('p1'));
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ stock: 100 });
    req.flush({ status: true, code: 200, payload: PRODUCT });
  });

  it('DELETE removes a product', () => {
    service.deleteProduct('p1').subscribe();

    const req = http.expectOne(ProductsEndPoint.byId('p1'));
    expect(req.request.method).toBe('DELETE');
    req.flush({ status: true, code: 200 });
  });

  it('POST restores a product', () => {
    service.restoreProduct('p1').subscribe();

    const req = http.expectOne(ProductsEndPoint.restore('p1'));
    expect(req.request.method).toBe('POST');
    req.flush({ status: true, code: 200, payload: PRODUCT });
  });

  it('forwards the http context', () => {
    const token = new HttpContextToken<boolean>(() => false);
    service.getProducts({}, new HttpContext().set(token, true)).subscribe();

    const req = expectList();
    expect(req.request.context.get(token)).toBe(true);
    req.flush(PRODUCTS_RESPONSE);
  });

  it('propagates http errors', () => {
    let failed = false;
    service.getProducts().subscribe({ error: () => (failed = true) });

    expectList().flush('fail', { status: 500, statusText: 'Server Error' });

    expect(failed).toBe(true);
  });
});

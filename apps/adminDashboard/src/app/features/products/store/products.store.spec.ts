import { TestBed } from '@angular/core/testing';
import { Observable, of, Subject, throwError } from 'rxjs';
import { vi } from 'vitest';
import { ProductsResponse } from '../interfaces/products.res';
import { ProductsService } from '../services/products.service';
import { PRODUCT, PRODUCTS_RESPONSE } from '../testing/products.fixture';
import { ProductsStore } from './products.store';

describe('ProductsStore', () => {
  let service: {
    getProducts: ReturnType<typeof vi.fn>;
    deleteProduct: ReturnType<typeof vi.fn>;
  };
  let store: ProductsStore;

  const respondWith = (request: Observable<ProductsResponse>) =>
    service.getProducts.mockReturnValue(request);

  beforeEach(() => {
    service = { getProducts: vi.fn(), deleteProduct: vi.fn() };
    TestBed.configureTestingModule({
      providers: [ProductsStore, { provide: ProductsService, useValue: service }],
    });
    store = TestBed.inject(ProductsStore);
  });

  it('starts empty on the first page', () => {
    expect(store.products()).toEqual([]);
    expect(store.page()).toBe(1);
    expect(store.limit()).toBe(10);
    expect(store.total()).toBe(0);
    expect(store.totalPages()).toBe(0);
    expect(store.deletingId()).toBeNull();
  });

  it('requests the first page without a search term', () => {
    respondWith(of(PRODUCTS_RESPONSE));

    store.load();

    expect(service.getProducts).toHaveBeenCalledWith({ page: 1, limit: 10, search: undefined });
  });

  it('stores the products and the pagination when the response arrives', () => {
    const request = new Subject<ProductsResponse>();
    respondWith(request);

    store.load();
    expect(store.products()).toEqual([]);

    request.next(PRODUCTS_RESPONSE);

    expect(store.products()).toEqual([PRODUCT]);
    expect(store.total()).toBe(1);
    expect(store.totalPages()).toBe(1);
  });

  it('keeps the current list when a request fails', () => {
    respondWith(of(PRODUCTS_RESPONSE));
    store.load();

    respondWith(throwError(() => new Error('boom')));
    store.load();

    expect(store.products()).toEqual([PRODUCT]);
  });

  it('cancels the previous request when a new one starts', () => {
    const first = new Subject<ProductsResponse>();
    respondWith(first);
    store.load();
    expect(first.observed).toBe(true);

    respondWith(of(PRODUCTS_RESPONSE));
    store.load();

    expect(first.observed).toBe(false);
  });

  describe('setPage', () => {
    beforeEach(() => {
      respondWith(of(PRODUCTS_RESPONSE));
      store.load();
      service.getProducts.mockClear();
    });

    it('requests the new page', () => {
      store.setPage(2);

      expect(store.page()).toBe(2);
      expect(service.getProducts).toHaveBeenCalledWith({ page: 2, limit: 10, search: undefined });
    });

    it('does nothing when the page is unchanged or invalid', () => {
      store.setPage(1);
      store.setPage(0);

      expect(service.getProducts).not.toHaveBeenCalled();
    });
  });

  describe('setSearch', () => {
    beforeEach(() => {
      respondWith(of(PRODUCTS_RESPONSE));
      store.load();
      service.getProducts.mockClear();
    });

    it('searches with the trimmed term and goes back to page 1', () => {
      store.setPage(3);
      service.getProducts.mockClear();

      store.setSearch('  rose ');

      expect(store.page()).toBe(1);
      expect(service.getProducts).toHaveBeenCalledWith({ page: 1, limit: 10, search: 'rose' });
    });

    it('does nothing when the term is unchanged', () => {
      store.setSearch('');

      expect(service.getProducts).not.toHaveBeenCalled();
    });

    it('drops the search param when the term is cleared', () => {
      store.setSearch('rose');
      service.getProducts.mockClear();

      store.setSearch('');

      expect(service.getProducts).toHaveBeenCalledWith({ page: 1, limit: 10, search: undefined });
    });
  });

  describe('deleteProduct', () => {
    beforeEach(() => {
      respondWith(of(PRODUCTS_RESPONSE));
      store.load();
      service.getProducts.mockClear();
    });

    it('deletes then reloads the list', () => {
      service.deleteProduct.mockReturnValue(of({ status: true, code: 200 }));

      store.deleteProduct('p1');

      expect(service.deleteProduct).toHaveBeenCalledWith('p1');
      expect(service.getProducts).toHaveBeenCalledTimes(1);
      expect(store.deletingId()).toBeNull();
    });

    it('tracks the id being deleted while pending', () => {
      service.deleteProduct.mockReturnValue(new Subject());

      store.deleteProduct('p1');

      expect(store.deletingId()).toBe('p1');
    });

    it('ignores a second delete while one is pending', () => {
      service.deleteProduct.mockReturnValue(new Subject());

      store.deleteProduct('p1');
      store.deleteProduct('p2');

      expect(service.deleteProduct).toHaveBeenCalledTimes(1);
    });

    it('releases the id and keeps the list when the delete fails', () => {
      service.deleteProduct.mockReturnValue(throwError(() => new Error('boom')));

      store.deleteProduct('p1');

      expect(store.deletingId()).toBeNull();
      expect(store.products()).toEqual([PRODUCT]);
      expect(service.getProducts).not.toHaveBeenCalled();
    });

    it('goes back a page when the last item of the page is deleted', () => {
      respondWith(
        of({
          ...PRODUCTS_RESPONSE,
          payload: {
            data: [PRODUCT],
            metadata: { page: 2, limit: 10, total: 11, totalPages: 2 },
          },
        }),
      );
      store.setPage(2);
      service.getProducts.mockClear();
      service.deleteProduct.mockReturnValue(of({ status: true, code: 200 }));

      store.deleteProduct('p1');

      expect(store.page()).toBe(1);
      expect(service.getProducts).toHaveBeenCalledWith({ page: 1, limit: 10, search: undefined });
    });
  });
});
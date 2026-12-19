import { TestBed } from '@angular/core/testing';
import { Observable, of, Subject, throwError } from 'rxjs';
import { vi } from 'vitest';
import { CategoriesResponse } from '../interfaces/categories.res';
import { CategoriesService } from '../services/categories.service';
import { CATEGORIES_RESPONSE, CATEGORY } from '../testing/categories.fixture';
import { CategoriesStore } from './categories.store';

describe('CategoriesStore', () => {
  let service: {
    getCategories: ReturnType<typeof vi.fn>;
    deleteCategory: ReturnType<typeof vi.fn>;
  };
  let store: CategoriesStore;

  const respondWith = (request: Observable<CategoriesResponse>) =>
    service.getCategories.mockReturnValue(request);

  beforeEach(() => {
    service = { getCategories: vi.fn(), deleteCategory: vi.fn() };
    TestBed.configureTestingModule({
      providers: [CategoriesStore, { provide: CategoriesService, useValue: service }],
    });
    store = TestBed.inject(CategoriesStore);
  });

  it('starts empty on the first page', () => {
    expect(store.categories()).toEqual([]);
    expect(store.page()).toBe(1);
    expect(store.limit()).toBe(10);
    expect(store.total()).toBe(0);
    expect(store.totalPages()).toBe(0);
    expect(store.deletingId()).toBeNull();
  });

  it('requests the first page without a search term', () => {
    respondWith(of(CATEGORIES_RESPONSE));

    store.load();

    expect(service.getCategories).toHaveBeenCalledWith({ page: 1, limit: 10, search: undefined });
  });

  it('stores the categories and the pagination when the response arrives', () => {
    const request = new Subject<CategoriesResponse>();
    respondWith(request);

    store.load();
    expect(store.categories()).toEqual([]);

    request.next(CATEGORIES_RESPONSE);

    expect(store.categories()).toEqual([CATEGORY]);
    expect(store.total()).toBe(1);
    expect(store.totalPages()).toBe(1);
  });

  it('keeps the current list when a request fails', () => {
    respondWith(of(CATEGORIES_RESPONSE));
    store.load();

    respondWith(throwError(() => new Error('boom')));
    store.load();

    expect(store.categories()).toEqual([CATEGORY]);
  });

  it('cancels the previous request when a new one starts', () => {
    const first = new Subject<CategoriesResponse>();
    respondWith(first);
    store.load();
    expect(first.observed).toBe(true);

    respondWith(of(CATEGORIES_RESPONSE));
    store.load();

    expect(first.observed).toBe(false);
  });

  describe('setPage', () => {
    beforeEach(() => respondWith(of(CATEGORIES_RESPONSE)));

    it('fetches the requested page', () => {
      store.setPage(2);

      expect(store.page()).toBe(2);
      expect(service.getCategories).toHaveBeenCalledWith({ page: 2, limit: 10, search: undefined });
    });

    it('ignores the current page and invalid pages', () => {
      store.setPage(1);
      store.setPage(0);

      expect(service.getCategories).not.toHaveBeenCalled();
    });
  });

  describe('setSearch', () => {
    beforeEach(() => respondWith(of(CATEGORIES_RESPONSE)));

    it('trims the term, resets to the first page and fetches', () => {
      store.setPage(3);
      service.getCategories.mockClear();

      store.setSearch('  flo ');

      expect(store.page()).toBe(1);
      expect(service.getCategories).toHaveBeenCalledWith({ page: 1, limit: 10, search: 'flo' });
    });

    it('does nothing when the term did not change', () => {
      store.setSearch('');

      expect(service.getCategories).not.toHaveBeenCalled();
    });
  });

  describe('deleteCategory', () => {
    beforeEach(() => respondWith(of(CATEGORIES_RESPONSE)));

    it('deletes then reloads the list', () => {
      service.deleteCategory.mockReturnValue(of({ status: true, code: 200 }));

      store.deleteCategory('c1');

      expect(service.deleteCategory).toHaveBeenCalledWith('c1');
      expect(service.getCategories).toHaveBeenCalledTimes(1);
      expect(store.deletingId()).toBeNull();
    });

    it('marks the row as deleting while the request is in flight', () => {
      service.deleteCategory.mockReturnValue(new Subject());

      store.deleteCategory('c1');

      expect(store.deletingId()).toBe('c1');
    });

    it('ignores a second delete while one is running', () => {
      service.deleteCategory.mockReturnValue(new Subject());

      store.deleteCategory('c1');
      store.deleteCategory('c2');

      expect(service.deleteCategory).toHaveBeenCalledTimes(1);
    });

    it('clears the deleting flag and does not reload when the delete fails', () => {
      service.deleteCategory.mockReturnValue(throwError(() => new Error('boom')));

      store.deleteCategory('c1');

      expect(store.deletingId()).toBeNull();
      expect(service.getCategories).not.toHaveBeenCalled();
    });

    it('goes back a page when the last row of a later page is deleted', () => {
      store.setPage(2);
      service.getCategories.mockClear();
      service.deleteCategory.mockReturnValue(of({ status: true, code: 200 }));

      store.deleteCategory('c1');

      expect(store.page()).toBe(1);
      expect(service.getCategories).toHaveBeenCalledWith({ page: 1, limit: 10, search: undefined });
    });
  });
});

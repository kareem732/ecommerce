import { TestBed } from '@angular/core/testing';
import { Observable, of, Subject, throwError } from 'rxjs';
import { vi } from 'vitest';
import { OccasionsResponse } from '../interfaces/occasions.res';
import { OccasionsService } from '../services/occasions.service';
import { OCCASION, OCCASIONS_RESPONSE } from '../testing/occasions.fixture';
import { OccasionsStore } from './occasions.store';

describe('OccasionsStore', () => {
  let service: {
    getOccasions: ReturnType<typeof vi.fn>;
    getProductCount: ReturnType<typeof vi.fn>;
    deleteOccasion: ReturnType<typeof vi.fn>;
  };
  let store: OccasionsStore;

  const respondWith = (request: Observable<OccasionsResponse>) =>
    service.getOccasions.mockReturnValue(request);

  beforeEach(() => {
    service = {
      getOccasions: vi.fn().mockReturnValue(of(OCCASIONS_RESPONSE)),
      getProductCount: vi.fn().mockReturnValue(of(8)),
      deleteOccasion: vi.fn(),
    };
    TestBed.configureTestingModule({
      providers: [OccasionsStore, { provide: OccasionsService, useValue: service }],
    });
    store = TestBed.inject(OccasionsStore);
  });

  it('starts empty on the first page', () => {
    expect(store.occasions()).toEqual([]);
    expect(store.page()).toBe(1);
    expect(store.limit()).toBe(10);
    expect(store.total()).toBe(0);
    expect(store.totalPages()).toBe(0);
    expect(store.deletingId()).toBeNull();
    expect(store.counts()).toEqual({});
  });

  it('requests the first page without a search term', () => {
    store.load();

    expect(service.getOccasions).toHaveBeenCalledWith({ page: 1, limit: 10, search: undefined });
  });

  it('stores occasions and pagination when the response arrives', () => {
    const request = new Subject<OccasionsResponse>();
    respondWith(request);

    store.load();
    expect(store.occasions()).toEqual([]);

    request.next(OCCASIONS_RESPONSE);

    expect(store.occasions()).toEqual([OCCASION]);
    expect(store.total()).toBe(1);
    expect(store.totalPages()).toBe(1);
  });

  it('fetches the products count per occasion', () => {
    store.load();

    expect(service.getProductCount).toHaveBeenCalledWith(OCCASION.id);
    expect(store.counts()).toEqual({ [OCCASION.id]: 8 });
  });

  it('falls back to 0 when a count lookup fails', () => {
    service.getProductCount.mockReturnValue(throwError(() => new Error('boom')));

    store.load();

    expect(store.counts()).toEqual({ [OCCASION.id]: 0 });
  });

  it('keeps the current list when a request fails', () => {
    store.load();

    respondWith(throwError(() => new Error('boom')));
    store.load();

    expect(store.occasions()).toEqual([OCCASION]);
  });

  describe('setPage', () => {
    beforeEach(() => {
      store.load();
      service.getOccasions.mockClear();
    });

    it('requests the new page', () => {
      store.setPage(2);

      expect(store.page()).toBe(2);
      expect(service.getOccasions).toHaveBeenCalledWith({ page: 2, limit: 10, search: undefined });
    });

    it('does nothing when the page is unchanged or invalid', () => {
      store.setPage(1);
      store.setPage(0);

      expect(service.getOccasions).not.toHaveBeenCalled();
    });
  });

  describe('setSearch', () => {
    beforeEach(() => {
      store.load();
      service.getOccasions.mockClear();
    });

    it('searches with the trimmed term and goes back to page 1', () => {
      store.setPage(3);
      service.getOccasions.mockClear();

      store.setSearch('  wed ');

      expect(store.page()).toBe(1);
      expect(service.getOccasions).toHaveBeenCalledWith({ page: 1, limit: 10, search: 'wed' });
    });

    it('does nothing when the term is unchanged', () => {
      store.setSearch('');

      expect(service.getOccasions).not.toHaveBeenCalled();
    });
  });

  describe('deleteOccasion', () => {
    beforeEach(() => {
      store.load();
      service.getOccasions.mockClear();
    });

    it('deletes, reloads and runs the success callback', () => {
      service.deleteOccasion.mockReturnValue(of({ status: true, code: 200 }));
      const onSuccess = vi.fn();

      store.deleteOccasion('o1', onSuccess);

      expect(service.deleteOccasion).toHaveBeenCalledWith('o1');
      expect(service.getOccasions).toHaveBeenCalledTimes(1);
      expect(store.deletingId()).toBeNull();
      expect(onSuccess).toHaveBeenCalledTimes(1);
    });

    it('tracks the id being deleted while pending', () => {
      service.deleteOccasion.mockReturnValue(new Subject());

      store.deleteOccasion('o1');

      expect(store.deletingId()).toBe('o1');
    });

    it('ignores a second delete while one is pending', () => {
      service.deleteOccasion.mockReturnValue(new Subject());

      store.deleteOccasion('o1');
      store.deleteOccasion('o2');

      expect(service.deleteOccasion).toHaveBeenCalledTimes(1);
    });

    it('releases the id and keeps the list when the delete fails', () => {
      service.deleteOccasion.mockReturnValue(throwError(() => new Error('boom')));
      const onSuccess = vi.fn();

      store.deleteOccasion('o1', onSuccess);

      expect(store.deletingId()).toBeNull();
      expect(store.occasions()).toEqual([OCCASION]);
      expect(service.getOccasions).not.toHaveBeenCalled();
      expect(onSuccess).not.toHaveBeenCalled();
    });
  });
});

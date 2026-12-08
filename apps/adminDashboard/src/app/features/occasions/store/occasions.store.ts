import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { catchError, EMPTY, forkJoin, map, of, Subscription } from 'rxjs';
import { Occasion } from '../interfaces/occasions.res';
import { OccasionsService } from '../services/occasions.service';
import { initialOccasionsState, OccasionsState } from './occasions.state';

@Injectable()
export class OccasionsStore {
  private readonly _service = inject(OccasionsService);
  private readonly _state = signal<OccasionsState>(initialOccasionsState);

  private _request: Subscription | null = null;
  private _countsRequest: Subscription | null = null;
  private _deleteRequest: Subscription | null = null;

  readonly occasions = computed(() => this._state().occasions);
  readonly counts = computed(() => this._state().counts);
  readonly page = computed(() => this._state().page);
  readonly limit = computed(() => this._state().limit);
  readonly deletingId = computed(() => this._state().deletingId);
  readonly total = computed(() => this._state().metadata?.total ?? 0);
  readonly totalPages = computed(() => this._state().metadata?.totalPages ?? 0);

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this._request?.unsubscribe();
      this._countsRequest?.unsubscribe();
      this._deleteRequest?.unsubscribe();
    });
  }

  load(): void {
    this.fetch();
  }

  setPage(page: number): void {
    if (page < 1 || page === this._state().page) return;

    this._state.update((state) => ({ ...state, page }));
    this.fetch();
  }

  setSearch(search: string): void {
    const value = search.trim();
    if (value === this._state().search) return;

    this._state.update((state) => ({ ...state, search: value, page: 1 }));
    this.fetch();
  }

  deleteOccasion(id: string, onSuccess?: () => void): void {
    if (this._state().deletingId !== null) return;

    this._state.update((state) => ({ ...state, deletingId: id }));

    this._deleteRequest = this._service.deleteOccasion(id).subscribe({
      next: () => {
        const { occasions, page } = this._state();
        const nextPage = occasions.length === 1 && page > 1 ? page - 1 : page;

        this._state.update((state) => ({ ...state, deletingId: null, page: nextPage }));
        this.fetch();
        onSuccess?.();
      },
      error: () => this._state.update((state) => ({ ...state, deletingId: null })),
    });
  }

  private fetch(): void {
    this._request?.unsubscribe();

    const { page, limit, search } = this._state();

    this._request = this._service
      .getOccasions({ page, limit, search: search || undefined })
      .pipe(catchError(() => EMPTY))
      .subscribe((response) => {
        const occasions = response.payload.data;

        this._state.update((state) => ({
          ...state,
          occasions,
          metadata: response.payload.metadata,
        }));

        this.fetchCounts(occasions);
      });
  }

  private fetchCounts(occasions: Occasion[]): void {
    this._countsRequest?.unsubscribe();
    if (!occasions.length) return;

    this._countsRequest = forkJoin(
      occasions.map((occasion) =>
        this._service.getProductCount(occasion.id).pipe(
          map((total) => [occasion.id, total] as const),
          catchError(() => of([occasion.id, 0] as const)),
        ),
      ),
    ).subscribe((pairs) =>
      this._state.update((state) => ({
        ...state,
        counts: { ...state.counts, ...Object.fromEntries(pairs) },
      })),
    );
  }
}

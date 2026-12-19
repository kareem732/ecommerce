import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { catchError, EMPTY, Subscription } from 'rxjs';
import { CategoriesService } from '../services/categories.service';
import { CategoriesState, initialCategoriesState } from './categories.state';

@Injectable()
export class CategoriesStore {
  private readonly _service = inject(CategoriesService);
  private readonly _state = signal<CategoriesState>(initialCategoriesState);

  private _request: Subscription | null = null;
  private _deleteRequest: Subscription | null = null;

  readonly categories = computed(() => this._state().categories);
  readonly page = computed(() => this._state().page);
  readonly limit = computed(() => this._state().limit);
  readonly deletingId = computed(() => this._state().deletingId);
  readonly total = computed(() => this._state().metadata?.total ?? 0);
  readonly totalPages = computed(() => this._state().metadata?.totalPages ?? 0);

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this._request?.unsubscribe();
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

  deleteCategory(id: string): void {
    if (this._state().deletingId !== null) return;

    this._state.update((state) => ({ ...state, deletingId: id }));

    this._deleteRequest = this._service.deleteCategory(id).subscribe({
      next: () => {
        const { categories, page } = this._state();
        const nextPage = categories.length === 1 && page > 1 ? page - 1 : page;

        this._state.update((state) => ({ ...state, deletingId: null, page: nextPage }));
        this.fetch();
      },
      error: () => this._state.update((state) => ({ ...state, deletingId: null })),
    });
  }

  private fetch(): void {
    this._request?.unsubscribe();

    const { page, limit, search } = this._state();

    this._request = this._service
      .getCategories({ page, limit, search: search || undefined })
      .pipe(catchError(() => EMPTY))
      .subscribe((response) =>
        this._state.update((state) => ({
          ...state,
          categories: response.payload.data,
          metadata: response.payload.metadata,
        })),
      );
  }
}

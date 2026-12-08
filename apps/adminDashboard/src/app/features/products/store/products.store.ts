import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { catchError, EMPTY, Subscription } from 'rxjs';
import { ProductsService } from '../services/products.service';
import { initialProductsState, ProductsState } from './products.state';

@Injectable()
export class ProductsStore {
  private readonly _service = inject(ProductsService);
  private readonly _state = signal<ProductsState>(initialProductsState);

  private _request: Subscription | null = null;
  private _deleteRequest: Subscription | null = null;

  readonly products = computed(() => this._state().products);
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

  deleteProduct(id: string): void {
    if (this._state().deletingId !== null) return;

    this._state.update((state) => ({ ...state, deletingId: id }));

    this._deleteRequest = this._service.deleteProduct(id).subscribe({
      next: () => {
        const { products, page } = this._state();
        const nextPage = products.length === 1 && page > 1 ? page - 1 : page;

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
      .getProducts({ page, limit, search: search || undefined })
      .pipe(catchError(() => EMPTY))
      .subscribe((response) =>
        this._state.update((state) => ({
          ...state,
          products: response.payload.data,
          metadata: response.payload.metadata,
        })),
      );
  }
}
import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { forkJoin, map, Observable, of, Subscription, switchMap } from 'rxjs';
import { ProductFormValue } from '../interfaces/product-form';
import { UploadResponse } from '../interfaces/products.res';
import { LookupsService } from '../services/lookups.service';
import { ProductsService } from '../services/products.service';
import { UploadService } from '../services/upload.service';
import {
  firstOccasionId,
  toCreateBody,
  toOptions,
  toUpdateBody,
} from '../utils/product-form.mapper';
import { initialProductFormState, ProductFormState } from './product-form.state';

const urlOf = (response: UploadResponse): string => response.payload.url;

@Injectable()
export class ProductFormStore {
  private readonly _products = inject(ProductsService);
  private readonly _upload = inject(UploadService);
  private readonly _lookups = inject(LookupsService);
  private readonly _state = signal<ProductFormState>(initialProductFormState);
  private readonly _subscriptions = new Subscription();

  readonly lookupsLoading = computed(() => this._state().lookupsLoading);
  readonly product = computed(() => this._state().product);
  readonly productError = computed(() => this._state().productError);
  readonly submitting = computed(() => this._state().submitting);
  readonly categoryOptions = computed(() => toOptions(this._state().categories));
  readonly occasionOptions = computed(() => toOptions(this._state().occasions));

  constructor() {
    inject(DestroyRef).onDestroy(() => this._subscriptions.unsubscribe());
  }

  loadLookups(): void {
    this._state.update((state) => ({ ...state, lookupsLoading: true }));

    this._subscriptions.add(
      forkJoin({
        categories: this._lookups.getAllCategories(),
        occasions: this._lookups.getAllOccasions(),
      }).subscribe({
        next: ({ categories, occasions }) =>
          this._state.update((state) => ({
            ...state,
            categories,
            occasions,
            lookupsLoading: false,
          })),
        error: () => this._state.update((state) => ({ ...state, lookupsLoading: false })),
      }),
    );
  }

  loadProduct(id: string): void {
    this._state.update((state) => ({ ...state, product: null, productError: false }));

    this._subscriptions.add(
      this._products.getProductById(id).subscribe({
        next: (response) =>
          this._state.update((state) => ({ ...state, product: response.payload.product })),
        error: () => this._state.update((state) => ({ ...state, productError: true })),
      }),
    );
  }

  submit(value: ProductFormValue, onDone?: () => void): void {
    const cover = value.cover;
    if (!cover || this._state().submitting) return;

    const request$ = forkJoin({
      cover: this.uploadOne(cover),
      gallery: this.uploadMany(value.gallery),
    }).pipe(
      switchMap(({ cover: coverUrl, gallery }) =>
        this._products.createProduct(toCreateBody(value, coverUrl, gallery)),
      ),
    );

    this.save(request$, onDone);
  }

  update(id: string, value: ProductFormValue, onDone?: () => void): void {
    if (this._state().submitting) return;

    const includeOccasion =
      value.occasionId !== null && value.occasionId !== firstOccasionId(this._state().product);

    const request$ = forkJoin({
      coverUrl: value.cover ? this.uploadOne(value.cover) : of(null),
      galleryUrls: value.gallery.length ? this.uploadMany(value.gallery) : of(null),
    }).pipe(
      switchMap(({ coverUrl, galleryUrls }) =>
        this._products.updateProduct(
          id,
          toUpdateBody(value, { coverUrl, galleryUrls, includeOccasion }),
        ),
      ),
    );

    this.save(request$, onDone);
  }

  private uploadOne(file: File): Observable<string> {
    return this._upload.uploadImage(file).pipe(map(urlOf));
  }

  private uploadMany(files: File[]): Observable<string[]> {
    return files.length ? forkJoin(files.map((file) => this.uploadOne(file))) : of([]);
  }

  private save(request$: Observable<unknown>, onDone?: () => void): void {
    this._state.update((state) => ({ ...state, submitting: true }));

    this._subscriptions.add(
      request$.subscribe({
        next: () => {
          this._state.update((state) => ({ ...state, submitting: false }));
          onDone?.();
        },
        error: () => this._state.update((state) => ({ ...state, submitting: false })),
      }),
    );
  }
}
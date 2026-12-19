import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { map, Observable, of, Subscription, switchMap } from 'rxjs';
import { UploadResponse } from '../../products/interfaces/products.res';
import { UploadService } from '../../products/services/upload.service';
import { CategoryFormValue } from '../interfaces/category-form';
import { CategoriesService } from '../services/categories.service';
import { toCreateBody, toUpdateBody, unwrapCategory } from '../utils/category-form.mapper';
import { CategoryFormState, initialCategoryFormState } from './category-form.state';

const urlOf = (response: UploadResponse): string => response.payload.url;

@Injectable()
export class CategoryFormStore {
  private readonly _categories = inject(CategoriesService);
  private readonly _upload = inject(UploadService);
  private readonly _state = signal<CategoryFormState>(initialCategoryFormState);
  private readonly _subscriptions = new Subscription();

  readonly category = computed(() => this._state().category);
  readonly categoryError = computed(() => this._state().categoryError);
  readonly submitting = computed(() => this._state().submitting);

  constructor() {
    inject(DestroyRef).onDestroy(() => this._subscriptions.unsubscribe());
  }

  loadCategory(id: string): void {
    this._state.update((state) => ({ ...state, category: null, categoryError: false }));

    this._subscriptions.add(
      this._categories.getCategoryById(id).subscribe({
        next: (response) =>
          this._state.update((state) => ({
            ...state,
            category: unwrapCategory(response.payload),
          })),
        error: () => this._state.update((state) => ({ ...state, categoryError: true })),
      }),
    );
  }

  submit(value: CategoryFormValue, onDone?: () => void): void {
    const image = value.image;
    if (!image || this._state().submitting) return;

    const request$ = this.uploadOne(image).pipe(
      switchMap((imageUrl) => this._categories.createCategory(toCreateBody(value, imageUrl))),
    );

    this.save(request$, onDone);
  }

  update(id: string, value: CategoryFormValue, onDone?: () => void): void {
    if (this._state().submitting) return;

    const imageUrl$: Observable<string | null> = value.image
      ? this.uploadOne(value.image)
      : of(null);

    const request$ = imageUrl$.pipe(
      switchMap((imageUrl) =>
        this._categories.updateCategory(id, toUpdateBody(value, imageUrl)),
      ),
    );

    this.save(request$, onDone);
  }


  private uploadOne(file: File): Observable<string> {
    return this._upload.uploadImage(file).pipe(map(urlOf));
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

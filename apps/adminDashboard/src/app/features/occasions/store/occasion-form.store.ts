import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { map, Observable, of, Subscription, switchMap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { OccasionFormValue } from '../interfaces/occasion-form';
import { UploadResponse } from '../interfaces/occasions.res';
import { OccasionsService } from '../services/occasions.service';
import { UploadService } from '../services/upload.service';
import { toCreateBody, toUpdateBody } from '../utils/occasion-form.mapper';
import { initialOccasionFormState, OccasionFormState } from './occasion-form.state';

const toAbsoluteUrl = (url: string): string =>
  /^https?:\/\//i.test(url) ? url : `${environment.apiUrl}${url.startsWith('/') ? '' : '/'}${url}`;

const urlOf = (response: UploadResponse): string => toAbsoluteUrl(response.payload.url);

@Injectable()
export class OccasionFormStore {
  private readonly _occasions = inject(OccasionsService);
  private readonly _upload = inject(UploadService);
  private readonly _state = signal<OccasionFormState>(initialOccasionFormState);
  private readonly _subscriptions = new Subscription();

  readonly occasion = computed(() => this._state().occasion);
  readonly occasionError = computed(() => this._state().occasionError);
  readonly loading = computed(() => this._state().loading);
  readonly submitting = computed(() => this._state().submitting);

  constructor() {
    inject(DestroyRef).onDestroy(() => this._subscriptions.unsubscribe());
  }

  loadOccasion(id: string): void {
    this._state.update((state) => ({
      ...state,
      occasion: null,
      occasionError: false,
      loading: true,
    }));

    this._subscriptions.add(
      this._occasions.getOccasionById(id).subscribe({
        next: (response) =>
          this._state.update((state) => ({
            ...state,
            occasion: response.payload.occasion,
            loading: false,
          })),
        error: () =>
          this._state.update((state) => ({ ...state, occasionError: true, loading: false })),
      }),
    );
  }

  submit(value: OccasionFormValue, onDone?: () => void): void {
    const image = value.image;
    if (!image || this._state().submitting) return;

    const request$ = this.uploadOne(image).pipe(
      switchMap((imageUrl) => this._occasions.createOccasion(toCreateBody(value, imageUrl))),
    );

    this.save(request$, onDone);
  }

  update(id: string, value: OccasionFormValue, onDone?: () => void): void {
    if (this._state().submitting) return;

    const image$: Observable<string | null> = value.image ? this.uploadOne(value.image) : of(null);

    const request$ = image$.pipe(
      switchMap((imageUrl) => this._occasions.updateOccasion(id, toUpdateBody(value, imageUrl))),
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

import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { NotificationService, SessionService } from '@org/auth-service';
import { Button, Input, Phone } from '@org/ui';
import { CloudUpload, LucideAngularModule, User } from 'lucide-angular';
import { switchMap } from 'rxjs';
import { AccountService } from '../../services/account.service';
import { AccountProfile, ProfileChanges } from '../../interfaces/change-password.models';

@Component({
  selector: 'app-admin-profile',
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe, LucideAngularModule, Button, Input, Phone],
  templateUrl: './profile.html',
})
export class Profile {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(AccountService);
  private readonly session = inject(SessionService);
  private readonly notifications = inject(NotificationService);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly icons = { CloudUpload, User };
  protected readonly profile = signal<AccountProfile | null>(null);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly photoPreview = signal<string | null>(null);
  protected readonly photoError = signal('');
  private selectedPhoto: File | null = null;

  protected readonly form = this.fb.group({
    firstName: this.fb.control('', Validators.required),
    lastName: this.fb.control('', Validators.required),
    email: this.fb.control({ value: '', disabled: true }),
    phone: this.fb.control(''),
  });

  constructor() {
    this.service.getProfile().pipe(takeUntilDestroyed()).subscribe({
      next: (profile) => {
        this.setProfile(profile);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.notifications.error(this.translate.instant('ADMIN.ACCOUNT.PROFILE.LOAD_ERROR'));
      },
    });
    this.destroyRef.onDestroy(() => this.clearPreview());
  }

  protected onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/gif'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      this.photoError.set(this.translate.instant('ADMIN.ACCOUNT.PROFILE.PHOTO_ERROR'));
      return;
    }
    this.photoError.set('');
    this.clearPreview();
    this.selectedPhoto = file;
    this.photoPreview.set(URL.createObjectURL(file));
  }

  protected save(): void {
    if (this.form.invalid || !this.profile() || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }
    const { firstName, lastName, phone } = this.form.getRawValue();
    const changes: ProfileChanges = {
      firstName: firstName.trim(), lastName: lastName.trim(), phone,
    };
    if (!changes.firstName || !changes.lastName) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    const request = this.selectedPhoto
      ? this.service.uploadPhoto(this.selectedPhoto).pipe(
        switchMap((photo) => this.service.updateProfile({ ...changes, photo })),
      )
      : this.service.updateProfile(changes);
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (profile) => {
        this.setProfile(profile);
        this.selectedPhoto = null;
        this.clearPreview();
        this.saving.set(false);
        this.notifications.success(this.translate.instant('ADMIN.ACCOUNT.PROFILE.SAVED'));
      },
      error: () => {
        this.saving.set(false);
        this.notifications.error(this.translate.instant('ADMIN.ACCOUNT.PROFILE.SAVE_ERROR'));
      },
    });
  }

  private setProfile(profile: AccountProfile): void {
    this.profile.set(profile);
    this.form.reset({
      firstName: profile.firstName, lastName: profile.lastName,
      email: profile.email, phone: profile.phone ?? '',
    });
    this.session.setUser(profile);
  }

  private clearPreview(): void {
    const url = this.photoPreview();
    if (url) URL.revokeObjectURL(url);
    this.photoPreview.set(null);
  }
}

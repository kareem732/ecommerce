import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { LoginService, NotificationService, SessionService } from '@org/auth-service';
import { Button, ConfirmationDialogService, Input, Phone } from '@org/ui';
import { CloudUpload, LucideAngularModule, Trash2, User } from 'lucide-angular';
import { switchMap } from 'rxjs';
import { LOGIN_ROUTE } from '../../../../layout/admin-nav';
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
  private readonly login = inject(LoginService);
  private readonly router = inject(Router);
  private readonly confirmDialog = inject(ConfirmationDialogService);
  private readonly notifications = inject(NotificationService);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly icons = { CloudUpload, User };
  protected readonly profile = signal<AccountProfile | null>(null);
  protected readonly saving = signal(false);
  protected readonly deleting = signal(false);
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
      }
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
      }
    });
  }

  protected async deleteAccount(): Promise<void> {
    if (this.deleting()) return;
    const confirmed = await this.confirmDialog.confirm({
      icon: Trash2,
      message: 'ADMIN.ACCOUNT.DELETE.TITLE',
      description: 'ADMIN.ACCOUNT.DELETE.DESCRIPTION',
      confirmText: 'ADMIN.ACCOUNT.DELETE.CONFIRM',
      cancelText: 'ADMIN.ACCOUNT.DELETE.CANCEL',
    });
    if (!confirmed) return;
    this.deleting.set(true);
    this.service.deleteAccount().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.login.logout();
        void this.router.navigateByUrl(LOGIN_ROUTE);
      }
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

import { Dialog } from '@angular/cdk/dialog';
import { Overlay } from '@angular/cdk/overlay';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { LoginService, NotificationService, SessionService } from '@org/auth-service';
import { Button, Input, Phone } from '@org/ui';
import { CloudUpload, LucideAngularModule, User } from 'lucide-angular';
import { firstValueFrom, switchMap } from 'rxjs';
import { LOGIN_ROUTE } from '../../../../layout/admin-nav';
import { AccountProfile, AccountService, ProfileChanges } from '../../services/account.service';
import { DeleteAccountDialog } from '../../ui/delete-account-dialog';

@Component({
  selector: 'app-admin-profile',
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe, LucideAngularModule, Button, Input, Phone],
  templateUrl: './profile.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Profile {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(AccountService);
  private readonly session = inject(SessionService);
  private readonly login = inject(LoginService);
  private readonly router = inject(Router);
  private readonly dialog = inject(Dialog);
  private readonly overlay = inject(Overlay);
  private readonly notifications = inject(NotificationService);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly icons = { CloudUpload, User };
  protected readonly profile = signal<AccountProfile | null>(null);
  protected readonly loading = signal(true);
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

  protected async deleteAccount(): Promise<void> {
    if (this.deleting()) return;
    const ref = this.dialog.open<boolean>(DeleteAccountDialog, {
      autoFocus: 'first-tabbable',
      disableClose: true,
      scrollStrategy: this.overlay.scrollStrategies.block(),
      backdropClass: 'bg-black/40',
      width: '26rem',
      maxWidth: 'calc(100vw - 2rem)',
      maxHeight: 'calc(100dvh - 2rem)',
    });
    if (!(await firstValueFrom(ref.closed))) return;
    this.deleting.set(true);
    this.service.deleteAccount().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.login.logout();
        void this.router.navigateByUrl(LOGIN_ROUTE);
      },
      error: () => {
        this.deleting.set(false);
        this.notifications.error(this.translate.instant('ADMIN.ACCOUNT.PROFILE.DELETE_ERROR'));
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

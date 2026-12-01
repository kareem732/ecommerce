import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Button, Input } from '@org/ui';
import { NotificationService } from '@org/auth-service';
import { ChevronRight, LucideAngularModule } from 'lucide-angular';
import { AccountService } from '../../services/account.service';
import { ChangePasswordForm } from '../../interfaces/change-password.models';
import { STRONG_PASSWORD, fieldsMatch } from '../../utils/password-validators';

@Component({
  selector: 'app-change-password',
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe, LucideAngularModule, Button, Input],
  templateUrl: './change-password.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChangePassword {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly account = inject(AccountService);
  private readonly notifications = inject(NotificationService);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly chevron = ChevronRight;
  protected readonly loading = signal(false);

  protected readonly form = this.fb.group<ChangePasswordForm>(
    {
      currentPassword: this.fb.control('', Validators.required),
      newPassword: this.fb.control('', [Validators.required, Validators.pattern(STRONG_PASSWORD)]),
      confirmPassword: this.fb.control('', Validators.required),
    },
    { validators: fieldsMatch('newPassword', 'confirmPassword') },
  );

  protected currentPasswordError(): string {
    const control = this.form.controls.currentPassword;
    if (!control.touched || control.valid) return '';
    return this.translate.instant('ADMIN.ACCOUNT.CHANGE_PASSWORD.ERRORS.CURRENT_REQUIRED');
  }

  protected newPasswordError(): string {
    const control = this.form.controls.newPassword;
    if (!control.touched || control.valid) return '';
    if (control.hasError('required')) {
      return this.translate.instant('ADMIN.ACCOUNT.CHANGE_PASSWORD.ERRORS.NEW_REQUIRED');
    }
    return this.translate.instant('ADMIN.ACCOUNT.CHANGE_PASSWORD.ERRORS.NEW_WEAK');
  }

  protected confirmPasswordError(): string {
    const control = this.form.controls.confirmPassword;
    if (!control.touched) return '';
    if (control.hasError('required')) {
      return this.translate.instant('ADMIN.ACCOUNT.CHANGE_PASSWORD.ERRORS.CONFIRM_REQUIRED');
    }
    if (this.form.hasError('mismatch')) {
      return this.translate.instant('ADMIN.ACCOUNT.CHANGE_PASSWORD.ERRORS.MISMATCH');
    }
    return '';
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.account
      .changePassword(this.form.getRawValue())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.loading.set(false);
          this.notifications.success(
            this.translate.instant('ADMIN.ACCOUNT.CHANGE_PASSWORD.SUCCESS'),
          );
          this.form.reset();
        },
        error: (error: { error?: { message?: string } }) => {
          this.loading.set(false);
          this.notifications.error(
            error?.error?.message ??
              this.translate.instant('ADMIN.ACCOUNT.CHANGE_PASSWORD.ERRORS.FAILED'),
          );
        },
      });
  }
}

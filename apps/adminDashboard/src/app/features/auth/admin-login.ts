import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { LoginService, SessionService } from '@org/auth-service';
import { LanguageService } from '@org/shared-i18n';
import { Button, Checkbox, Input } from '@org/ui';
import { finalize } from 'rxjs';
import { ROSE_LOGO } from '../../layout/admin-nav';

@Component({
  selector: 'app-admin-login',
  imports: [ReactiveFormsModule, TranslatePipe, Button, Checkbox, Input],
  templateUrl: './admin-login.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminLogin {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly loginService = inject(LoginService);
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly language = inject(LanguageService);

  protected readonly logo = ROSE_LOGO;
  protected readonly loading = signal(false);
  protected readonly error = signal('');
  protected readonly form = this.fb.group({
    username: this.fb.control('', Validators.required),
    password: this.fb.control('', Validators.required),
    remember: this.fb.control(false),
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.error.set('');
    this.loading.set(true);
    const { username, password, remember } = this.form.getRawValue();
    this.loginService.login({ username: username.trim(), password }, remember)
      .pipe(finalize(() => this.loading.set(false)), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => void this.router.navigateByUrl(this.session.isAdmin() ? this.returnUrl() : '/unauthorized'),
        error: (error: { message?: string }) => this.error.set(
          error.message ?? this.translate.instant('ADMIN.LOGIN.ERROR'),
        ),
      });
  }

  private returnUrl(): string {
    const url = this.route.snapshot.queryParamMap.get('returnUrl');
    return url?.startsWith('/') && !url.startsWith('//') && !url.startsWith('/auth/')
      ? url
      : '/overview';
  }
}

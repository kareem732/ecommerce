import { DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LanguageService } from '@org/shared-i18n';
import { LucideAngularModule, Trash2, X } from 'lucide-angular';

@Component({
  selector: 'app-delete-account-dialog',
  imports: [TranslatePipe, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-title"
      aria-describedby="delete-description"
      [attr.dir]="language.direction()"
      class="relative max-h-[calc(100dvh-2rem)] w-full min-w-0 overflow-y-auto rounded-2xl bg-[var(--dialog-bg)] px-4 pb-4 pt-14 text-center text-[var(--dialog-text)] shadow-xl sm:px-6 sm:pb-6 sm:pt-16"
    >
      <button
        type="button"
        class="absolute end-3 top-3 grid size-9 place-items-center rounded-lg text-[var(--dialog-close)] transition-colors hover:bg-[var(--dialog-close-hover-bg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)] sm:end-4 sm:top-4"
        [attr.aria-label]="'COMMON.CANCEL' | translate"
        (click)="close(false)"
      >
        <lucide-icon [img]="icons.X" [size]="20" aria-hidden="true" />
      </button>

      <div class="mx-auto mb-7 grid size-16 place-items-center rounded-full bg-[var(--dialog-icon-bg)] text-[var(--dialog-text)] ring-[12px] ring-[var(--dialog-icon-ring)] sm:mb-9">
        <lucide-icon [img]="icons.Trash2" [size]="27" aria-hidden="true" />
      </div>
      <h2 id="delete-title" class="text-pretty text-base font-semibold leading-snug sm:text-lg">
        {{ 'ADMIN.ACCOUNT.DELETE.TITLE' | translate }}
      </h2>
      <p id="delete-description" class="mt-2 text-pretty text-sm leading-relaxed text-[var(--text-error)]">
        {{ 'ADMIN.ACCOUNT.DELETE.DESCRIPTION' | translate }}
      </p>

      <div class="mt-7 grid grid-cols-1 gap-2 min-[340px]:grid-cols-2 sm:mt-9 sm:gap-3">
        <button
          type="button"
          class="min-h-11 min-w-0 rounded-lg border border-[var(--dialog-btn-border)] bg-[var(--dialog-btn-bg)] px-3 py-2 text-sm leading-snug text-[var(--dialog-text)] transition-colors hover:bg-[var(--dialog-btn-hover-bg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]"
          (click)="close(false)"
        >
          {{ 'ADMIN.ACCOUNT.DELETE.CANCEL' | translate }}
        </button>
        <button
          type="button"
          class="min-h-11 min-w-0 rounded-lg bg-red-600 px-3 py-2 text-sm font-medium leading-snug text-white transition-colors hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
          (click)="close(true)"
        >
          {{ 'ADMIN.ACCOUNT.DELETE.CONFIRM' | translate }}
        </button>
      </div>
    </div>
  `,
})
export class DeleteAccountDialog {
  private readonly ref = inject<DialogRef<boolean>>(DialogRef);
  protected readonly language = inject(LanguageService);
  protected readonly icons = { Trash2, X };
  protected close(confirmed: boolean): void { this.ref.close(confirmed); }
}

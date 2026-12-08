import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ChevronLeft, ChevronRight, LucideAngularModule, X } from 'lucide-angular';
import { LanguageService } from '@org/shared-i18n';
import { ImagePreviewDialogData } from './image-preview-dialog.model';

@Component({
  selector: 'app-image-preview-dialog',
  imports: [TranslatePipe, LucideAngularModule],
  templateUrl: './image-preview-dialog.html',
  styleUrl: './image-preview-dialog.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.arrowleft)': 'onArrow(-1)',
    '(document:keydown.arrowright)': 'onArrow(1)',
  },
})
export class ImagePreviewDialog {
  protected readonly data = inject<ImagePreviewDialogData>(DIALOG_DATA);
  private readonly dialogRef = inject<DialogRef<void>>(DialogRef);
  private readonly language = inject(LanguageService);

  protected readonly X = X;
  protected readonly Prev = ChevronLeft;
  protected readonly Next = ChevronRight;

  protected readonly index = signal(this.data.startIndex ?? 0);
  protected readonly multiple = this.data.images.length > 1;
  protected readonly current = computed(() => this.data.images[this.index()]);
  protected readonly dir = computed(() => (this.language.isRTL() ? 'rtl' : 'ltr'));

  protected next(): void {
    this.index.update((i) => (i + 1) % this.data.images.length);
  }

  protected prev(): void {
    const total = this.data.images.length;
    this.index.update((i) => (i - 1 + total) % total);
  }

  protected goTo(i: number): void {
    this.index.set(i);
  }

  protected onArrow(step: 1 | -1): void {
    if (!this.multiple) return;
    const visual = this.language.isRTL() ? -step : step;
    if (visual === 1) this.next();
    else this.prev();
  }

  protected close(): void {
    this.dialogRef.close();
  }
}

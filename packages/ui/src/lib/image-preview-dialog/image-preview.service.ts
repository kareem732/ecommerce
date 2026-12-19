import { Dialog } from '@angular/cdk/dialog';
import { Overlay } from '@angular/cdk/overlay';
import { inject, Injectable } from '@angular/core';
import { ImagePreviewDialog } from './image-preview-dialog';
import { ImagePreviewDialogData } from './image-preview-dialog.model';

@Injectable({ providedIn: 'root' })
export class ImagePreviewService {
  private readonly dialog = inject(Dialog);
  private readonly overlay = inject(Overlay);

  open(data: ImagePreviewDialogData) {
    return this.dialog.open<void, ImagePreviewDialogData>(ImagePreviewDialog, {
      data,
      backdropClass: ['app-dialog-backdrop', 'bg-black/40'],
      autoFocus: false,
      scrollStrategy: this.overlay.scrollStrategies.block(),
    });
  }
}

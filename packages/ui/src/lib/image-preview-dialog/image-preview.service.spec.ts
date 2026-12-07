import { Dialog } from '@angular/cdk/dialog';
import { Overlay } from '@angular/cdk/overlay';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ImagePreviewDialog } from './image-preview-dialog';
import { ImagePreviewService } from './image-preview.service';

describe('ImagePreviewService', () => {
  it('opens the preview dialog with the data and a blocking scroll strategy', () => {
    const open = vi.fn().mockReturnValue({});
    TestBed.configureTestingModule({
      providers: [
        { provide: Dialog, useValue: { open } },
        { provide: Overlay, useValue: { scrollStrategies: { block: () => 'block' } } },
      ],
    });

    TestBed.inject(ImagePreviewService).open({ images: ['a', 'b'], alt: 'Rose' });

    expect(open).toHaveBeenCalledWith(
      ImagePreviewDialog,
      expect.objectContaining({
        data: { images: ['a', 'b'], alt: 'Rose' },
        scrollStrategy: 'block',
      }),
    );
  });
});
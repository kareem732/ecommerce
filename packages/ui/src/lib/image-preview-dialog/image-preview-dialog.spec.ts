import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { LanguageService } from '@org/shared-i18n';
import { vi } from 'vitest';
import { ImagePreviewDialog } from './image-preview-dialog';
import { ImagePreviewDialogData } from './image-preview-dialog.model';

describe('ImagePreviewDialog', () => {
  const close = vi.fn();

  async function setup(data: ImagePreviewDialogData, rtl = false) {
    close.mockReset();
    await TestBed.configureTestingModule({
      imports: [ImagePreviewDialog],
      providers: [
        provideTranslateService(),
        { provide: DIALOG_DATA, useValue: data },
        { provide: DialogRef, useValue: { close } },
        { provide: LanguageService, useValue: { isRTL: () => rtl } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(ImagePreviewDialog);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const src = () => root.querySelector('.preview__img')?.getAttribute('src');
    const press = (key: string) => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key }));
      fixture.detectChanges();
    };
    return { fixture, root, src, press };
  }

  afterEach(() => TestBed.resetTestingModule());

  it('shows the first image by default', async () => {
    const { src } = await setup({ images: ['a', 'b'] });

    expect(src()).toBe('a');
  });

  it('starts from the given index', async () => {
    const { src } = await setup({ images: ['a', 'b'], startIndex: 1 });

    expect(src()).toBe('b');
  });

  it('hides the dots and arrows for a single image', async () => {
    const { root } = await setup({ images: ['a'] });

    expect(root.querySelector('.preview__footer')).toBeNull();
  });

  it('goes to the next and previous image and wraps around', async () => {
    const { fixture, root, src } = await setup({ images: ['a', 'b'] });
    const [prev, next] = Array.from(root.querySelectorAll<HTMLButtonElement>('.preview__arrow'));

    next.click();
    fixture.detectChanges();
    expect(src()).toBe('b');

    next.click();
    fixture.detectChanges();
    expect(src()).toBe('a');

    prev.click();
    fixture.detectChanges();
    expect(src()).toBe('b');
  });

  it('jumps to an image from its dot', async () => {
    const { fixture, root, src } = await setup({ images: ['a', 'b', 'c'] });

    root.querySelectorAll<HTMLButtonElement>('.preview__dot')[2].click();
    fixture.detectChanges();

    expect(src()).toBe('c');
    expect(root.querySelectorAll('.preview__dot--active')).toHaveLength(1);
  });

  it('closes from the close button', async () => {
    const { root } = await setup({ images: ['a'] });

    root.querySelector<HTMLButtonElement>('.preview__close')?.click();

    expect(close).toHaveBeenCalledTimes(1);
  });

  it('moves with the arrow keys', async () => {
    const { src, press } = await setup({ images: ['a', 'b', 'c'] });

    press('ArrowRight');
    expect(src()).toBe('b');

    press('ArrowLeft');
    expect(src()).toBe('a');
  });

  it('reverses the arrow keys in rtl', async () => {
    const { src, press } = await setup({ images: ['a', 'b', 'c'] }, true);

    press('ArrowLeft');

    expect(src()).toBe('b');
  });

  it('ignores the arrow keys for a single image', async () => {
    const { src, press } = await setup({ images: ['a'] });

    press('ArrowRight');

    expect(src()).toBe('a');
  });
});
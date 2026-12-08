import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { ImagePreviewService } from '@org/ui';
import { vi } from 'vitest';
import { OCCASION } from '../../testing/occasions.fixture';
import { OccasionForm } from './occasion-form';

describe('OccasionForm', () => {
  let fixture: ComponentFixture<OccasionForm>;
  let preview: { open: ReturnType<typeof vi.fn> };

  const file = (name: string) => new File(['x'], name, { type: 'image/png' });

  beforeEach(async () => {
    preview = { open: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [OccasionForm],
      providers: [provideTranslateService(), { provide: ImagePreviewService, useValue: preview }],
    }).compileComponents();
    fixture = TestBed.createComponent(OccasionForm);
    fixture.detectChanges();
  });

  it('requires a name and an image on add', () => {
    const spy = vi.fn();
    fixture.componentInstance.submitted.subscribe(spy);

    fixture.componentInstance['onSubmit']();

    expect(spy).not.toHaveBeenCalled();
    expect(fixture.componentInstance.form.invalid).toBe(true);
  });

  it('emits the value when the form is valid', () => {
    const spy = vi.fn();
    fixture.componentInstance.submitted.subscribe(spy);
    const image = file('x.png');

    fixture.componentInstance.form.setValue({ title: 'Wedding', image });
    fixture.componentInstance['onSubmit']();

    expect(spy).toHaveBeenCalledWith({ title: 'Wedding', image });
  });

  it('prefills the name and makes the image optional on edit', () => {
    fixture.componentRef.setInput('occasion', OCCASION);
    fixture.detectChanges();

    expect(fixture.componentInstance.form.controls.title.value).toBe(OCCASION.title);
    expect(fixture.componentInstance.form.valid).toBe(true);
  });

  it('opens the image preview with the current image', () => {
    fixture.componentRef.setInput('occasion', OCCASION);
    fixture.detectChanges();

    fixture.componentInstance['onViewImage']();

    expect(preview.open).toHaveBeenCalledWith({ images: [OCCASION.image], alt: OCCASION.title });
  });
});

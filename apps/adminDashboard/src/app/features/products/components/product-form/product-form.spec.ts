import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { ImagePreviewService } from '@org/ui';
import { vi } from 'vitest';
import { ProductFormValue } from '../../interfaces/product-form';
import { Product } from '../../interfaces/products.res';
import { MAX_IMAGE_SIZE } from '../../products.constants';
import { PRODUCT } from '../../testing/products.fixture';
import { parseGallery } from '../../utils/product.mapper';
import { ProductForm } from './product-form';

const file = (name = 'a.png', size = 10) => {
  const f = new File(['x'], name, { type: 'image/png' });
  Object.defineProperty(f, 'size', { value: size });
  return f;
};

describe('ProductForm', () => {
  let fixture: ComponentFixture<ProductForm>;
  let component: ProductForm;
  let preview: { open: ReturnType<typeof vi.fn> };

  const fillValid = () =>
    component.form.patchValue({
      title: 'Red Roses',
      description: 'A dozen roses',
      price: '100',
      discount: '10',
      stock: '5',
      cover: file('cover.png'),
      gallery: [file('g1.png')],
      categoryId: 'c1',
      occasionId: 'o1',
    });

  beforeEach(async () => {
    preview = { open: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [ProductForm],
      providers: [provideTranslateService(), { provide: ImagePreviewService, useValue: preview }],
    }).compileComponents();
    fixture = TestBed.createComponent(ProductForm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('is invalid when empty and does not emit on submit', () => {
    const spy = vi.fn();
    component.submitted.subscribe(spy);

    component['onSubmit']();

    expect(component.form.invalid).toBe(true);
    expect(spy).not.toHaveBeenCalled();
  });

  it('marks every field as touched on a failed submit so errors show', () => {
    component['onSubmit']();

    expect(component.form.controls.title.touched).toBe(true);
    expect(component['errorOf']('title')).not.toBe('');
  });

  it('shows no error before the field is touched', () => {
    expect(component['errorOf']('title')).toBe('');
  });

  it('calculates the price after discount', () => {
    component.form.patchValue({ price: '100', discount: '10' });

    expect(component.form.controls.priceAfterDiscount.value).toBe('90');
  });

  it('shows the full price when there is no discount', () => {
    component.form.patchValue({ price: '250' });

    expect(component.form.controls.priceAfterDiscount.value).toBe('250');
  });

  it('clears the price after discount when the price is cleared', () => {
    component.form.patchValue({ price: '100', discount: '10' });
    component.form.patchValue({ price: '' });

    expect(component.form.controls.priceAfterDiscount.value).toBe('');
  });

  it('keeps price after discount disabled (never sent as input)', () => {
    expect(component.form.controls.priceAfterDiscount.disabled).toBe(true);
  });

  it('rejects a percent discount over 100', () => {
    fillValid();
    component.form.patchValue({ discount: '150' });
    component.form.controls.discount.markAsTouched();

    expect(component.form.hasError('discountTooHigh')).toBe(true);
    expect(component['errorOf']('discount')).toContain('DISCOUNT_TOO_HIGH');
  });

  it('rejects non numeric prices and non integer stock', () => {
    component.form.patchValue({ price: 'abc', stock: '1.5' });

    expect(component.form.controls.price.invalid).toBe(true);
    expect(component.form.controls.stock.invalid).toBe(true);
  });

  it('rejects images larger than the limit', () => {
    component.form.patchValue({ cover: file('big.png', MAX_IMAGE_SIZE + 1) });
    component.form.controls.cover.markAsTouched();

    expect(component.form.controls.cover.hasError('fileTooLarge')).toBe(true);
    expect(component['errorOf']('cover')).toContain('FILE_TOO_LARGE');
  });

  it('requires a cover, a gallery and an occasion when adding', () => {
    fillValid();
    component.form.patchValue({ cover: null, gallery: [], occasionId: null });

    expect(component.form.controls.cover.hasError('required')).toBe(true);
    expect(component.form.controls.gallery.hasError('required')).toBe(true);
    expect(component.form.controls.occasionId.hasError('required')).toBe(true);
  });

  it('emits the typed value when the form is valid', () => {
    const spy = vi.fn<(value: ProductFormValue) => void>();
    component.submitted.subscribe(spy);
    fillValid();

    component['onSubmit']();

    expect(spy).toHaveBeenCalledTimes(1);
    const value = spy.mock.calls[0][0];
    expect(value.price).toBe(100);
    expect(value.discount).toBe(10);
    expect(value.stock).toBe(5);
    expect(value.categoryId).toBe('c1');
    expect(value.occasionId).toBe('o1');
    expect(value.cover?.name).toBe('cover.png');
    expect(value.gallery).toHaveLength(1);
  });

  it('emits a null discount when the field is empty', () => {
    const spy = vi.fn<(value: ProductFormValue) => void>();
    component.submitted.subscribe(spy);
    fillValid();
    component.form.patchValue({ discount: '' });

    component['onSubmit']();

    expect(spy.mock.calls[0][0].discount).toBeNull();
  });

  it('does not emit while a submit is already in flight', () => {
    const spy = vi.fn();
    component.submitted.subscribe(spy);
    fillValid();
    fixture.componentRef.setInput('submitting', true);

    component['onSubmit']();

    expect(spy).not.toHaveBeenCalled();
  });

  it('disables the submit button while submitting', () => {
    fixture.componentRef.setInput('submitting', true);
    fixture.detectChanges();

    const button = (fixture.nativeElement as HTMLElement).querySelector(
      'button[type="submit"]',
    ) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
  });

  it('shows the upload fields and no view buttons when adding', () => {
    const add = fixture.nativeElement as HTMLElement;

    expect(add.querySelectorAll('app-upload')).toHaveLength(2);
    expect(add.querySelector('.product-form__view')).toBeNull();
  });

  describe('edit mode', () => {
    let edit: ComponentFixture<ProductForm>;
    const root = () => edit.nativeElement as HTMLElement;

    const createEdit = (product: Product = PRODUCT) => {
      edit = TestBed.createComponent(ProductForm);
      edit.componentRef.setInput('product', product);
      edit.detectChanges();
      return edit.componentInstance;
    };

    it('fills the form from the product', () => {
      const form = createEdit().form;

      expect(form.controls.title.value).toBe('Premium Red Rose Bouquet');
      expect(form.controls.price.value).toBe('1000');
      expect(form.controls.discount.value).toBe('10');
      expect(form.controls.stock.value).toBe('100');
      expect(form.controls.categoryId.value).toBe('c1');
      expect(form.controls.occasionId.value).toBeNull();
      expect(form.controls.priceAfterDiscount.value).toBe('900');
    });

    it('fills the form when the product arrives after the first render', () => {
      edit = TestBed.createComponent(ProductForm);
      edit.detectChanges();
      expect(edit.componentInstance.form.controls.title.value).toBe('');

      edit.componentRef.setInput('product', PRODUCT);
      edit.detectChanges();

      expect(edit.componentInstance.form.controls.title.value).toBe(PRODUCT.title);
    });

    it('leaves the discount empty for products without one', () => {
      const form = createEdit({ ...PRODUCT, discountType: null, discountValue: null }).form;

      expect(form.controls.discount.value).toBe('');
      expect(form.controls.priceAfterDiscount.value).toBe('1000');
    });

    it('makes the images and the occasion optional', () => {
      const form = createEdit().form;

      expect(form.controls.cover.valid).toBe(true);
      expect(form.controls.gallery.valid).toBe(true);
      expect(form.controls.occasionId.valid).toBe(true);
      expect(form.valid).toBe(true);
    });

    it('still rejects images larger than the limit', () => {
      const form = createEdit().form;

      form.patchValue({ cover: file('big.png', MAX_IMAGE_SIZE + 1) });

      expect(form.controls.cover.hasError('fileTooLarge')).toBe(true);
    });

    it('emits null images when nothing new was picked', () => {
      const component = createEdit();
      const spy = vi.fn<(value: ProductFormValue) => void>();
      component.submitted.subscribe(spy);

      component['onSubmit']();

      const value = spy.mock.calls[0][0];
      expect(value.cover).toBeNull();
      expect(value.gallery).toEqual([]);
      expect(value.occasionId).toBeNull();
      expect(value.price).toBe(1000);
    });

    it('shows the view buttons instead of the upload fields', () => {
      createEdit();

      expect(root().querySelectorAll('.product-form__view')).toHaveLength(2);
      expect(root().querySelector('app-upload')).toBeNull();
    });

    it('opens the preview with the cover', () => {
      createEdit();

      root().querySelectorAll<HTMLButtonElement>('.product-form__view')[0].click();

      expect(preview.open).toHaveBeenCalledWith({ images: [PRODUCT.cover], alt: PRODUCT.title });
    });

    it('opens the preview with the gallery', () => {
      createEdit();

      root().querySelectorAll<HTMLButtonElement>('.product-form__view')[1].click();

      expect(preview.open).toHaveBeenCalledWith({
        images: parseGallery(PRODUCT),
        alt: PRODUCT.title,
      });
    });

    it('hides the view buttons when the product has no images', () => {
      createEdit({ ...PRODUCT, cover: '', gallery: '[]' });

      expect(root().querySelector('.product-form__view')).toBeNull();
    });
  });
});
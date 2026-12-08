import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Image as ImageIcon, Images, LucideAngularModule } from 'lucide-angular';
import { merge } from 'rxjs';
import { LookupOption } from '../../interfaces/lookups.res';
import { ProductFormValue } from '../../interfaces/product-form';
import { ProductDetail } from '../../interfaces/products.res';
import {
  DEFAULT_DISCOUNT_TYPE,
  FORM_ERRORS_KEY,
  IMAGE_ACCEPT,
  INTEGER_PATTERN,
  MAX_IMAGE_SIZE,
  MONEY_PATTERN,
} from '../../products.constants';
import { toFormPatch } from '../../utils/product-form.mapper';
import { parseGallery, priceAfterDiscount } from '../../utils/product.mapper';
import {
  discountWithinPrice,
  filesRequired,
  maxFileSize,
} from '../../utils/product-form.validators';
import { ImagePreviewService, Input, Select, Textarea, Upload } from '@org/ui';

export type ProductFormField =
  | 'title'
  | 'description'
  | 'price'
  | 'discount'
  | 'stock'
  | 'cover'
  | 'gallery'
  | 'categoryId'
  | 'occasionId';

@Component({
  selector: 'app-product-form',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    LucideAngularModule,
    Input,
    Select,
    Textarea,
    Upload,
  ],
  templateUrl: './product-form.html',
  styleUrl: './product-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductForm {
  private readonly _translate = inject(TranslateService);
  private readonly _imagePreview = inject(ImagePreviewService);

  readonly categories = input<LookupOption[]>([]);
  readonly occasions = input<LookupOption[]>([]);
  readonly submitting = input<boolean>(false);
  readonly submitLabel = input<string>('ADMIN.PRODUCTS.FORM.ADD_SUBMIT');
  readonly product = input<ProductDetail | null>(null);

  readonly submitted = output<ProductFormValue>();

  protected readonly ImageIcon = ImageIcon;
  protected readonly Images = Images;

  protected readonly accept = IMAGE_ACCEPT;
  protected readonly isEdit = computed(() => this.product() !== null);
  protected readonly galleryUrls = computed(() => {
    const product = this.product();
    return product ? parseGallery(product) : [];
  });

  readonly form = new FormGroup(
    {
      title: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      description: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      price: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.pattern(MONEY_PATTERN), Validators.min(0.01)],
      }),
      discount: new FormControl('', {
        nonNullable: true,
        validators: [Validators.pattern(MONEY_PATTERN)],
      }),
      priceAfterDiscount: new FormControl({ value: '', disabled: true }, { nonNullable: true }),
      stock: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.pattern(INTEGER_PATTERN)],
      }),
      cover: new FormControl<File | null>(null, [filesRequired, maxFileSize(MAX_IMAGE_SIZE)]),
      gallery: new FormControl<File[]>([], {
        nonNullable: true,
        validators: [filesRequired, maxFileSize(MAX_IMAGE_SIZE)],
      }),
      categoryId: new FormControl<string | null>(null, [Validators.required]),
      occasionId: new FormControl<string | null>(null, [Validators.required]),
    },
    { validators: [discountWithinPrice] },
  );

  constructor() {
    const { price, discount } = this.form.controls;
    merge(price.valueChanges, discount.valueChanges)
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.updatePriceAfterDiscount());

    effect(() => {
      const product = this.product();
      if (product) untracked(() => this.applyProduct(product));
    });
  }

  protected errorOf(field: ProductFormField): string {
    const control = this.form.get(field);
    if (!control?.touched) return '';

    if (field === 'discount' && this.form.hasError('discountTooHigh')) {
      return this.message('DISCOUNT_TOO_HIGH');
    }

    const errors = control.errors;
    if (!errors) return '';

    if (errors['required']) return this.message('REQUIRED');
    if (errors['fileTooLarge']) return this.message('FILE_TOO_LARGE');
    return this.message('INVALID_NUMBER');
  }

  protected onViewCover(): void {
    const product = this.product();
    if (!product?.cover) return;
    this._imagePreview.open({ images: [product.cover], alt: product.title });
  }

  protected onViewGallery(): void {
    const urls = this.galleryUrls();
    if (!urls.length) return;
    this._imagePreview.open({ images: urls, alt: this.product()?.title });
  }

  protected onSubmit(): void {
    if (this.submitting()) return;

    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const raw = this.form.getRawValue();
    this.submitted.emit({
      title: raw.title,
      description: raw.description,
      price: Number(raw.price),
      discount: raw.discount ? Number(raw.discount) : null,
      stock: Number(raw.stock),
      cover: raw.cover,
      gallery: raw.gallery,
      categoryId: raw.categoryId as string,
      occasionId: raw.occasionId,
    });
  }

  private message(key: string): string {
    return this._translate.instant(`${FORM_ERRORS_KEY}.${key}`);
  }

  private applyProduct(product: ProductDetail): void {
    const { cover, gallery, occasionId } = this.form.controls;

    cover.setValidators([maxFileSize(MAX_IMAGE_SIZE)]);
    gallery.setValidators([maxFileSize(MAX_IMAGE_SIZE)]);
    occasionId.clearValidators();

    this.form.patchValue(toFormPatch(product));

    [cover, gallery, occasionId].forEach((control) => control.updateValueAndValidity());
  }

  private updatePriceAfterDiscount(): void {
    const { price, discount, priceAfterDiscount: target } = this.form.controls;
    const priceValue = Number(price.value);

    if (!price.value || Number.isNaN(priceValue)) {
      target.setValue('', { emitEvent: false });
      return;
    }

    const discountValue = discount.value ? Number(discount.value) : null;
    const result = priceAfterDiscount(priceValue, DEFAULT_DISCOUNT_TYPE, discountValue);
    target.setValue(String(result), { emitEvent: false });
  }
}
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
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Image as ImageIcon, LucideAngularModule } from 'lucide-angular';
import { ImagePreviewService, Input, Upload } from '@org/ui';
import { filesRequired, maxFileSize } from '../../../products/utils/product-form.validators';
import { FORM_ERRORS_KEY, IMAGE_ACCEPT, MAX_IMAGE_SIZE } from '../../categories.constants';
import { Category } from '../../interfaces/categories.res';
import { CategoryFormValue } from '../../interfaces/category-form';
import { toFormPatch } from '../../utils/category-form.mapper';

export type CategoryFormField = 'title' | 'image';

@Component({
  selector: 'app-category-form',
  imports: [ReactiveFormsModule, TranslatePipe, LucideAngularModule, Input, Upload],
  templateUrl: './category-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryForm {
  private readonly _translate = inject(TranslateService);
  private readonly _imagePreview = inject(ImagePreviewService);

  readonly submitting = input<boolean>(false);
  readonly submitLabel = input<string>('ADMIN.CATEGORIES.FORM.ADD_SUBMIT');
  readonly category = input<Category | null>(null);

  readonly submitted = output<CategoryFormValue>();

  protected readonly ImageIcon = ImageIcon;
  protected readonly accept = IMAGE_ACCEPT;
  protected readonly isEdit = computed(() => this.category() !== null);

  readonly form = new FormGroup({
    title: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    image: new FormControl<File | null>(null, [filesRequired, maxFileSize(MAX_IMAGE_SIZE)]),
  });

  constructor() {
    effect(() => {
      const category = this.category();
      if (category) untracked(() => this.applyCategory(category));
    });
  }

  protected errorOf(field: CategoryFormField): string {
    const control = this.form.get(field);
    if (!control?.touched) return '';

    const errors = control.errors;
    if (!errors) return '';

    if (errors['required']) return this.message('REQUIRED');
    if (errors['fileTooLarge']) return this.message('FILE_TOO_LARGE');
    return '';
  }

  protected onViewImage(): void {
    const category = this.category();
    if (!category?.image) return;
    this._imagePreview.open({ images: [category.image], alt: category.title });
  }

  protected onSubmit(): void {
    if (this.submitting()) return;

    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const raw = this.form.getRawValue();
    this.submitted.emit({ title: raw.title, image: raw.image });
  }

  private message(key: string): string {
    return this._translate.instant(`${FORM_ERRORS_KEY}.${key}`);
  }

  private applyCategory(category: Category): void {
    const { image } = this.form.controls;

    image.setValidators([maxFileSize(MAX_IMAGE_SIZE)]);
    this.form.patchValue(toFormPatch(category));
    image.updateValueAndValidity();
  }
}

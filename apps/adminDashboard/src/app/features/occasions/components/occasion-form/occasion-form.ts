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
import { OccasionFormValue } from '../../interfaces/occasion-form';
import { Occasion } from '../../interfaces/occasions.res';
import { FORM_ERRORS_KEY, IMAGE_ACCEPT, MAX_IMAGE_SIZE } from '../../occasions.constants';
import { fileRequired, maxFileSize } from '../../utils/occasion-form.validators';

export type OccasionFormField = 'title' | 'image';

@Component({
  selector: 'app-occasion-form',
  imports: [ReactiveFormsModule, TranslatePipe, LucideAngularModule, Input, Upload],
  templateUrl: './occasion-form.html',
  styleUrl: './occasion-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OccasionForm {
  private readonly _translate = inject(TranslateService);
  private readonly _imagePreview = inject(ImagePreviewService);

  readonly submitting = input<boolean>(false);
  readonly submitLabel = input<string>('ADMIN.OCCASIONS.FORM.ADD_SUBMIT');
  readonly occasion = input<Occasion | null>(null);

  readonly submitted = output<OccasionFormValue>();

  protected readonly ImageIcon = ImageIcon;
  protected readonly accept = IMAGE_ACCEPT;
  protected readonly isEdit = computed(() => this.occasion() !== null);

  readonly form = new FormGroup({
    title: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    image: new FormControl<File | null>(null, [fileRequired, maxFileSize(MAX_IMAGE_SIZE)]),
  });

  constructor() {
    effect(() => {
      const occasion = this.occasion();
      if (occasion) untracked(() => this.applyOccasion(occasion));
    });
  }

  protected errorOf(field: OccasionFormField): string {
    const control = this.form.get(field);
    if (!control?.touched) return '';

    const errors = control.errors;
    if (!errors) return '';

    if (errors['required']) return this.message('REQUIRED');
    if (errors['fileTooLarge']) return this.message('FILE_TOO_LARGE');
    return '';
  }

  protected onViewImage(): void {
    const occasion = this.occasion();
    if (!occasion?.image) return;
    this._imagePreview.open({ images: [occasion.image], alt: occasion.title });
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

  private applyOccasion(occasion: Occasion): void {
    const { image } = this.form.controls;

    image.setValidators([maxFileSize(MAX_IMAGE_SIZE)]);
    this.form.patchValue({ title: occasion.title });
    image.updateValueAndValidity();
  }
}

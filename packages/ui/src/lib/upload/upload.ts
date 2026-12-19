import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  forwardRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  LucideAngularModule,
  Upload as UploadIcon,
  Image as ImageIcon,
} from 'lucide-angular';
import { Label } from '../label/label';

let nextId = 0;

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [LucideAngularModule, Label],
  templateUrl: './upload.html',
  styleUrl: './upload.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => Upload),
      multi: true,
    },
  ],
})
export class Upload implements ControlValueAccessor {
  readonly id = `app-upload-${nextId++}`;
  readonly UploadIcon = UploadIcon;
  readonly ImageIcon = ImageIcon;

  private fileInput = viewChild<ElementRef<HTMLInputElement>>('fileInput');

  label = input<string>('');
  buttonLabel = input<string>('Upload file');
  accept = input<string>('');
  error = input<string>('');
  disabled = input<boolean>(false);
  currentLabel = input<string>('');
  /** When true the control value is `File[]`, otherwise `File | null`. */
  multiple = input<boolean>(false);

  reviewClick = output<void>();

  file = signal<File | null>(null);
  files = signal<File[]>([]);
  formDisabled = signal(false);
  isDisabled = computed(() => this.disabled() || this.formDisabled());
  displayName = computed(() =>
    this.files()
      .map((f) => f.name)
      .join(', '),
  );

  private onChange: (v: File | File[] | null) => void = () => {
    /* set by registerOnChange */
  };
  private onTouched: () => void = () => {
    /* set by registerOnTouched */
  };

  writeValue(v: File | File[] | null): void {
    const list = Array.isArray(v) ? v : v ? [v] : [];
    this.files.set(list);
    this.file.set(list[0] ?? null);
    if (list.length === 0) {
      const el = this.fileInput()?.nativeElement;
      if (el) el.value = '';
    }
  }
  registerOnChange(fn: (v: File | File[] | null) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  open(): void {
    if (this.isDisabled()) return;
    this.fileInput()?.nativeElement.click();
  }

  onFileChange(event: Event): void {
    const list = Array.from((event.target as HTMLInputElement).files ?? []);
    this.files.set(list);
    this.file.set(list[0] ?? null);
    this.onChange(this.multiple() ? list : (list[0] ?? null));
    this.onTouched();
  }
}

import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LucideAngularModule, Pencil, Trash2 } from 'lucide-angular';

@Component({
  selector: 'app-product-actions',
  imports: [LucideAngularModule, TranslatePipe],
  templateUrl: './product-actions.html',
  styleUrl: './product-actions.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductActions {
  readonly deleting = input<boolean>(false);

  readonly edit = output<void>();
  readonly remove = output<void>();

  protected readonly Pencil = Pencil;
  protected readonly Trash2 = Trash2;
}

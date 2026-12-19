import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LucideAngularModule, Pencil, Trash2 } from 'lucide-angular';

@Component({
  selector: 'app-category-actions',
  imports: [LucideAngularModule, TranslatePipe],
  templateUrl: './category-actions.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryActions {
  readonly deleting = input<boolean>(false);

  readonly edit = output<void>();
  readonly remove = output<void>();

  protected readonly Pencil = Pencil;
  protected readonly Trash2 = Trash2;
}

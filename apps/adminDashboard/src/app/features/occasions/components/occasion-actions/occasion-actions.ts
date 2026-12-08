import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LucideAngularModule, Pencil, Trash2 } from 'lucide-angular';

@Component({
  selector: 'app-occasion-actions',
  imports: [LucideAngularModule, TranslatePipe],
  templateUrl: './occasion-actions.html',
  styleUrl: './occasion-actions.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OccasionActions {
  readonly deleting = input<boolean>(false);

  readonly edit = output<void>();
  readonly remove = output<void>();

  protected readonly Pencil = Pencil;
  protected readonly Trash2 = Trash2;
}

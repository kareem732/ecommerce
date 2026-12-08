import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { NotificationService } from '@org/auth-service';
import { OccasionFormValue } from '../../interfaces/occasion-form';
import { OccasionFormStore } from '../../store/occasion-form.store';
import { OccasionForm } from '../occasion-form/occasion-form';

@Component({
  selector: 'app-add-occasion',
  imports: [TranslatePipe, OccasionForm],
  providers: [OccasionFormStore],
  templateUrl: './add-occasion.html',
  styleUrl: './add-occasion.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddOccasion {
  protected readonly store = inject(OccasionFormStore);
  private readonly _router = inject(Router);
  private readonly _route = inject(ActivatedRoute);
  private readonly _notifications = inject(NotificationService);
  private readonly _translate = inject(TranslateService);

  protected onSubmit(value: OccasionFormValue): void {
    this.store.submit(value, () => {
      this._notifications.success(this._translate.instant('ADMIN.OCCASIONS.CREATED'));
      this.backToList();
    });
  }

  private backToList(): void {
    this._router.navigate(['..'], { relativeTo: this._route });
  }
}

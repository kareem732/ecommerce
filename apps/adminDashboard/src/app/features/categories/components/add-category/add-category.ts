import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { NotificationService } from '@org/auth-service';
import { CategoryFormValue } from '../../interfaces/category-form';
import { CategoryFormStore } from '../../store/category-form.store';
import { CategoryForm } from '../category-form/category-form';

@Component({
  selector: 'app-add-category',
  imports: [TranslatePipe, CategoryForm],
  providers: [CategoryFormStore],
  templateUrl: './add-category.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddCategory {
  protected readonly store = inject(CategoryFormStore);
  private readonly _router = inject(Router);
  private readonly _route = inject(ActivatedRoute);
  private readonly _notifications = inject(NotificationService);
  private readonly _translate = inject(TranslateService);

  protected onSubmit(value: CategoryFormValue): void {
    this.store.submit(value, () => {
      this._notifications.success(this._translate.instant('ADMIN.CATEGORIES.CREATED'));
      this.backToList();
    });
  }

  private backToList(): void {
    this._router.navigate(['..'], { relativeTo: this._route });
  }
}

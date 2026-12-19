import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  OnInit,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { NotificationService } from '@org/auth-service';
import { AdminBreadcrumbService } from '../../../../layout/admin-breadcrumb.service';
import { CategoryFormValue } from '../../interfaces/category-form';
import { CategoryFormStore } from '../../store/category-form.store';
import { CategoryForm } from '../category-form/category-form';

@Component({
  selector: 'app-edit-category',
  imports: [TranslatePipe, CategoryForm],
  providers: [CategoryFormStore],
  templateUrl: './edit-category.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditCategory implements OnInit {
  protected readonly store = inject(CategoryFormStore);
  private readonly _router = inject(Router);
  private readonly _route = inject(ActivatedRoute);
  private readonly _notifications = inject(NotificationService);
  private readonly _translate = inject(TranslateService);
  private readonly _breadcrumbs = inject(AdminBreadcrumbService);

  private readonly _id = this._route.snapshot.paramMap.get('id');

  constructor() {
    effect(() => this._breadcrumbs.setLabel(this.store.category()?.title ?? null));
    inject(DestroyRef).onDestroy(() => this._breadcrumbs.setLabel(null));
  }

  ngOnInit(): void {
    if (!this._id) {
      this.backToList();
      return;
    }

    this.store.loadCategory(this._id);
  }

  protected onSubmit(value: CategoryFormValue): void {
    const id = this._id;
    if (!id) return;

    this.store.update(id, value, () => {
      this._notifications.success(this._translate.instant('ADMIN.CATEGORIES.UPDATED'));
      this.backToList();
    });
  }

  protected backToList(): void {
    this._router.navigate(['../..'], { relativeTo: this._route });
  }
}

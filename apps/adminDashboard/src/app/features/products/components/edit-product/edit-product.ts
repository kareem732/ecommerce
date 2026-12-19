import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  OnInit,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { NotificationService } from '@org/auth-service';
import { AdminBreadcrumbService } from '../../../../layout/admin-breadcrumb.service';
import { ProductFormValue } from '../../interfaces/product-form';
import { ProductFormStore } from '../../store/product-form.store';
import { ProductForm } from '../product-form/product-form';

@Component({
  selector: 'app-edit-product',
  imports: [TranslatePipe, ProductForm],
  providers: [ProductFormStore],
  templateUrl: './edit-product.html',
  styleUrl: './edit-product.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditProduct implements OnInit {
  protected readonly store = inject(ProductFormStore);
  private readonly _router = inject(Router);
  private readonly _route = inject(ActivatedRoute);
  private readonly _notifications = inject(NotificationService);
  private readonly _translate = inject(TranslateService);
  private readonly _breadcrumbs = inject(AdminBreadcrumbService);

  private readonly _id = this._route.snapshot.paramMap.get('id');

  protected readonly readyProduct = computed(() =>
    this.store.lookupsLoading() ? null : this.store.product(),
  );

  constructor() {
    effect(() => this._breadcrumbs.setLabel(this.readyProduct()?.title ?? null));
    inject(DestroyRef).onDestroy(() => this._breadcrumbs.setLabel(null));
  }

  ngOnInit(): void {
    if (!this._id) {
      this.backToList();
      return;
    }

    this.store.loadLookups();
    this.store.loadProduct(this._id);
  }

  protected onSubmit(value: ProductFormValue): void {
    const id = this._id;
    if (!id) return;

    this.store.update(id, value, () => {
      this._notifications.success(this._translate.instant('ADMIN.PRODUCTS.UPDATED'));
      this.backToList();
    });
  }

  protected backToList(): void {
    this._router.navigate(['../..'], { relativeTo: this._route });
  }
}

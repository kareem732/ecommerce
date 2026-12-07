import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { NotificationService } from '@org/auth-service';
import { ProductFormValue } from '../../interfaces/product-form';
import { ProductFormStore } from '../../store/product-form.store';
import { ProductForm } from '../product-form/product-form';

@Component({
  selector: 'app-add-product',
  imports: [TranslatePipe, ProductForm],
  providers: [ProductFormStore],
  templateUrl: './add-product.html',
  styleUrl: './add-product.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddProduct implements OnInit {
  protected readonly store = inject(ProductFormStore);
  private readonly _router = inject(Router);
  private readonly _route = inject(ActivatedRoute);
  private readonly _notifications = inject(NotificationService);
  private readonly _translate = inject(TranslateService);

  ngOnInit(): void {
    this.store.loadLookups();
  }

  protected onSubmit(value: ProductFormValue): void {
    this.store.submit(value, () => {
      this._notifications.success(this._translate.instant('ADMIN.PRODUCTS.CREATED'));
      this.backToList();
    });
  }

  private backToList(): void {
    this._router.navigate(['..'], { relativeTo: this._route });
  }
}

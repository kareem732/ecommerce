import { BreakpointObserver } from '@angular/cdk/layout';
import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { LucideAngularModule, Plus, Search, Trash2 } from 'lucide-angular';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';
import {
  ConfirmationDialogService,
  DataTable,
  DataTableAction,
  DataTableActionEvent,
  DataTableCell,
  Input,
  Pagination,
} from '@org/ui';
import { ProductActions } from './components/product-actions/product-actions';
import { Product } from './interfaces/products.res';
import { COMPACT_MAX_WIDTH, LOW_STOCK_THRESHOLD, SEARCH_DEBOUNCE_MS } from './products.constants';
import { ACTIONS_COLUMN, DATA_COLUMNS, ROW_ACTIONS } from './products.table';
import { ProductsStore } from './store/products.store';

const COMPACT_QUERY = `(max-width: ${COMPACT_MAX_WIDTH}px)`;

@Component({
  selector: 'app-products',
  imports: [
    ReactiveFormsModule,
    DecimalPipe,
    TranslatePipe,
    LucideAngularModule,
    DataTable,
    DataTableCell,
    Input,
    Pagination,
    ProductActions,
  ],
  providers: [ProductsStore],
  templateUrl: './products.html',
  styleUrl: './products.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Products implements OnInit {
  protected readonly store = inject(ProductsStore);
  private readonly _router = inject(Router);
  private readonly _route = inject(ActivatedRoute);
  private readonly _confirmDialog = inject(ConfirmationDialogService);
  private readonly _translate = inject(TranslateService);
  private readonly _breakpoints = inject(BreakpointObserver);

  protected readonly Plus = Plus;
  protected readonly Search = Search;

  readonly searchControl = new FormControl('', { nonNullable: true });

  protected readonly isCompact = toSignal(
    this._breakpoints.observe(COMPACT_QUERY).pipe(map((state) => state.matches)),
    { initialValue: this._breakpoints.isMatched(COMPACT_QUERY) },
  );

  protected readonly first = computed(() => (this.store.page() - 1) * this.store.limit());

  protected readonly columns = computed(() =>
    this.isCompact() ? DATA_COLUMNS : [...DATA_COLUMNS, ACTIONS_COLUMN],
  );

  protected readonly tableActions = computed<readonly DataTableAction<Product>[]>(() =>
    this.isCompact() ? ROW_ACTIONS : [],
  );

  constructor() {
    this.searchControl.valueChanges
      .pipe(debounceTime(SEARCH_DEBOUNCE_MS), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((term) => this.store.setSearch(term));
  }

  ngOnInit(): void {
    this.store.load();
  }

  protected isLowStock(stock: number): boolean {
    return stock <= LOW_STOCK_THRESHOLD;
  }

  protected onAdd(): void {
    this._router.navigate(['add'], { relativeTo: this._route });
  }

  protected onEdit(product: Product): void {
    this._router.navigate([product.id, 'edit'], { relativeTo: this._route });
  }

  protected async onDelete(product: Product): Promise<void> {
    const confirmed = await this._confirmDialog.confirm({
      message: this._translate.instant('ADMIN.PRODUCTS.DELETE_CONFIRM', { title: product.title }),
      icon: Trash2,
      confirmText: this._translate.instant('ADMIN.PRODUCTS.CONFIRM_YES'),
      cancelText: this._translate.instant('ADMIN.PRODUCTS.CANCEL'),
      variant: 'danger',
    });

    if (confirmed) this.store.deleteProduct(product.id);
  }

  protected onAction(event: DataTableActionEvent<Product>): void {
    if (event.action === 'edit') this.onEdit(event.row);
    else if (event.action === 'delete') void this.onDelete(event.row);
  }
}
import { BreakpointObserver } from '@angular/cdk/layout';
import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { NotificationService } from '@org/auth-service';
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
import { OccasionActions } from './components/occasion-actions/occasion-actions';
import { Occasion } from './interfaces/occasions.res';
import { COMPACT_MAX_WIDTH, SEARCH_DEBOUNCE_MS } from './occasions.constants';
import { ACTIONS_COLUMN, DATA_COLUMNS, ROW_ACTIONS } from './occasions.table';
import { OccasionsStore } from './store/occasions.store';

const COMPACT_QUERY = `(max-width: ${COMPACT_MAX_WIDTH}px)`;

@Component({
  selector: 'app-occasions',
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    LucideAngularModule,
    DataTable,
    DataTableCell,
    Input,
    Pagination,
    OccasionActions,
  ],
  providers: [OccasionsStore],
  templateUrl: './occasions.html',
  styleUrl: './occasions.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Occasions implements OnInit {
  protected readonly store = inject(OccasionsStore);
  private readonly _router = inject(Router);
  private readonly _route = inject(ActivatedRoute);
  private readonly _confirmDialog = inject(ConfirmationDialogService);
  private readonly _translate = inject(TranslateService);
  private readonly _notifications = inject(NotificationService);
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

  protected readonly tableActions = computed<readonly DataTableAction<Occasion>[]>(() =>
    this.isCompact() ? ROW_ACTIONS : [],
  );

  protected readonly tableMinWidth = computed(() => (this.isCompact() ? '100%' : '40rem'));

  constructor() {
    this.searchControl.valueChanges
      .pipe(debounceTime(SEARCH_DEBOUNCE_MS), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((term) => this.store.setSearch(term));
  }

  ngOnInit(): void {
    this.store.load();
  }

  protected productsCount(occasion: Occasion): number {
    return this.store.counts()[occasion.id] ?? 0;
  }

  protected onAdd(): void {
    this._router.navigate(['add'], { relativeTo: this._route });
  }

  protected onEdit(occasion: Occasion): void {
    this._router.navigate([occasion.id, 'edit'], { relativeTo: this._route });
  }

  protected async onDelete(occasion: Occasion): Promise<void> {
    const confirmed = await this._confirmDialog.confirm({
      message: this._translate.instant('ADMIN.OCCASIONS.DELETE_CONFIRM', { title: occasion.title }),
      icon: Trash2,
      confirmText: this._translate.instant('ADMIN.OCCASIONS.CONFIRM_YES'),
      cancelText: this._translate.instant('ADMIN.OCCASIONS.CANCEL'),
      variant: 'danger',
    });

    if (confirmed) {
      this.store.deleteOccasion(occasion.id, () =>
        this._notifications.success(this._translate.instant('ADMIN.OCCASIONS.DELETED')),
      );
    }
  }

  protected onAction(event: DataTableActionEvent<Occasion>): void {
    if (event.action === 'edit') this.onEdit(event.row);
    else if (event.action === 'delete') void this.onDelete(event.row);
  }
}

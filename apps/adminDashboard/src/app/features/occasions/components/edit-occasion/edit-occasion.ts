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
import { OccasionFormValue } from '../../interfaces/occasion-form';
import { OccasionFormStore } from '../../store/occasion-form.store';
import { OccasionForm } from '../occasion-form/occasion-form';

@Component({
  selector: 'app-edit-occasion',
  imports: [TranslatePipe, OccasionForm],
  providers: [OccasionFormStore],
  templateUrl: './edit-occasion.html',
  styleUrl: './edit-occasion.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditOccasion implements OnInit {
  protected readonly store = inject(OccasionFormStore);
  private readonly _router = inject(Router);
  private readonly _route = inject(ActivatedRoute);
  private readonly _notifications = inject(NotificationService);
  private readonly _translate = inject(TranslateService);
  private readonly _breadcrumbs = inject(AdminBreadcrumbService);

  private readonly _id = this._route.snapshot.paramMap.get('id');

  protected readonly readyOccasion = computed(() =>
    this.store.loading() ? null : this.store.occasion(),
  );

  constructor() {
    effect(() => this._breadcrumbs.setLabel(this.readyOccasion()?.title ?? null));
    inject(DestroyRef).onDestroy(() => this._breadcrumbs.setLabel(null));
  }

  ngOnInit(): void {
    if (!this._id) {
      this.backToList();
      return;
    }

    this.store.loadOccasion(this._id);
  }

  protected onSubmit(value: OccasionFormValue): void {
    const id = this._id;
    if (!id) return;

    this.store.update(id, value, () => {
      this._notifications.success(this._translate.instant('ADMIN.OCCASIONS.UPDATED'));
      this.backToList();
    });
  }

  protected backToList(): void {
    this._router.navigate(['../..'], { relativeTo: this._route });
  }
}

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { NotificationService } from '@org/auth-service';
import { ConfirmationDialogService } from '@org/ui';
import { Trash2 } from 'lucide-angular';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { Occasions } from './occasions';
import { OccasionsService } from './services/occasions.service';
import { OCCASION, OCCASIONS_RESPONSE } from './testing/occasions.fixture';

describe('Occasions page', () => {
  let fixture: ComponentFixture<Occasions>;
  let service: {
    getOccasions: ReturnType<typeof vi.fn>;
    getProductCount: ReturnType<typeof vi.fn>;
    deleteOccasion: ReturnType<typeof vi.fn>;
  };
  let router: { navigate: ReturnType<typeof vi.fn> };
  let dialog: { confirm: ReturnType<typeof vi.fn> };
  let notifications: { success: ReturnType<typeof vi.fn> };
  const route = {};

  beforeEach(async () => {
    service = {
      getOccasions: vi.fn().mockReturnValue(of(OCCASIONS_RESPONSE)),
      getProductCount: vi.fn().mockReturnValue(of(8)),
      deleteOccasion: vi.fn().mockReturnValue(of({ status: true, code: 200 })),
    };
    router = { navigate: vi.fn() };
    dialog = { confirm: vi.fn().mockResolvedValue(true) };
    notifications = { success: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [Occasions],
      providers: [
        provideTranslateService(),
        { provide: OccasionsService, useValue: service },
        { provide: Router, useValue: router },
        { provide: ActivatedRoute, useValue: route },
        { provide: ConfirmationDialogService, useValue: dialog },
        { provide: NotificationService, useValue: notifications },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Occasions);
    fixture.detectChanges();
  });

  afterEach(() => vi.useRealTimers());

  it('loads the first page on init', () => {
    expect(service.getOccasions).toHaveBeenCalledWith({ page: 1, limit: 10, search: undefined });
  });

  it('exposes the products count from the store', () => {
    expect(fixture.componentInstance['productsCount'](OCCASION)).toBe(8);
  });

  it('searches after the debounce', () => {
    vi.useFakeTimers();
    service.getOccasions.mockClear();

    fixture.componentInstance.searchControl.setValue('wed');
    expect(service.getOccasions).not.toHaveBeenCalled();

    vi.advanceTimersByTime(400);

    expect(service.getOccasions).toHaveBeenCalledWith({ page: 1, limit: 10, search: 'wed' });
  });

  it('navigates to the add page', () => {
    fixture.componentInstance['onAdd']();

    expect(router.navigate).toHaveBeenCalledWith(['add'], { relativeTo: route });
  });

  it('navigates to the edit page of the occasion', () => {
    fixture.componentInstance['onEdit'](OCCASION);

    expect(router.navigate).toHaveBeenCalledWith([OCCASION.id, 'edit'], { relativeTo: route });
  });

  it('asks for confirmation with the trash icon before deleting', async () => {
    await fixture.componentInstance['onDelete'](OCCASION);

    expect(dialog.confirm).toHaveBeenCalledTimes(1);
    expect(dialog.confirm.mock.calls[0][0]).toEqual(
      expect.objectContaining({ icon: Trash2, variant: 'danger' }),
    );
  });

  it('deletes and shows a success toast after the confirmation is accepted', async () => {
    await fixture.componentInstance['onDelete'](OCCASION);

    expect(service.deleteOccasion).toHaveBeenCalledWith(OCCASION.id);
    expect(notifications.success).toHaveBeenCalledTimes(1);
  });

  it('does not delete when the confirmation is cancelled', async () => {
    dialog.confirm.mockResolvedValue(false);

    await fixture.componentInstance['onDelete'](OCCASION);

    expect(service.deleteOccasion).not.toHaveBeenCalled();
  });

  it('routes table actions to edit and delete', async () => {
    const edit = vi.spyOn(fixture.componentInstance as never, 'onEdit');
    fixture.componentInstance['onAction']({ action: 'edit', row: OCCASION } as never);
    expect(edit).toHaveBeenCalledWith(OCCASION);

    fixture.componentInstance['onAction']({ action: 'delete', row: OCCASION } as never);
    await Promise.resolve();
    expect(dialog.confirm).toHaveBeenCalledTimes(1);
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { ConfirmationDialogService } from '@org/ui';
import { Trash2 } from 'lucide-angular';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { Products } from './products';
import { ProductsService } from './services/products.service';
import { PRODUCT, PRODUCTS_RESPONSE } from './testing/products.fixture';

describe('Products page', () => {
  let fixture: ComponentFixture<Products>;
  let service: { getProducts: ReturnType<typeof vi.fn>; deleteProduct: ReturnType<typeof vi.fn> };
  let router: { navigate: ReturnType<typeof vi.fn> };
  let dialog: { confirm: ReturnType<typeof vi.fn> };
  const route = {};

  beforeEach(async () => {
    service = {
      getProducts: vi.fn().mockReturnValue(of(PRODUCTS_RESPONSE)),
      deleteProduct: vi.fn().mockReturnValue(of({ status: true, code: 200 })),
    };
    router = { navigate: vi.fn() };
    dialog = { confirm: vi.fn().mockResolvedValue(true) };

    await TestBed.configureTestingModule({
      imports: [Products],
      providers: [
        provideTranslateService(),
        { provide: ProductsService, useValue: service },
        { provide: Router, useValue: router },
        { provide: ActivatedRoute, useValue: route },
        { provide: ConfirmationDialogService, useValue: dialog },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Products);
    fixture.detectChanges();
  });

  afterEach(() => vi.useRealTimers());

  it('loads the first page on init', () => {
    expect(service.getProducts).toHaveBeenCalledWith({ page: 1, limit: 10, search: undefined });
  });

  it('searches after the debounce', () => {
    vi.useFakeTimers();
    service.getProducts.mockClear();

    fixture.componentInstance.searchControl.setValue('rose');
    expect(service.getProducts).not.toHaveBeenCalled();

    vi.advanceTimersByTime(400);

    expect(service.getProducts).toHaveBeenCalledWith({ page: 1, limit: 10, search: 'rose' });
  });

  it('navigates to the add page', () => {
    fixture.componentInstance['onAdd']();

    expect(router.navigate).toHaveBeenCalledWith(['add'], { relativeTo: route });
  });

  it('navigates to the edit page of the product', () => {
    fixture.componentInstance['onEdit'](PRODUCT);

    expect(router.navigate).toHaveBeenCalledWith([PRODUCT.id, 'edit'], { relativeTo: route });
  });

  it('asks for confirmation with the trash icon before deleting', async () => {
    await fixture.componentInstance['onDelete'](PRODUCT);

    expect(dialog.confirm).toHaveBeenCalledTimes(1);
    expect(dialog.confirm.mock.calls[0][0]).toEqual(
      expect.objectContaining({ icon: Trash2, variant: 'danger' }),
    );
  });

  it('deletes after the confirmation is accepted', async () => {
    await fixture.componentInstance['onDelete'](PRODUCT);

    expect(service.deleteProduct).toHaveBeenCalledWith(PRODUCT.id);
  });

  it('does not delete when the confirmation is cancelled', async () => {
    dialog.confirm.mockResolvedValue(false);

    await fixture.componentInstance['onDelete'](PRODUCT);

    expect(service.deleteProduct).not.toHaveBeenCalled();
  });

  it('flags low stock at or below the threshold', () => {
    expect(fixture.componentInstance['isLowStock'](3)).toBe(true);
    expect(fixture.componentInstance['isLowStock'](345629)).toBe(false);
  });

  it('routes table actions to edit and delete', async () => {
    const edit = vi.spyOn(fixture.componentInstance as never, 'onEdit');
    fixture.componentInstance['onAction']({ action: 'edit', row: PRODUCT } as never);
    expect(edit).toHaveBeenCalledWith(PRODUCT);

    fixture.componentInstance['onAction']({ action: 'delete', row: PRODUCT } as never);
    await Promise.resolve();
    expect(dialog.confirm).toHaveBeenCalledTimes(1);
  });
});
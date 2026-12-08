import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { NotificationService } from '@org/auth-service';
import { vi } from 'vitest';
import { AdminBreadcrumbService } from '../../../../layout/admin-breadcrumb.service';
import { EditProduct } from './edit-product';
import { ProductFormValue } from '../../interfaces/product-form';
import { LookupOption } from '../../interfaces/lookups.res';
import { ProductDetail } from '../../interfaces/products.res';
import { ProductFormStore } from '../../store/product-form.store';
import { PRODUCT } from '../../testing/products.fixture';
import { ProductForm } from '../product-form/product-form';

describe('EditProduct page', () => {
  let fixture: ComponentFixture<EditProduct>;
  let store: {
    product: ReturnType<typeof signal<ProductDetail | null>>;
    productError: ReturnType<typeof signal<boolean>>;
    lookupsLoading: ReturnType<typeof signal<boolean>>;
    categoryOptions: ReturnType<typeof signal<LookupOption[]>>;
    occasionOptions: ReturnType<typeof signal<LookupOption[]>>;
    submitting: ReturnType<typeof signal<boolean>>;
    loadLookups: ReturnType<typeof vi.fn>;
    loadProduct: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
  };
  let router: { navigate: ReturnType<typeof vi.fn> };
  let notifications: { success: ReturnType<typeof vi.fn> };
  let route: { snapshot: { paramMap: ReturnType<typeof convertToParamMap> } };

  const root = () => fixture.nativeElement as HTMLElement;

  const VALUE: ProductFormValue = {
    title: 'Rose',
    description: 'desc',
    price: 100,
    discount: null,
    stock: 5,
    cover: null,
    gallery: [],
    categoryId: 'c1',
    occasionId: null,
  };

  async function setup(params: Record<string, string>) {
    store = {
      product: signal<ProductDetail | null>(PRODUCT),
      productError: signal(false),
      lookupsLoading: signal(false),
      categoryOptions: signal<LookupOption[]>([{ value: 'c1', label: 'Roses' }]),
      occasionOptions: signal<LookupOption[]>([]),
      submitting: signal(false),
      loadLookups: vi.fn(),
      loadProduct: vi.fn(),
      update: vi.fn(),
    };
    router = { navigate: vi.fn() };
    notifications = { success: vi.fn() };
    route = { snapshot: { paramMap: convertToParamMap(params) } };

    await TestBed.configureTestingModule({
      imports: [EditProduct],
      providers: [
        provideTranslateService(),
        { provide: Router, useValue: router },
        { provide: ActivatedRoute, useValue: route },
        { provide: NotificationService, useValue: notifications },
      ],
    })
      .overrideComponent(EditProduct, {
        set: { providers: [{ provide: ProductFormStore, useValue: store }] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(EditProduct);
    fixture.detectChanges();
  }

  it('loads the lookups and the product from the route id', async () => {
    await setup({ id: 'p1' });

    expect(store.loadLookups).toHaveBeenCalledTimes(1);
    expect(store.loadProduct).toHaveBeenCalledWith('p1');
  });

  it('renders the form once the product is loaded', async () => {
    await setup({ id: 'p1' });

    expect(root().querySelector('app-product-form')).not.toBeNull();
    expect(root().querySelector('.edit-product__state')).toBeNull();
  });

  it('fills the form with the product data', async () => {
    await setup({ id: 'p1' });

    const form = fixture.debugElement.query(By.directive(ProductForm)).componentInstance
      .form as ProductForm['form'];

    expect(form.controls.title.value).toBe(PRODUCT.title);
    expect(form.controls.price.value).toBe('1000');
    expect(form.controls.categoryId.value).toBe('c1');
  });

  it('publishes the product title to the header breadcrumb', async () => {
    await setup({ id: 'p1' });

    expect(TestBed.inject(AdminBreadcrumbService).label()).toBe(PRODUCT.title);
  });

  it('clears the header breadcrumb label on destroy', async () => {
    await setup({ id: 'p1' });

    fixture.destroy();

    expect(TestBed.inject(AdminBreadcrumbService).label()).toBeNull();
  });

  it('renders no form while the product is loading', async () => {
    await setup({ id: 'p1' });
    store.product.set(null);
    fixture.detectChanges();

    expect(root().querySelector('app-product-form')).toBeNull();
    expect(root().querySelector('.edit-product__state')).toBeNull();
  });

  it('keeps the form hidden until the lookups are loaded', async () => {
    await setup({ id: 'p1' });
    store.lookupsLoading.set(true);
    fixture.detectChanges();

    expect(root().querySelector('app-product-form')).toBeNull();

    store.lookupsLoading.set(false);
    fixture.detectChanges();

    expect(root().querySelector('app-product-form')).not.toBeNull();
  });

  it('shows an error with a back button when the product fails to load', async () => {
    await setup({ id: 'p1' });
    store.product.set(null);
    store.productError.set(true);
    fixture.detectChanges();

    expect(root().querySelector('[role="alert"]')).not.toBeNull();
    expect(root().querySelector('app-product-form')).toBeNull();

    root().querySelector<HTMLButtonElement>('.edit-product__back')?.click();

    expect(router.navigate).toHaveBeenCalledWith(['../..'], { relativeTo: route });
  });

  it('goes back to the list when the route has no id', async () => {
    await setup({});

    expect(store.loadProduct).not.toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['../..'], { relativeTo: route });
  });

  it('updates the product through the store', async () => {
    await setup({ id: 'p1' });

    fixture.componentInstance['onSubmit'](VALUE);

    expect(store.update).toHaveBeenCalledWith('p1', VALUE, expect.any(Function));
  });

  it('notifies and goes back to the list after a successful update', async () => {
    await setup({ id: 'p1' });

    fixture.componentInstance['onSubmit'](VALUE);
    (store.update.mock.calls[0][2] as () => void)();

    expect(notifications.success).toHaveBeenCalledWith('ADMIN.PRODUCTS.UPDATED');
    expect(router.navigate).toHaveBeenCalledWith(['../..'], { relativeTo: route });
  });
});

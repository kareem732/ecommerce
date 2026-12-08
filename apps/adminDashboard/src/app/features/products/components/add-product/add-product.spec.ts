import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { NotificationService } from '@org/auth-service';
import { vi } from 'vitest';
import { AddProduct } from './add-product';
import { ProductFormValue } from '../../interfaces/product-form';
import { ProductFormStore } from '../../store/product-form.store';

describe('AddProduct page', () => {
  let fixture: ComponentFixture<AddProduct>;
  let store: {
    categoryOptions: ReturnType<typeof signal>;
    occasionOptions: ReturnType<typeof signal>;
    submitting: ReturnType<typeof signal>;
    loadLookups: ReturnType<typeof vi.fn>;
    submit: ReturnType<typeof vi.fn>;
  };
  let router: { navigate: ReturnType<typeof vi.fn> };
  let notifications: { success: ReturnType<typeof vi.fn> };
  const route = {};

  const root = () => fixture.nativeElement as HTMLElement;

  const file = new File(['x'], 'a.png', { type: 'image/png' });
  const VALUE: ProductFormValue = {
    title: 'Rose',
    description: 'desc',
    price: 100,
    discount: null,
    stock: 5,
    cover: file,
    gallery: [file],
    categoryId: 'c1',
    occasionId: 'o1',
  };

  beforeEach(async () => {
    store = {
      categoryOptions: signal([]),
      occasionOptions: signal([]),
      submitting: signal(false),
      loadLookups: vi.fn(),
      submit: vi.fn(),
    };
    router = { navigate: vi.fn() };
    notifications = { success: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [AddProduct],
      providers: [
        provideTranslateService(),
        { provide: Router, useValue: router },
        { provide: ActivatedRoute, useValue: route },
        { provide: NotificationService, useValue: notifications },
      ],
    })
      .overrideComponent(AddProduct, {
        set: { providers: [{ provide: ProductFormStore, useValue: store }] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(AddProduct);
    fixture.detectChanges();
  });

  it('loads the categories and occasions on init', () => {
    expect(store.loadLookups).toHaveBeenCalledTimes(1);
  });

  it('renders the title and the form', () => {
    expect(root().querySelector('.add-product__title')).not.toBeNull();
    expect(root().querySelector('app-product-form')).not.toBeNull();
  });

  it('submits the form value through the store', () => {
    fixture.componentInstance['onSubmit'](VALUE);

    expect(store.submit).toHaveBeenCalledWith(VALUE, expect.any(Function));
  });

  it('notifies and goes back to the list after a successful create', () => {
    fixture.componentInstance['onSubmit'](VALUE);
    const onDone = store.submit.mock.calls[0][1] as () => void;
    onDone();

    expect(notifications.success).toHaveBeenCalledWith('ADMIN.PRODUCTS.CREATED');
    expect(router.navigate).toHaveBeenCalledWith(['..'], { relativeTo: route });
  });
});

import { TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { vi } from 'vitest';
import { ProductFormValue } from '../interfaces/product-form';
import { Product } from '../interfaces/products.res';
import { LookupsService } from '../services/lookups.service';
import { ProductsService } from '../services/products.service';
import { UploadService } from '../services/upload.service';
import { PRODUCT } from '../testing/products.fixture';
import { ProductFormStore } from './product-form.store';

const upload = (url: string) => ({ status: true, code: 201, payload: { url } });
const saved = { status: true, code: 201, payload: PRODUCT };

const file = (name: string) => new File(['x'], name, { type: 'image/png' });

const VALUE: ProductFormValue = {
  title: 'Rose',
  description: 'desc',
  price: 100,
  discount: 10,
  stock: 5,
  cover: file('cover.png'),
  gallery: [file('g1.png'), file('g2.png')],
  categoryId: 'c1',
  occasionId: 'o1',
};

const PRODUCT_WITH_OCCASION: Product = {
  ...PRODUCT,
  occasions: [
    {
      id: 'l1',
      productId: 'p1',
      occasionId: 'o1',
      createdAt: '',
      occasion: {
        id: 'o1',
        title: 'Eid',
        description: '',
        image: null,
        immutable: false,
        createdAt: '',
        updatedAt: '',
      },
    },
  ],
};

describe('ProductFormStore', () => {
  let products: {
    createProduct: ReturnType<typeof vi.fn>;
    updateProduct: ReturnType<typeof vi.fn>;
    getProductById: ReturnType<typeof vi.fn>;
  };
  let uploads: { uploadImage: ReturnType<typeof vi.fn> };
  let lookups: {
    getAllCategories: ReturnType<typeof vi.fn>;
    getAllOccasions: ReturnType<typeof vi.fn>;
  };
  let store: ProductFormStore;

  beforeEach(() => {
    products = {
      createProduct: vi.fn().mockReturnValue(of(saved)),
      updateProduct: vi.fn().mockReturnValue(of(saved)),
      getProductById: vi
        .fn()
        .mockReturnValue(
          of({ status: true, code: 200, payload: { product: PRODUCT_WITH_OCCASION } }),
        ),
    };
    uploads = {
      uploadImage: vi.fn((f: File) => of(upload(`/api/upload/temp/${f.name}`))),
    };
    lookups = {
      getAllCategories: vi.fn().mockReturnValue(of([{ id: 'c1', title: 'Roses' }])),
      getAllOccasions: vi.fn().mockReturnValue(of([{ id: 'o1', title: 'Eid' }])),
    };

    TestBed.configureTestingModule({
      providers: [
        ProductFormStore,
        { provide: ProductsService, useValue: products },
        { provide: UploadService, useValue: uploads },
        { provide: LookupsService, useValue: lookups },
      ],
    });
    store = TestBed.inject(ProductFormStore);
  });

  it('starts with no options, no product and nothing in flight', () => {
    expect(store.categoryOptions()).toEqual([]);
    expect(store.occasionOptions()).toEqual([]);
    expect(store.product()).toBeNull();
    expect(store.lookupsLoading()).toBe(false);
    expect(store.productError()).toBe(false);
    expect(store.submitting()).toBe(false);
  });

  describe('loadLookups', () => {
    it('maps categories and occasions to select options', () => {
      store.loadLookups();

      expect(store.categoryOptions()).toEqual([{ value: 'c1', label: 'Roses' }]);
      expect(store.occasionOptions()).toEqual([{ value: 'o1', label: 'Eid' }]);
      expect(store.lookupsLoading()).toBe(false);
    });

    it('is loading while the lookups are pending', () => {
      lookups.getAllCategories.mockReturnValue(new Subject());

      store.loadLookups();

      expect(store.lookupsLoading()).toBe(true);
    });

    it('stops loading when a lookup fails', () => {
      lookups.getAllOccasions.mockReturnValue(throwError(() => new Error('boom')));

      store.loadLookups();

      expect(store.lookupsLoading()).toBe(false);
      expect(store.categoryOptions()).toEqual([]);
    });
  });

  describe('loadProduct', () => {
    it('requests the product and stores it', () => {
      store.loadProduct('p1');

      expect(products.getProductById).toHaveBeenCalledWith('p1');
      expect(store.product()).toEqual(PRODUCT_WITH_OCCASION);
      expect(store.productError()).toBe(false);
    });

    it('has no product while the request is pending', () => {
      products.getProductById.mockReturnValue(new Subject());

      store.loadProduct('p1');

      expect(store.product()).toBeNull();
    });

    it('flags an error when the request fails', () => {
      products.getProductById.mockReturnValue(throwError(() => new Error('boom')));

      store.loadProduct('p1');

      expect(store.productError()).toBe(true);
      expect(store.product()).toBeNull();
    });
  });

  describe('submit', () => {
    it('uploads the cover and every gallery image', () => {
      store.submit(VALUE);

      expect(uploads.uploadImage).toHaveBeenCalledTimes(3);
      expect(uploads.uploadImage).toHaveBeenCalledWith(VALUE.cover);
      expect(uploads.uploadImage).toHaveBeenCalledWith(VALUE.gallery[0]);
      expect(uploads.uploadImage).toHaveBeenCalledWith(VALUE.gallery[1]);
    });

    it('creates the product with the temp urls', () => {
      store.submit(VALUE);

      expect(products.createProduct).toHaveBeenCalledWith({
        title: 'Rose',
        description: 'desc',
        stock: 5,
        price: 100,
        categoryId: 'c1',
        occasionIds: ['o1'],
        cover: '/api/upload/temp/cover.png',
        gallery: ['/api/upload/temp/g1.png', '/api/upload/temp/g2.png'],
        discountType: 'PERCENT',
        discountValue: 10,
      });
    });

    it('works without gallery images', () => {
      store.submit({ ...VALUE, gallery: [] });

      expect(uploads.uploadImage).toHaveBeenCalledTimes(1);
      expect(products.createProduct).toHaveBeenCalledWith(
        expect.objectContaining({ gallery: [] }),
      );
    });

    it('does nothing without a cover', () => {
      store.submit({ ...VALUE, cover: null });

      expect(uploads.uploadImage).not.toHaveBeenCalled();
      expect(store.submitting()).toBe(false);
    });

    it('waits for the uploads before creating the product', () => {
      const cover = new Subject<ReturnType<typeof upload>>();
      uploads.uploadImage.mockReturnValue(cover);

      store.submit({ ...VALUE, gallery: [] });
      expect(products.createProduct).not.toHaveBeenCalled();
      expect(store.submitting()).toBe(true);

      cover.next(upload('/api/upload/temp/cover.png'));
      cover.complete();

      expect(products.createProduct).toHaveBeenCalledTimes(1);
    });

    it('calls onDone and stops submitting on success', () => {
      const onDone = vi.fn();

      store.submit(VALUE, onDone);

      expect(onDone).toHaveBeenCalledTimes(1);
      expect(store.submitting()).toBe(false);
    });

    it('does not create the product when an upload fails', () => {
      const onDone = vi.fn();
      uploads.uploadImage.mockReturnValue(throwError(() => new Error('boom')));

      store.submit(VALUE, onDone);

      expect(products.createProduct).not.toHaveBeenCalled();
      expect(onDone).not.toHaveBeenCalled();
      expect(store.submitting()).toBe(false);
    });

    it('stops submitting without onDone when the create fails', () => {
      const onDone = vi.fn();
      products.createProduct.mockReturnValue(throwError(() => new Error('boom')));

      store.submit(VALUE, onDone);

      expect(onDone).not.toHaveBeenCalled();
      expect(store.submitting()).toBe(false);
    });

    it('ignores a second submit while one is pending', () => {
      products.createProduct.mockReturnValue(new Subject());

      store.submit(VALUE);
      store.submit(VALUE);

      expect(products.createProduct).toHaveBeenCalledTimes(1);
    });
  });

  describe('update', () => {
    const UNCHANGED: ProductFormValue = {
      ...VALUE,
      cover: null,
      gallery: [],
      occasionId: 'o1',
    };

    const sentBody = () => products.updateProduct.mock.calls[0][1];

    beforeEach(() => store.loadProduct('p1'));

    it('patches the product by id', () => {
      store.update('p1', UNCHANGED);

      expect(products.updateProduct).toHaveBeenCalledWith('p1', expect.any(Object));
    });

    it('uploads nothing and keeps the images when no new files were picked', () => {
      store.update('p1', UNCHANGED);

      expect(uploads.uploadImage).not.toHaveBeenCalled();
      expect(sentBody().cover).toBeUndefined();
      expect(sentBody().gallery).toBeUndefined();
    });

    it('uploads and sends only the new cover', () => {
      store.update('p1', { ...UNCHANGED, cover: file('new.png') });

      expect(uploads.uploadImage).toHaveBeenCalledTimes(1);
      expect(sentBody().cover).toBe('/api/upload/temp/new.png');
      expect(sentBody().gallery).toBeUndefined();
    });

    it('uploads and sends a new gallery', () => {
      store.update('p1', { ...UNCHANGED, gallery: [file('a.png'), file('b.png')] });

      expect(uploads.uploadImage).toHaveBeenCalledTimes(2);
      expect(sentBody().gallery).toEqual(['/api/upload/temp/a.png', '/api/upload/temp/b.png']);
      expect(sentBody().cover).toBeUndefined();
    });

    it('does not send occasionIds when the occasion did not change', () => {
      store.update('p1', UNCHANGED);

      expect(sentBody().occasionIds).toBeUndefined();
    });

    it('sends occasionIds when the occasion changed', () => {
      store.update('p1', { ...UNCHANGED, occasionId: 'o2' });

      expect(sentBody().occasionIds).toEqual(['o2']);
    });

    it('does not send occasionIds when none is selected', () => {
      store.update('p1', { ...UNCHANGED, occasionId: null });

      expect(sentBody().occasionIds).toBeUndefined();
    });

    it('sends nulls to clear the discount', () => {
      store.update('p1', { ...UNCHANGED, discount: null });

      expect(sentBody().discountType).toBeNull();
      expect(sentBody().discountValue).toBeNull();
    });

    it('waits for the uploads before patching', () => {
      const cover = new Subject<ReturnType<typeof upload>>();
      uploads.uploadImage.mockReturnValue(cover);

      store.update('p1', { ...UNCHANGED, cover: file('new.png') });
      expect(products.updateProduct).not.toHaveBeenCalled();
      expect(store.submitting()).toBe(true);

      cover.next(upload('/api/upload/temp/new.png'));
      cover.complete();

      expect(products.updateProduct).toHaveBeenCalledTimes(1);
    });

    it('calls onDone and stops submitting on success', () => {
      const onDone = vi.fn();

      store.update('p1', UNCHANGED, onDone);

      expect(onDone).toHaveBeenCalledTimes(1);
      expect(store.submitting()).toBe(false);
    });

    it('does not patch when an upload fails', () => {
      uploads.uploadImage.mockReturnValue(throwError(() => new Error('boom')));

      store.update('p1', { ...UNCHANGED, cover: file('new.png') });

      expect(products.updateProduct).not.toHaveBeenCalled();
      expect(store.submitting()).toBe(false);
    });

    it('stops submitting without onDone when the patch fails', () => {
      const onDone = vi.fn();
      products.updateProduct.mockReturnValue(throwError(() => new Error('boom')));

      store.update('p1', UNCHANGED, onDone);

      expect(onDone).not.toHaveBeenCalled();
      expect(store.submitting()).toBe(false);
    });

    it('ignores a second update while one is pending', () => {
      products.updateProduct.mockReturnValue(new Subject());

      store.update('p1', UNCHANGED);
      store.update('p1', UNCHANGED);

      expect(products.updateProduct).toHaveBeenCalledTimes(1);
    });
  });
});
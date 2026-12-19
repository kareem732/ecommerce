import { TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { vi } from 'vitest';
import { UploadService } from '../../products/services/upload.service';
import { CategoryFormValue } from '../interfaces/category-form';
import { CategoriesService } from '../services/categories.service';
import { CATEGORY } from '../testing/categories.fixture';
import { CategoryFormStore } from './category-form.store';

const upload = (url: string) => ({ status: true, code: 201, payload: { url } });
const saved = { status: true, code: 201, payload: CATEGORY };
const file = (name: string) => new File(['x'], name, { type: 'image/png' });

const VALUE: CategoryFormValue = { title: ' Flowers ', image: file('flowers.png') };

describe('CategoryFormStore', () => {
  let categories: {
    createCategory: ReturnType<typeof vi.fn>;
    updateCategory: ReturnType<typeof vi.fn>;
    getCategoryById: ReturnType<typeof vi.fn>;
  };
  let uploads: { uploadImage: ReturnType<typeof vi.fn> };
  let store: CategoryFormStore;

  beforeEach(() => {
    categories = {
      createCategory: vi.fn().mockReturnValue(of(saved)),
      updateCategory: vi.fn().mockReturnValue(of(saved)),
      getCategoryById: vi.fn().mockReturnValue(of({ status: true, code: 200, payload: CATEGORY })),
    };
    uploads = { uploadImage: vi.fn().mockReturnValue(of(upload('/api/upload/temp/img'))) };

    TestBed.configureTestingModule({
      providers: [
        CategoryFormStore,
        { provide: CategoriesService, useValue: categories },
        { provide: UploadService, useValue: uploads },
      ],
    });
    store = TestBed.inject(CategoryFormStore);
  });

  describe('loadCategory', () => {
    it('stores a bare category payload', () => {
      store.loadCategory('c1');

      expect(categories.getCategoryById).toHaveBeenCalledWith('c1');
      expect(store.category()).toEqual(CATEGORY);
      expect(store.categoryError()).toBe(false);
    });

    it('unwraps a { category } payload', () => {
      categories.getCategoryById.mockReturnValue(
        of({ status: true, code: 200, payload: { category: CATEGORY } }),
      );

      store.loadCategory('c1');

      expect(store.category()).toEqual(CATEGORY);
    });

    it('flags an error when the request fails', () => {
      categories.getCategoryById.mockReturnValue(throwError(() => new Error('boom')));

      store.loadCategory('c1');

      expect(store.category()).toBeNull();
      expect(store.categoryError()).toBe(true);
    });
  });

  describe('submit', () => {
    it('uploads the image then creates the category with the uploaded url', () => {
      const done = vi.fn();

      store.submit(VALUE, done);

      expect(uploads.uploadImage).toHaveBeenCalledWith(VALUE.image);
      expect(categories.createCategory).toHaveBeenCalledWith({
        title: 'Flowers',
        image: '/api/upload/temp/img',
      });
      expect(done).toHaveBeenCalledTimes(1);
      expect(store.submitting()).toBe(false);
    });

    it('does nothing without an image', () => {
      store.submit({ ...VALUE, image: null });

      expect(uploads.uploadImage).not.toHaveBeenCalled();
      expect(categories.createCategory).not.toHaveBeenCalled();
    });

    it('ignores a second submit while one is running', () => {
      uploads.uploadImage.mockReturnValue(new Subject());

      store.submit(VALUE);
      store.submit(VALUE);

      expect(uploads.uploadImage).toHaveBeenCalledTimes(1);
      expect(store.submitting()).toBe(true);
    });

    it('stops submitting and skips the callback when the request fails', () => {
      categories.createCategory.mockReturnValue(throwError(() => new Error('boom')));
      const done = vi.fn();

      store.submit(VALUE, done);

      expect(done).not.toHaveBeenCalled();
      expect(store.submitting()).toBe(false);
    });

    it('does not create the category when the upload fails', () => {
      uploads.uploadImage.mockReturnValue(throwError(() => new Error('boom')));

      store.submit(VALUE);

      expect(categories.createCategory).not.toHaveBeenCalled();
      expect(store.submitting()).toBe(false);
    });
  });

  describe('update', () => {
    it('sends only the title when no new image is chosen', () => {
      const done = vi.fn();

      store.update('c1', { title: ' Gifts ', image: null }, done);

      expect(uploads.uploadImage).not.toHaveBeenCalled();
      expect(categories.updateCategory).toHaveBeenCalledWith('c1', { title: 'Gifts' });
      expect(done).toHaveBeenCalledTimes(1);
    });

    it('uploads and sends the new image when one is chosen', () => {
      store.update('c1', VALUE);

      expect(categories.updateCategory).toHaveBeenCalledWith('c1', {
        title: 'Flowers',
        image: '/api/upload/temp/img',
      });
    });

    it('ignores a second update while one is running', () => {
      categories.updateCategory.mockReturnValue(new Subject());

      store.update('c1', { title: 'A', image: null });
      store.update('c1', { title: 'B', image: null });

      expect(categories.updateCategory).toHaveBeenCalledTimes(1);
    });
  });
});

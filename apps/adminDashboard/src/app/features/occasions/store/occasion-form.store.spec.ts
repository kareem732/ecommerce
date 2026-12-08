import { TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { vi } from 'vitest';
import { OccasionFormValue } from '../interfaces/occasion-form';
import { OccasionsService } from '../services/occasions.service';
import { UploadService } from '../services/upload.service';
import { OCCASION } from '../testing/occasions.fixture';
import { OccasionFormStore } from './occasion-form.store';

const upload = (url: string) => ({ status: true, code: 201, payload: { url } });
const saved = { status: true, code: 201, payload: OCCASION };
const file = (name: string) => new File(['x'], name, { type: 'image/png' });

const ABSOLUTE_IMAGE = 'https://rose-app.elevate-bootcamp.cloud/api/upload/temp/img.png';

describe('OccasionFormStore', () => {
  let occasions: {
    createOccasion: ReturnType<typeof vi.fn>;
    updateOccasion: ReturnType<typeof vi.fn>;
    getOccasionById: ReturnType<typeof vi.fn>;
  };
  let uploads: { uploadImage: ReturnType<typeof vi.fn> };
  let store: OccasionFormStore;

  const VALUE: OccasionFormValue = { title: '  Wedding  ', image: file('img.png') };

  beforeEach(() => {
    occasions = {
      createOccasion: vi.fn().mockReturnValue(of(saved)),
      updateOccasion: vi.fn().mockReturnValue(of(saved)),
      getOccasionById: vi
        .fn()
        .mockReturnValue(of({ status: true, code: 200, payload: { occasion: OCCASION } })),
    };
    uploads = {
      uploadImage: vi.fn((f: File) => of(upload(`/api/upload/temp/${f.name}`))),
    };

    TestBed.configureTestingModule({
      providers: [
        OccasionFormStore,
        { provide: OccasionsService, useValue: occasions },
        { provide: UploadService, useValue: uploads },
      ],
    });
    store = TestBed.inject(OccasionFormStore);
  });

  it('starts with no occasion and nothing in flight', () => {
    expect(store.occasion()).toBeNull();
    expect(store.occasionError()).toBe(false);
    expect(store.loading()).toBe(false);
    expect(store.submitting()).toBe(false);
  });

  describe('loadOccasion', () => {
    it('unwraps payload.occasion and stores it', () => {
      store.loadOccasion('o1');

      expect(occasions.getOccasionById).toHaveBeenCalledWith('o1');
      expect(store.occasion()).toEqual(OCCASION);
      expect(store.occasionError()).toBe(false);
      expect(store.loading()).toBe(false);
    });

    it('is loading while the request is pending', () => {
      occasions.getOccasionById.mockReturnValue(new Subject());

      store.loadOccasion('o1');

      expect(store.loading()).toBe(true);
      expect(store.occasion()).toBeNull();
    });

    it('flags an error when the request fails', () => {
      occasions.getOccasionById.mockReturnValue(throwError(() => new Error('boom')));

      store.loadOccasion('o1');

      expect(store.occasionError()).toBe(true);
      expect(store.loading()).toBe(false);
    });
  });

  describe('submit', () => {
    it('uploads the image and creates with an absolute url and derived description', () => {
      store.submit(VALUE);

      expect(uploads.uploadImage).toHaveBeenCalledWith(VALUE.image);
      expect(occasions.createOccasion).toHaveBeenCalledWith({
        title: 'Wedding',
        description: 'Wedding',
        image: ABSOLUTE_IMAGE,
      });
    });

    it('does nothing without an image', () => {
      store.submit({ ...VALUE, image: null });

      expect(uploads.uploadImage).not.toHaveBeenCalled();
      expect(store.submitting()).toBe(false);
    });

    it('waits for the upload before creating', () => {
      const img = new Subject<ReturnType<typeof upload>>();
      uploads.uploadImage.mockReturnValue(img);

      store.submit(VALUE);
      expect(occasions.createOccasion).not.toHaveBeenCalled();
      expect(store.submitting()).toBe(true);

      img.next(upload('/api/upload/temp/img.png'));
      img.complete();

      expect(occasions.createOccasion).toHaveBeenCalledTimes(1);
    });

    it('calls onDone and stops submitting on success', () => {
      const onDone = vi.fn();

      store.submit(VALUE, onDone);

      expect(onDone).toHaveBeenCalledTimes(1);
      expect(store.submitting()).toBe(false);
    });

    it('does not create when the upload fails', () => {
      const onDone = vi.fn();
      uploads.uploadImage.mockReturnValue(throwError(() => new Error('boom')));

      store.submit(VALUE, onDone);

      expect(occasions.createOccasion).not.toHaveBeenCalled();
      expect(onDone).not.toHaveBeenCalled();
      expect(store.submitting()).toBe(false);
    });

    it('ignores a second submit while one is pending', () => {
      occasions.createOccasion.mockReturnValue(new Subject());

      store.submit(VALUE);
      store.submit(VALUE);

      expect(occasions.createOccasion).toHaveBeenCalledTimes(1);
    });
  });

  describe('update', () => {
    it('uploads and sends the new image when one is picked', () => {
      store.update('o1', VALUE);

      expect(uploads.uploadImage).toHaveBeenCalledTimes(1);
      expect(occasions.updateOccasion).toHaveBeenCalledWith('o1', {
        title: 'Wedding',
        description: 'Wedding',
        image: ABSOLUTE_IMAGE,
      });
    });

    it('updates without uploading when no image is picked', () => {
      store.update('o1', { ...VALUE, image: null });

      expect(uploads.uploadImage).not.toHaveBeenCalled();
      expect(occasions.updateOccasion).toHaveBeenCalledWith('o1', {
        title: 'Wedding',
        description: 'Wedding',
      });
    });

    it('calls onDone and stops submitting on success', () => {
      const onDone = vi.fn();

      store.update('o1', { ...VALUE, image: null }, onDone);

      expect(onDone).toHaveBeenCalledTimes(1);
      expect(store.submitting()).toBe(false);
    });

    it('stops submitting without onDone when the patch fails', () => {
      const onDone = vi.fn();
      occasions.updateOccasion.mockReturnValue(throwError(() => new Error('boom')));

      store.update('o1', { ...VALUE, image: null }, onDone);

      expect(onDone).not.toHaveBeenCalled();
      expect(store.submitting()).toBe(false);
    });

    it('ignores a second update while one is pending', () => {
      occasions.updateOccasion.mockReturnValue(new Subject());

      store.update('o1', { ...VALUE, image: null });
      store.update('o1', { ...VALUE, image: null });

      expect(occasions.updateOccasion).toHaveBeenCalledTimes(1);
    });
  });
});

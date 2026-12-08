import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { NotificationService } from '@org/auth-service';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { OccasionsService } from '../../services/occasions.service';
import { UploadService } from '../../services/upload.service';
import { OCCASION } from '../../testing/occasions.fixture';
import { EditOccasion } from './edit-occasion';

describe('EditOccasion', () => {
  let fixture: ComponentFixture<EditOccasion>;
  let occasions: {
    getOccasionById: ReturnType<typeof vi.fn>;
    updateOccasion: ReturnType<typeof vi.fn>;
  };
  let uploads: { uploadImage: ReturnType<typeof vi.fn> };
  let router: { navigate: ReturnType<typeof vi.fn> };
  let notifications: { success: ReturnType<typeof vi.fn> };
  const route = { snapshot: { paramMap: { get: () => 'o1' } } };

  beforeEach(async () => {
    occasions = {
      getOccasionById: vi
        .fn()
        .mockReturnValue(of({ status: true, code: 200, payload: { occasion: OCCASION } })),
      updateOccasion: vi.fn().mockReturnValue(of({ status: true, code: 200, payload: OCCASION })),
    };
    uploads = { uploadImage: vi.fn() };
    router = { navigate: vi.fn() };
    notifications = { success: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [EditOccasion],
      providers: [
        provideTranslateService(),
        { provide: OccasionsService, useValue: occasions },
        { provide: UploadService, useValue: uploads },
        { provide: Router, useValue: router },
        { provide: ActivatedRoute, useValue: route },
        { provide: NotificationService, useValue: notifications },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EditOccasion);
    fixture.detectChanges();
  });

  it('loads the occasion by id on init', () => {
    expect(occasions.getOccasionById).toHaveBeenCalledWith('o1');
    expect(fixture.componentInstance['readyOccasion']()).toEqual(OCCASION);
  });

  it('updates, notifies and navigates back on submit', () => {
    fixture.componentInstance['onSubmit']({ title: 'New', image: null });

    expect(occasions.updateOccasion).toHaveBeenCalledWith('o1', {
      title: 'New',
      description: 'New',
    });
    expect(notifications.success).toHaveBeenCalledTimes(1);
    expect(router.navigate).toHaveBeenCalledWith(['../..'], { relativeTo: route });
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { NotificationService } from '@org/auth-service';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { OccasionsService } from '../../services/occasions.service';
import { UploadService } from '../../services/upload.service';
import { OCCASION } from '../../testing/occasions.fixture';
import { AddOccasion } from './add-occasion';

describe('AddOccasion', () => {
  let fixture: ComponentFixture<AddOccasion>;
  let occasions: { createOccasion: ReturnType<typeof vi.fn> };
  let uploads: { uploadImage: ReturnType<typeof vi.fn> };
  let router: { navigate: ReturnType<typeof vi.fn> };
  let notifications: { success: ReturnType<typeof vi.fn> };
  const route = {};

  const file = (name: string) => new File(['x'], name, { type: 'image/png' });

  beforeEach(async () => {
    occasions = {
      createOccasion: vi.fn().mockReturnValue(of({ status: true, code: 201, payload: OCCASION })),
    };
    uploads = {
      uploadImage: vi
        .fn()
        .mockReturnValue(of({ status: true, code: 201, payload: { url: '/api/upload/temp/x.png' } })),
    };
    router = { navigate: vi.fn() };
    notifications = { success: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [AddOccasion],
      providers: [
        provideTranslateService(),
        { provide: OccasionsService, useValue: occasions },
        { provide: UploadService, useValue: uploads },
        { provide: Router, useValue: router },
        { provide: ActivatedRoute, useValue: route },
        { provide: NotificationService, useValue: notifications },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AddOccasion);
    fixture.detectChanges();
  });

  it('creates the occasion, notifies and navigates back on submit', () => {
    fixture.componentInstance['onSubmit']({ title: 'Wedding', image: file('x.png') });

    expect(occasions.createOccasion).toHaveBeenCalledTimes(1);
    expect(notifications.success).toHaveBeenCalledTimes(1);
    expect(router.navigate).toHaveBeenCalledWith(['..'], { relativeTo: route });
  });
});

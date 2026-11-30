import { DialogRef } from '@angular/cdk/dialog';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { LanguageService } from '@org/shared-i18n';
import { signal } from '@angular/core';
import { DeleteAccountDialog } from './delete-account-dialog';

describe('DeleteAccountDialog', () => {
  const close = vi.fn();
  const direction = signal<'ltr' | 'rtl'>('rtl');
  let fixture: ComponentFixture<DeleteAccountDialog>;

  beforeEach(async () => {
    close.mockReset();
    direction.set('rtl');
    await TestBed.configureTestingModule({
      imports: [DeleteAccountDialog],
      providers: [
        provideTranslateService(),
        { provide: DialogRef, useValue: { close } },
        { provide: LanguageService, useValue: { direction } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(DeleteAccountDialog);
    fixture.detectChanges();
  });

  it('uses the current language direction inside the overlay', () => {
    const dialog = fixture.nativeElement.querySelector('[role="alertdialog"]') as HTMLElement;
    expect(dialog.getAttribute('dir')).toBe('rtl');
    direction.set('ltr');
    fixture.detectChanges();
    expect(dialog.getAttribute('dir')).toBe('ltr');
  });

  it('keeps cancellation and deletion as explicit actions', () => {
    const buttons = fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>;
    buttons[1].click();
    expect(close).toHaveBeenCalledWith(false);
    buttons[2].click();
    expect(close).toHaveBeenCalledWith(true);
  });
});

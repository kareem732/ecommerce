import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { CategoryActions } from './category-actions';

describe('CategoryActions', () => {
  let fixture: ComponentFixture<CategoryActions>;

  const buttons = () =>
    Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('button'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategoryActions],
      providers: [provideTranslateService()],
    }).compileComponents();
    fixture = TestBed.createComponent(CategoryActions);
    fixture.detectChanges();
  });

  it('renders edit and delete buttons', () => {
    expect(buttons()).toHaveLength(2);
  });

  it('emits edit when the edit button is clicked', () => {
    const spy = vi.fn();
    fixture.componentInstance.edit.subscribe(spy);

    buttons()[0].click();

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('emits remove when the delete button is clicked', () => {
    const spy = vi.fn();
    fixture.componentInstance.remove.subscribe(spy);

    buttons()[1].click();

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('disables both buttons while deleting', () => {
    fixture.componentRef.setInput('deleting', true);
    fixture.detectChanges();

    expect(buttons().every((button) => button.disabled)).toBe(true);
  });
});

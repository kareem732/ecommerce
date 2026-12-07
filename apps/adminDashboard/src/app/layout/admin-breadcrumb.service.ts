import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AdminBreadcrumbService {
  private readonly _label = signal<string | null>(null);
  readonly label = this._label.asReadonly();

  setLabel(label: string | null): void {
    this._label.set(label);
  }
}

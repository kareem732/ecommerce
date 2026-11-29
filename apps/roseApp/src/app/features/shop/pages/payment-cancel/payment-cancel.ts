import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { CircleX, LucideAngularModule } from 'lucide-angular';
import { PaymentService } from '../../services/payment.service';
import { readPendingCheckout } from '../../utils/checkout-redirect';

@Component({
  selector: 'app-payment-cancel',
  imports: [LucideAngularModule, TranslatePipe, RouterLink],
  templateUrl: './payment-cancel.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:pageshow)': 'onPageShow()' },
})
export class PaymentCancel {
  private readonly paymentService = inject(PaymentService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly circleX = CircleX;
  protected readonly orderId = signal<string | null>(readPendingCheckout()?.orderId ?? null);
  protected readonly loading = signal(false);

  protected onPageShow(): void {
    this.loading.set(false);
  }

  protected retry(): void {
    const orderId = this.orderId();
    if (!orderId) return;

    this.loading.set(true);
    this.paymentService
      .payOrder(orderId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (checkout) => this.paymentService.redirectToCheckout(orderId, checkout),
        error: () => this.loading.set(false),
      });
  }
}

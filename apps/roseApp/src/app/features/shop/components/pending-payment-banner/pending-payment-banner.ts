import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { CreditCard, LucideAngularModule } from 'lucide-angular';
import { ORDERS_PATH } from '../../constants/shop-routes.constants';
import { PaymentService } from '../../services/payment.service';
import {
  PendingCheckout,
  clearPendingCheckout,
  readPendingCheckout,
} from '../../utils/checkout-redirect';

@Component({
  selector: 'app-pending-payment-banner',
  imports: [RouterLink, TranslatePipe, LucideAngularModule],
  templateUrl: './pending-payment-banner.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:pageshow)': 'onPageShow()' },
})
export class PendingPaymentBanner {
  private readonly paymentService = inject(PaymentService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly creditCard = CreditCard;
  protected readonly ordersPath = ORDERS_PATH;

  protected readonly pending = signal<PendingCheckout | null>(readPendingCheckout());
  protected readonly paying = signal(false);

  constructor() {
    this.reconcile();
  }

  protected onPageShow(): void {
    this.paying.set(false);
    this.pending.set(readPendingCheckout());
    this.reconcile();
  }

  protected pay(): void {
    const current = this.pending();
    if (!current) return;

    this.paying.set(true);
    this.paymentService
      .payOrder(current.orderId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (checkout) => this.paymentService.redirectToCheckout(current.orderId, checkout),
        error: () => this.paying.set(false),
      });
  }

  private reconcile(): void {
    const current = this.pending();
    if (!current) return;

    this.paymentService
      .verifyCheckoutSession(current.sessionId, true)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ payload }) => {
          if (payload.paymentStatus === 'paid' || payload.order.paymentStatus === 'SUCCEEDED') {
            clearPendingCheckout();
            this.pending.set(null);
          }
        },
        error: () => undefined,
      });
  }
}

import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { CircleCheck, CircleX, Clock, LucideAngularModule } from 'lucide-angular';
import { timer } from 'rxjs';
import { PaymentService } from '../../services/payment.service';
import { CartStore } from '../../stores/cart/cart.store';
import { clearPendingCheckout, readPendingCheckout } from '../../utils/checkout-redirect';

type PaymentState = 'loading' | 'paid' | 'pending' | 'failed' | 'error';

const MAX_ATTEMPTS = 4;
const RETRY_DELAY_MS = 2000;

@Component({
  selector: 'app-payment-success',
  imports: [LucideAngularModule, TranslatePipe, RouterLink],
  templateUrl: './payment-success.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:pageshow)': 'onPageShow()' },
})
export class PaymentSuccess implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly paymentService = inject(PaymentService);
  private readonly cart = inject(CartStore);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly circleCheck = CircleCheck;
  protected readonly circleX = CircleX;
  protected readonly clock = Clock;

  protected readonly homeRoute = '/shop/home';
  protected readonly cartRoute = '/shop/cart';
  protected readonly ordersRoute = '/shop/order';

  protected readonly state = signal<PaymentState>('loading');
  protected readonly orderId = signal<string | null>(null);
  protected readonly cash = signal(false);
  protected readonly paying = signal(false);

  ngOnInit(): void {
    const query = this.route.snapshot.queryParamMap;
    const sessionId = query.get('session_id');
    const orderId = query.get('order_id');

    if (sessionId) {
      this.verify(sessionId, 1);
      return;
    }

    if (orderId) {
      this.orderId.set(orderId);
      this.cash.set(true);
      this.state.set('paid');
      this.cart.load();
      return;
    }

    const pending = readPendingCheckout();
    if (pending) {
      this.orderId.set(pending.orderId);
      this.verify(pending.sessionId, 1);
      return;
    }

    void this.router.navigateByUrl(this.homeRoute, { replaceUrl: true });
  }

  protected onPageShow(): void {
    this.paying.set(false);
  }

  protected retryPayment(): void {
    const orderId = this.orderId();
    if (!orderId) return;

    this.paying.set(true);
    this.paymentService
      .payOrder(orderId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (checkout) => this.paymentService.redirectToCheckout(orderId, checkout),
        error: () => this.paying.set(false),
      });
  }

  private verify(sessionId: string, attempt: number): void {
    this.paymentService
      .verifyCheckoutSession(sessionId, true)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ payload }) => {
          this.orderId.set(payload.order.orderId);

          if (payload.paymentStatus === 'paid' && payload.order.paymentStatus === 'SUCCEEDED') {
            clearPendingCheckout();
            this.cart.load();
            this.state.set('paid');
            return;
          }

          const failed =
            payload.sessionStatus === 'expired' ||
            payload.order.paymentStatus === 'FAILED' ||
            payload.order.paymentStatus === 'CANCELLED';
          if (failed) {
            this.state.set('failed');
            return;
          }

          if (attempt < MAX_ATTEMPTS) {
            timer(RETRY_DELAY_MS)
              .pipe(takeUntilDestroyed(this.destroyRef))
              .subscribe(() => this.verify(sessionId, attempt + 1));
          } else {
            this.state.set('pending');
          }
        },
        error: () => this.state.set('error'),
      });
  }
}

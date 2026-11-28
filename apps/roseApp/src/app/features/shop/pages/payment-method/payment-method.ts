import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { Button } from '@org/ui';
import { NotificationService } from '@org/auth-service';
import { ArrowLeft, ArrowRight, LucideAngularModule } from 'lucide-angular';
import { CheckoutSteps } from '../../components/checkout-steps/checkout-steps';
import { AddressStore } from '../../stores/address/address.store';
import { OrderService } from '../../services/order.service';
import { PaymentService } from '../../services/payment.service';
import { PaymentMethod as PaymentMethodType } from '../../interfaces/order.model/order.model';
import { buildRedirectUrls } from '../../utils/checkout-redirect';

@Component({
  selector: 'app-payment-method',
  imports: [LucideAngularModule, TranslatePipe, RouterLink, Button, CheckoutSteps],
  templateUrl: './payment-method.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:pageshow)': 'onPageShow()' },
})
export class PaymentMethod {
  private readonly addressStore = inject(AddressStore);
  private readonly orderService = inject(OrderService);
  private readonly paymentService = inject(PaymentService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly arrowLeft = ArrowLeft;
  protected readonly arrowRight = ArrowRight;

  protected readonly options: ReadonlyArray<{
    method: PaymentMethodType;
    image: string;
    titleKey: string;
    subtitleKey: string;
  }> = [
    {
      method: 'CASH_ON_DELIVERY',
      image: '/images/payment/cash-on-delivery.png',
      titleKey: 'SHOP.PAYMENT.COD_TITLE',
      subtitleKey: 'SHOP.PAYMENT.COD_SUBTITLE',
    },
    {
      method: 'CREDIT_CARD',
      image: '/images/payment/credit-card.png',
      titleKey: 'SHOP.PAYMENT.CC_TITLE',
      subtitleKey: 'SHOP.PAYMENT.CC_SUBTITLE',
    },
  ];

  protected readonly selected = signal<PaymentMethodType>('CREDIT_CARD');
  protected readonly loading = signal(false);

  protected select(method: PaymentMethodType): void {
    this.selected.set(method);
  }

  protected onPageShow(): void {
    this.loading.set(false);
  }

  protected onCheckout(): void {
    const addressId = this.addressStore.selectedId();
    if (!addressId) {
      this.notifications.error('SHOP.PAYMENT.NO_ADDRESS');
      void this.router.navigate(['/shop/cart/shipping-address']);
      return;
    }

    const method = this.selected();
    this.loading.set(true);

    const redirectUrls = method === 'CREDIT_CARD' ? buildRedirectUrls() : {};

    this.orderService
      .createOrder({ addressId, paymentMethod: method, ...redirectUrls })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ payload }) => {
          const orderId = payload.order.id;

          if (method === 'CASH_ON_DELIVERY') {
            this.loading.set(false);
            void this.router.navigate(['/shop/payment-success'], {
              queryParams: { order_id: orderId },
            });
            return;
          }

          if (payload.checkout) {
            this.paymentService.redirectToCheckout(orderId, payload.checkout);
            return;
          }
          this.startCardPayment(orderId);
        },
        error: () => {
          this.loading.set(false);
          this.notifications.error('SHOP.PAYMENT.ORDER_ERROR');
        },
      });
  }

  private startCardPayment(orderId: string): void {
    this.paymentService
      .payOrder(orderId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (checkout) => this.paymentService.redirectToCheckout(orderId, checkout),
        error: () => {
          this.loading.set(false);
          this.notifications.error('SHOP.PAYMENT.CHECKOUT_ERROR');
        },
      });
  }
}

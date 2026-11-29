import { DatePipe, DecimalPipe, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  CreditCard,
  LucideAngularModule,
  MessageSquareHeart,
} from 'lucide-angular';
import {
  DELIVERY_STATUS_STYLE,
  ORDER_ITEMS_PREVIEW_COUNT,
  ORDER_PROGRESS,
  ORDER_PROGRESS_BADGE,
  PAYMENT_METHOD_ICON,
} from '../../constants/order.constants';
import { ORDERS_PATH } from '../../constants/shop-routes.constants';
import { OrderSummary } from '../../interfaces/order.model/order-history.model';
import { PaymentService } from '../../services/payment.service';

@Component({
  selector: 'app-order-card',
  imports: [DatePipe, DecimalPipe, NgTemplateOutlet, RouterLink, TranslatePipe, LucideAngularModule],
  templateUrl: './order-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:pageshow)': 'onPageShow()' },
})
export class OrderCard {
  private readonly paymentService = inject(PaymentService);
  private readonly destroyRef = inject(DestroyRef);

  readonly order = input.required<OrderSummary>();
  readonly showActions = input(true);

  protected readonly Check = Check;
  protected readonly ChevronDown = ChevronDown;
  protected readonly ChevronUp = ChevronUp;
  protected readonly ArrowRight = ArrowRight;
  protected readonly ReviewIcon = MessageSquareHeart;
  protected readonly CreditCardIcon = CreditCard;
  protected readonly ordersPath = ORDERS_PATH;

  protected readonly expanded = signal(false);
  protected readonly paying = signal(false);

  protected readonly orderNumber = computed(() => this.order().id.slice(0, 8).toUpperCase());
  protected readonly isPaid = computed(() => this.order().paymentStatus === 'SUCCEEDED');
  protected readonly progress = computed(() => ORDER_PROGRESS[this.order().status]);
  protected readonly isDelivered = computed(() => this.order().status === 'DELIVERED');
  protected readonly progressBadgeClass = computed(() => ORDER_PROGRESS_BADGE[this.progress()]);
  protected readonly deliveryStyle = computed(() => DELIVERY_STATUS_STYLE[this.progress()]);
  protected readonly paymentIcon = computed(() => PAYMENT_METHOD_ICON[this.order().paymentMethod]);

  protected readonly canPay = computed(() => {
    const o = this.order();
    return (
      o.paymentMethod === 'CREDIT_CARD' &&
      o.status === 'PENDING' &&
      (o.paymentStatus === 'PENDING' || o.paymentStatus === 'FAILED')
    );
  });

  protected readonly canExpand = computed(
    () => this.order().orderItems.length > ORDER_ITEMS_PREVIEW_COUNT,
  );
  protected readonly visibleItems = computed(() => {
    const items = this.order().orderItems;
    return this.expanded() ? items : items.slice(0, ORDER_ITEMS_PREVIEW_COUNT);
  });
  protected readonly peekItems = computed(() =>
    this.expanded()
      ? []
      : this.order().orderItems.slice(ORDER_ITEMS_PREVIEW_COUNT, ORDER_ITEMS_PREVIEW_COUNT * 2),
  );

  protected toggleItems(): void {
    this.expanded.update((value) => !value);
  }

  protected onPageShow(): void {
    this.paying.set(false);
  }

  protected payNow(): void {
    const orderId = this.order().id;
    this.paying.set(true);
    this.paymentService
      .payOrder(orderId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (checkout) => this.paymentService.redirectToCheckout(orderId, checkout),
        error: () => this.paying.set(false),
      });
  }
}

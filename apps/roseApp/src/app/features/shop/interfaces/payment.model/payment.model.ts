import { ApiResponse } from '../home.model/home-model-response';
import { PaymentStatus } from '../order.model/order-history.model';

export interface CheckoutSessionRequest {
  orderId: string;
  successUrl?: string;
  cancelUrl?: string;
}

export interface CheckoutSessionPayload {
  checkoutUrl: string;
  sessionId: string;
  expiresAt: string;
  reused: boolean;
}

export type CheckoutSessionResponse = ApiResponse<CheckoutSessionPayload>;

export type StripePaymentStatus = 'paid' | 'unpaid' | 'no_payment_required';
export type StripeSessionStatus = 'open' | 'complete' | 'expired';

export interface CheckoutSessionResult {
  sessionId: string;
  paymentStatus: StripePaymentStatus;
  sessionStatus: StripeSessionStatus;
  amountTotal: number;
  currency: string;
  order: {
    orderId: string;
    paymentStatus: PaymentStatus;
  };
}

export type CheckoutSessionResultResponse = ApiResponse<CheckoutSessionResult>;

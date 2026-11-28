import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { skipErrorNotification } from '@org/auth-service';
import { map, Observable } from 'rxjs';
import { skipLoading } from '../../../core/interceptors/loading.interceptor';
import ShopEndPoint from '../enums/EndPoints';
import {
  CheckoutSessionPayload,
  CheckoutSessionRequest,
  CheckoutSessionResponse,
  CheckoutSessionResultResponse,
} from '../interfaces/payment.model/payment.model';
import { buildRedirectUrls, savePendingCheckout } from '../utils/checkout-redirect';

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private readonly _httpClient = inject(HttpClient);

  createCheckoutSession(body: CheckoutSessionRequest): Observable<CheckoutSessionResponse> {
    return this._httpClient.post<CheckoutSessionResponse>(
      ShopEndPoint.PAYMENTS_CHECKOUT_SESSION,
      body,
    );
  }

  verifyCheckoutSession(
    sessionId: string,
    silent = false,
  ): Observable<CheckoutSessionResultResponse> {
    const params = new HttpParams().set('session_id', sessionId);
    const context = skipLoading();
    return this._httpClient.get<CheckoutSessionResultResponse>(
      ShopEndPoint.PAYMENTS_CHECKOUT_SESSION,
      { params, context: silent ? skipErrorNotification(context) : context },
    );
  }

  payOrder(orderId: string): Observable<CheckoutSessionPayload> {
    return this.createCheckoutSession({ orderId, ...buildRedirectUrls() }).pipe(
      map((res) => res.payload),
    );
  }

  redirectToCheckout(orderId: string, checkout: CheckoutSessionPayload): void {
    savePendingCheckout({ orderId, sessionId: checkout.sessionId });
    window.location.assign(checkout.checkoutUrl);
  }
}

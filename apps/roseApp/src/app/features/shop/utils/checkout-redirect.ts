const STORAGE_KEY = 'rose.pendingCheckout';

export interface PendingCheckout {
  orderId: string;
  sessionId: string;
}

export function buildRedirectUrls(): { successUrl: string; cancelUrl: string } {
  const { origin, pathname } = window.location;
  const shopIndex = pathname.toLowerCase().indexOf('/shop');
  const base = origin + (shopIndex >= 0 ? pathname.slice(0, shopIndex) : '');
  return {
    successUrl: `${base}/shop/payment-success`,
    cancelUrl: `${base}/shop/payment-cancel`,
  };
}

export function savePendingCheckout(value: PendingCheckout): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    return;
  }
}

export function readPendingCheckout(): PendingCheckout | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PendingCheckout>;
    return parsed.orderId && parsed.sessionId
      ? { orderId: parsed.orderId, sessionId: parsed.sessionId }
      : null;
  } catch {
    return null;
  }
}

export function clearPendingCheckout(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    return;
  }
}

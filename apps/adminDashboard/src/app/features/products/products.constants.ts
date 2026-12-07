import { DiscountType } from './interfaces/products.req';

export const DEFAULT_DISCOUNT_TYPE: DiscountType = 'PERCENT';

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/gif,image/webp';

export const LOOKUP_PAGE_SIZE = 100;
export const PRODUCTS_PAGE_SIZE = 10;

export const LOW_STOCK_THRESHOLD = 10;
export const COMPACT_MAX_WIDTH = 1024;
export const SEARCH_DEBOUNCE_MS = 400;
export const CURRENCY = 'EGP';

export const MONEY_PATTERN = /^\d+(\.\d{1,2})?$/;
export const INTEGER_PATTERN = /^\d+$/;
export const FORM_ERRORS_KEY = 'ADMIN.PRODUCTS.FORM.ERRORS';
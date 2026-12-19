import {
  CalendarHeart,
  ClipboardList,
  LayoutGrid,
  LucideIconData,
  Package,
} from 'lucide-angular';

export enum AdminRoute {
  Overview = 'overview',
  Categories = 'categories',
  Occasions = 'occasions',
  Products = 'products',
}

export interface AdminNavItem {
  path: AdminRoute;
  labelKey: string;
  icon: LucideIconData;
}

export const ADMIN_NAV_ITEMS: readonly AdminNavItem[] = [
  { path: AdminRoute.Overview, labelKey: 'ADMIN.NAV.OVERVIEW', icon: LayoutGrid },
  { path: AdminRoute.Categories, labelKey: 'ADMIN.NAV.CATEGORIES', icon: ClipboardList },
  { path: AdminRoute.Occasions, labelKey: 'ADMIN.NAV.OCCASIONS', icon: CalendarHeart },
  { path: AdminRoute.Products, labelKey: 'ADMIN.NAV.PRODUCTS', icon: Package },
];

export const PROFILE_ROUTE = 'account';
export const CHANGE_PASSWORD_ROUTE = 'account/change-password';
export const ADMIN_ACCOUNT_ROUTES = {
  PROFILE: 'account',
  CHANGE_PASSWORD_ROUTE: 'account/change-password',
};

export const SECTION_LABELS: Record<string, string> = {
  [AdminRoute.Overview]: 'NAVIGATION.DASHBOARD',
  [AdminRoute.Categories]: 'ADMIN.NAV.CATEGORIES',
  [AdminRoute.Occasions]: 'ADMIN.NAV.OCCASIONS',
  [AdminRoute.Products]: 'ADMIN.NAV.PRODUCTS',
  [PROFILE_ROUTE]: 'ADMIN.USER_MENU.ACCOUNT',
};

export function storefrontHomeUrl(location: Pick<URL, 'protocol' | 'hostname' | 'port'>): string {
  return location.port === '4201'
    ? `${location.protocol}//${location.hostname}:4202/shop/home`
    : '/shop/home';
}

export const LOGIN_ROUTE = '/auth/login';

export const ROSE_LOGO = '/bb70dbdbb3472a27ffcc4d3baeb8eaceb3873b18.png';
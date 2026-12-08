import { DataTableAction, DataTableColumn } from '@org/ui';
import { Pencil, Trash2 } from 'lucide-angular';
import { Product } from './interfaces/products.res';
import { CURRENCY } from './products.constants';

export const formatPrice = (value: unknown): string =>
  `${Number(value).toLocaleString('en-US')} ${CURRENCY}`;

export const formatRating = (_value: unknown, row: Product): string =>
  `${Math.round(row.rating * 10) / 10}/5 (${row.ratings})`;

export const DATA_COLUMNS: readonly DataTableColumn<Product>[] = [
  { field: 'title', header: 'ADMIN.PRODUCTS.COLUMNS.NAME', width: '24%' },
  { field: 'price', header: 'ADMIN.PRODUCTS.COLUMNS.PRICE', format: formatPrice },
  { field: 'stock', header: 'ADMIN.PRODUCTS.COLUMNS.STOCK' },
  { field: '_count.orderItems', header: 'ADMIN.PRODUCTS.COLUMNS.SALES', type: 'number' },
  { field: 'rating', header: 'ADMIN.PRODUCTS.COLUMNS.RATINGS', format: formatRating },
];

export const ACTIONS_COLUMN: DataTableColumn<Product> = {
  field: 'actions',
  header: '',
  width: '14rem',
};

export const ROW_ACTIONS: readonly DataTableAction<Product>[] = [
  { id: 'edit', label: 'ADMIN.PRODUCTS.ACTIONS.EDIT', icon: Pencil },
  { id: 'delete', label: 'ADMIN.PRODUCTS.ACTIONS.DELETE', icon: Trash2, variant: 'danger' },
];
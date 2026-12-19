import { DataTableAction, DataTableColumn } from '@org/ui';
import { Pencil, Trash2 } from 'lucide-angular';
import { Category } from './interfaces/categories.res';

export const DATA_COLUMNS: readonly DataTableColumn<Category>[] = [
  { field: 'title', header: 'ADMIN.CATEGORIES.COLUMNS.NAME', width: '40%' },
  { field: '_count.products', header: 'ADMIN.CATEGORIES.COLUMNS.PRODUCTS' },
];

export const ACTIONS_COLUMN: DataTableColumn<Category> = {
  field: 'actions',
  header: '',
  width: '14rem',
};

export const ROW_ACTIONS: readonly DataTableAction<Category>[] = [
  { id: 'edit', label: 'ADMIN.CATEGORIES.ACTIONS.EDIT', icon: Pencil },
  { id: 'delete', label: 'ADMIN.CATEGORIES.ACTIONS.DELETE', icon: Trash2, variant: 'danger' },
];

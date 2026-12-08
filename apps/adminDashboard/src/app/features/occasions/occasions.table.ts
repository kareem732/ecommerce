import { DataTableAction, DataTableColumn } from '@org/ui';
import { Pencil, Trash2 } from 'lucide-angular';
import { Occasion } from './interfaces/occasions.res';

export const DATA_COLUMNS: readonly DataTableColumn<Occasion>[] = [
  { field: 'title', header: 'ADMIN.OCCASIONS.COLUMNS.NAME', width: '40%' },
  { field: 'products', header: 'ADMIN.OCCASIONS.COLUMNS.PRODUCTS' },
];

export const ACTIONS_COLUMN: DataTableColumn<Occasion> = {
  field: 'actions',
  header: '',
  width: '14rem',
};

export const ROW_ACTIONS: readonly DataTableAction<Occasion>[] = [
  { id: 'edit', label: 'ADMIN.OCCASIONS.ACTIONS.EDIT', icon: Pencil },
  { id: 'delete', label: 'ADMIN.OCCASIONS.ACTIONS.DELETE', icon: Trash2, variant: 'danger' },
];

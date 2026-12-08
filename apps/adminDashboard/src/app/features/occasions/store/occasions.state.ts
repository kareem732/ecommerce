import { Occasion, PaginationMetadata } from '../interfaces/occasions.res';
import { OCCASIONS_PAGE_SIZE } from '../occasions.constants';

export interface OccasionsState {
  occasions: Occasion[];
  metadata: PaginationMetadata | null;
  counts: Record<string, number>;
  page: number;
  limit: number;
  search: string;
  deletingId: string | null;
}

export const initialOccasionsState: OccasionsState = {
  occasions: [],
  metadata: null,
  counts: {},
  page: 1,
  limit: OCCASIONS_PAGE_SIZE,
  search: '',
  deletingId: null,
};

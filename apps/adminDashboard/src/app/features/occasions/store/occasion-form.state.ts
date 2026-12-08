import { Occasion } from '../interfaces/occasions.res';

export interface OccasionFormState {
  occasion: Occasion | null;
  occasionError: boolean;
  loading: boolean;
  submitting: boolean;
}

export const initialOccasionFormState: OccasionFormState = {
  occasion: null,
  occasionError: false,
  loading: false,
  submitting: false,
};

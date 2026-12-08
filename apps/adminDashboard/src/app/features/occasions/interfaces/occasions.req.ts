export interface OccasionsQuery {
  page?: number;
  limit?: number;
  search?: string;
}

export interface CreateOccasionBody {
  title: string;
  description: string;
  image: string;
}

export type UpdateOccasionBody = Partial<CreateOccasionBody>;

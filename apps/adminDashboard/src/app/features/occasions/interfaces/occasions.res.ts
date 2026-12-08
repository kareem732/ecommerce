export interface Occasion {
  id: string;
  title: string;
  description: string;
  image: string | null;
  immutable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMetadata {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface OccasionsPayload {
  data: Occasion[];
  metadata: PaginationMetadata;
}

export interface OccasionsResponse {
  status: boolean;
  code: number;
  payload: OccasionsPayload;
}

export interface OccasionResponse {
  status: boolean;
  code: number;
  payload: Occasion;
}

export interface OccasionDetailResponse {
  status: boolean;
  code: number;
  payload: { occasion: Occasion };
}

export interface MessageResponse {
  status: boolean;
  code: number;
  message?: string;
  payload?: unknown;
}

export interface UploadPayload {
  url: string;
}

export interface UploadResponse {
  status: boolean;
  code: number;
  payload: UploadPayload;
}

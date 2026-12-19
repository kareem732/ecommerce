  import { PaginationMetadata } from './products.res';

  export interface LookupItem {
    id: string;
    title: string;
    description?: string | null;
    image?: string | null;
  }

  export interface LookupsPayload {
    data: LookupItem[];
    metadata: PaginationMetadata;
  }

  export interface LookupsResponse {
    status: boolean;
    code: number;
    payload: LookupsPayload;
  }

  export interface LookupOption {
    value: string;
    label: string;
  }

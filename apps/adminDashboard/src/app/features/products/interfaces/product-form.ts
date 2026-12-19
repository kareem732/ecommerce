export interface ProductFormValue {
  title: string;
  description: string;
  price: number;
  discount: number | null;
  stock: number;
  cover: File | null;
  gallery: File[];
  categoryId: string;
  occasionId: string | null;
}

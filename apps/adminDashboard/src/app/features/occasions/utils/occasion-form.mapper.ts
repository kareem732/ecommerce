import { OccasionFormValue } from '../interfaces/occasion-form';
import { CreateOccasionBody, UpdateOccasionBody } from '../interfaces/occasions.req';

export function toCreateBody(value: OccasionFormValue, imageUrl: string): CreateOccasionBody {
  const title = value.title.trim();
  return { title, description: title, image: imageUrl };
}

export function toUpdateBody(value: OccasionFormValue, imageUrl: string | null): UpdateOccasionBody {
  const title = value.title.trim();
  const body: UpdateOccasionBody = { title, description: title };
  if (imageUrl) body.image = imageUrl;
  return body;
}

import { ContentfulItem } from './contentful-item.interface';

export interface ContentfulResponse {
  sys: { type: 'Array' };
  total: number;
  skip: number;
  limit: number;
  items: ContentfulItem[];
}

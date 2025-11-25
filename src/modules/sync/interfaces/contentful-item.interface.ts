export interface ContentfulItem {
  sys: {
    id: string;
    createdAt: string;
    updatedAt: string;
    revision: number;
  };
  fields: {
    sku: number;
    name: string;
    brand: string;
    model: string;
    category: string;
    color: string;
    price: number;
    currency: string;
    stock: number;
  };
}

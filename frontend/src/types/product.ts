export interface Store {
  id: number;
  name: string;
  address: string;
  business_hours: string | null;
}

export interface Product {
  id: number;
  name: string;
  image_url: string;
  original_price: number;
  discount_price: number;
  quantity: number;
  category: string;
  sale_end_at: string | null;
  status: "draft" | "on_sale" | "sold_out";
  discount_percentage: number;
  expired: boolean;
  store: Store;
}

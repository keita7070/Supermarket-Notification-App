import { Product } from "@/types/product";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  const text = await res.text();

  if (!res.ok) {
    let message = `API request failed: ${res.status} ${res.statusText}`;
    try {
      const data = JSON.parse(text);
      if (data.errors) message = data.errors.join(" / ");
      else if (data.error) message = data.error;
    } catch {
      // JSONで無ければ元のメッセージのまま
    }
    throw new Error(message);
  }

  return text ? JSON.parse(text) : (undefined as T);
}

export function getProducts(): Promise<Product[]> {
  return apiFetch<Product[]>("/api/v1/products");
}

export function getProduct(id: number): Promise<Product> {
  return apiFetch<Product>(`/api/v1/products/${id}`);
}

export interface ProductInput {
  name: string;
  image_url?: string;
  original_price: number;
  discount_price: number;
  quantity: number;
  category: string;
  sale_end_at?: string;
  status: "draft" | "on_sale" | "sold_out";
}

export function createProduct(input: ProductInput): Promise<Product> {
  return apiFetch<Product>("/api/v1/products", {
    method: "POST",
    body: JSON.stringify({ product: input }),
  });
}
export function getAllProducts(): Promise<Product[]> {
  return apiFetch<Product[]>("/api/v1/products?all=true");
}

export function updateProduct(id: number, input: ProductInput): Promise<Product> {
  return apiFetch<Product>(`/api/v1/products/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ product: input }),
  });
}

export function deleteProduct(id: number): Promise<void> {
  return apiFetch<void>(`/api/v1/products/${id}`, {
    method: "DELETE",
  });
}


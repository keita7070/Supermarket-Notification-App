import { Product } from "@/types/product";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!res.ok) {
    throw new Error(`API request failed: ${res.status} ${res.statusText}`);
  }

  const text = await res.text();
  return text ? JSON.parse(text) : (undefined as T);
}

export function getProducts(): Promise<Product[]> {
  return apiFetch<Product[]>("/api/v1/products");
}

export function getProduct(id: number): Promise<Product> {
  return apiFetch<Product>(`/api/v1/products/${id}`);
}

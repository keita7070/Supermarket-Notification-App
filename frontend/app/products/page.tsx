import { getProducts } from "@/lib/api";
import ProductsPageClient from "./ProductsPageClient";
import "./products.css";

export default async function ProductsPage() {
  const products = await getProducts();

  return <ProductsPageClient initialProducts={products} />;
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct } from "@/lib/api";
import ProductDetailContent from "@/components/ProductDetailContent";
import "../products.css";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const product = await getProduct(Number(id)).catch(() => null);
  if (!product) notFound();

  return (
    <div className="productsPage">
      <div className="navbar">
        <div className="brand">
          <span className="dot">●</span>まるみつスーパー とくセール
        </div>
        <Link href="/products" className="back-link">
          ← 商品一覧に戻る
        </Link>
      </div>

      <div className="detail-panel-wrap">
        <div className="detail-panel">
          <ProductDetailContent product={product} />
        </div>
      </div>
    </div>
  );
}

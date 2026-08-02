"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Product } from "@/types/product";
import { getAllProducts, deleteProduct } from "@/lib/api";
import { useRequireStoreAuth } from "@/lib/useRequireStoreAuth";
import { useAuth } from "@/lib/AuthContext";

const STATUS_LABEL: Record<Product["status"], string> = {
  draft: "下書き",
  on_sale: "販売中",
  sold_out: "売り切れ",
};

export default function StoreProductsPage() {
  const router = useRouter();
  const { store, ready } = useRequireStoreAuth();
  const { logoutStore } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    loadProducts();
  }, []);

  function loadProducts() {
    setLoading(true);
    getAllProducts()
      .then(setProducts)
      .catch((err) => setErrorMessage(err instanceof Error ? err.message : "取得に失敗しました"))
      .finally(() => setLoading(false));
  }

  async function handleDelete(id: number) {
    if (!confirm("この商品を削除しますか？")) return;

    try {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "削除に失敗しました");
    }
  }

  if (!ready) return <div className="p-8 text-center">読み込み中...</div>;
  if (loading) return <div className="p-8 text-center">読み込み中...</div>;

  function handleLogout() {
    logoutStore();
    router.push("/store/login");
  }

  return (
       <main className="max-w-4xl mx-auto p-4 md:p-8">
       <div className="flex flex-wrap items-center justify-between gap-3 mb-3 text-sm text-gray-600">
        <span>{store?.name} でログイン中</span>
        <button onClick={handleLogout} className="text-red-600 underline">
          ログアウト
        </button>
      </div>
       <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold">商品管理</h1>
        <Link href="/store/products/new" className="bg-orange-500 text-white font-bold px-4 py-2 rounded">
          + 新規登録
        </Link>
      </div>

      {errorMessage && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded text-sm">{errorMessage}</div>}

      <div className="space-y-3">
        {products.map((product) => (
          <div key={product.id} className="border rounded-lg p-4 flex flex-col  sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="font-bold">{product.name}</div>
              <div className="text-sm text-gray-600">
                {STATUS_LABEL[product.status]}・{product.discount_price}円(元{product.original_price}円)・残り
                {product.quantity}個
              </div>
            </div>
            <div className="flex gap-2">
              <Link
                href={`/store/products/${product.id}/edit`}
                className="px-3 py-2 border rounded text-sm font-bold"
              >
                編集
              </Link>
              <button
                onClick={() => handleDelete(product.id)}
                className="px-3 py-2 border border-red-500 text-red-600 rounded text-sm font-bold"
              >
                削除
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Product } from "@/types/product";
import { categoryEmoji, formatDiscountBadge, formatRemainingTime } from "@/lib/format";
import ProductDetailContent from "@/components/ProductDetailContent";
import { getProducts } from "@/lib/api";


type SortOrder = "endingSoon" | "discountDesc" | "priceAsc";

export default function ProductsPageClient({ initialProducts }: { initialProducts: Product[] }) {
  const[products, setProducts]=useState(initialProducts);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("endingSoon");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      getProducts()
        .then(setProducts)
        .catch(() => {
          // 取得失敗時は次回のポーリングに任せる
        });
    }, 30000); // 30秒ごとに再取得
    return () => clearInterval(timer);
  }, []);


  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setDrawerOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const product of products) {
      counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([category, count]) => ({ category, count }));
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = products;

    if (selectedCategory !== "all") {
      result = result.filter((p) => p.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter((p) => p.name.toLowerCase().includes(q));
    }

    result = [...result].sort((a, b) => {
      switch (sortOrder) {
        case "discountDesc":
          return b.discount_percentage - a.discount_percentage;
        case "priceAsc":
          return a.discount_price - b.discount_price;
        case "endingSoon":
        default: {
          const aTime = a.sale_end_at ? new Date(a.sale_end_at).getTime() : Infinity;
          const bTime = b.sale_end_at ? new Date(b.sale_end_at).getTime() : Infinity;
          return aTime - bTime;
        }
      }
    });

    return result;
  }, [products, selectedCategory, searchQuery, sortOrder]);

  const maxDiscount = useMemo(
    () => products.reduce((max, p) => Math.max(max, p.discount_percentage), 0),
    [products]
  );

  function openDetail(product: Product) {
    setSelectedProduct(product);
    setDrawerOpen(true);
  }

  function closeDrawer() {
    setDrawerOpen(false);
  }

  return (
    <div className="productsPage">
      <div className="navbar">
        <div className="brand">
          <span className="dot">●</span>まるみつスーパー とくセール
        </div>
        <div className="navlinks">
          <span className="active">商品一覧</span>
        </div>
        <input
          className="search"
          type="text"
          placeholder="🔍 商品名で検索"
          aria-label="商品名で検索"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="hero">
        <div className="hero-text">
          <div className="eyebrow">TODAY&apos;S RESCUE DEAL</div>
          <h1>今日のお得な売れ残り、{products.length}件見つかりました🍙</h1>
          <p>閉店前のフードロス削減アイテムを、近くの人にお届けします</p>
        </div>
        <div className="hero-stats">
          <div className="hstat">
            <div className="num">{products.length}</div>
            <div className="lbl">出品中</div>
          </div>
          <div className="hstat">
            <div className="num">最大{Math.round(maxDiscount)}%</div>
            <div className="lbl">割引率</div>
          </div>
        </div>
        <div className="hero-emoji">🛒</div>
      </div>

      <div className="body-layout">
        <div className="sidebar">
          <div className="side-title">カテゴリ</div>
          <button
            type="button"
            className={`side-chip ${selectedCategory === "all" ? "active" : ""}`}
            onClick={() => setSelectedCategory("all")}
          >
            <span>すべて</span>
            <span className="count">{products.length}</span>
          </button>
          {categories.map(({ category, count }) => (
            <button
              type="button"
              key={category}
              className={`side-chip ${selectedCategory === category ? "active" : ""}`}
              onClick={() => setSelectedCategory(category)}
            >
              <span>
                {categoryEmoji(category)} {category}
              </span>
              <span className="count">{count}</span>
            </button>
          ))}
        </div>

        <div className="main-col">
          <div className="main-head">
            <h2>出品中の商品</h2>
            <select
              className="sort"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as SortOrder)}
            >
              <option value="endingSoon">並び替え: 販売終了が近い順</option>
              <option value="discountDesc">並び替え: 割引率が高い順</option>
              <option value="priceAsc">並び替え: 価格が安い順</option>
            </select>
          </div>

          {filteredProducts.length === 0 ? (
            <p className="empty-state">条件に合う商品が見つかりませんでした。</p>
          ) : (
            <div className="grid">
              {filteredProducts.map((product) => (
                  <Link
                      key={product.id}
                      href={`/products/${product.id}`}
                      className="pcard"
                  >

                  <div className="pcard-photo">
                    <div className="pcard-tag">{formatDiscountBadge(product.discount_percentage)}</div>
                    {product.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={product.image_url} alt={product.name} />
                    ) : (
                      categoryEmoji(product.category)
                    )}
                  </div>
                  <div className="pcard-body">
                    <div className="pcard-cat">
                      {categoryEmoji(product.category)} {product.category}
                    </div>
                    <div className="pcard-name">{product.name}</div>
                    <div className="pcard-price-row">
                      <span className="pcard-old">{product.original_price}円</span>
                      <span className="pcard-new">{product.discount_price}円</span>
                    </div>
                    <div className="pcard-timer">
                      <span className="pulse" />
                      {formatRemainingTime(product.sale_end_at, now)}・残り{product.quantity}点
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className={`overlay ${drawerOpen ? "show" : ""}`} onClick={closeDrawer} />
      <div className={`drawer ${drawerOpen ? "show" : ""}`}>
        <div className="drawer-close" onClick={closeDrawer}>
          ✕
        </div>
        <div className="drawer-scroll">
          {selectedProduct && (
            <>
              <ProductDetailContent product={selectedProduct} />
              <Link href={`/products/${selectedProduct.id}`} className="drawer-link">
                商品ページを開く
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

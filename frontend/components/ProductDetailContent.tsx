"use client";

import { useEffect, useState } from "react";
import { Product } from "@/types/product";
import { categoryEmoji, formatDiscountBadge, formatRemainingTime } from "@/lib/format";

export default function ProductDetailContent({ product }: { product: Product }) {
  const [remaining, setRemaining] = useState(() => formatRemainingTime(product.sale_end_at));

  useEffect(() => {
    const timer = setInterval(() => {
      setRemaining(formatRemainingTime(product.sale_end_at));
    }, 60000);
    return () => clearInterval(timer);
  }, [product.sale_end_at]);

  return (
    <>
      <div className="drawer-photo">
        <div className="drawer-tag">{formatDiscountBadge(product.discount_percentage)}</div>
        {product.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image_url} alt={product.name} />
        ) : (
          categoryEmoji(product.category)
        )}
      </div>
      <div className="drawer-cat">
        {categoryEmoji(product.category)} {product.category}
      </div>
      <div className="drawer-name">{product.name}</div>
      <div className="drawer-price-row">
        <span className="drawer-old">{product.original_price}円</span>
        <span className="drawer-new">{product.discount_price}円</span>
      </div>
      <div className="drawer-countdown">
        <span className="l">⏰ 販売終了まで</span>
        <span className="t">{remaining}</span>
      </div>
      <div className="drawer-stock">
        残り <b>{product.quantity}</b> 点・店頭でお受け取りください
      </div>
      <div className="drawer-store">
        <div className="sn">{product.store.name}</div>
        <div className="sl">📍 {product.store.address}</div>
        {product.store.business_hours && <div className="sl">🕒 {product.store.business_hours}</div>}
      </div>
    </>
  );
}

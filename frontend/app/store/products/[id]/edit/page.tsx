"use client";

import { useEffect, useRef, useState, FormEvent, ChangeEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { getProduct, updateProduct } from "@/lib/api";
import { Product } from "@/types/product";

const CATEGORIES = ["精肉", "青果", "惣菜", "鮮魚", "パン", "乳製品"];

function toDatetimeLocal(value: string | null): string {
  if (!value) return "";
  // datetime-local は "YYYY-MM-DDTHH:mm" 形式を要求するので変換する
  const date = new Date(value);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(true);
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    category: CATEGORIES[0],
    quantity: "",
    original_price: "",
    discount_price: "",
    sale_end_at: "",
    status: "on_sale" as Product["status"],
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getProduct(Number(id))
      .then((product) => {
        setForm({
          name: product.name,
          category: product.category,
          quantity: String(product.quantity),
          original_price: String(product.original_price),
          discount_price: String(product.discount_price),
          sale_end_at: toDatetimeLocal(product.sale_end_at),
          status: product.status,
        });
        setImageDataUrl(product.image_url || null);
      })
      .catch((err) => setErrorMessage(err instanceof Error ? err.message : "取得に失敗しました"))
      .finally(() => setLoading(false));
  }, [id]);

  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleImageSelect(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => setImageDataUrl(reader.result as string);
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);

    try {
      await updateProduct(Number(id), {
        name: form.name,
        image_url: imageDataUrl ?? undefined,
        original_price: Number(form.original_price),
        discount_price: Number(form.discount_price),
        quantity: Number(form.quantity),
        category: form.category,
        sale_end_at: form.sale_end_at ? new Date(form.sale_end_at).toISOString() : undefined,
        status: form.status,
      });
      router.push("/store/products");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "更新に失敗しました");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div className="p-8 text-center">読み込み中...</div>;

  return (
    <main className="min-h-screen bg-[#f3e4c0] p-4 md:p-10">
      <div className="border-t-4 border-[#4b3b2a] max-w-3xl mx-auto pt-8">
        <h1 className="text-3xl font-bold mb-8">商品を編集</h1>

        {errorMessage && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 rounded text-sm">{errorMessage}</div>
        )}

       <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-10">
          <div className="w-full md:w-64 flex-shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-64 md:w-64 bg-gray-300 rounded flex items-center justify-center text-center text-gray-700 font-bold overflow-hidden">
              {imageDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageDataUrl} alt="商品画像プレビュー" className="w-full h-full object-cover" />
              ) : (
                <span>
                  商品画像を
                  <br />
                  アップロードしてください
                </span>
              )}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              className="hidden"
            />
          </div>

          <div className="flex-1">
            <div className="inline-block border-2 border-black px-4 py-1 font-bold mb-4">商品情報</div>

            <div className="space-y-4">
              <div>
                <label className="block font-bold mb-1">商品名</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  className="w-full bg-gray-300 rounded px-4 py-3"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">カテゴリー</label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className="w-full bg-gray-300 rounded px-4 py-3"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold mb-1">個数</label>
                <input
                  type="number"
                  name="quantity"
                  value={form.quantity}
                  onChange={handleChange}
                  required
                  min={0}
                  className="w-full bg-gray-300 rounded px-4 py-3"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">通常価格</label>
                <input
                  type="number"
                  name="original_price"
                  value={form.original_price}
                  onChange={handleChange}
                  required
                  min={1}
                  className="w-full bg-gray-300 rounded px-4 py-3"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">割引価格</label>
                <input
                  type="number"
                  name="discount_price"
                  value={form.discount_price}
                  onChange={handleChange}
                  required
                  min={0}
                  className="w-full bg-gray-300 rounded px-4 py-3"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">販売終了日時</label>
                <input
                  type="datetime-local"
                  name="sale_end_at"
                  value={form.sale_end_at}
                  onChange={handleChange}
                  className="w-full bg-gray-300 rounded px-4 py-3"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">ステータス</label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="w-full bg-gray-300 rounded px-4 py-3"
                >
                  <option value="draft">下書き</option>
                  <option value="on_sale">販売中</option>
                  <option value="sold_out">売り切れ</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end mt-6">
              <button
                type="submit"
                disabled={submitting}
                className="bg-blue-600 text-white font-bold px-10 py-3 rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {submitting ? "更新中..." : "更新する"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}

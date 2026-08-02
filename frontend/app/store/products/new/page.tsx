"use client";

import { useRef, useState, FormEvent, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { createProduct } from "@/lib/api";
import { useRequireStoreAuth } from "@/lib/useRequireStoreAuth";

const CATEGORIES = ["精肉", "青果", "惣菜", "鮮魚", "パン", "乳製品"];

const INITIAL_FORM = {
  name: "",
  category: CATEGORIES[0],
  quantity: "",
  original_price: "",
  discount_price: "",
  sale_end_at: "",
};

export default function NewProductPage() {
  const router = useRouter();
  const { ready } = useRequireStoreAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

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

  function resetForm() {
    setForm(INITIAL_FORM);
    setImageDataUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const action = submitter?.value === "next" ? "next" : "finish";

    setSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await createProduct({
        name: form.name,
        image_url: imageDataUrl ?? undefined,
        original_price: Number(form.original_price),
        discount_price: Number(form.discount_price),
        quantity: Number(form.quantity),
        category: form.category,
        sale_end_at: form.sale_end_at ? new Date(form.sale_end_at).toISOString() : undefined,
        status: "on_sale",
      });

      if (action === "finish") {
        router.push("/store/products");
      } else {
        resetForm();
        setSuccessMessage("登録が完了しました。続けて次の商品を登録できます。");
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "登録に失敗しました");
    } finally {
      setSubmitting(false);
    }
  }

  if (!ready) return <div className="p-8 text-center">読み込み中...</div>;

  return (
    <main className="min-h-screen bg-[#f3e4c0] p-4 md:p-10">
      <div className="border-t-4 border-[#4b3b2a] max-w-3xl mx-auto pt-8">
        <h1 className="text-3xl font-bold mb-8">商品の出品</h1>

        {errorMessage && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 rounded text-sm">{errorMessage}</div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {/* 画面上部の登録ボタン */}
          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="submit"
              name="action"
              value="next"
              disabled={submitting}
              className="border-2 border-blue-600 text-blue-600 font-bold px-6 py-3 rounded hover:bg-blue-50 disabled:opacity-50"
            >
              {submitting ? "登録中..." : "登録して次の商品"}
            </button>
            <button
              type="submit"
              name="action"
              value="finish"
              disabled={submitting}
              className="bg-blue-600 text-white font-bold px-6 py-3 rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {submitting ? "登録中..." : "登録して完了"}
            </button>
          </div>

          <div className="flex flex-col md:flex-row gap-10">
            {/* 左側: 画像アップロード */}
            <div className="w-full md:w-64 flex-shrink-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-64 md:w-64 md:w-64 bg-gray-300 flex items-center justify-center text-center text-gray-700 font-bold overflow-hidden"
              >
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

            {/* 右側: 商品情報（この欄だけスクロール可能） */}
            <div className="flex-1 min-w-0">
              <div className="inline-block border-2 border-black px-4 py-1 font-bold mb-4">商品情報</div>

              <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                <div>
                  <label className="block font-bold mb-1">商品名</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="例）唐揚げ"
                    required
                    className="w-full bg-gray-300 placeholder-white rounded px-4 py-3"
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
                    placeholder="例）9個"
                    required
                    min={0}
                    className="w-full bg-gray-300 placeholder-white rounded px-4 py-3"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1">通常価格</label>
                  <input
                    type="number"
                    name="original_price"
                    value={form.original_price}
                    onChange={handleChange}
                    placeholder="例）400円"
                    required
                    min={1}
                    className="w-full bg-gray-300 placeholder-white rounded px-4 py-3"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1">割引価格</label>
                  <input
                    type="number"
                    name="discount_price"
                    value={form.discount_price}
                    onChange={handleChange}
                    placeholder="例）200円"
                    required
                    min={0}
                    className="w-full bg-gray-300 placeholder-white rounded px-4 py-3"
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
              </div>
            </div>
          </div>
        </form>

        {successMessage && (
          <div className="mt-8 mb-4 p-4 bg-green-50 text-green-700 rounded text-sm text-center font-bold">
            {successMessage}
          </div>
        )}
      </div>
    </main>
  );
}

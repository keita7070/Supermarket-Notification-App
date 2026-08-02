"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { loginStore } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";

export default function StoreLoginPage() {
  const router = useRouter();
  const { loginStore: setStoreAuth } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSubmitting(true);
    try {
      const res = await loginStore(form.email, form.password);
      setStoreAuth({ token: res.token, ...res.store });
      router.push("/store/products");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "ログインに失敗しました");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f3e4c0] p-4 md:p-10">
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-bold mb-6">店舗ログイン</h1>
        {errorMessage && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 rounded text-sm">
            {errorMessage}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            name="email"
            placeholder="メールアドレス"
            value={form.email}
            onChange={handleChange}
            required
            className="w-full bg-gray-300 placeholder-white rounded px-4 py-3"
          />
          <input
            type="password"
            name="password"
            placeholder="パスワード"
            value={form.password}
            onChange={handleChange}
            required
            className="w-full bg-gray-300 placeholder-white rounded px-4 py-3"
          />
          <button
            type="submit"
            disabled={submitting}
            className="bg-blue-600 text-white font-bold px-10 py-3 rounded hover:bg-blue-700 disabled:opacity-50"
          >
            ログイン
          </button>
        </form>
      </div>
    </div>
  );
}

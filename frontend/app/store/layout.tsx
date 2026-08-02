"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";

const NAV_ITEMS = [
  { href: "/store/products", label: "商品一覧" },
  { href: "/store/products/new", label: "新規登録" },
];

export default function StoreLayout({ children }: { children: ReactNode }) {
  const { store, logoutStore } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  function handleLogout() {
    logoutStore();
    router.push("/store/login");
  }

  if (!store) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-[#f3e4c0]">
      <header className="border-b-4 border-[#4b3b2a] bg-white">
        <div className="max-w-4xl mx-auto px-4 md:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold">管理者ページ</h1>
            <p className="text-sm text-gray-600">{store.name} でログイン中</p>
          </div>
          <nav className="flex flex-wrap items-center gap-2">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 rounded text-sm font-bold ${
                  pathname === item.href
                    ? "bg-orange-500 text-white"
                    : "border border-gray-400"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <button
              onClick={handleLogout}
              className="px-3 py-2 rounded text-sm font-bold border border-red-500 text-red-600"
            >
              ログアウト
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 md:p-8">{children}</main>
    </div>
  );
}

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";

export function useRequireStoreAuth() {
  const { store, ready } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (ready && !store) {
      router.replace("/store/login");
    }
  }, [ready, store, router]);

  return { store, ready: ready && !!store };
}

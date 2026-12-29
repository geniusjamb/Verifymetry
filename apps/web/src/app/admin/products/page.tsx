"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

type Product = { id: string; name: string; status: string };

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  async function refresh() {
    setProducts(await api<Product[]>("/admin/products"));
  }
  useEffect(() => {
    refresh().catch(() => undefined);
  }, []);
  async function disable(id: string) {
    await api(`/admin/products/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: "disabled", reason: "ops_disable" }),
    });
    await refresh();
  }
  return (
    <div>
      <h1 className="serif text-4xl">Catalogue control</h1>
      <ul className="mt-6 space-y-2">
        {products.map((p) => (
          <li key={p.id} className="flex items-center justify-between rounded-xl bg-white px-4 py-3 text-sm">
            <span>{p.name} · {p.status}</span>
            <button onClick={() => disable(p.id)} className="text-black underline">Disable</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

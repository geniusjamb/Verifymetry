"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

type Row = { id: string; reference: string; status: string; email: string; product: string };

export default function AdminOrders() {
  const [rows, setRows] = useState<Row[]>([]);
  useEffect(() => {
    api<Row[]>("/admin/orders").then(setRows).catch(() => setRows([]));
  }, []);
  return (
    <div>
      <h1 className="serif text-4xl">Orders</h1>
      <ul className="mt-6 space-y-2">
        {rows.map((r) => (
          <li key={r.id} className="rounded-xl bg-white px-4 py-3 text-sm">
            {r.reference} · {r.status} · {r.email} · {r.product}
          </li>
        ))}
      </ul>
    </div>
  );
}

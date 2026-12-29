"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function AdminPayments() {
  const [rows, setRows] = useState<{ id: string; status: string; amountMinor: string }[]>([]);
  useEffect(() => {
    api<Array<{ id: string; status: string; amountMinor: string }>>("/admin/payments").then(setRows).catch(() => setRows([]));
  }, []);
  return (
    <div>
      <h1 className="serif text-4xl">Payments</h1>
      <ul className="mt-6 space-y-2">
        {rows.map((r) => (
          <li key={r.id} className="rounded-xl bg-white px-4 py-3 text-sm">{r.id} · {r.status}</li>
        ))}
      </ul>
    </div>
  );
}

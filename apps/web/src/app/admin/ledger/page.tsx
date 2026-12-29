"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function AdminLedger() {
  const [rows, setRows] = useState<{ id: string; reference: string; type: string }[]>([]);
  useEffect(() => {
    api<Array<{ id: string; reference: string; type: string }>>("/admin/ledger").then(setRows).catch(() => setRows([]));
  }, []);
  return (
    <div>
      <h1 className="serif text-4xl">Ledger</h1>
      <p className="mt-2 text-sm">Posted journals are immutable. Finance can read, not rewrite.</p>
      <ul className="mt-6 space-y-2">
        {rows.map((r) => (
          <li key={r.id} className="rounded-xl bg-white px-4 py-3 text-sm">{r.reference} · {r.type}</li>
        ))}
      </ul>
    </div>
  );
}

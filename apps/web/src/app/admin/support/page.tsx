"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function AdminSupport() {
  const [rows, setRows] = useState<{ id: string; subject: string; status: string }[]>([]);
  useEffect(() => {
    api<Array<{ id: string; subject: string; status: string }>>("/admin/support").then(setRows).catch(() => setRows([]));
  }, []);
  return (
    <div>
      <h1 className="serif text-4xl">Support</h1>
      <ul className="mt-6 space-y-2">
        {rows.map((r) => (
          <li key={r.id} className="rounded-xl bg-white px-4 py-3 text-sm">{r.subject} · {r.status}</li>
        ))}
      </ul>
    </div>
  );
}

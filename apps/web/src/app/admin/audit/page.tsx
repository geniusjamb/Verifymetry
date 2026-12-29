"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function AdminAudit() {
  const [rows, setRows] = useState<{ id: string; action: string; targetType: string; createdAt: string }[]>([]);
  useEffect(() => {
    api<Array<{ id: string; action: string; targetType: string; createdAt: string }>>("/admin/audit-logs").then(setRows).catch(() => setRows([]));
  }, []);
  return (
    <div>
      <h1 className="serif text-4xl">Audit log</h1>
      <ul className="mt-6 space-y-2">
        {rows.map((r) => (
          <li key={r.id} className="rounded-xl bg-white px-4 py-3 text-sm">{r.action} · {r.targetType}</li>
        ))}
      </ul>
    </div>
  );
}

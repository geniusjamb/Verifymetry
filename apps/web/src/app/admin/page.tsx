"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function AdminHome() {
  const [data, setData] = useState<{ users: number; open_tickets: number } | null>(null);
  useEffect(() => {
    api<{ users: number; open_tickets: number }>("/admin/overview").then(setData).catch(() => setData(null));
  }, []);
  return (
    <div>
      <h1 className="serif text-4xl">Operations</h1>
      <p className="mt-2 text-sm">Staff MFA is required. Catalogue disable is immediate and audited.</p>
      {data && (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl bg-white p-5">Users {data.users}</div>
          <div className="rounded-2xl bg-white p-5">Open tickets {data.open_tickets}</div>
        </div>
      )}
    </div>
  );
}

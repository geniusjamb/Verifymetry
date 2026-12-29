"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

type User = { id: string; email: string; name: string; status: string; roles: string[] };

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  useEffect(() => {
    api<User[]>("/admin/users").then(setUsers).catch(() => setUsers([]));
  }, []);
  return (
    <div>
      <h1 className="serif text-4xl">Users</h1>
      <ul className="mt-6 space-y-2">
        {users.map((u) => (
          <li key={u.id} className="rounded-xl bg-white px-4 py-3 text-sm">
            {u.email} · {u.status} · {u.roles.join(", ")}
          </li>
        ))}
      </ul>
    </div>
  );
}

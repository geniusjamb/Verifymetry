"use client";

import { FormEvent, useEffect, useState } from "react";
import { api } from "@/lib/api";

type Key = { id: string; name: string; prefix: string; revoked_at: string | null };
type Created = { secret: string; prefix: string };

export default function KeysPage() {
  const [keys, setKeys] = useState<Key[]>([]);
  const [secret, setSecret] = useState<Created | null>(null);
  async function refresh() {
    setKeys(await api<Key[]>("/developer/keys"));
  }
  useEffect(() => {
    refresh().catch(() => undefined);
  }, []);
  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("name"));
    setSecret(await api<Created>("/developer/keys", { method: "POST", body: JSON.stringify({ name }) }));
    await refresh();
  }
  return (
    <div>
      <h1 className="serif text-4xl">API keys</h1>
      <p className="mt-2 text-sm">The raw secret is shown once. Keys are stored as hashes.</p>
      <form onSubmit={create} className="mt-6 flex gap-3">
        <input name="name" required placeholder="Key name" className="rounded-xl border border-black/15 px-3 py-3" />
        <button className="rounded-full bg-black px-5 text-white">Create</button>
      </form>
      {secret && <p className="mt-4 break-all rounded-xl bg-white p-4 text-sm">Copy now: {secret.secret}</p>}
      <ul className="mt-6 space-y-2">
        {keys.map((k) => (
          <li key={k.id} className="rounded-xl bg-white px-4 py-3 text-sm">
            {k.name} · {k.prefix}… {k.revoked_at ? "(revoked)" : ""}
          </li>
        ))}
      </ul>
    </div>
  );
}

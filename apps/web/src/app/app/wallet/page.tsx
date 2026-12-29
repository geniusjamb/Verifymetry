"use client";

import { FormEvent, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { money } from "@/lib/format";

type Wallet = { available_minor: number; reserved_minor: number; posted_minor: number; currency_code: string };
type Txn = { id: string; reference: string; type: string; side: string; amount_minor: number; created_at: string };

export default function WalletPage() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [txns, setTxns] = useState<Txn[]>([]);
  const [message, setMessage] = useState("");

  async function refresh() {
    const [w, t] = await Promise.all([
      api<Wallet>("/wallet"),
      api<{ items: Txn[] }>("/wallet/transactions"),
    ]);
    setWallet(w);
    setTxns(t.items);
  }

  useEffect(() => {
    refresh().catch(() => undefined);
  }, []);

  async function topUp(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const amount = Number(new FormData(e.currentTarget).get("amount"));
    try {
      const intent = await api<{ id: string }>("/payments/intents", {
        method: "POST",
        headers: { "Idempotency-Key": crypto.randomUUID() },
        body: JSON.stringify({ amount_minor: amount }),
      });
      await api("/payments/sandbox/complete", {
        method: "POST",
        body: JSON.stringify({ intent_id: intent.id }),
      });
      setMessage("Sandbox payment verified and credited.");
      await refresh();
    } catch (err) {
      setMessage(err instanceof ApiError ? err.message : "Top-up failed.");
    }
  }

  return (
    <div>
      <h1 className="serif text-4xl">Wallet</h1>
      {wallet && (
        <p className="mt-3">Available {money(wallet.available_minor)} · Reserved {money(wallet.reserved_minor)}</p>
      )}
      <form onSubmit={topUp} className="mt-8 flex max-w-md gap-3">
        <input name="amount" type="number" min={10000} step={100} defaultValue={150000} className="flex-1 rounded-xl border border-black/15 px-3 py-3" />
        <button className="rounded-full bg-black px-5 text-white">Sandbox top-up</button>
      </form>
      <p className="mt-2 text-xs text-black/60">Amount is kobo. Redirect success never credits; this button simulates a signed webhook.</p>
      {message && <p className="mt-3 text-sm">{message}</p>}
      <h2 className="mt-10 font-medium">Ledger-visible activity</h2>
      <ul className="mt-4 divide-y divide-[#000000]/10 rounded-2xl bg-white">
        {txns.map((t) => (
          <li key={t.id} className="flex justify-between px-4 py-3 text-sm">
            <span>{t.reference} · {t.type}</span>
            <span>{t.side === "credit" ? "+" : "-"}{money(t.amount_minor)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

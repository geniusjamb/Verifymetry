"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { money } from "@/lib/format";

type Me = {
  name: string;
  email: string;
  status: string;
  wallet: { available_minor: number; reserved_minor: number; posted_minor: number };
};

export default function DashboardPage() {
  const [me, setMe] = useState<Me | null>(null);
  useEffect(() => {
    api<Me>("/me").then(setMe).catch(() => setMe(null));
  }, []);
  if (!me) return <p>Sign in to view your dashboard.</p>;
  return (
    <div>
      <h1 className="serif text-4xl">Hello, {me.name}</h1>
      <p className="mt-2 text-sm text-black/60">{me.email} · {me.status}</p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl bg-white p-5">
          <p className="text-xs uppercase tracking-widest">Available</p>
          <p className="serif mt-2 text-3xl">{money(me.wallet.available_minor)}</p>
        </div>
        <div className="rounded-2xl bg-white p-5">
          <p className="text-xs uppercase tracking-widest">Reserved</p>
          <p className="serif mt-2 text-3xl">{money(me.wallet.reserved_minor)}</p>
        </div>
        <div className="rounded-2xl bg-white p-5">
          <p className="text-xs uppercase tracking-widest">Posted</p>
          <p className="serif mt-2 text-3xl">{money(me.wallet.posted_minor)}</p>
        </div>
      </div>
      <div className="mt-8 flex gap-3">
        <Link href="/app/wallet" className="rounded-full bg-black px-5 py-3 text-white">Top up</Link>
        <Link href="/services" className="rounded-full border border-black/20 px-5 py-3">Buy a service</Link>
      </div>
    </div>
  );
}

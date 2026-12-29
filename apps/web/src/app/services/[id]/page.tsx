"use client";

import { useParams, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { PageShell } from "@/components/shell";
import { api, ApiError } from "@/lib/api";
import { money } from "@/lib/format";

type Product = {
  id: string;
  name: string;
  description: string;
  purchasable: boolean;
  eligibility: string;
  delivery_conditions: string;
  cancellation_rules: string;
  refund_rules: string;
  permitted_use: string;
  price_minor: number | null;
};

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Product>(`/catalogue/${params.id}`).then(setProduct).catch(() => setError("Product not found."));
  }, [params.id]);

  async function onOrder(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const order = await api<{ order_id: string }>("/orders", {
        method: "POST",
        headers: { "Idempotency-Key": crypto.randomUUID() },
        body: JSON.stringify({
          product_id: params.id,
          input: { purpose: "sandbox_self_test" },
        }),
      });
      router.push(`/app/orders/${order.order_id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not place order.");
    }
  }

  if (!product) {
    return (
      <PageShell>
        <p>{error || "Loading…"}</p>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <h1 className="serif text-4xl">{product.name}</h1>
      <p className="mt-4 max-w-2xl text-black/75">{product.description}</p>
      <dl className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-white p-4"><dt className="text-xs uppercase tracking-widest">Eligibility</dt><dd className="mt-2">{product.eligibility}</dd></div>
        <div className="rounded-2xl bg-white p-4"><dt className="text-xs uppercase tracking-widest">Delivery</dt><dd className="mt-2">{product.delivery_conditions}</dd></div>
        <div className="rounded-2xl bg-white p-4"><dt className="text-xs uppercase tracking-widest">Cancellation</dt><dd className="mt-2">{product.cancellation_rules}</dd></div>
        <div className="rounded-2xl bg-white p-4"><dt className="text-xs uppercase tracking-widest">Refunds</dt><dd className="mt-2">{product.refund_rules}</dd></div>
      </dl>
      <p className="mt-6 text-sm">Permitted use: {product.permitted_use}</p>
      <p className="serif mt-6 text-3xl">{product.purchasable ? money(product.price_minor) : "Unavailable"}</p>
      {product.purchasable && (
        <form onSubmit={onOrder} className="mt-6 space-y-4">
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
            I accept the eligibility, delivery, cancellation and refund terms for this order.
          </label>
          {error && <p className="text-sm text-black underline">{error}</p>}
          <button disabled={!accepted} className="rounded-full bg-black px-5 py-3 text-white disabled:opacity-40">
            Place order
          </button>
        </form>
      )}
    </PageShell>
  );
}

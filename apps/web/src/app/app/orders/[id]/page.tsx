"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { money } from "@/lib/format";

type Detail = {
  reference: string;
  status: string;
  product_name: string;
  amount_minor: number;
  customer_message: string;
  timeline: { to: string; customer_message: string; at: string; source: string }[];
};

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const [order, setOrder] = useState<Detail | null>(null);
  useEffect(() => {
    api<Detail>(`/orders/${params.id}`).then(setOrder);
  }, [params.id]);
  if (!order) return <p>Loading…</p>;
  return (
    <div>
      <h1 className="serif text-4xl">{order.reference}</h1>
      <p className="mt-2">{order.product_name} · {money(order.amount_minor)}</p>
      <p className="mt-1 text-sm">{order.customer_message}</p>
      <ol className="mt-8 space-y-3">
        {order.timeline.map((event) => (
          <li key={event.at} className="rounded-2xl bg-white p-4">
            <p className="font-medium">{event.customer_message}</p>
            <p className="text-xs text-black/50">{event.source} · {event.at}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

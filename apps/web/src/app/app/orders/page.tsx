"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { money } from "@/lib/format";

type Order = { order_id: string; reference: string; status: string; product_name: string; amount_minor: number; customer_message: string };

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  useEffect(() => {
    api<Order[]>("/orders").then(setOrders).catch(() => setOrders([]));
  }, []);
  return (
    <div>
      <h1 className="serif text-4xl">Orders</h1>
      <ul className="mt-6 space-y-3">
        {orders.map((o) => (
          <li key={o.order_id}>
            <Link href={`/app/orders/${o.order_id}`} className="block rounded-2xl bg-white p-4">
              <p className="font-medium">{o.reference} · {o.product_name}</p>
              <p className="text-sm text-black/60">{o.customer_message} · {money(o.amount_minor)}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

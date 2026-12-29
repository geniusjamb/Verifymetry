"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/shell";
import { api } from "@/lib/api";
import { money } from "@/lib/format";

type Product = {
  id: string;
  name: string;
  description: string;
  purchasable: boolean;
  status: string;
  category: { name: string };
  price_minor: number | null;
  permitted_use: string;
};

export default function ServicesPage() {
  const [products, setProducts] = useState<Product[]>([]);
  useEffect(() => {
    api<Product[]>("/catalogue").then(setProducts).catch(() => setProducts([]));
  }, []);

  return (
    <PageShell>
      <h1 className="serif text-4xl">Catalogue</h1>
      <p className="mt-3 max-w-2xl text-black/70">
        Only approved products can be purchased. Coming-soon items are visible so the control plane is complete without activating live supplier services.
      </p>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {products.map((product) => (
          <Link key={product.id} href={`/services/${product.id}`} className="rounded-2xl border border-black/10 bg-white p-5">
            <p className="text-xs uppercase tracking-widest text-black">{product.category.name}</p>
            <h2 className="serif mt-2 text-2xl">{product.name}</h2>
            <p className="mt-2 text-sm text-black/70">{product.description}</p>
            <p className="mt-4 text-sm">{product.purchasable ? money(product.price_minor) : "Not for sale"}</p>
          </Link>
        ))}
      </div>
    </PageShell>
  );
}

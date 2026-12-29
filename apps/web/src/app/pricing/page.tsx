import { PageShell } from "@/components/shell";

export default function PricingPage() {
  return (
    <PageShell>
      <h1 className="serif text-4xl">Pricing</h1>
      <p className="mt-4 max-w-2xl text-black/75">
        Prices are versioned. The amount you confirm is snapshotted on the order and is not rewritten if the catalogue changes later. Wallet top-ups and product prices use integer kobo.
      </p>
      <div className="mt-8 rounded-2xl bg-white p-6">
        <p>Sandbox verification ping · ₦1,500.00</p>
        <p className="mt-2 text-sm text-black/60">Provider-gated categories have no live price until approval.</p>
      </div>
    </PageShell>
  );
}

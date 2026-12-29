import { PageShell } from "@/components/shell";

export default function FaqPage() {
  const items = [
    ["Can I withdraw wallet funds?", "Not in the initial scope. The wallet is prepaid spend only unless a licensed withdrawal product is separately approved."],
    ["Why are SMS and promotions listed as coming soon?", "Those categories are provider-gated. The control plane exists; live fulfilment stays off until legal and supplier review."],
    ["Does the API use different rules?", "No. Web, admin and developer API share the same wallet, catalogue and order services."],
  ];
  return (
    <PageShell>
      <h1 className="serif text-4xl">FAQ</h1>
      <div className="mt-8 space-y-4">
        {items.map(([q, a]) => (
          <div key={q} className="rounded-2xl bg-white p-5">
            <h2 className="font-medium">{q}</h2>
            <p className="mt-2 text-black/70">{a}</p>
          </div>
        ))}
      </div>
    </PageShell>
  );
}

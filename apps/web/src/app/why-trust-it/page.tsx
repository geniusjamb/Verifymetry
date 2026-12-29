import { PageShell } from "@/components/shell";

const trustPoints = [
  ["Approved services only", "Every product must pass a provider-rights, legal and acceptable-use review before it can be activated."],
  ["Auditable NGN ledger", "Balances are derived from an append-only, balanced double-entry journal — never overwritten directly."],
  ["Protected accounts", "Staff require MFA and role-based permissions; sessions, API keys and webhooks are verified server-side."],
  ["Safe reservations", "Order funds are reserved atomically before any provider call, so concurrent purchases cannot overspend."],
  ["Clear refund rules", "Eligibility, cancellation and refund conditions are published with each product and applied centrally."],
  ["Data minimisation", "Only the data needed to deliver a service, support a case and meet accounting obligations is retained."],
];

export default function WhyTrustItPage() {
  return (
    <PageShell>
      <h1 className="serif text-4xl">Why trust it</h1>
      <p className="mt-4 max-w-3xl text-black/75">
        VerifyMe is built around controlled, authorised services and a ledger you can reconcile.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {trustPoints.map(([title, body]) => (
          <section key={title} className="rounded-xl border border-black/10 bg-white/70 p-5">
            <h2 className="font-semibold">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-black/75">{body}</p>
          </section>
        ))}
      </div>
    </PageShell>
  );
}

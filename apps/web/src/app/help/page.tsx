import { PageShell } from "@/components/shell";

export default function HelpPage() {
  return (
    <PageShell>
      <h1 className="serif text-4xl">Help centre</h1>
      <p className="mt-4 max-w-2xl">Open a support ticket from your dashboard after sign-in. Include the order reference VM-YYYY-######## so operations can trace ledger and provider events.</p>
    </PageShell>
  );
}

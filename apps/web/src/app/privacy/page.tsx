import { PageShell } from "@/components/shell";

export default function PrivacyPage() {
  return (
    <PageShell>
      <h1 className="serif text-4xl">Privacy</h1>
      <p className="mt-4 max-w-3xl leading-7">
        We store the minimum fields required for service, support, accounting and legal obligations. Message bodies and provider payloads are not sent to analytics tools. Retention for messaging products must be defined before those products are activated.
      </p>
    </PageShell>
  );
}

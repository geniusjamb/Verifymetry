import { PageShell } from "@/components/shell";

export default function HowItWorksPage() {
  const steps = [
    ["Create an account", "Verify your email. Staff accounts also require MFA."],
    ["Fund your wallet", "Paystack/Flutterwave adapters will sit behind the same payment contract. Local sandbox credits only after a verified event."],
    ["Place an approved order", "The API reserves funds, writes an outbox job, then talks to a provider asynchronously."],
    ["Track and receipt", "Status comes from the order state machine. Money never moves by overwriting a balance field."],
  ];
  return (
    <PageShell>
      <h1 className="serif text-4xl">How it works</h1>
      <ol className="mt-10 grid gap-4">
        {steps.map(([title, body], i) => (
          <li key={title} className="rounded-2xl bg-white p-5">
            <p className="text-xs uppercase tracking-widest text-black">Step {i + 1}</p>
            <h2 className="serif mt-2 text-2xl">{title}</h2>
            <p className="mt-2 text-black/70">{body}</p>
          </li>
        ))}
      </ol>
    </PageShell>
  );
}

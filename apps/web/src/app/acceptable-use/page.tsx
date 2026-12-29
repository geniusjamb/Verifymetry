import { PageShell } from "@/components/shell";

export default function AcceptableUsePage() {
  return (
    <PageShell>
      <h1 className="serif text-4xl">Acceptable use</h1>
      <ul className="mt-6 max-w-3xl list-disc space-y-2 pl-5">
        <li>No circumvention of third-party OTP, identity or anti-abuse systems.</li>
        <li>No fake identities, account farms or unauthorised mailbox brands.</li>
        <li>No fake followers, likes, views, reviews or deceptive metrics.</li>
        <li>No phishing, spam or credential collection.</li>
      </ul>
    </PageShell>
  );
}

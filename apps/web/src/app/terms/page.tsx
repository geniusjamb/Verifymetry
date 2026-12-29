import { PageShell } from "@/components/shell";

export default function TermsPage() {
  return (
    <PageShell>
      <h1 className="serif text-4xl">Terms of use</h1>
      <p className="mt-4 max-w-3xl leading-7">
        VerifyMe sells only services it owns, operates or is contractually authorised to resell. You must not use the platform to bypass another service’s OTP, identity or anti-abuse controls, harvest credentials, or buy deceptive engagement.
      </p>
    </PageShell>
  );
}

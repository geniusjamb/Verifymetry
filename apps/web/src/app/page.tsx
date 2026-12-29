import Link from "next/link";
import { PageShell } from "@/components/shell";
import { HeroPhone } from "@/components/hero-phone";

const offerings = [
  {
    icon: (
      <svg viewBox="0 0 32 32" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="9" y="3" width="14" height="26" rx="3" />
        <path d="M13 7h6M14 24h4" strokeLinecap="round" />
        <circle cx="16" cy="15" r="3" />
      </svg>
    ),
    title: "Sandbox verification ping",
    body: "Prove the full top-up, reservation and fulfilment flow end to end before any live supplier service is enabled.",
    href: "/#price",
    cta: "Explore sandbox",
  },
  {
    icon: (
      <svg viewBox="0 0 32 32" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="7" width="26" height="18" rx="3" />
        <path d="M3 13h26" />
        <circle cx="23" cy="19" r="2" />
        <path d="M8 19h8" strokeLinecap="round" />
      </svg>
    ),
    title: "Prepaid NGN wallet",
    body: "Verified top-ups post to a balanced, append-only ledger. Every reservation is atomic and visible before you buy.",
    href: "/#how-it-works",
    cta: "See how it works",
  },
  {
    icon: (
      <svg viewBox="0 0 32 32" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="16" cy="16" r="12" />
        <path d="M16 9v7l5 3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    title: "Controlled catalogue",
    body: "Products stay off until provider rights, permitted use and pricing are approved. No hidden or grey-market services.",
    href: "/#what-we-sell",
    cta: "View catalogue",
  },
];

const questions = [
  ["Can I withdraw wallet funds?", "Not in the initial scope. The wallet is prepaid spend only unless a licensed withdrawal product is separately approved."],
  ["Why are SMS and promotions listed as coming soon?", "Those categories are provider-gated. The control plane exists; live fulfilment stays off until legal and supplier review."],
  ["Does the API use different rules?", "No. Web, admin and developer API share the same wallet, catalogue and order services."],
  ["How is my balance calculated?", "From the append-only journal. Posted balance is reconstructed from ledger entries, and reservations are shown separately so available funds are never overstated."],
];

const priceRows = [
  {
    name: "Sandbox verification ping",
    note: "Approved · live in the sandbox",
    price: "₦1,500.00",
    cta: "Buy now",
    href: "/services/00000000-0000-4000-8000-000000000101",
  },
  {
    name: "Authorised business SMS",
    note: "Coming soon · awaiting provider approval",
    price: "Not for sale",
    cta: "Details",
    href: "/services/00000000-0000-4000-8000-000000000102",
  },
  {
    name: "Managed VerifyMe inbox",
    note: "Coming soon · awaiting provider approval",
    price: "Not for sale",
    cta: "Details",
    href: "/services/00000000-0000-4000-8000-000000000103",
  },
  {
    name: "Consent-based campaigns",
    note: "Coming soon · awaiting provider approval",
    price: "Not for sale",
    cta: "Details",
    href: "/services/00000000-0000-4000-8000-000000000104",
  },
];

const steps = [
  {
    title: "Create your account",
    body: "Register with a verified email. Staff accounts additionally require an authenticator app before access.",
  },
  {
    title: "Fund your wallet",
    body: "Top up in NGN through a verified payment. Only a signed, verified event credits the wallet — never a browser redirect.",
  },
  {
    title: "Place an approved order",
    body: "Pick an active service. Funds are reserved in one transaction and the order is queued for fulfilment.",
  },
];

const assurances = [
  ["Balanced by construction", "Every credit and debit is recorded twice in an append-only journal. Balances are reconstructed from ledger entries."],
  ["No overspend", "Row-level locks reserve funds atomically before fulfilment, and idempotency keys stop duplicate charges."],
  ["Pay for delivery", "Pricing is snapshotted on the order and never rewritten later. Failed or cancelled orders release their reservation."],
];

export default function HomePage() {
  return (
    <PageShell>
      {/* Hero */}
      <section id="top" className="grid scroll-mt-20 gap-10 border-b border-black/10 py-12 md:grid-cols-[1.1fr_0.9fr] md:items-center md:py-20">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-black/55">
            Nigeria · NGN wallet · Approved services only
          </p>
          <h1 className="mt-5 text-5xl font-extrabold leading-[0.98] tracking-[-0.045em] md:text-7xl">
            One Account.
            <br />
            <span className="underline decoration-[5px] underline-offset-[10px] md:decoration-[7px]">
              Total Control.
            </span>
          </h1>
          <p className="mt-7 max-w-lg text-base leading-relaxed text-black/70 md:text-lg">
            VerifyMe is a prepaid marketplace with a shared wallet, verified top-ups, and a central order
            engine. Products stay disabled until provider rights and permitted use are approved.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/register" className="rounded-full bg-black px-6 py-3 text-sm font-semibold text-white">
              Create account
            </Link>
            <Link href="/#what-we-sell" className="rounded-full border border-black px-6 py-3 text-sm font-semibold">
              What we sell
            </Link>
          </div>
          <p className="mt-6 text-xs text-black/50">Integer kobo · append-only ledger · idempotent by design</p>
        </div>
        <HeroPhone />
      </section>

      {/* Everything VerifyMe sells */}
      <section id="what-we-sell" className="scroll-mt-16 border-b border-black/10 py-14 md:py-20">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-black/50">01 · Catalogue</p>
        <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-[-0.035em] md:text-5xl">
          Everything VerifyMe sells
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-black/65 md:text-base">
          A small, deliberately controlled catalogue. Only services with confirmed provider rights and
          permitted use can ever be switched on.
        </p>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {offerings.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="group border-t border-black/20 pt-6 transition-colors hover:border-black"
            >
              <div className="text-black">{item.icon}</div>
              <h3 className="mt-5 text-lg font-bold tracking-[-0.02em]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-black/65">{item.body}</p>
              <p className="mt-4 text-xs font-bold uppercase tracking-[0.12em] underline-offset-4 group-hover:underline">
                {item.cta} →
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Check the price before you sign up */}
      <section id="price" className="scroll-mt-16 border-b border-black/10 py-14 md:py-20">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-black/50">02 · Pricing</p>
            <h2 className="mt-3 text-3xl font-extrabold leading-[1.05] tracking-[-0.035em] md:text-5xl">
              Check the price
              <br />
              before you sign up
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-black/65">
            Every price is versioned and snapshotted onto the order in integer kobo. No surprise fees at
            checkout.
          </p>
        </div>
        <div className="mt-10 divide-y divide-black/10 border-y border-black/10">
          {priceRows.map((row, i) => (
            <div
              key={row.name}
              className="grid grid-cols-[1.5rem_1fr_auto] items-center gap-3 py-4 md:grid-cols-[2rem_1fr_auto_auto] md:gap-6 md:py-5"
            >
              <span className="text-xs font-semibold text-black/45">0{i + 1}</span>
              <div>
                <p className="text-sm font-bold tracking-[-0.01em] md:text-base">{row.name}</p>
                <p className="mt-0.5 text-xs text-black/55">{row.note}</p>
              </div>
              <p className="text-sm font-bold tabular-nums md:text-base">{row.price}</p>
              <Link
                href={row.href}
                className="hidden rounded-full bg-black px-5 py-2 text-xs font-semibold text-white md:inline-block"
              >
                {row.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Three steps to your first order */}
      <section id="how-it-works" className="scroll-mt-16 border-b border-black/10 py-14 md:py-20">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-black/50">03 · How it works</p>
        <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.035em] md:text-5xl">
          Three steps to your first order
        </h2>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {steps.map((step, i) => (
            <div key={step.title}>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black text-base font-bold text-white">
                {i + 1}
              </div>
              <h3 className="mt-5 text-lg font-bold tracking-[-0.02em]">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-black/65">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* You pay only for what arrives */}
      <section id="why-trust-it" className="scroll-mt-16 border-b border-black/10 py-14 md:py-20">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-black/50">04 · Why trust it</p>
        <h2 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-[-0.035em] md:text-5xl">
          You pay only for what arrives
        </h2>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-black/70">
          Funds move through a single ledger with explicit posted and reserved balances. You can inspect
          every entry, reconcile every order, and trace every payment.
        </p>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {assurances.map(([title, body]) => (
            <div key={title} className="border-t border-black/20 pt-5">
              <p className="font-bold tracking-[-0.01em]">{title}</p>
              <p className="mt-2 text-sm leading-relaxed text-black/65">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Questions */}
      <section id="questions" className="scroll-mt-16 py-14 md:py-20">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-black/50">05 · Questions</p>
        <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.035em] md:text-5xl">Questions</h2>
        <div className="mt-10 divide-y divide-black/10 border-y border-black/10">
          {questions.map(([question, answer], i) => (
            <div key={question} className="grid gap-2 py-5 md:grid-cols-[2rem_1fr_1.2fr] md:gap-6">
              <span className="text-xs font-semibold text-black/45">0{i + 1}</span>
              <h3 className="text-sm font-bold tracking-[-0.01em] md:text-base">{question}</h3>
              <p className="text-sm leading-relaxed text-black/65">{answer}</p>
            </div>
          ))}
        </div>
      </section>
    </PageShell>
  );
}

import Link from "next/link";
import { ReactNode } from "react";

const footerLinks = [
  ["Terms", "/terms"],
  ["Privacy", "/privacy"],
  ["Refunds", "/refunds"],
  ["Acceptable use", "/acceptable-use"],
  ["Help", "/help"],
];

export function PublicHeader({ authed }: { authed?: boolean }) {
  return (
    <header className="border-b border-black/10 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <Link href="/" className="flex items-center gap-2 text-lg font-extrabold tracking-[-0.04em]">
          <span className="inline-block h-3 w-3 bg-black" aria-hidden="true" />
          VerifyMe
        </Link>
        <nav className="hidden items-center gap-7 text-sm font-medium md:flex">
          <Link href="/#what-we-sell" className="hover:underline underline-offset-4">What we sell</Link>
          <Link href="/#price" className="hover:underline underline-offset-4">Price</Link>
          <Link href="/#how-it-works" className="hover:underline underline-offset-4">How it works</Link>
          <Link href="/#why-trust-it" className="hover:underline underline-offset-4">Why Trust it</Link>
          <Link href="/#questions" className="hover:underline underline-offset-4">Questions</Link>
        </nav>
        <div className="flex items-center gap-4 text-sm font-medium">
          {authed ? (
            <Link href="/app" className="rounded-full bg-black px-5 py-2.5 text-white">
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="hover:underline underline-offset-4">Sign in</Link>
              <Link href="/register" className="rounded-full bg-black px-5 py-2.5 text-white">
                Create account
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-black/10">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <p className="flex items-center gap-2 text-base font-extrabold tracking-[-0.04em]">
              <span className="inline-block h-2.5 w-2.5 bg-black" aria-hidden="true" />
              VerifyMe
            </p>
            <p className="mt-3 max-w-xs text-sm text-black/60">
              One NGN account. One auditable ledger. Approved services only.
            </p>
          </div>
          <div className="flex flex-col gap-2 text-sm">
            <p className="font-bold">Explore</p>
            <Link href="/#what-we-sell" className="text-black/70 hover:text-black">What we sell</Link>
            <Link href="/#price" className="text-black/70 hover:text-black">Price</Link>
            <Link href="/#how-it-works" className="text-black/70 hover:text-black">How it works</Link>
            <Link href="/#why-trust-it" className="text-black/70 hover:text-black">Why Trust it</Link>
            <Link href="/#questions" className="text-black/70 hover:text-black">Questions</Link>
          </div>
          <div className="flex flex-col gap-2 text-sm">
            <p className="font-bold">Legal &amp; help</p>
            {footerLinks.map(([label, href]) => (
              <Link key={href} href={href} className="text-black/70 hover:text-black">
                {label}
              </Link>
            ))}
          </div>
        </div>
        <p className="mt-10 border-t border-black/10 pt-6 text-xs text-black/50">
          VerifyMe · Nigeria · Wallet in NGN · Approved services only
        </p>
      </div>
    </footer>
  );
}

export function PageShell({ children, authed }: { children: ReactNode; authed?: boolean }) {
  return (
    <div className="min-h-screen bg-white">
      <PublicHeader authed={authed} />
      <main className="mx-auto max-w-6xl px-4">{children}</main>
      <PublicFooter />
    </div>
  );
}

export function AppNav({ admin }: { admin?: boolean }) {
  const items = admin
    ? [
        ["/admin", "Overview"],
        ["/admin/users", "Users"],
        ["/admin/products", "Catalogue"],
        ["/admin/orders", "Orders"],
        ["/admin/payments", "Payments"],
        ["/admin/ledger", "Ledger"],
        ["/admin/support", "Support"],
        ["/admin/audit", "Audit"],
      ]
    : [
        ["/app", "Overview"],
        ["/app/wallet", "Wallet"],
        ["/app/orders", "Orders"],
        ["/services", "Catalogue"],
        ["/app/keys", "API keys"],
        ["/app/support", "Support"],
      ];
  return (
    <aside className="w-full border-black/10 md:w-56 md:border-r">
      <div className="px-4 py-6">
        <Link href="/" className="text-lg font-extrabold tracking-[-0.04em]">
          VerifyMe
        </Link>
        <p className="mt-1 text-xs uppercase tracking-[0.2em] text-black/50">
          {admin ? "Admin" : "Customer"}
        </p>
      </div>
      <nav className="flex flex-wrap gap-2 px-3 pb-6 md:flex-col">
        {items.map(([href, label]) => (
          <Link key={href} href={href} className="rounded-lg px-3 py-2 text-sm hover:bg-black/5">
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}

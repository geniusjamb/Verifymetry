"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { PageShell } from "@/components/shell";
import { api, ApiError } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    try {
      await api("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
          totp: form.get("totp") || undefined,
        }),
      });
      const me = await api<{ roles: string[] }>("/me");
      router.push(me.roles.some((r) => r !== "customer") ? "/admin" : "/app");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Sign in failed.");
    }
  }

  return (
    <PageShell>
      <div className="mx-auto max-w-md rounded-3xl bg-white p-8">
        <h1 className="serif text-3xl">Sign in</h1>
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <input name="email" type="email" required placeholder="Email" className="w-full rounded-xl border border-black/15 px-3 py-3" />
          <input name="password" type="password" required placeholder="Password" className="w-full rounded-xl border border-black/15 px-3 py-3" />
          <input name="totp" placeholder="Staff MFA code" className="w-full rounded-xl border border-black/15 px-3 py-3" />
          {error && <p className="text-sm text-black underline">{error}</p>}
          <button className="w-full rounded-full bg-black py-3 text-white">Continue</button>
        </form>
        <p className="mt-4 text-sm">
          No account? <Link href="/register" className="underline">Register</Link>
        </p>
      </div>
    </PageShell>
  );
}

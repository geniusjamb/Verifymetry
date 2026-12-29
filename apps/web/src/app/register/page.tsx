"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { PageShell } from "@/components/shell";
import { api, ApiError } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    try {
      await api("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      await api("/auth/verify-email", { method: "POST" });
      router.push("/app");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Registration failed.");
    }
  }

  return (
    <PageShell>
      <div className="mx-auto max-w-md rounded-3xl bg-white p-8">
        <h1 className="serif text-3xl">Create account</h1>
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <input name="name" required placeholder="Full name" className="w-full rounded-xl border border-black/15 px-3 py-3" />
          <input name="email" type="email" required placeholder="Email" className="w-full rounded-xl border border-black/15 px-3 py-3" />
          <input name="password" type="password" minLength={10} required placeholder="Password (10+ characters)" className="w-full rounded-xl border border-black/15 px-3 py-3" />
          {error && <p className="text-sm text-black underline">{error}</p>}
          <button className="w-full rounded-full bg-black py-3 text-white">Register</button>
        </form>
        <p className="mt-4 text-sm">
          Already registered? <Link href="/login" className="underline">Sign in</Link>
        </p>
      </div>
    </PageShell>
  );
}

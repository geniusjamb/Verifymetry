"use client";

import { FormEvent, useState } from "react";
import { api, ApiError } from "@/lib/api";

export default function SupportPage() {
  const [message, setMessage] = useState("");
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    try {
      await api("/support/tickets", {
        method: "POST",
        body: JSON.stringify({
          subject: form.get("subject"),
          category: form.get("category"),
          body: form.get("body"),
        }),
      });
      setMessage("Ticket opened.");
    } catch (err) {
      setMessage(err instanceof ApiError ? err.message : "Could not open ticket.");
    }
  }
  return (
    <div>
      <h1 className="serif text-4xl">Support</h1>
      <form onSubmit={onSubmit} className="mt-6 max-w-lg space-y-3">
        <input name="subject" required placeholder="Subject" className="w-full rounded-xl border border-black/15 px-3 py-3" />
        <select name="category" className="w-full rounded-xl border border-black/15 px-3 py-3">
          <option value="order">Order</option>
          <option value="wallet">Wallet</option>
          <option value="account">Account</option>
        </select>
        <textarea name="body" required minLength={10} className="h-32 w-full rounded-xl border border-black/15 px-3 py-3" />
        <button className="rounded-full bg-black px-5 py-3 text-white">Send</button>
      </form>
      {message && <p className="mt-3 text-sm">{message}</p>}
    </div>
  );
}

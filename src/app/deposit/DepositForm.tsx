"use client";

import { useState } from "react";
import { ArrowRightIcon, Button, Card, Field, Input } from "@/components/primitives";

export function DepositForm() {
  const [login, setLogin] = useState("");
  const [amount, setAmount] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await fetch("/api/deposits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ login, amount, currency: "USD", email }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.collectUrl) {
      setLoading(false);
      setError(data.error || "Could not create your payment link. Please try again.");
      return;
    }
    // Hand off to Whish Pay; the redirect returns to /deposit/return.
    window.location.href = data.collectUrl;
  }

  return (
    <Card className="p-6 sm:p-7">
      <form onSubmit={submit} className="space-y-5">
        <Field
          label="Trading account number"
          htmlFor="login"
          hint="Funds will be credited to this account."
        >
          <Input
            id="login"
            inputMode="numeric"
            autoComplete="off"
            required
            value={login}
            onChange={(e) => setLogin(e.target.value.replace(/[^0-9]/g, ""))}
            placeholder="e.g. 5000123"
          />
        </Field>

        <Field label="Amount" htmlFor="amount">
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400">
              $
            </span>
            <Input
              id="amount"
              type="number"
              min="0.01"
              step="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="tabular pl-7 pr-16 text-base font-medium"
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-500">
              USD
            </span>
          </div>
        </Field>

        <Field label="Email" htmlFor="email" optional hint="For your receipt and to look up this payment later.">
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </Field>

        {error && (
          <div
            role="alert"
            className="animate-fade-in rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
          >
            {error}
          </div>
        )}

        <Button type="submit" loading={loading} className="w-full" size="md">
          {loading ? "Redirecting to payment…" : "Continue to payment"}
          {!loading && <ArrowRightIcon />}
        </Button>
      </form>
    </Card>
  );
}

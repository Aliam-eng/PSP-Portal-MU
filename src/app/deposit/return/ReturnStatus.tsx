"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { ArrowRightIcon, Card, CheckIcon, Spinner, cn } from "@/components/primitives";
import { StatusBadge } from "@/components/ui";

const TERMINAL = ["CREDITED", "FAILED"];

function Row({ label, value, mono }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className={cn("text-sm font-medium text-slate-900", mono && "font-mono text-xs")}>{value}</dd>
    </div>
  );
}

function Medallion({ status }: { status: string }) {
  if (status === "CREDITED") {
    return (
      <div className="flex h-14 w-14 animate-pop-check items-center justify-center rounded-full bg-emerald-500 text-white shadow-card-lg">
        <CheckIcon className="h-7 w-7" />
      </div>
    );
  }
  if (status === "FAILED") {
    return (
      <div className="flex h-14 w-14 animate-scale-in items-center justify-center rounded-full bg-rose-500 text-white shadow-card-lg">
        <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7" aria-hidden>
          <path d="m7 7 10 10M17 7 7 17" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" />
        </svg>
      </div>
    );
  }
  if (status === "CREDIT_FAILED") {
    return (
      <div className="flex h-14 w-14 animate-scale-in items-center justify-center rounded-full bg-orange-500 text-white shadow-card-lg">
        <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7" aria-hidden>
          <path d="M12 8v5" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" />
          <circle cx="12" cy="16.5" r="1.25" fill="currentColor" />
        </svg>
      </div>
    );
  }
  // pending / awaiting / crediting
  return (
    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-600">
      <Spinner className="h-7 w-7" />
    </div>
  );
}

const HEADLINE: Record<string, { title: string; sub: string }> = {
  CREDITED: { title: "Payment complete", sub: "Your funds have been credited to your account." },
  FAILED: { title: "Payment not completed", sub: "No charge was made. You can try again anytime." },
  CREDIT_FAILED: {
    title: "Payment received",
    sub: "We received your payment but crediting is taking longer than usual. Our team has been notified.",
  },
  PAID: { title: "Confirming your deposit", sub: "Payment received — crediting your account now." },
  LINK_GENERATED: { title: "Waiting for payment", sub: "Complete the payment to credit your account." },
  PENDING: { title: "Waiting for confirmation", sub: "This page updates automatically." },
};

export function ReturnStatus(props: {
  txId: string;
  reference: string;
  amount: number;
  currency: string;
  login: string;
  initialStatus: string;
}) {
  const [status, setStatus] = useState(props.initialStatus);
  const [deal, setDeal] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [polling, setPolling] = useState(true);

  const sync = useCallback(async () => {
    const res = await fetch(`/api/deposits/${props.txId}/sync`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (data.status) setStatus(data.status);
    if (data.crmDepositId) setDeal(data.crmDepositId);
    if (data.errorMessage) setErr(data.errorMessage);
    if (data.status && TERMINAL.includes(data.status)) setPolling(false);
  }, [props.txId]);

  useEffect(() => {
    sync();
    if (!polling) return;
    const t = setInterval(sync, 4000);
    return () => clearInterval(t);
  }, [sync, polling]);

  const head = HEADLINE[status] ?? HEADLINE.PENDING;
  const waiting = !TERMINAL.includes(status) && status !== "CREDIT_FAILED";

  return (
    <Card className="animate-scale-in overflow-hidden">
      <div className="flex flex-col items-center px-6 pb-6 pt-8 text-center">
        <Medallion status={status} />
        <h2 className="mt-5 text-lg font-semibold text-slate-900">{head.title}</h2>
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-slate-500">{head.sub}</p>
        {(status === "FAILED" || status === "CREDIT_FAILED") && err && (
          <p className="mt-2 text-xs text-slate-400">{err}</p>
        )}
        <div className="mt-5">
          <StatusBadge status={status} />
        </div>
      </div>

      <dl className="mx-6 mb-6 divide-y divide-slate-100 rounded-lg border border-slate-200 bg-slate-50/50">
        <Row
          label="Amount"
          value={
            <span className="tabular">
              {props.amount.toFixed(2)} {props.currency}
            </span>
          }
        />
        <Row label="Account" value={props.login} mono />
        <Row label="Reference" value={props.reference} mono />
        {deal && <Row label="Deposit ID" value={deal} mono />}
      </dl>

      <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4">
        <p className="text-xs text-slate-400">
          {waiting ? "Updating automatically…" : "Keep your reference for your records."}
        </p>
        <Link
          href="/deposit"
          className="focus-ring inline-flex items-center gap-1.5 rounded-lg px-1 text-sm font-medium text-brand-600 transition-colors hover:text-brand-700"
        >
          New deposit <ArrowRightIcon className="h-3.5 w-3.5" />
        </Link>
      </div>
    </Card>
  );
}

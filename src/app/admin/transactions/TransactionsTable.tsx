"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Spinner, cn } from "@/components/primitives";
import { StatusBadge, statusMeta } from "@/components/ui";

type Row = {
  id: string;
  reference: string;
  client: string;
  login: string;
  amount: number;
  currency: string;
  status: string;
  rivalPaymentId: string | null;
  crmDepositId: string | null;
  errorMessage: string | null;
  createdAt: string;
};

const FILTERS = ["ALL", "LINK_GENERATED", "PAID", "CREDITED", "CREDIT_FAILED", "FAILED"];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// Deterministic (UTC) formatting so server and client markup match.
function formatDate(iso: string) {
  const d = new Date(iso);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${hh}:${mm}`;
}

function Mono({ value, className }: { value: string | null; className?: string }) {
  if (!value) return <span className="text-slate-300">—</span>;
  return (
    <span title={value} className={cn("font-mono text-xs text-slate-500", className)}>
      {value}
    </span>
  );
}

function EmptyState({ filter }: { filter: string }) {
  return (
    <div className="flex flex-col items-center px-4 py-16 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden>
          <path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <p className="mt-3 text-sm font-medium text-slate-700">No transactions</p>
      <p className="mt-1 text-xs text-slate-400">
        {filter === "ALL" ? "Deposits will appear here as they come in." : "No deposits with this status."}
      </p>
    </div>
  );
}

export function TransactionsTable({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState("ALL");
  const [busy, setBusy] = useState<string | null>(null);

  const filtered = filter === "ALL" ? rows : rows.filter((r) => r.status === filter);

  async function syncOne(id: string) {
    setBusy(id);
    await fetch(`/api/deposits/${id}/sync`, { method: "POST" });
    setBusy(null);
    router.refresh();
  }

  async function sweepAll() {
    setBusy("sweep");
    await fetch("/api/sweep", { method: "POST" });
    setBusy(null);
    router.refresh();
  }

  const SyncButton = ({ id }: { id: string }) => (
    <Button variant="secondary" size="sm" onClick={() => syncOne(id)} disabled={busy === id}>
      {busy === id ? <Spinner className="h-3.5 w-3.5" /> : "Sync"}
    </Button>
  );

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="-mx-1 flex max-w-full gap-1 overflow-x-auto px-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          <div className="inline-flex gap-1 rounded-lg bg-slate-100 p-1">
            {FILTERS.map((f) => {
              const label = f === "ALL" ? "All" : statusMeta(f).label;
              const active = filter === f;
              return (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "focus-ring whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                    active ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-900"
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
        <Button variant="secondary" size="sm" onClick={sweepAll} loading={busy === "sweep"} className="shrink-0">
          {busy === "sweep" ? "Syncing…" : "Sync all pending"}
        </Button>
      </div>

      {/* Desktop / wide: table that fits without horizontal scroll */}
      <Card className="hidden overflow-hidden lg:block">
        <table className="w-full table-fixed text-sm">
          <colgroup>
            <col className="w-[12%]" />
            <col className="w-[16%]" />
            <col className="w-[9%]" />
            <col className="w-[11%]" />
            <col className="w-[16%]" />
            <col className="w-[13%]" />
            <col className="w-[8%]" />
            <col className="w-[8%]" />
            <col className="w-[7%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400">
              <th className="px-3 py-3 font-medium">Reference</th>
              <th className="px-3 py-3 font-medium">Client</th>
              <th className="px-3 py-3 font-medium">Account</th>
              <th className="px-3 py-3 text-right font-medium">Amount</th>
              <th className="px-3 py-3 font-medium">Status</th>
              <th className="px-3 py-3 font-medium">Rival ID</th>
              <th className="px-3 py-3 font-medium">Deposit</th>
              <th className="px-3 py-3 font-medium">Date</th>
              <th className="px-3 py-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={9}>
                  <EmptyState filter={filter} />
                </td>
              </tr>
            )}
            {filtered.map((r) => (
              <tr key={r.id} className="border-b border-slate-100 align-top transition-colors last:border-0 hover:bg-slate-50/60">
                <td className="truncate px-3 py-3 font-mono text-xs text-slate-700" title={r.reference}>
                  {r.reference}
                </td>
                <td className="truncate px-3 py-3 text-slate-600" title={r.client}>
                  {r.client}
                </td>
                <td className="px-3 py-3 font-mono text-xs text-slate-600">{r.login}</td>
                <td className="tabular whitespace-nowrap px-3 py-3 text-right font-medium text-slate-900">
                  {r.amount.toFixed(2)} <span className="text-xs font-normal text-slate-400">{r.currency}</span>
                </td>
                <td className="px-3 py-3">
                  <StatusBadge status={r.status} />
                  {r.errorMessage && (
                    <div className="mt-1 truncate text-xs text-rose-500" title={r.errorMessage}>
                      {r.errorMessage}
                    </div>
                  )}
                </td>
                <td className="truncate px-3 py-3">
                  <Mono value={r.rivalPaymentId} className="block truncate" />
                </td>
                <td className="px-3 py-3">
                  <Mono value={r.crmDepositId} />
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-xs text-slate-500">{formatDate(r.createdAt)}</td>
                <td className="px-3 py-3 text-right">
                  <SyncButton id={r.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {/* Narrow: stacked cards — all data visible, no horizontal scroll */}
      <div className="space-y-3 lg:hidden">
        {filtered.length === 0 ? (
          <Card>
            <EmptyState filter={filter} />
          </Card>
        ) : (
          filtered.map((r) => (
            <Card key={r.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-mono text-xs text-slate-700">{r.reference}</div>
                  <div className="mt-0.5 text-xs text-slate-400">{formatDate(r.createdAt)}</div>
                </div>
                <StatusBadge status={r.status} />
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5">
                <div className="min-w-0">
                  <dt className="text-[11px] uppercase tracking-wide text-slate-400">Client</dt>
                  <dd className="truncate text-sm text-slate-700" title={r.client}>
                    {r.client}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-slate-400">Amount</dt>
                  <dd className="tabular text-sm font-medium text-slate-900">
                    {r.amount.toFixed(2)} <span className="text-xs font-normal text-slate-400">{r.currency}</span>
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-slate-400">Account</dt>
                  <dd className="font-mono text-xs text-slate-600">{r.login}</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-slate-400">Deposit</dt>
                  <dd>
                    <Mono value={r.crmDepositId} />
                  </dd>
                </div>
                <div className="col-span-2 min-w-0">
                  <dt className="text-[11px] uppercase tracking-wide text-slate-400">Rival ID</dt>
                  <dd className="truncate">
                    <Mono value={r.rivalPaymentId} className="block truncate" />
                  </dd>
                </div>
              </dl>

              {r.errorMessage && <p className="mt-3 text-xs text-rose-500">{r.errorMessage}</p>}

              <div className="mt-4 flex justify-end border-t border-slate-100 pt-3">
                <SyncButton id={r.id} />
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

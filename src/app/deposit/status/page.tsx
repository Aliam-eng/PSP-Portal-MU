import Link from "next/link";
import { prisma } from "@/lib/db";
import { PublicHeader } from "@/components/PublicHeader";
import { Card } from "@/components/primitives";
import { ArrowRightIcon } from "@/components/primitives";
import { StatusBadge } from "@/components/ui";
import { LookupForm } from "./LookupForm";

export const dynamic = "force-dynamic";

// Public "check my payment" page — look up a deposit by its reference.
export default async function StatusPage({ searchParams }: { searchParams: { ref?: string } }) {
  const ref = searchParams.ref?.trim();
  const tx = ref ? await prisma.transaction.findUnique({ where: { reference: ref } }) : null;

  return (
    <>
      <PublicHeader />
      <main className="mx-auto max-w-xl px-4 pb-16 pt-10 sm:pt-14">
        <div className="animate-fade-up">
          <h1 className="text-display-sm font-semibold text-slate-900">Check a payment</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-slate-500">
            Enter the reference shown when you paid to see its current status.
          </p>
        </div>

        <div className="mt-8 animate-fade-up [animation-delay:60ms]">
          <LookupForm initial={ref ?? ""} />
        </div>

        {ref && !tx && (
          <Card className="mt-6 animate-fade-in p-5 text-sm text-slate-500">
            No payment found for <span className="font-mono text-slate-700">{ref}</span>.
          </Card>
        )}

        {tx && (
          <Card className="mt-6 animate-fade-up overflow-hidden">
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
              <span className="font-mono text-sm text-slate-700">{tx.reference}</span>
              <StatusBadge status={tx.status} />
            </div>
            <dl className="divide-y divide-slate-100">
              <div className="flex items-center justify-between px-5 py-3">
                <dt className="text-sm text-slate-500">Amount</dt>
                <dd className="tabular text-sm font-medium text-slate-900">
                  {tx.amount.toFixed(2)} {tx.currency}
                </dd>
              </div>
              <div className="flex items-center justify-between px-5 py-3">
                <dt className="text-sm text-slate-500">Account</dt>
                <dd className="font-mono text-xs font-medium text-slate-900">{tx.login}</dd>
              </div>
              {tx.crmDepositId && (
                <div className="flex items-center justify-between px-5 py-3">
                  <dt className="text-sm text-slate-500">Deposit ID</dt>
                  <dd className="font-mono text-xs font-medium text-slate-900">{tx.crmDepositId}</dd>
                </div>
              )}
            </dl>
            <div className="border-t border-slate-100 px-5 py-4">
              <Link
                href={`/deposit/return?tx=${tx.id}`}
                className="focus-ring inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-brand-600 transition-colors hover:text-brand-700"
              >
                Open live status <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Card>
        )}
      </main>
    </>
  );
}

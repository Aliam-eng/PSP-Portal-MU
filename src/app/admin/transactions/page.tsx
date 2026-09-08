import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { TopBar } from "@/components/ui";
import { TransactionsTable } from "./TransactionsTable";

export const dynamic = "force-dynamic";

export default async function AdminTransactions() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "TECHNICAL") redirect("/deposit");

  const txns = await prisma.transaction.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: true },
    take: 200,
  });

  const rows = txns.map((t) => ({
    id: t.id,
    reference: t.reference,
    client: t.user?.email ?? t.clientEmail ?? "guest",
    login: t.login,
    amount: t.amount,
    currency: t.currency,
    status: t.status,
    rivalPaymentId: t.rivalPaymentId,
    crmDepositId: t.crmDepositId,
    errorMessage: t.errorMessage,
    createdAt: t.createdAt.toISOString(),
  }));

  return (
    <>
      <TopBar user={session} />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-6">
          <h1 className="text-display-sm font-semibold text-slate-900">Transactions</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {rows.length} {rows.length === 1 ? "deposit" : "deposits"} · newest first
          </p>
        </div>
        <TransactionsTable rows={rows} />
      </main>
    </>
  );
}

import { prisma } from "./db";
import { getPayment } from "./rival";
import { crmDeposit } from "./crm";
import type { Transaction } from "@prisma/client";

// Reconcile one transaction with Rival, then forward to the CRM if newly PAID.
// Idempotent: safe to call repeatedly (on customer return + background sweep).
export async function reconcileTransaction(txId: string): Promise<Transaction | null> {
  const tx = await prisma.transaction.findUnique({ where: { id: txId } });
  if (!tx) return null;

  // Terminal states — nothing to do.
  if (tx.status === "CREDITED" || tx.status === "FAILED") return tx;
  if (!tx.rivalPaymentId) return tx; // no link yet

  // 1) Pull latest status from Rival.
  let rival;
  try {
    rival = await getPayment(tx.rivalPaymentId);
  } catch (e: any) {
    return prisma.transaction.update({
      where: { id: tx.id },
      data: { errorMessage: `status check failed: ${e?.message || e}` },
    });
  }

  if (rival.status === "FAILED" || rival.status === "EXPIRED") {
    return prisma.transaction.update({
      where: { id: tx.id },
      data: {
        status: "FAILED",
        providerPayload: JSON.stringify(rival),
        errorMessage: `payment ${rival.status.toLowerCase()}`,
      },
    });
  }

  if (rival.status !== "PAID") {
    // Still PENDING — record payload, keep waiting.
    return prisma.transaction.update({
      where: { id: tx.id },
      data: { providerPayload: JSON.stringify(rival) },
    });
  }

  // 2) PAID. Mark PAID (if not already) then forward to the CRM.
  if (tx.status !== "PAID" && tx.status !== "CREDIT_FAILED") {
    await prisma.transaction.update({
      where: { id: tx.id },
      data: { status: "PAID", providerPayload: JSON.stringify(rival) },
    });
  }

  // 3) Forward to the CRM (idempotent — only while not yet deposited).
  // The CRM owns the MT5 credit, so we just hand it the login + amount + the
  // whole Rival/Whish payload as metadata. A 2xx means deposited.
  if (!tx.crmDepositId) {
    const result = await crmDeposit({
      login: tx.login,
      amount: tx.amount,
      transactionId: rival.transactionId ?? tx.rivalPaymentId ?? tx.reference,
      metadata: rival, // the entire Whish/Rival payment payload
    });

    if (result.ok) {
      return prisma.transaction.update({
        where: { id: tx.id },
        // crmDepositId doubles as the "deposited" marker so reconciliation stays idempotent.
        data: { status: "CREDITED", crmDepositId: result.id ?? "crm", crmMessage: result.message ?? "deposited via CRM", errorMessage: null },
        include: { account: true },
      });
    }
    return prisma.transaction.update({
      where: { id: tx.id },
      data: { status: "CREDIT_FAILED", crmMessage: result.message, errorMessage: result.message },
    });
  }

  return prisma.transaction.findUnique({ where: { id: tx.id } });
}

// Sweep all non-terminal transactions (used by the poller endpoint).
export async function sweepPending(limit = 50) {
  const pend = await prisma.transaction.findMany({
    where: { status: { in: ["LINK_GENERATED", "PAID", "CREDIT_FAILED"] } },
    orderBy: { createdAt: "asc" },
    take: limit,
    select: { id: true },
  });
  const results: Record<string, string> = {};
  for (const p of pend) {
    const r = await reconcileTransaction(p.id);
    if (r) results[p.id] = r.status;
  }
  return results;
}

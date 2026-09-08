import { prisma } from "@/lib/db";
import { PublicHeader } from "@/components/PublicHeader";
import { Card } from "@/components/primitives";
import { ReturnStatus } from "./ReturnStatus";

// Public status page. Reached via our redirect (?tx=) or Rival's (?ref=).
export default async function ReturnPage({ searchParams }: { searchParams: { tx?: string; ref?: string } }) {
  const tx = searchParams.tx
    ? await prisma.transaction.findUnique({ where: { id: searchParams.tx } })
    : searchParams.ref
    ? await prisma.transaction.findFirst({ where: { rivalPaymentId: searchParams.ref } })
    : null;

  return (
    <>
      <PublicHeader />
      <main className="mx-auto max-w-xl px-4 pb-16 pt-10 sm:pt-14">
        {!tx ? (
          <Card className="animate-fade-up p-8 text-center">
            <h1 className="text-lg font-semibold text-slate-900">Transaction not found</h1>
            <p className="mt-1.5 text-sm text-slate-500">
              We couldn&rsquo;t find that payment. Try looking it up by reference.
            </p>
          </Card>
        ) : (
          <div className="animate-fade-up">
            <ReturnStatus
              txId={tx.id}
              reference={tx.reference}
              amount={tx.amount}
              currency={tx.currency}
              login={tx.login}
              initialStatus={tx.status}
            />
          </div>
        )}
      </main>
    </>
  );
}

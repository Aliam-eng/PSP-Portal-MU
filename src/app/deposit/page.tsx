import { PublicHeader } from "@/components/PublicHeader";
import { LockIcon } from "@/components/primitives";
import { DepositForm } from "./DepositForm";

// Public deposit page — no login required.
export default function DepositPage() {
  return (
    <>
      <PublicHeader />
      <main className="mx-auto max-w-xl px-4 pb-16 pt-10 sm:pt-14">
        <div className="animate-fade-up">
          <h1 className="text-display-sm font-semibold text-slate-900">Make a deposit</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-slate-500">
            Enter your trading account number and amount. You&rsquo;ll complete payment securely, and
            funds are credited to your account automatically.
          </p>
        </div>

        <div className="mt-8 animate-fade-up [animation-delay:60ms]">
          <DepositForm />
        </div>

        <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-slate-400 animate-fade-in [animation-delay:200ms]">
          <LockIcon /> Payments are processed securely by Whish Pay
        </p>
      </main>
    </>
  );
}

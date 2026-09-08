import Link from "next/link";
import { Brand } from "./Brand";

// Header for the public (no-login) deposit pages — logo mark + a quiet utility link.
export function PublicHeader() {
  return (
    <header className="border-b border-slate-200/70 bg-white/70 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-xl items-center justify-between px-4 sm:px-6">
        <Link href="/deposit" className="focus-ring -m-1 flex items-center rounded-lg p-1" aria-label="Home">
          <Brand size={32} />
        </Link>
        <Link
          href="/deposit/status"
          className="rounded-lg px-2 py-1 text-sm text-slate-500 transition-colors hover:text-slate-900"
        >
          Check a payment
        </Link>
      </div>
    </header>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Brand } from "./Brand";
import { LogoutButton } from "./LogoutButton";
import { cn } from "./primitives";

/* ----------------------------------------------------------------------------
 * Status metadata — single source of truth for label + color across the app.
 * -------------------------------------------------------------------------- */

export type StatusMeta = { label: string; dot: string; chip: string; active?: boolean };

export const STATUS_META: Record<string, StatusMeta> = {
  PENDING: { label: "Pending", dot: "bg-slate-400", chip: "bg-slate-50 text-slate-600 ring-slate-200" },
  LINK_GENERATED: { label: "Awaiting payment", dot: "bg-amber-500", chip: "bg-amber-50 text-amber-700 ring-amber-200", active: true },
  PAID: { label: "Crediting", dot: "bg-blue-500", chip: "bg-blue-50 text-blue-700 ring-blue-200", active: true },
  CREDITED: { label: "Completed", dot: "bg-emerald-500", chip: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  CREDIT_FAILED: { label: "Credit failed", dot: "bg-orange-500", chip: "bg-orange-50 text-orange-700 ring-orange-200" },
  FAILED: { label: "Failed", dot: "bg-rose-500", chip: "bg-rose-50 text-rose-700 ring-rose-200" },
};

export function statusMeta(status: string): StatusMeta {
  return STATUS_META[status] ?? STATUS_META.PENDING;
}

export function StatusBadge({ status }: { status: string }) {
  const m = statusMeta(status);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
        m.chip
      )}
    >
      <span className="relative flex h-1.5 w-1.5">
        {m.active && <span className={cn("absolute inline-flex h-full w-full animate-ping rounded-full opacity-75", m.dot)} />}
        <span className={cn("relative inline-flex h-1.5 w-1.5 rounded-full", m.dot)} />
      </span>
      {m.label}
    </span>
  );
}

/* ----------------------------------------------------------------------------
 * Authenticated top bar (admin)
 * -------------------------------------------------------------------------- */

function NavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(href + "/");
  return (
    <Link
      href={href}
      className={cn(
        "rounded-lg px-3 py-1.5 text-sm transition-colors",
        active ? "bg-slate-100 font-medium text-slate-900" : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
      )}
    >
      {label}
    </Link>
  );
}

export function TopBar({ user }: { user: { email: string; role: string } }) {
  const links =
    user.role === "TECHNICAL"
      ? [
          { href: "/admin/transactions", label: "Transactions" },
          { href: "/admin/settings", label: "Settings" },
        ]
      : [{ href: "/deposit", label: "New deposit" }];
  const home = user.role === "TECHNICAL" ? "/admin/transactions" : "/deposit";

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link href={home} className="focus-ring -m-1 flex items-center rounded-lg p-1" aria-label="Home">
          <Brand size={32} />
        </Link>
        <nav className="flex items-center gap-1">
          {links.map((l) => (
            <NavLink key={l.href} {...l} />
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <span className="hidden text-sm text-slate-400 sm:block">{user.email}</span>
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}

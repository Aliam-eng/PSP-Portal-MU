"use client";

import { useState } from "react";
import { Button, Card, Field, Input, cn } from "@/components/primitives";

export function ChangePassword({ email }: { email: string }) {
  const [currentPassword, setCurrent] = useState("");
  const [newPassword, setNew] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (newPassword !== confirm) {
      setMsg({ ok: false, text: "New passwords do not match" });
      return;
    }
    setSaving(true);
    const res = await fetch("/api/account/password", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (res.ok) {
      setMsg({ ok: true, text: "Password updated" });
      setCurrent("");
      setNew("");
      setConfirm("");
    } else {
      setMsg({ ok: false, text: data.error || "Could not update password" });
    }
  }

  return (
    <Card className="overflow-hidden">
      <form onSubmit={submit}>
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-sm font-semibold text-slate-900">Account</h2>
          <p className="mt-0.5 text-xs text-slate-500">Signed in as {email}</p>
        </div>
        <div className="grid gap-5 p-6 sm:grid-cols-3">
          <Field label="Current password" htmlFor="cur-pass">
            <Input id="cur-pass" type="password" autoComplete="current-password" required value={currentPassword} onChange={(e) => setCurrent(e.target.value)} />
          </Field>
          <Field label="New password" htmlFor="new-pass">
            <Input id="new-pass" type="password" autoComplete="new-password" required value={newPassword} onChange={(e) => setNew(e.target.value)} />
          </Field>
          <Field label="Confirm new" htmlFor="confirm-pass">
            <Input id="confirm-pass" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </Field>
        </div>
        <div className="flex items-center gap-4 border-t border-slate-100 bg-slate-50/40 px-6 py-4">
          <Button type="submit" loading={saving}>
            {saving ? "Saving…" : "Change password"}
          </Button>
          {msg && (
            <span className={cn("inline-flex items-center gap-1.5 text-sm font-medium", msg.ok ? "text-emerald-600" : "text-rose-600")}>
              <span className={cn("h-1.5 w-1.5 rounded-full", msg.ok ? "bg-emerald-500" : "bg-rose-500")} />
              {msg.text}
            </span>
          )}
        </div>
      </form>
    </Card>
  );
}

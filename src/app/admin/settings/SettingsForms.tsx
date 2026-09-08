"use client";

import { useState } from "react";
import { Button, Card, Field, Input, Toggle, cn } from "@/components/primitives";

type RivalCfg = {
  baseUrl: string;
  createPaymentPath: string;
  statusPath: string;
  healthPath: string;
  enabled: boolean;
  hasKey: boolean;
};

type Result = { ok: boolean; text: string } | null;

function SettingCard({
  title,
  description,
  enabled,
  onToggle,
  children,
  footer,
}: {
  title: string;
  description: string;
  enabled: boolean;
  onToggle: (v: boolean) => void;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-6 py-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
          <p className="mt-0.5 text-xs text-slate-500">{description}</p>
        </div>
        <label className="flex items-center gap-2">
          <span className={cn("text-xs font-medium", enabled ? "text-emerald-600" : "text-slate-400")}>
            {enabled ? "Enabled" : "Disabled"}
          </span>
          <Toggle checked={enabled} onChange={onToggle} label={`${title} enabled`} />
        </label>
      </div>
      <div className="grid gap-5 p-6 sm:grid-cols-2">{children}</div>
      <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 bg-slate-50/40 px-6 py-4">{footer}</div>
    </Card>
  );
}

function ResultPill({ result }: { result: Result }) {
  if (!result) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-sm font-medium",
        result.ok ? "text-emerald-600" : "text-rose-600"
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", result.ok ? "bg-emerald-500" : "bg-rose-500")} />
      {result.text}
    </span>
  );
}

export function SettingsForms({ rival }: { rival: RivalCfg }) {
  return (
    <div className="space-y-6">
      <RivalForm cfg={rival} />
    </div>
  );
}

function RivalForm({ cfg }: { cfg: RivalCfg }) {
  const [form, setForm] = useState({ ...cfg, apiKey: "" });
  const [msg, setMsg] = useState<Result>(null);
  const [test, setTest] = useState<Result>(null);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const res = await fetch("/api/config/rival", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        apiKey: form.apiKey || undefined,
        baseUrl: form.baseUrl || undefined,
        createPaymentPath: form.createPaymentPath || undefined,
        statusPath: form.statusPath || undefined,
        healthPath: form.healthPath || undefined,
        enabled: form.enabled,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    setMsg(res.ok ? { ok: true, text: "Saved" } : { ok: false, text: data.error || "Save failed" });
    if (res.ok) setForm((f) => ({ ...f, apiKey: "", hasKey: data.hasKey }));
  }

  async function runTest() {
    setTesting(true);
    setTest(null);
    const res = await fetch("/api/config/rival/test", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setTesting(false);
    setTest(data.ok ? { ok: true, text: `Reachable (${data.detail})` } : { ok: false, text: `Unreachable: ${data.detail || data.error}` });
  }

  return (
    <form onSubmit={save}>
      <SettingCard
        title="Rival / Whish Pay"
        description="Payment provider used to collect client deposits."
        enabled={form.enabled}
        onToggle={(v) => setForm({ ...form, enabled: v })}
        footer={
          <>
            <Button type="submit" loading={saving}>
              {saving ? "Saving…" : "Save changes"}
            </Button>
            <Button type="button" variant="secondary" onClick={runTest} loading={testing}>
              Test connection
            </Button>
            <div className="ml-auto flex items-center gap-4">
              <ResultPill result={msg} />
              <ResultPill result={test} />
            </div>
          </>
        }
      >
        <Field label="API key (Bearer)" htmlFor="rival-key" hint={cfg.hasKey ? "A key is saved — leave blank to keep it." : "tsk_<prefix>_<secret>"}>
          <Input
            id="rival-key"
            type="password"
            placeholder={cfg.hasKey ? "•••••••• (unchanged)" : "tsk_..."}
            value={form.apiKey}
            onChange={(e) => setForm({ ...form, apiKey: e.target.value })}
          />
        </Field>
        <Field label="Base URL" htmlFor="rival-base" hint="Include /v1">
          <Input id="rival-base" value={form.baseUrl} onChange={(e) => setForm({ ...form, baseUrl: e.target.value })} />
        </Field>
        <Field label="Create payment path" htmlFor="rival-create">
          <Input id="rival-create" value={form.createPaymentPath} onChange={(e) => setForm({ ...form, createPaymentPath: e.target.value })} />
        </Field>
        <Field label="Status path" htmlFor="rival-status" hint="Use the {id} placeholder">
          <Input id="rival-status" value={form.statusPath} onChange={(e) => setForm({ ...form, statusPath: e.target.value })} />
        </Field>
        <Field label="Health path" htmlFor="rival-health">
          <Input id="rival-health" value={form.healthPath} onChange={(e) => setForm({ ...form, healthPath: e.target.value })} />
        </Field>
      </SettingCard>
    </form>
  );
}

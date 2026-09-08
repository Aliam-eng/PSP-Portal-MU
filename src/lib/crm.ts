// Client for the external CRM. When a Rival/Whish payment is confirmed PAID we
// forward it to the CRM, which owns the MT5 credit on its side — so the portal
// needs no MT5 configuration of its own.
// Contract:
//   POST {CRM_URL}/api/rival
//     body: { login, amount, transaction_id, metadata? }
//       login          (required) MT5 login to credit
//       amount         (required)
//       transaction_id (required) unique id to correlate / dedupe
//       metadata       (optional) the entire Rival/Whish payment payload
//     2xx -> deposited

export type CrmDepositInput = {
  login: string;
  amount: number;
  transactionId: string;
  metadata?: unknown;
};

export type CrmDepositResult =
  | { ok: true; id?: string; message?: string }
  | { ok: false; message: string };

export async function crmDeposit(input: CrmDepositInput): Promise<CrmDepositResult> {
  const base = process.env.CRM_URL;
  if (!base) return { ok: false, message: "CRM_URL is not set" };
  const apiKey = process.env.CRM_API_KEY;

  try {
    const res = await fetch(`${base.replace(/\/+$/, "")}/api/rival`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(apiKey ? { "api-key": apiKey } : {}),
      },
      body: JSON.stringify({
        login: input.login,
        amount: input.amount,
        transaction_id: input.transactionId,
        ...(input.metadata !== undefined ? { metadata: input.metadata } : {}),
      }),
      cache: "no-store",
    });
    const body = await res.json().catch(() => ({} as any));
    if (!res.ok || body?.ok === false) {
      return { ok: false, message: body?.message || `CRM HTTP ${res.status}` };
    }
    return {
      ok: true,
      id: body?.id != null ? String(body.id) : undefined,
      message: body?.message,
    };
  } catch (e: any) {
    return { ok: false, message: e?.message || "CRM unreachable" };
  }
}

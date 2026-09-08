import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { TopBar } from "@/components/ui";
import { SettingsForms } from "./SettingsForms";
import { ChangePassword } from "./ChangePassword";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "TECHNICAL") redirect("/deposit");

  const rival = await prisma.providerConfig.findUnique({ where: { id: "rival" } });

  return (
    <>
      <TopBar user={session} />
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        <div>
          <h1 className="text-display-sm font-semibold text-slate-900">Settings</h1>
          <p className="mt-1.5 text-sm text-slate-500">Manage your account and payment integrations.</p>
        </div>
        <ChangePassword email={session.email} />
        <SettingsForms
          rival={{
            baseUrl: rival?.baseUrl ?? "",
            createPaymentPath: rival?.createPaymentPath ?? "",
            statusPath: rival?.statusPath ?? "",
            healthPath: rival?.healthPath ?? "",
            enabled: rival?.enabled ?? false,
            hasKey: !!rival?.apiKey,
          }}
        />
      </main>
    </>
  );
}

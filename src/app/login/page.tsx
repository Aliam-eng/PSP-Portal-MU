import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { Brand } from "@/components/Brand";
import { Card } from "@/components/primitives";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect(session.role === "TECHNICAL" ? "/admin/transactions" : "/deposit");

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm animate-fade-up">
        <div className="mb-8 flex flex-col items-center text-center">
          <Brand size={44} />
          <h1 className="mt-5 text-xl font-semibold tracking-tight text-slate-900">Sign in</h1>
          <p className="mt-1.5 text-sm text-slate-500">Access the admin dashboards.</p>
        </div>
        <Card className="p-6 sm:p-7">
          <LoginForm />
        </Card>
      </div>
    </div>
  );
}

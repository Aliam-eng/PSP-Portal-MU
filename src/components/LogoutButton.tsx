"use client";

import { useRouter } from "next/navigation";
import { Button } from "./primitives";

export function LogoutButton() {
  const router = useRouter();
  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }
  return (
    <Button variant="secondary" size="sm" onClick={signOut} type="button">
      Sign out
    </Button>
  );
}

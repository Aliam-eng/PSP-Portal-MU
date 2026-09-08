"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input } from "@/components/primitives";

export function LookupForm({ initial }: { initial: string }) {
  const router = useRouter();
  const [ref, setRef] = useState(initial);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const v = ref.trim();
    if (v) router.push(`/deposit/status?ref=${encodeURIComponent(v)}`);
  }

  return (
    <form onSubmit={submit} className="flex gap-2.5">
      <Input
        value={ref}
        onChange={(e) => setRef(e.target.value)}
        placeholder="PSP-XXXXXXXX"
        className="font-mono"
        aria-label="Payment reference"
      />
      <Button type="submit" className="shrink-0">
        Check
      </Button>
    </form>
  );
}

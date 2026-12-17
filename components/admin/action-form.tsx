"use client";

import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { Result } from "@/lib/curriculum/actions";
import type { Messages } from "@/lib/i18n";

type Props = {
  action: (previous: Result | null, form: FormData) => Promise<Result>;
  t: Messages["content"];
  resetOnSave?: boolean;
  children: ReactNode;
};

/** Submits without React's automatic form reset, so typed values survive a rejected save. */
export function ActionForm({ action, t, resetOnSave, children }: Props) {
  const [result, setResult] = useState<Result | null>(null);
  const [pending, start] = useTransition();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setResult(null);
    start(async () => {
      try {
        const next = await action(null, data);
        setResult(next);
        if (next.ok && resetOnSave) form.reset();
      } catch {
        setResult({ ok: false, error: "failed" });
      }
    });
  }
  return (
    <form onSubmit={submit} className="space-y-3">
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>{pending ? t.saving : t.save}</Button>
        <p role="status" className={result?.ok ? "text-sm text-success" : "text-sm text-error"}>
          {result && (result.ok ? t.saved : t.errors[result.error])}
        </p>
      </div>
    </form>
  );
}

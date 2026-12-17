"use client";

import { Button } from "@/components/ui/button";
import { getMessages } from "@/lib/i18n";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const t = getMessages().common;
  return (
    <main role="alert" className="mx-auto max-w-md space-y-4 px-4 py-24">
      <h1 className="text-xl font-semibold">{t.errorTitle}</h1>
      <p>{t.errorBody}</p>
      <Button onClick={reset}>{t.retry}</Button>
    </main>
  );
}

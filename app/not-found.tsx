import Link from "next/link";
import { getMessages } from "@/lib/i18n";

export default function NotFound() {
  const t = getMessages().common;
  return (
    <main className="mx-auto max-w-md space-y-4 px-4 py-24">
      <p>{t.notFound}</p>
      <Link className="text-primary underline" href="/dashboard">{t.home}</Link>
    </main>
  );
}

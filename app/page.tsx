import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getMessages } from "@/lib/i18n";

export default function Welcome() {
  const t = getMessages();
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-start justify-center gap-6 px-6">
      <p lang="ja" className="text-sm text-primary">特定日本語スキル</p>
      <h1 className="text-3xl font-semibold">{t.app.name}</h1>
      <p className="text-muted-foreground">{t.app.tagline}</p>
      <Button asChild><Link href="/sign-in">{t.welcome.cta}</Link></Button>
    </main>
  );
}

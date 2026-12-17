import { LogOut, PenLine, Settings } from "lucide-react";
import Link from "next/link";
import { BottomNav, Sidebar } from "@/components/shell/navigation";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth/actions";
import { requireOwner } from "@/lib/auth/dal";
import { getMessages } from "@/lib/i18n";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const { user, settings } = await requireOwner();
  const t = getMessages(settings.uiLocale);
  return (
    <div lang={settings.uiLocale} className="flex min-h-dvh">
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:bg-card focus:p-3">{t.common.skip}</a>
      <Sidebar labels={t.nav} />
      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between gap-2 border-b border-border bg-card px-4 py-2 md:px-8">
          <p className="truncate text-sm font-medium">{user.name || user.email}</p>
          <div className="flex items-center gap-1">
            <Button asChild variant="ghost">
              <Link href="/admin" aria-label={t.content.title}><PenLine aria-hidden className="size-4" /></Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/settings" aria-label={t.nav.settings}><Settings aria-hidden className="size-4" /></Link>
            </Button>
            <form action={signOut}>
              <Button variant="ghost"><LogOut aria-hidden className="size-4" />{t.common.signOut}</Button>
            </form>
          </div>
        </header>
        <main id="content" className="mx-auto max-w-5xl space-y-6 px-4 pt-6 pb-40 md:px-8 md:pb-12">{children}</main>
      </div>
      <BottomNav labels={t.nav} />
    </div>
  );
}

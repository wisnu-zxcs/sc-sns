import { Card, CardTitle } from "@/components/ui/card";
import { requireOwner } from "@/lib/auth/dal";
import { format, getMessages, type Messages } from "@/lib/i18n";

type Section = Exclude<keyof Messages["soon"], "heading" | "phase">;

/** Honest empty state for sections that a later phase will build. */
export async function ComingSoon({ section, phase }: { section: Section; phase: number }) {
  const { settings } = await requireOwner();
  const t = getMessages(settings.uiLocale);
  return (
    <>
      <h1 className="text-2xl font-semibold">{t.nav[section]}</h1>
      <Card>
        <CardTitle>{t.soon.heading}</CardTitle>
        <p>{t.soon[section]}</p>
        <p className="mt-2 text-sm text-muted-foreground">{format(t.soon.phase, { n: phase })}</p>
      </Card>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { requireOwner } from "@/lib/auth/dal";
import { getCurriculum } from "@/lib/curriculum/queries";
import { format, getMessages } from "@/lib/i18n";

export const metadata: Metadata = { title: "Learn" };

export default async function LearnPage() {
  const { user, settings } = await requireOwner();
  const t = getMessages(settings.uiLocale);
  const { lessons } = await getCurriculum(user.id);
  const open = lessons.filter((l) => !l.mastered && l.missing.length === 0);

  return (
    <>
      <h1 className="text-2xl font-semibold">{t.nav.learn}</h1>
      {open.length === 0 && <Card><p>{lessons.length ? t.curriculum.nothingNext : t.curriculum.empty}</p></Card>}
      {open.map((lesson) => (
        <Card key={lesson.id}>
          <CardTitle className="mb-1">{settings.uiLocale === "id" ? lesson.titleId : lesson.titleEn}</CardTitle>
          <p className="mb-4 text-sm text-muted-foreground">{format(t.curriculum.minutes, { n: lesson.estimatedMinutes })}</p>
          <Button asChild><Link href={`/learn/${lesson.slug}`}>{t.dashboard.start}</Link></Button>
        </Card>
      ))}
    </>
  );
}

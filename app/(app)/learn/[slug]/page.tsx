import { Lock } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonContent } from "@/components/lesson/lesson-content";
import { References } from "@/components/lesson/references";
import { Card, CardTitle } from "@/components/ui/card";
import { requireOwner } from "@/lib/auth/dal";
import { getCurriculum, getLessonBlocks, getLessonReferences } from "@/lib/curriculum/queries";
import { getMessages } from "@/lib/i18n";

export default async function LessonPage({ params }: PageProps<"/learn/[slug]">) {
  const { user, settings } = await requireOwner();
  const { slug } = await params;
  const lesson = (await getCurriculum(user.id)).lessons.find((l) => l.slug === slug);
  if (!lesson) notFound();

  const t = getMessages(settings.uiLocale);
  const title = (x: { titleEn: string; titleId: string }) => (settings.uiLocale === "id" ? x.titleId : x.titleEn);
  const header = (
    <>
      <Link href="/curriculum" className="text-sm text-primary underline">{t.curriculum.back}</Link>
      <h1 className="text-2xl font-semibold">{title(lesson)}</h1>
    </>
  );

  // The lock is decided here on the server; a locked lesson's content is never sent.
  if (lesson.missing.length > 0) {
    return (
      <>
        {header}
        <Card>
          <CardTitle className="flex items-center gap-2"><Lock aria-hidden className="size-4" />{t.curriculum.lockedTitle}</CardTitle>
          <p className="mb-3">{t.curriculum.lockedBody}</p>
          <ul className="list-disc pl-5">{lesson.missing.map((m) => <li key={m.id}>{title(m)}</li>)}</ul>
        </Card>
      </>
    );
  }

  const [blocks, references] = await Promise.all([getLessonBlocks(lesson.id), getLessonReferences(lesson.id)]);
  return (
    <>
      {header}
      <LessonContent
        blocks={blocks}
        options={{ locale: settings.explanationLocale, showFurigana: settings.showFurigana, showRomaji: settings.showRomaji, playLabel: t.curriculum.play }}
      />
      <References items={references} t={t.curriculum} c={t.content} />
    </>
  );
}

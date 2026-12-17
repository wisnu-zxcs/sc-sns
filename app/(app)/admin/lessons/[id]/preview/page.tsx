import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonContent } from "@/components/lesson/lesson-content";
import { References } from "@/components/lesson/references";
import { requireOwner } from "@/lib/auth/dal";
import { getLessonBlocks, getLessonReferences, loadOutline } from "@/lib/curriculum/queries";
import { getMessages } from "@/lib/i18n";

/** The author's view: shows drafts and ignores locks. Learning happens under /learn. */
export default async function PreviewLesson({ params }: PageProps<"/admin/lessons/[id]/preview">) {
  const { settings } = await requireOwner();
  const { id } = await params;
  const lesson = (await loadOutline()).lessons.find((l) => l.id === id);
  if (!lesson) notFound();
  const t = getMessages(settings.uiLocale);
  const [blocks, references] = await Promise.all([getLessonBlocks(id), getLessonReferences(id)]);
  return (
    <>
      <Link href={`/admin/lessons/${id}`} className="text-sm text-primary underline">{t.content.edit}</Link>
      <h1 className="text-2xl font-semibold">{t.content.preview}: {settings.uiLocale === "id" ? lesson.titleId : lesson.titleEn}</h1>
      <LessonContent
        blocks={blocks}
        options={{ locale: settings.explanationLocale, showFurigana: settings.showFurigana, showRomaji: settings.showRomaji, playLabel: t.curriculum.play }}
      />
      <References items={references} t={t.curriculum} c={t.content} />
    </>
  );
}

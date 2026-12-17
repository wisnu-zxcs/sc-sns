import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonEditor } from "@/components/admin/lesson-editor";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getDb } from "@/db";
import { learningReferences, lessonReferences, lessonTracks } from "@/db/schema";
import { requireOwner } from "@/lib/auth/dal";
import { getLessonBlocks, loadOutline } from "@/lib/curriculum/queries";
import { getMessages } from "@/lib/i18n";

/** `/admin/lessons/new?module=…` creates; any other id edits. */
export default async function EditLesson({ params, searchParams }: PageProps<"/admin/lessons/[id]">) {
  const { settings } = await requireOwner();
  const { id } = await params;
  const isNew = id === "new";
  const outline = await loadOutline();
  const lesson = outline.lessons.find((l) => l.id === id);
  if (!isNew && !lesson) notFound();

  const locale = settings.uiLocale;
  const messages = getMessages(locale);
  const t = messages.content;
  const title = (x: { titleEn: string; titleId: string }) => (locale === "id" ? x.titleId : x.titleEn);

  if (outline.modules.length === 0) {
    return <Card><Link className="text-primary underline" href="/admin">{t.newModule}</Link></Card>;
  }

  const db = getDb();
  const [references, linked, tracks, blocks] = await Promise.all([
    db.select().from(learningReferences).orderBy(asc(learningReferences.title)),
    lesson ? db.select().from(lessonReferences).where(eq(lessonReferences.lessonId, id)) : [],
    lesson ? db.select().from(lessonTracks).where(eq(lessonTracks.lessonId, id)) : [],
    lesson ? getLessonBlocks(id) : [],
  ]);
  const requested = (await searchParams).module;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin" className="text-sm text-primary underline">{t.title}</Link>
        {lesson && <Button asChild variant="outline"><Link href={`/admin/lessons/${id}/preview`}>{t.preview}</Link></Button>}
      </div>
      <h1 className="text-2xl font-semibold">{lesson ? title(lesson) : t.newLesson}</h1>
      <LessonEditor
        key={id}
        id={lesson ? id : null}
        t={t}
        trackLabels={messages.tracks}
        modules={outline.modules.map((m) => ({ id: m.id, label: title(m) }))}
        lessons={outline.lessons.filter((l) => l.id !== id).map((l) => ({ id: l.id, label: title(l) }))}
        references={references.map((r) => ({ id: r.id, label: r.title }))}
        defaults={{
          moduleId: lesson?.moduleId ?? (outline.modules.find((m) => m.id === requested) ?? outline.modules[0]).id,
          titleEn: lesson?.titleEn ?? "",
          titleId: lesson?.titleId ?? "",
          position: lesson?.position ?? 0,
          status: lesson?.status ?? "draft",
          estimatedMinutes: lesson?.estimatedMinutes ?? 30,
          tracks: tracks.map((x) => x.track),
          prerequisiteIds: outline.lessonPrerequisites.filter((e) => e.id === id).map((e) => e.prerequisiteId),
          referenceIds: linked.map((x) => x.referenceId),
          blocks,
        }}
      />
      <p className="text-xs text-muted-foreground">{t.references}: <Link className="underline" href="/admin/references">{t.newReference}</Link></p>
    </>
  );
}

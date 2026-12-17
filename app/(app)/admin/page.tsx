import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/admin/action-form";
import { CourseFields, ModuleFields } from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireOwner } from "@/lib/auth/dal";
import { saveCourseAction, saveModuleAction } from "@/lib/curriculum/actions";
import { loadOutline } from "@/lib/curriculum/queries";
import { getMessages } from "@/lib/i18n";

export const metadata: Metadata = { title: "Content" };

export default async function ContentPage() {
  const { settings } = await requireOwner();
  const locale = settings.uiLocale;
  const t = getMessages(locale).content;
  const title = (x: { titleEn: string; titleId: string }) => (locale === "id" ? x.titleId : x.titleEn);
  const { courses, modules, lessons } = await loadOutline();
  const summary = "cursor-pointer py-3 text-sm font-medium text-primary";

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{t.title}</h1>
        <Button asChild variant="outline"><Link href="/admin/references">{t.references}</Link></Button>
      </div>
      {courses.map((course) => (
        <Card key={course.id} className="space-y-3">
          <div className="flex items-center gap-3">
            <h2 className="flex-1 text-lg font-semibold">{title(course)}</h2>
            <span className="text-sm text-muted-foreground">{t.statuses[course.status]}</span>
            <Link className="text-sm text-primary underline" href={`/admin/courses/${course.id}`}>{t.edit}</Link>
          </div>
          {modules.filter((m) => m.courseId === course.id).map((module) => (
            <div key={module.id} className="rounded-md border border-border p-3">
              <div className="flex items-center gap-3">
                <h3 className="flex-1 font-semibold">{title(module)}</h3>
                <span className="text-sm text-muted-foreground">{t.statuses[module.status]}</span>
                <Link className="text-sm text-primary underline" href={`/admin/modules/${module.id}`}>{t.edit}</Link>
              </div>
              <ul className="my-2 divide-y divide-border">
                {lessons.filter((l) => l.moduleId === module.id).map((lesson) => (
                  <li key={lesson.id}>
                    <Link href={`/admin/lessons/${lesson.id}`} className="flex min-h-11 items-center justify-between gap-3 hover:bg-muted">
                      <span>{title(lesson)}</span>
                      <span className="text-sm text-muted-foreground">{t.statuses[lesson.status]}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Button asChild variant="outline"><Link href={`/admin/lessons/new?module=${module.id}`}>{t.newLesson}</Link></Button>
            </div>
          ))}
        </Card>
      ))}
      <Card className="py-2">
        <details>
          <summary className={summary}>{t.newCourse}</summary>
          <ActionForm action={saveCourseAction.bind(null, null)} t={t} resetOnSave><CourseFields t={t} /></ActionForm>
        </details>
        {courses.length > 0 && (
          <details>
            <summary className={summary}>{t.newModule}</summary>
            <ActionForm action={saveModuleAction.bind(null, null)} t={t} resetOnSave>
              <ModuleFields t={t} courses={courses} others={modules} selected={[]} locale={locale} />
            </ActionForm>
          </details>
        )}
      </Card>
    </>
  );
}

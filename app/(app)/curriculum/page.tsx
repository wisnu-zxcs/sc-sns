import { CircleCheck, Lock, Play } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireOwner } from "@/lib/auth/dal";
import { getCurriculum } from "@/lib/curriculum/queries";
import { format, getMessages } from "@/lib/i18n";

export const metadata: Metadata = { title: "Curriculum" };

export default async function CurriculumPage() {
  const { user, settings } = await requireOwner();
  const t = getMessages(settings.uiLocale);
  const c = t.curriculum;
  const title = (x: { titleEn: string; titleId: string }) => (settings.uiLocale === "id" ? x.titleId : x.titleEn);
  const { tree } = await getCurriculum(user.id);

  return (
    <>
      <h1 className="text-2xl font-semibold">{t.nav.curriculum}</h1>
      {tree.length === 0 && (
        <Card className="space-y-4">
          <p>{c.empty}</p>
          <Button asChild variant="outline"><Link href="/admin">{c.openContent}</Link></Button>
        </Card>
      )}
      {tree.map((course) => (
        <section key={course.id} className="space-y-4">
          <h2 className="text-lg font-semibold">{title(course)}</h2>
          {course.modules.map((module) => (
            <Card key={module.id} className="p-0">
              <h3 className="border-b border-border px-4 py-3 font-semibold">{title(module)}</h3>
              <ul className="divide-y divide-border">
                {module.lessons.map((lesson) => {
                  const locked = lesson.missing.length > 0;
                  const Icon = lesson.mastered ? CircleCheck : locked ? Lock : Play;
                  return (
                    <li key={lesson.id}>
                      <Link href={`/learn/${lesson.slug}`} className="flex min-h-14 items-center gap-3 px-4 py-2 hover:bg-muted">
                        <Icon aria-hidden className={lesson.mastered ? "size-4 text-success" : "size-4"} />
                        <span className="flex-1">
                          <span className={locked ? "text-muted-foreground" : "font-medium"}>{title(lesson)}</span>
                          {locked && <span className="block text-sm text-muted-foreground">{c.requires}: {lesson.missing.map(title).join(", ")}</span>}
                        </span>
                        <span className="text-right text-sm text-muted-foreground">
                          {lesson.mastered ? c.mastered : locked ? c.locked : c.open}
                          <span className="block">{format(c.minutes, { n: lesson.estimatedMinutes })}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </Card>
          ))}
        </section>
      ))}
    </>
  );
}

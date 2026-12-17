import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/admin/action-form";
import { CourseFields } from "@/components/admin/fields";
import { Card } from "@/components/ui/card";
import { requireOwner } from "@/lib/auth/dal";
import { saveCourseAction } from "@/lib/curriculum/actions";
import { loadOutline } from "@/lib/curriculum/queries";
import { getMessages } from "@/lib/i18n";

export default async function EditCourse({ params }: PageProps<"/admin/courses/[id]">) {
  const { settings } = await requireOwner();
  const { id } = await params;
  const course = (await loadOutline()).courses.find((c) => c.id === id);
  if (!course) notFound();
  const t = getMessages(settings.uiLocale).content;
  return (
    <>
      <Link href="/admin" className="text-sm text-primary underline">{t.title}</Link>
      <h1 className="text-2xl font-semibold">{settings.uiLocale === "id" ? course.titleId : course.titleEn}</h1>
      <Card><ActionForm action={saveCourseAction.bind(null, id)} t={t}><CourseFields t={t} course={course} /></ActionForm></Card>
    </>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/admin/action-form";
import { ModuleFields } from "@/components/admin/fields";
import { Card } from "@/components/ui/card";
import { requireOwner } from "@/lib/auth/dal";
import { saveModuleAction } from "@/lib/curriculum/actions";
import { loadOutline } from "@/lib/curriculum/queries";
import { getMessages } from "@/lib/i18n";

export default async function EditModule({ params }: PageProps<"/admin/modules/[id]">) {
  const { settings } = await requireOwner();
  const { id } = await params;
  const outline = await loadOutline();
  const found = outline.modules.find((m) => m.id === id);
  if (!found) notFound();
  const t = getMessages(settings.uiLocale).content;
  return (
    <>
      <Link href="/admin" className="text-sm text-primary underline">{t.title}</Link>
      <h1 className="text-2xl font-semibold">{settings.uiLocale === "id" ? found.titleId : found.titleEn}</h1>
      <Card>
        <ActionForm action={saveModuleAction.bind(null, id)} t={t}>
          <ModuleFields
            t={t}
            module={found}
            courses={outline.courses}
            others={outline.modules.filter((m) => m.id !== id)}
            selected={outline.modulePrerequisites.filter((e) => e.id === id).map((e) => e.prerequisiteId)}
            locale={settings.uiLocale}
          />
        </ActionForm>
      </Card>
    </>
  );
}

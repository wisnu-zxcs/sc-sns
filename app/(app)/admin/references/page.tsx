import { asc } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/admin/action-form";
import { ReferenceFields } from "@/components/admin/fields";
import { Card } from "@/components/ui/card";
import { getDb } from "@/db";
import { learningReferences } from "@/db/schema";
import { requireOwner } from "@/lib/auth/dal";
import { saveReferenceAction } from "@/lib/curriculum/actions";
import { getMessages } from "@/lib/i18n";

export const metadata: Metadata = { title: "References" };

export default async function ReferencesPage() {
  const { settings } = await requireOwner();
  const t = getMessages(settings.uiLocale);
  const c = t.content;
  const items = await getDb().select().from(learningReferences).orderBy(asc(learningReferences.title));
  return (
    <>
      <Link href="/admin" className="text-sm text-primary underline">{c.title}</Link>
      <h1 className="text-2xl font-semibold">{c.references}</h1>
      {items.map((r) => (
        <Card key={r.id} className="py-2">
          <details>
            <summary className="cursor-pointer py-3 text-sm font-medium">
              {r.title} <span className="text-muted-foreground">({r.verification === "verified" ? t.curriculum.verified : t.curriculum.unverified})</span>
            </summary>
            <ActionForm action={saveReferenceAction.bind(null, r.id)} t={c}><ReferenceFields t={c} reference={r} /></ActionForm>
          </details>
        </Card>
      ))}
      <Card className="py-2">
        <details>
          <summary className="cursor-pointer py-3 text-sm font-medium text-primary">{c.newReference}</summary>
          <ActionForm action={saveReferenceAction.bind(null, null)} t={c} resetOnSave><ReferenceFields t={c} /></ActionForm>
        </details>
      </Card>
    </>
  );
}

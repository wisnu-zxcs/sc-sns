import type { ReactNode } from "react";
import { Input, Select, Textarea } from "@/components/ui/input";
import type { courses, learningReferences, modules } from "@/db/schema";
import { SOURCE_TYPES, STAGES, STATUSES } from "@/lib/curriculum/schema";
import type { Messages } from "@/lib/i18n";

type T = Messages["content"];

export function Label({ text, children }: { text: string; children: ReactNode }) {
  return (
    <label className="block space-y-1 text-sm font-medium">
      <span>{text}</span>
      {children}
    </label>
  );
}

const Grid = ({ children }: { children: ReactNode }) => <div className="grid gap-3 sm:grid-cols-2">{children}</div>;

const StatusSelect = ({ t, value }: { t: T; value?: string }) => (
  <Label text={t.status}>
    <Select name="status" defaultValue={value ?? "draft"}>
      {STATUSES.map((s) => <option key={s} value={s}>{t.statuses[s]}</option>)}
    </Select>
  </Label>
);

const Titles = ({ t, row }: { t: T; row?: { titleEn: string; titleId: string; position: number } }) => (
  <>
    <Label text={t.titleEn}><Input name="titleEn" required maxLength={200} defaultValue={row?.titleEn} /></Label>
    <Label text={t.titleId}><Input name="titleId" required maxLength={200} defaultValue={row?.titleId} /></Label>
    <Label text={t.position}><Input name="position" type="number" min={0} defaultValue={row?.position ?? 0} /></Label>
  </>
);

export function CourseFields({ t, course }: { t: T; course?: typeof courses.$inferSelect }) {
  return (
    <Grid>
      <Titles t={t} row={course} />
      <Label text={t.stage}>
        <Select name="stage" defaultValue={course?.stage ?? "foundation"}>
          {STAGES.map((s) => <option key={s} value={s}>{t.stages[s]}</option>)}
        </Select>
      </Label>
      <Label text={t.descriptionEn}><Textarea name="descriptionEn" defaultValue={course?.descriptionEn} /></Label>
      <Label text={t.descriptionId}><Textarea name="descriptionId" defaultValue={course?.descriptionId} /></Label>
      <StatusSelect t={t} value={course?.status} />
    </Grid>
  );
}

export function ModuleFields({ t, module, courses, others, selected, locale }: {
  t: T;
  module?: typeof modules.$inferSelect;
  courses: { id: string; titleEn: string; titleId: string }[];
  others: { id: string; titleEn: string; titleId: string }[];
  selected: string[];
  locale: "en" | "id";
}) {
  const title = (x: { titleEn: string; titleId: string }) => (locale === "id" ? x.titleId : x.titleEn);
  return (
    <>
      <Grid>
        <Label text={t.course}>
          <Select name="courseId" defaultValue={module?.courseId}>
            {courses.map((c) => <option key={c.id} value={c.id}>{title(c)}</option>)}
          </Select>
        </Label>
        <Titles t={t} row={module} />
        <StatusSelect t={t} value={module?.status} />
      </Grid>
      <fieldset>
        <legend className="text-sm font-medium">{t.prerequisites}</legend>
        {others.length === 0 && <p className="text-sm text-muted-foreground">{t.none}</p>}
        {others.map((m) => (
          <label key={m.id} className="flex min-h-11 items-center gap-3 text-sm">
            <input type="checkbox" className="size-5" name="prerequisiteIds" value={m.id} defaultChecked={selected.includes(m.id)} />
            {title(m)}
          </label>
        ))}
      </fieldset>
    </>
  );
}

export function ReferenceFields({ t, reference: r }: { t: T; reference?: typeof learningReferences.$inferSelect }) {
  const text = ["author", "publisher", "isbn", "edition", "chapter", "page", "videoTimestamp"] as const;
  return (
    <Grid>
      <Label text={t.reference.title}><Input name="title" required maxLength={200} defaultValue={r?.title} /></Label>
      <Label text={t.reference.sourceType}>
        <Select name="sourceType" defaultValue={r?.sourceType ?? "website"}>
          {SOURCE_TYPES.map((s) => <option key={s} value={s}>{t.sourceTypes[s]}</option>)}
        </Select>
      </Label>
      <Label text={t.reference.url}><Input name="url" type="url" defaultValue={r?.url ?? ""} /></Label>
      {text.map((name) => (
        <Label key={name} text={t.reference[name]}><Input name={name} defaultValue={r?.[name] ?? ""} /></Label>
      ))}
      <Label text={t.reference.accessedOn}><Input name="accessedOn" type="date" defaultValue={r?.accessedOn ?? ""} /></Label>
      <Label text={t.reference.verification}>
        <Select name="verification" defaultValue={r?.verification ?? "unverified"}>
          <option value="unverified">{t.unverifiedOption}</option>
          <option value="verified">{t.verifiedOption}</option>
        </Select>
      </Label>
      <Label text={t.reference.notes}><Textarea name="notes" defaultValue={r?.notes ?? ""} /></Label>
    </Grid>
  );
}

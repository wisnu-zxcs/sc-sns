"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useFieldArray, useForm, useWatch, type Control, type FieldPath, type UseFormRegister } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { TRACKS } from "@/lib/config/policy";
import { deleteLessonAction, saveLessonAction, type Result } from "@/lib/curriculum/actions";
import { BLOCK_TYPES, emptyBlock, type BlockType } from "@/lib/curriculum/blocks";
import { lessonSchema, STATUSES, type LessonInput } from "@/lib/curriculum/schema";
import type { Messages } from "@/lib/i18n";
import { Label } from "./fields";

type Option = { id: string; label: string };
type Props = {
  id: string | null;
  defaults: LessonInput;
  modules: Option[];
  lessons: Option[];
  references: Option[];
  t: Messages["content"];
  trackLabels: Messages["tracks"];
};
type Shared = { index: number; register: UseFormRegister<LessonInput>; control: Control<LessonInput>; t: Messages["content"] };
type FieldName = keyof Messages["content"]["fields"];

const LONG: FieldName[] = ["textEn", "textId"];
const JAPANESE: FieldName[] = ["japanese", "kana", "reading"];
const SINGLE: Record<BlockType, FieldName[]> = {
  explanation: ["textEn", "textId"],
  note: ["textEn", "textId"],
  kana: [],
  example: ["japanese", "romaji", "translationEn", "translationId"],
  vocabulary: [],
  image: ["url", "altEn", "altId"],
  audio: ["url", "labelEn", "labelId"],
};

function BlockField({ name, path, register, t }: { name: FieldName; path: string; register: Shared["register"]; t: Shared["t"] }) {
  const props = { ...register(path as FieldPath<LessonInput>), lang: JAPANESE.includes(name) ? "ja" : undefined };
  return (
    <Label text={t.fields[name]}>
      {LONG.includes(name) ? <Textarea rows={5} {...props} /> : <Input {...props} />}
    </Label>
  );
}

function Rows({ index, register, control, t, type }: Shared & { type: "kana" | "vocabulary" }) {
  const { fields, append, remove } = useFieldArray({ control, name: `blocks.${index}.items` });
  const names: FieldName[] = type === "kana" ? ["kana", "romaji", "noteEn", "noteId"] : ["japanese", "reading", "meaningEn", "meaningId"];
  const empty = (emptyBlock(type) as Extract<ReturnType<typeof emptyBlock>, { type: "kana" | "vocabulary" }>).items[0];
  return (
    <div className="space-y-3">
      {fields.map((row, i) => (
        <div key={row.id} className="grid items-end gap-2 border-b border-border pb-3 sm:grid-cols-[1fr_1fr_1fr_1fr_auto]">
          {names.map((name) => <BlockField key={name} name={name} path={`blocks.${index}.items.${i}.${name}`} register={register} t={t} />)}
          <Button type="button" variant="ghost" aria-label={t.removeRow} onClick={() => remove(i)}><Trash2 aria-hidden className="size-4" /></Button>
        </div>
      ))}
      <Button type="button" variant="outline" onClick={() => append(empty)}><Plus aria-hidden className="size-4" />{t.addRow}</Button>
    </div>
  );
}

export function LessonEditor({ id, defaults, modules, lessons, references, t, trackLabels }: Props) {
  const router = useRouter();
  const [result, setResult] = useState<Result | { ok: false; error: "invalid" }>();
  const [newType, setNewType] = useState<BlockType>("explanation");
  const { register, control, handleSubmit, formState: { isSubmitting } } = useForm<LessonInput>({
    resolver: zodResolver(lessonSchema) as never,
    defaultValues: defaults,
  });
  const { fields, append, remove, move } = useFieldArray({ control, name: "blocks" });
  const blocks = useWatch({ control, name: "blocks" });

  const submit = handleSubmit(
    async (values) => {
      setResult(undefined);
      try {
        const saved = await saveLessonAction(id, values);
        setResult(saved);
        if (saved.ok && !id) router.replace(`/admin/lessons/${saved.id}`);
      } catch {
        setResult({ ok: false, error: "failed" });
      }
    },
    () => setResult({ ok: false, error: "invalid" }),
  );

  const checks = (name: "tracks" | "prerequisiteIds" | "referenceIds", legend: string, options: Option[]) => (
    <fieldset>
      <legend className="text-sm font-semibold">{legend}</legend>
      {options.length === 0 && <p className="text-sm text-muted-foreground">{t.none}</p>}
      {options.map((o) => (
        <label key={o.id} className="flex min-h-11 items-center gap-3 text-sm">
          <input type="checkbox" className="size-5" value={o.id} {...register(name)} />
          {o.label}
        </label>
      ))}
    </fieldset>
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Card className="grid gap-3 sm:grid-cols-2">
        <Label text={t.module}>
          <Select {...register("moduleId")}>{modules.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}</Select>
        </Label>
        <Label text={t.status}>
          <Select {...register("status")}>{STATUSES.map((s) => <option key={s} value={s}>{t.statuses[s]}</option>)}</Select>
        </Label>
        <Label text={t.titleEn}><Input {...register("titleEn")} /></Label>
        <Label text={t.titleId}><Input {...register("titleId")} /></Label>
        <Label text={t.position}><Input type="number" min={0} {...register("position")} /></Label>
        <Label text={t.estimatedMinutes}><Input type="number" min={1} {...register("estimatedMinutes")} /></Label>
      </Card>

      <Card>
        <CardTitle>{t.blocks}</CardTitle>
        <p className="mb-4 text-sm text-muted-foreground">{t.furiganaHint}</p>
        <ol className="space-y-4">
          {fields.map((field, index) => {
            const type = blocks[index]?.type ?? field.type;
            return (
              <li key={field.id} className="space-y-3 rounded-md border border-border p-3">
                <div className="flex items-center gap-1">
                  <h3 className="flex-1 text-sm font-semibold">{index + 1}. {t.blockTypes[type]}</h3>
                  <Button type="button" variant="ghost" disabled={index === 0} aria-label={t.moveUp} onClick={() => move(index, index - 1)}><ArrowUp aria-hidden className="size-4" /></Button>
                  <Button type="button" variant="ghost" disabled={index === fields.length - 1} aria-label={t.moveDown} onClick={() => move(index, index + 1)}><ArrowDown aria-hidden className="size-4" /></Button>
                  <Button type="button" variant="ghost" aria-label={t.removeBlock} onClick={() => remove(index)}><Trash2 aria-hidden className="size-4" /></Button>
                </div>
                {SINGLE[type].map((name) => <BlockField key={name} name={name} path={`blocks.${index}.${name}`} register={register} t={t} />)}
                {(type === "kana" || type === "vocabulary") && <Rows type={type} index={index} register={register} control={control} t={t} />}
              </li>
            );
          })}
        </ol>
        <div className="mt-4 flex flex-wrap gap-2">
          <Select aria-label={t.addBlock} className="w-auto" value={newType} onChange={(e) => setNewType(e.target.value as BlockType)}>
            {BLOCK_TYPES.map((type) => <option key={type} value={type}>{t.blockTypes[type]}</option>)}
          </Select>
          <Button type="button" variant="outline" onClick={() => append(emptyBlock(newType))}><Plus aria-hidden className="size-4" />{t.addBlock}</Button>
        </div>
      </Card>

      <Card className="space-y-4">
        {checks("tracks", t.tracks, TRACKS.map((track) => ({ id: track, label: trackLabels[track] })))}
        {checks("prerequisiteIds", t.prerequisites, lessons)}
        {checks("referenceIds", t.references, references)}
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={isSubmitting}>{isSubmitting ? t.saving : t.save}</Button>
        {id && (
          <Button
            type="button"
            variant="outline"
            onClick={async () => {
              if (window.confirm(t.confirmDelete)) setResult(await deleteLessonAction(id));
            }}
          >
            {t.delete}
          </Button>
        )}
        <p role="status" className={result?.ok ? "text-sm text-success" : "text-sm text-error"}>
          {result && (result.ok ? t.saved : t.errors[result.error])}
        </p>
      </div>
    </form>
  );
}

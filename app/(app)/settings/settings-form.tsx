"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import type { Messages } from "@/lib/i18n";
import { updateSettings } from "@/lib/settings/actions";
import { settingsSchema, type SettingsValues } from "@/lib/settings/schema";

type Props = { labels: Messages["settings"]; trackLabels: Messages["tracks"]; defaults: SettingsValues };

function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block space-y-1 text-sm font-medium">
      <span>{label}</span>
      {children}
      {hint && <span className="block font-normal text-muted-foreground">{hint}</span>}
      {error && <span role="alert" className="block text-error">{error}</span>}
    </label>
  );
}

export function SettingsForm({ labels: t, trackLabels, defaults }: Props) {
  const [result, setResult] = useState<"saved" | "invalid" | "failed">();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<SettingsValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: defaults,
  });
  const submit = handleSubmit(
    async (values) => {
      setResult(undefined);
      try {
        setResult(await updateSettings(values));
      } catch {
        setResult("failed");
      }
    },
    () => setResult("invalid"),
  );
  const rangeError = (name: "minMasteryScore" | "dailyMinMinutes" | "dailyMaxMinutes") =>
    errors[name] && (errors[name]?.message === "order" ? t.order : t.range);
  const number = (name: "minMasteryScore" | "dailyMinMinutes" | "dailyMaxMinutes") => ({
    type: "number", inputMode: "numeric" as const, "aria-invalid": Boolean(errors[name]), ...register(name, { valueAsNumber: true }),
  });
  const checkbox = "flex min-h-11 items-center gap-3 text-sm font-medium";

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Card>
        <CardTitle>{t.language}</CardTitle>
        <div className="grid gap-4 sm:grid-cols-2">
          {(["uiLocale", "explanationLocale"] as const).map((name) => (
            <Field key={name} label={t[name]}>
              <Select {...register(name)}>
                <option value="en">English</option>
                <option value="id">Bahasa Indonesia</option>
              </Select>
            </Field>
          ))}
          <label className={checkbox}><input type="checkbox" className="size-5" {...register("showFurigana")} />{t.furigana}</label>
          <label className={checkbox}><input type="checkbox" className="size-5" {...register("showRomaji")} />{t.romaji}</label>
        </div>
      </Card>
      <Card>
        <CardTitle>{t.study}</CardTitle>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t.dailyMin} error={rangeError("dailyMinMinutes")}><Input {...number("dailyMinMinutes")} /></Field>
          <Field label={t.dailyMax} error={rangeError("dailyMaxMinutes")}><Input {...number("dailyMaxMinutes")} /></Field>
          <Field label={t.minScore} hint={t.minScoreHint} error={rangeError("minMasteryScore")}><Input {...number("minMasteryScore")} /></Field>
          <Field label={t.timezone} error={errors.timezone && t.range}><Input aria-invalid={Boolean(errors.timezone)} {...register("timezone")} /></Field>
        </div>
      </Card>
      <Card>
        <CardTitle>{t.goals}</CardTitle>
        <ul className="space-y-4">
          {defaults.goals.map((goal, i) => (
            <li key={goal.track} className="grid items-end gap-2 sm:grid-cols-2">
              <label className={checkbox}><input type="checkbox" className="size-5" {...register(`goals.${i}.active`)} />{trackLabels[goal.track]}</label>
              <Field label={t.targetDate}><Input type="date" {...register(`goals.${i}.targetDate`)} /></Field>
            </li>
          ))}
        </ul>
      </Card>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={isSubmitting}>{isSubmitting ? t.saving : t.save}</Button>
        <p role="status" className={result === "saved" ? "text-sm font-medium text-success" : "text-sm font-medium text-error"}>
          {result && { saved: t.saved, invalid: t.invalid, failed: t.failed }[result]}
        </p>
      </div>
    </form>
  );
}

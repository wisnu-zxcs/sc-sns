"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireOwner } from "@/lib/auth/dal";
import * as admin from "./admin";
import { courseSchema, lessonSchema, moduleSchema, referenceSchema } from "./schema";

export type Result = { ok: true; id?: string } | { ok: false; error: admin.Problem | "invalid" | "failed" };

const idSchema = z.uuid().nullable();

/** Every action is a public endpoint: check the owner first, then validate. */
async function run<T>(schema: z.ZodType<T>, input: unknown, work: (value: T) => Promise<string | void>): Promise<Result> {
  await requireOwner();
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  try {
    const id = await work(parsed.data);
    revalidatePath("/", "layout");
    return { ok: true, id: id || undefined };
  } catch (error) {
    if (error instanceof admin.ContentError) return { ok: false, error: error.problem };
    console.error("Saving content failed", error);
    return { ok: false, error: "failed" };
  }
}

const fields = (form: FormData) => ({
  ...Object.fromEntries(form),
  prerequisiteIds: form.getAll("prerequisiteIds"),
});

export async function saveCourseAction(id: string | null, _previous: Result | null, form: FormData) {
  return run(courseSchema, fields(form), (v) => admin.saveCourse(idSchema.parse(id), v));
}
export async function saveModuleAction(id: string | null, _previous: Result | null, form: FormData) {
  return run(moduleSchema, fields(form), (v) => admin.saveModule(idSchema.parse(id), v));
}
export async function saveReferenceAction(id: string | null, _previous: Result | null, form: FormData) {
  return run(referenceSchema, Object.fromEntries(form), (v) => admin.saveReference(idSchema.parse(id), v));
}
export async function saveLessonAction(id: string | null, input: unknown) {
  return run(lessonSchema, input, (v) => admin.saveLesson(idSchema.parse(id), v));
}
export async function deleteLessonAction(id: string) {
  const result = await run(z.uuid(), id, (v) => admin.deleteLesson(v));
  if (result.ok) redirect("/admin");
  return result;
}

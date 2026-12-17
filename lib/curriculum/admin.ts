import "server-only";
import { and, count, eq, ne } from "drizzle-orm";
import type { z } from "zod";
import { getDb } from "@/db";
import {
  assessmentAttempts, courses, learningContent, learningReferences, lessonPrerequisites, lessonReferences,
  lessons, lessonTracks, masteryRecords, modulePrerequisites, modules,
} from "@/db/schema";
import { isBlockComplete } from "./blocks";
import { loadOutline, toGraph, type Outline } from "./queries";
import { createsCycle } from "./rules";
import type { courseSchema, LessonInput, moduleSchema, referenceSchema } from "./schema";

export type Problem = "cycle" | "no_blocks" | "incomplete_blocks" | "unpublished_prerequisite" | "in_use" | "missing";
export class ContentError extends Error {
  constructor(public problem: Problem) {
    super(problem);
  }
}

const slugify = (title: string) =>
  `${title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "item"}-${crypto.randomUUID().slice(0, 6)}`;

function assertNoCycle(outline: Outline) {
  if (createsCycle(toGraph(outline))) throw new ContentError("cycle");
}

export async function saveCourse(id: string | null, values: z.infer<typeof courseSchema>) {
  const db = getDb();
  if (id) {
    await db.update(courses).set(values).where(eq(courses.id, id));
    return id;
  }
  const [row] = await db.insert(courses).values({ ...values, slug: slugify(values.titleEn) }).returning();
  return row.id;
}

export async function saveModule(id: string | null, { prerequisiteIds, ...values }: z.infer<typeof moduleSchema>) {
  const moduleId = id ?? crypto.randomUUID();
  const outline = await loadOutline();
  outline.modulePrerequisites = [
    ...outline.modulePrerequisites.filter((e) => e.id !== moduleId),
    ...prerequisiteIds.map((prerequisiteId) => ({ id: moduleId, prerequisiteId })),
  ];
  assertNoCycle(outline);
  await getDb().transaction(async (tx) => {
    if (id) await tx.update(modules).set(values).where(eq(modules.id, id));
    else await tx.insert(modules).values({ ...values, id: moduleId, slug: slugify(values.titleEn) });
    await tx.delete(modulePrerequisites).where(eq(modulePrerequisites.moduleId, moduleId));
    if (prerequisiteIds.length) {
      await tx.insert(modulePrerequisites).values(prerequisiteIds.map((prerequisiteId) => ({ moduleId, prerequisiteId })));
    }
  });
  return moduleId;
}

export async function saveLesson(id: string | null, input: LessonInput) {
  const { tracks, prerequisiteIds, referenceIds, blocks, ...values } = input;
  const lessonId = id ?? crypto.randomUUID();
  const outline = await loadOutline();

  if (values.status === "published") {
    if (blocks.length === 0) throw new ContentError("no_blocks");
    if (!blocks.every(isBlockComplete)) throw new ContentError("incomplete_blocks");
    const unpublished = prerequisiteIds.some((p) => outline.lessons.find((l) => l.id === p)?.status !== "published");
    if (unpublished) throw new ContentError("unpublished_prerequisite");
  }
  outline.lessons = [...outline.lessons.filter((l) => l.id !== lessonId), { ...values, id: lessonId, slug: "", updatedAt: new Date() }];
  outline.lessonPrerequisites = [
    ...outline.lessonPrerequisites.filter((e) => e.id !== lessonId),
    ...prerequisiteIds.map((prerequisiteId) => ({ id: lessonId, prerequisiteId })),
  ];
  assertNoCycle(outline);

  await getDb().transaction(async (tx) => {
    if (id) await tx.update(lessons).set(values).where(eq(lessons.id, id));
    else await tx.insert(lessons).values({ ...values, id: lessonId, slug: slugify(values.titleEn) });

    await tx.delete(lessonTracks).where(eq(lessonTracks.lessonId, lessonId));
    await tx.delete(lessonPrerequisites).where(eq(lessonPrerequisites.lessonId, lessonId));
    await tx.delete(lessonReferences).where(eq(lessonReferences.lessonId, lessonId));
    await tx.delete(learningContent).where(eq(learningContent.lessonId, lessonId));

    if (tracks.length) await tx.insert(lessonTracks).values([...new Set(tracks)].map((track) => ({ lessonId, track })));
    if (prerequisiteIds.length) {
      await tx.insert(lessonPrerequisites).values([...new Set(prerequisiteIds)].map((prerequisiteId) => ({ lessonId, prerequisiteId })));
    }
    if (referenceIds.length) {
      await tx.insert(lessonReferences).values([...new Set(referenceIds)].map((referenceId) => ({ lessonId, referenceId })));
    }
    if (blocks.length) {
      await tx.insert(learningContent).values(blocks.map(({ type, ...body }, position) => ({ lessonId, kind: type, body, position })));
    }
  });
  return lessonId;
}

/** Only unused drafts can be removed, so history and locks are never silently lost. */
export async function deleteLesson(id: string) {
  const db = getDb();
  const [[dependents], [attempts], [records]] = await Promise.all([
    db.select({ n: count() }).from(lessonPrerequisites).where(eq(lessonPrerequisites.prerequisiteId, id)),
    db.select({ n: count() }).from(assessmentAttempts).where(eq(assessmentAttempts.lessonId, id)),
    db.select({ n: count() }).from(masteryRecords).where(eq(masteryRecords.lessonId, id)),
  ]);
  if (dependents.n || attempts.n || records.n) throw new ContentError("in_use");
  const removed = await db.delete(lessons).where(and(eq(lessons.id, id), ne(lessons.status, "published"))).returning();
  if (!removed.length) throw new ContentError("in_use");
}

export async function saveReference(id: string | null, values: z.infer<typeof referenceSchema>) {
  const db = getDb();
  if (id) await db.update(learningReferences).set(values).where(eq(learningReferences.id, id));
  else await db.insert(learningReferences).values(values);
}

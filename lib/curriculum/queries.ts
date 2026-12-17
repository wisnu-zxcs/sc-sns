import "server-only";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import {
  courses, learningContent, learningReferences, lessonPrerequisites, lessonReferences, lessons,
  masteryRecords, modulePrerequisites, modules,
} from "@/db/schema";
import { blockSchema, type Block } from "./blocks";
import { lockState, type Graph } from "./rules";

export async function loadOutline() {
  const db = getDb();
  const [courseRows, moduleRows, lessonRows, lessonEdges, moduleEdges] = await Promise.all([
    db.select().from(courses).orderBy(asc(courses.position), asc(courses.titleEn)),
    db.select().from(modules).orderBy(asc(modules.position), asc(modules.titleEn)),
    db.select().from(lessons).orderBy(asc(lessons.position), asc(lessons.titleEn)),
    db.select().from(lessonPrerequisites),
    db.select().from(modulePrerequisites),
  ]);
  return {
    courses: courseRows,
    modules: moduleRows,
    lessons: lessonRows,
    lessonPrerequisites: lessonEdges.map((e) => ({ id: e.lessonId, prerequisiteId: e.prerequisiteId })),
    modulePrerequisites: moduleEdges.map((e) => ({ id: e.moduleId, prerequisiteId: e.prerequisiteId })),
  };
}
export type Outline = Awaited<ReturnType<typeof loadOutline>>;

/** A lesson is visible to learning only when it, its module and its course are all published. */
export function toGraph(outline: Outline): Graph {
  const liveCourses = new Set(outline.courses.filter((c) => c.status === "published").map((c) => c.id));
  const liveModules = new Set(
    outline.modules.filter((m) => m.status === "published" && liveCourses.has(m.courseId)).map((m) => m.id),
  );
  return {
    lessons: outline.lessons.map((l) => ({
      id: l.id,
      moduleId: l.moduleId,
      published: l.status === "published" && liveModules.has(l.moduleId),
    })),
    lessonPrerequisites: outline.lessonPrerequisites,
    modulePrerequisites: outline.modulePrerequisites,
  };
}

export async function getCurriculum(userId: string) {
  const [outline, records] = await Promise.all([
    loadOutline(),
    getDb().select().from(masteryRecords).where(eq(masteryRecords.userId, userId)),
  ]);
  // "needs_review" was mastered once; spec §4.5 does not take access away again.
  const mastered = new Set(
    records.filter((r) => r.status === "mastered" || r.status === "needs_review").map((r) => r.lessonId),
  );
  const graph = toGraph(outline);
  const locks = lockState(graph, mastered);
  const published = new Set(graph.lessons.filter((l) => l.published).map((l) => l.id));
  const titled = new Map(
    [...outline.lessons, ...outline.modules.map((m) => ({ ...m, id: `module:${m.id}` }))].map((x) => [x.id, x]),
  );

  const visible = outline.lessons
    .filter((l) => published.has(l.id))
    .map((l) => ({
      ...l,
      mastered: mastered.has(l.id),
      missing: (locks.get(l.id) ?? []).flatMap((id) => titled.get(id) ?? []),
    }));

  const tree = outline.courses
    .map((course) => ({
      ...course,
      modules: outline.modules
        .filter((m) => m.courseId === course.id)
        .map((m) => ({ ...m, lessons: visible.filter((l) => l.moduleId === m.id) }))
        .filter((m) => m.lessons.length > 0),
    }))
    .filter((c) => c.modules.length > 0);

  // Course order, then module order, then lesson order.
  const ordered = tree.flatMap((c) => c.modules.flatMap((m) => m.lessons));
  return { tree, lessons: ordered };
}

export async function getLessonBlocks(lessonId: string): Promise<Block[]> {
  const rows = await getDb()
    .select()
    .from(learningContent)
    .where(eq(learningContent.lessonId, lessonId))
    .orderBy(asc(learningContent.position));
  return rows.flatMap((row) => {
    const parsed = blockSchema.safeParse({ ...(row.body as object), type: row.kind });
    return parsed.success ? [parsed.data] : [];
  });
}

export async function getLessonReferences(lessonId: string) {
  const rows = await getDb()
    .select({ reference: learningReferences })
    .from(lessonReferences)
    .innerJoin(learningReferences, eq(lessonReferences.referenceId, learningReferences.id))
    .where(eq(lessonReferences.lessonId, lessonId))
    .orderBy(asc(learningReferences.title));
  return rows.map((r) => r.reference);
}

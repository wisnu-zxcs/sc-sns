import { z } from "zod";
import { TRACKS } from "../config/policy";
import { blockSchema } from "./blocks";

export const STATUSES = ["draft", "review", "approved", "published"] as const;
export const STAGES = ["foundation", "elementary", "intermediate", "exam", "ssw"] as const;
export const SOURCE_TYPES = ["book", "website", "video", "publication", "official_guideline", "other"] as const;

const title = z.string().trim().min(1).max(200);
const position = z.coerce.number().int().min(0).max(10000);
const status = z.enum(STATUSES);
const ids = z.array(z.uuid()).max(100);

export const courseSchema = z.object({
  titleEn: title, titleId: title, stage: z.enum(STAGES), position, status,
  descriptionEn: z.string().trim().max(2000), descriptionId: z.string().trim().max(2000),
});

export const moduleSchema = z.object({
  courseId: z.uuid(), titleEn: title, titleId: title, position, status, prerequisiteIds: ids,
});

export const lessonSchema = z.object({
  moduleId: z.uuid(), titleEn: title, titleId: title, position, status,
  estimatedMinutes: z.coerce.number().int().min(1).max(600),
  tracks: z.array(z.enum(TRACKS)).max(TRACKS.length),
  prerequisiteIds: ids,
  referenceIds: ids,
  blocks: z.array(blockSchema).max(100),
});
export type LessonInput = z.infer<typeof lessonSchema>;

const optional = z.string().trim().max(500).transform((v) => v || null);

export const referenceSchema = z
  .object({
    title, sourceType: z.enum(SOURCE_TYPES),
    author: optional, publisher: optional, isbn: optional, edition: optional, chapter: optional,
    page: optional, videoTimestamp: optional,
    url: z.union([z.literal(""), z.url({ protocol: /^https?$/ }).max(1000)]).transform((v) => v || null),
    accessedOn: z.union([z.literal(""), z.iso.date()]).transform((v) => v || null),
    notes: z.string().trim().max(2000).transform((v) => v || null),
    verification: z.enum(["unverified", "verified"]),
  })
  // Spec §6.2: "verified" needs something traceable and the day it was checked.
  .refine((r) => r.verification === "unverified" || ((r.url || r.isbn) && r.accessedOn), {
    path: ["verification"], message: "untraceable",
  });

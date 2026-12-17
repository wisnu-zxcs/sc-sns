import { sql } from "drizzle-orm";
import {
  boolean, check, date, index, integer, jsonb, numeric, pgEnum, pgTable, primaryKey,
  text, timestamp, uniqueIndex, uuid,
} from "drizzle-orm/pg-core";
import { LOCALES, TRACKS } from "../lib/config/policy";

const id = () => uuid("id").primaryKey().defaultRandom();
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date());
const position = () => integer("position").notNull().default(0);

export const localeEnum = pgEnum("locale", LOCALES);
export const trackEnum = pgEnum("track", TRACKS);
export const stageEnum = pgEnum("curriculum_stage", ["foundation", "elementary", "intermediate", "exam", "ssw"]);
export const publishStatusEnum = pgEnum("publish_status", ["draft", "review", "approved", "published"]);
export const assessmentStageEnum = pgEnum("assessment_stage", ["recognition", "comprehension", "application", "mastery"]);
export const questionTypeEnum = pgEnum("question_type", [
  "single_choice", "multiple_choice", "text_input", "ordering", "matching", "listening_choice", "calculation",
]);
export const attemptKindEnum = pgEnum("attempt_kind", ["lesson", "remedial", "review", "mock_exam"]);
export const masteryStatusEnum = pgEnum("mastery_status", ["in_progress", "remediation", "mastered", "needs_review"]);
export const verificationEnum = pgEnum("verification_status", ["unverified", "verified"]);
export const sourceTypeEnum = pgEnum("source_type", ["book", "website", "video", "publication", "official_guideline", "other"]);

/* ---------- User ---------- */

export const appUsers = pgTable("app_user", {
  id: id(),
  // Id in Neon Auth's managed schema. No foreign key: Neon owns and migrates that schema.
  authUserId: text("auth_user_id").notNull().unique(),
  email: text("email").notNull(),
  name: text("name").notNull().default(""),
  createdAt: createdAt(),
});

const userId = () => uuid("user_id").notNull().references(() => appUsers.id, { onDelete: "cascade" });

export const userSettings = pgTable("user_settings", {
  userId: uuid("user_id").primaryKey().references(() => appUsers.id, { onDelete: "cascade" }),
  uiLocale: localeEnum("ui_locale").notNull().default("en"),
  explanationLocale: localeEnum("explanation_locale").notNull().default("en"),
  showFurigana: boolean("show_furigana").notNull().default(true),
  showRomaji: boolean("show_romaji").notNull().default(false),
  timezone: text("timezone").notNull().default("Asia/Tokyo"),
  minMasteryScore: integer("min_mastery_score").notNull().default(85),
  dailyMinMinutes: integer("daily_min_minutes").notNull().default(120),
  dailyMaxMinutes: integer("daily_max_minutes").notNull().default(180),
  updatedAt: updatedAt(),
}, (t) => [
  check("mastery_score_range", sql`${t.minMasteryScore} between 85 and 100`),
  check("daily_minutes_range", sql`${t.dailyMinMinutes} >= 15 and ${t.dailyMaxMinutes} <= 600 and ${t.dailyMinMinutes} <= ${t.dailyMaxMinutes}`),
]);

export const learningGoals = pgTable("learning_goal", {
  userId: userId(),
  track: trackEnum("track").notNull(),
  targetDate: date("target_date"),
  createdAt: createdAt(),
}, (t) => [primaryKey({ columns: [t.userId, t.track] })]);

/* ---------- Curriculum ---------- */

export const courses = pgTable("course", {
  id: id(),
  slug: text("slug").notNull().unique(),
  stage: stageEnum("stage").notNull(),
  titleEn: text("title_en").notNull(),
  titleId: text("title_id").notNull(),
  descriptionEn: text("description_en").notNull().default(""),
  descriptionId: text("description_id").notNull().default(""),
  status: publishStatusEnum("status").notNull().default("draft"),
  position: position(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const modules = pgTable("module", {
  id: id(),
  courseId: uuid("course_id").notNull().references(() => courses.id, { onDelete: "restrict" }),
  slug: text("slug").notNull().unique(),
  titleEn: text("title_en").notNull(),
  titleId: text("title_id").notNull(),
  status: publishStatusEnum("status").notNull().default("draft"),
  position: position(),
  updatedAt: updatedAt(),
}, (t) => [index("module_course_idx").on(t.courseId, t.position)]);

export const lessons = pgTable("lesson", {
  id: id(),
  moduleId: uuid("module_id").notNull().references(() => modules.id, { onDelete: "restrict" }),
  slug: text("slug").notNull().unique(),
  titleEn: text("title_en").notNull(),
  titleId: text("title_id").notNull(),
  status: publishStatusEnum("status").notNull().default("draft"),
  estimatedMinutes: integer("estimated_minutes").notNull().default(30),
  position: position(),
  updatedAt: updatedAt(),
}, (t) => [index("lesson_module_idx").on(t.moduleId, t.position)]);

const lessonId = () => uuid("lesson_id").notNull().references(() => lessons.id, { onDelete: "cascade" });
const moduleRef = (name: string) => uuid(name).notNull().references(() => modules.id, { onDelete: "cascade" });

/** Lessons are shared across tracks instead of duplicated (spec §3.3). */
export const lessonTracks = pgTable("lesson_track", {
  lessonId: lessonId(),
  track: trackEnum("track").notNull(),
}, (t) => [primaryKey({ columns: [t.lessonId, t.track] })]);

export const lessonPrerequisites = pgTable("lesson_prerequisite", {
  lessonId: lessonId(),
  prerequisiteId: uuid("prerequisite_id").notNull().references(() => lessons.id, { onDelete: "restrict" }),
}, (t) => [
  primaryKey({ columns: [t.lessonId, t.prerequisiteId] }),
  check("lesson_not_own_prerequisite", sql`${t.lessonId} <> ${t.prerequisiteId}`),
]);

export const modulePrerequisites = pgTable("module_prerequisite", {
  moduleId: moduleRef("module_id"),
  prerequisiteId: moduleRef("prerequisite_id"),
}, (t) => [
  primaryKey({ columns: [t.moduleId, t.prerequisiteId] }),
  check("module_not_own_prerequisite", sql`${t.moduleId} <> ${t.prerequisiteId}`),
]);

export const competencies = pgTable("competency", {
  id: id(),
  code: text("code").notNull().unique(),
  titleEn: text("title_en").notNull(),
  titleId: text("title_id").notNull(),
});
const competencyRef = (name: string) => uuid(name).notNull().references(() => competencies.id, { onDelete: "cascade" });

export const competencyPrerequisites = pgTable("competency_prerequisite", {
  competencyId: competencyRef("competency_id"),
  prerequisiteId: competencyRef("prerequisite_id"),
}, (t) => [
  primaryKey({ columns: [t.competencyId, t.prerequisiteId] }),
  check("competency_not_own_prerequisite", sql`${t.competencyId} <> ${t.prerequisiteId}`),
]);

export const lessonCompetencies = pgTable("lesson_competency", {
  lessonId: lessonId(),
  competencyId: competencyRef("competency_id"),
}, (t) => [primaryKey({ columns: [t.lessonId, t.competencyId] })]);

/* ---------- Learning content ---------- */

export const learningContent = pgTable("learning_content", {
  id: id(),
  lessonId: lessonId(),
  kind: text("kind").notNull(),
  body: jsonb("body").notNull(),
  audioUrl: text("audio_url"),
  imageUrl: text("image_url"),
  position: position(),
  updatedAt: updatedAt(),
}, (t) => [index("content_lesson_idx").on(t.lessonId, t.position)]);

export const vocabulary = pgTable("vocabulary", {
  id: id(),
  japanese: text("japanese").notNull(),
  reading: text("reading").notNull(),
  romaji: text("romaji"),
  meaningEn: text("meaning_en").notNull(),
  meaningId: text("meaning_id").notNull(),
  audioUrl: text("audio_url"),
  status: publishStatusEnum("status").notNull().default("draft"),
}, (t) => [uniqueIndex("vocabulary_word_idx").on(t.japanese, t.reading)]);

export const kanji = pgTable("kanji", {
  id: id(),
  character: text("character").notNull().unique(),
  onyomi: text("onyomi").array().notNull().default(sql`'{}'::text[]`),
  kunyomi: text("kunyomi").array().notNull().default(sql`'{}'::text[]`),
  meaningEn: text("meaning_en").notNull(),
  meaningId: text("meaning_id").notNull(),
  strokeCount: integer("stroke_count"),
  status: publishStatusEnum("status").notNull().default("draft"),
});

export const grammarPoints = pgTable("grammar", {
  id: id(),
  pattern: text("pattern").notNull().unique(),
  explanationEn: text("explanation_en").notNull(),
  explanationId: text("explanation_id").notNull(),
  status: publishStatusEnum("status").notNull().default("draft"),
});

export const lessonVocabulary = pgTable("lesson_vocabulary", {
  lessonId: lessonId(),
  vocabularyId: uuid("vocabulary_id").notNull().references(() => vocabulary.id, { onDelete: "cascade" }),
}, (t) => [primaryKey({ columns: [t.lessonId, t.vocabularyId] })]);

export const lessonKanji = pgTable("lesson_kanji", {
  lessonId: lessonId(),
  kanjiId: uuid("kanji_id").notNull().references(() => kanji.id, { onDelete: "cascade" }),
}, (t) => [primaryKey({ columns: [t.lessonId, t.kanjiId] })]);

export const lessonGrammar = pgTable("lesson_grammar", {
  lessonId: lessonId(),
  grammarId: uuid("grammar_id").notNull().references(() => grammarPoints.id, { onDelete: "cascade" }),
}, (t) => [primaryKey({ columns: [t.lessonId, t.grammarId] })]);

/* ---------- Exercises and assessment ---------- */

export const questions = pgTable("question", {
  id: id(),
  competencyId: uuid("competency_id").notNull().references(() => competencies.id, { onDelete: "restrict" }),
  lessonId: uuid("lesson_id").references(() => lessons.id, { onDelete: "set null" }),
  stage: assessmentStageEnum("stage").notNull(),
  type: questionTypeEnum("type").notNull(),
  prompt: jsonb("prompt").notNull(),
  choices: jsonb("choices"),
  /** Server only. Never send this column to the browser before grading. */
  answerKey: jsonb("answer_key").notNull(),
  explanationEn: text("explanation_en").notNull(),
  explanationId: text("explanation_id").notNull(),
  isCritical: boolean("is_critical").notNull().default(false),
  /** Questions in one group test the same point, for varied reassessment (spec §4.4). */
  variantGroup: text("variant_group"),
  status: publishStatusEnum("status").notNull().default("draft"),
  updatedAt: updatedAt(),
}, (t) => [index("question_lesson_idx").on(t.lessonId, t.stage), index("question_competency_idx").on(t.competencyId)]);

export const exercises = pgTable("exercise", {
  id: id(),
  lessonId: lessonId(),
  stage: assessmentStageEnum("stage").notNull(),
  titleEn: text("title_en").notNull(),
  titleId: text("title_id").notNull(),
  position: position(),
});

export const exerciseQuestions = pgTable("exercise_question", {
  exerciseId: uuid("exercise_id").notNull().references(() => exercises.id, { onDelete: "cascade" }),
  questionId: uuid("question_id").notNull().references(() => questions.id, { onDelete: "restrict" }),
  position: position(),
}, (t) => [primaryKey({ columns: [t.exerciseId, t.questionId] })]);

/** Append only: a new submission never overwrites an earlier result. */
export const assessmentAttempts = pgTable("assessment_attempt", {
  id: id(),
  userId: userId(),
  lessonId: uuid("lesson_id").references(() => lessons.id, { onDelete: "restrict" }),
  kind: attemptKindEnum("kind").notNull(),
  /** Client-generated; blocks duplicate submissions. */
  submissionKey: uuid("submission_key").notNull().unique(),
  score: numeric("score", { precision: 5, scale: 2, mode: "number" }),
  criticalTotal: integer("critical_total"),
  criticalCorrect: integer("critical_correct"),
  passed: boolean("passed"),
  policySnapshot: jsonb("policy_snapshot").notNull(),
  startedAt: createdAt(),
  submittedAt: timestamp("submitted_at", { withTimezone: true }),
}, (t) => [
  index("attempt_user_lesson_idx").on(t.userId, t.lessonId, t.startedAt),
  check("score_range", sql`${t.score} is null or ${t.score} between 0 and 100`),
  check("passed_requires_all_critical", sql`${t.passed} is not true or ${t.criticalCorrect} = ${t.criticalTotal}`),
]);

export const assessmentResponses = pgTable("assessment_response", {
  attemptId: uuid("attempt_id").notNull().references(() => assessmentAttempts.id, { onDelete: "cascade" }),
  questionId: uuid("question_id").notNull().references(() => questions.id, { onDelete: "restrict" }),
  response: jsonb("response"),
  isCorrect: boolean("is_correct"),
  wasCritical: boolean("was_critical").notNull(),
}, (t) => [primaryKey({ columns: [t.attemptId, t.questionId] })]);

export const masteryRecords = pgTable("mastery_record", {
  userId: userId(),
  lessonId: lessonId(),
  status: masteryStatusEnum("status").notNull().default("in_progress"),
  lastAttemptId: uuid("last_attempt_id").references(() => assessmentAttempts.id, { onDelete: "set null" }),
  masteredAt: timestamp("mastered_at", { withTimezone: true }),
  updatedAt: updatedAt(),
}, (t) => [primaryKey({ columns: [t.userId, t.lessonId] })]);

/* ---------- Study ---------- */

export const learningSessions = pgTable("learning_session", {
  id: id(),
  userId: userId(),
  lessonId: uuid("lesson_id").references(() => lessons.id, { onDelete: "set null" }),
  activity: text("activity").notNull(),
  startedAt: createdAt(),
  endedAt: timestamp("ended_at", { withTimezone: true }),
  activeSeconds: integer("active_seconds").notNull().default(0),
}, (t) => [index("session_user_idx").on(t.userId, t.startedAt), check("active_seconds_positive", sql`${t.activeSeconds} >= 0`)]);

export const studySchedules = pgTable("study_schedule", {
  userId: userId(),
  studyDate: date("study_date").notNull(),
  plan: jsonb("plan").notNull(),
  updatedAt: updatedAt(),
}, (t) => [primaryKey({ columns: [t.userId, t.studyDate] })]);

export const reviewSchedules = pgTable("review_schedule", {
  userId: userId(),
  competencyId: competencyRef("competency_id"),
  dueAt: timestamp("due_at", { withTimezone: true }).notNull(),
  intervalDays: integer("interval_days").notNull().default(1),
  lastScore: numeric("last_score", { precision: 5, scale: 2, mode: "number" }),
}, (t) => [primaryKey({ columns: [t.userId, t.competencyId] }), index("review_due_idx").on(t.userId, t.dueAt)]);

/* ---------- References ---------- */

export const learningReferences = pgTable("learning_reference", {
  id: id(),
  title: text("title").notNull(),
  author: text("author"),
  publisher: text("publisher"),
  sourceType: sourceTypeEnum("source_type").notNull(),
  url: text("url"),
  isbn: text("isbn"),
  edition: text("edition"),
  chapter: text("chapter"),
  page: text("page"),
  videoTimestamp: text("video_timestamp"),
  accessedOn: date("accessed_on"),
  notes: text("notes"),
  verification: verificationEnum("verification").notNull().default("unverified"),
});

export const lessonReferences = pgTable("lesson_reference", {
  lessonId: lessonId(),
  referenceId: uuid("reference_id").notNull().references(() => learningReferences.id, { onDelete: "cascade" }),
}, (t) => [primaryKey({ columns: [t.lessonId, t.referenceId] })]);

/* ---------- SSW and exam formats ---------- */

export const sswFields = pgTable("ssw_field", {
  id: id(),
  code: text("code").notNull().unique(),
  nameJa: text("name_ja").notNull(),
  nameEn: text("name_en").notNull(),
  nameId: text("name_id").notNull(),
});

export const sswModules = pgTable("ssw_module", {
  fieldId: uuid("field_id").notNull().references(() => sswFields.id, { onDelete: "cascade" }),
  moduleId: moduleRef("module_id"),
  position: position(),
}, (t) => [primaryKey({ columns: [t.fieldId, t.moduleId] })]);

/** Versioned official exam formats, each traceable to a source (spec §12). */
export const examFormats = pgTable("exam_format", {
  id: id(),
  track: trackEnum("track").notNull(),
  version: text("version").notNull(),
  structure: jsonb("structure").notNull(),
  referenceId: uuid("reference_id").references(() => learningReferences.id, { onDelete: "restrict" }),
}, (t) => [uniqueIndex("exam_format_version_idx").on(t.track, t.version)]);

export const sswAssessments = pgTable("ssw_assessment", {
  id: id(),
  fieldId: uuid("field_id").notNull().references(() => sswFields.id, { onDelete: "cascade" }),
  formatId: uuid("format_id").references(() => examFormats.id, { onDelete: "restrict" }),
  titleEn: text("title_en").notNull(),
  titleId: text("title_id").notNull(),
  status: publishStatusEnum("status").notNull().default("draft"),
});

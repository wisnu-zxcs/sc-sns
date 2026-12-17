CREATE TYPE "public"."assessment_stage" AS ENUM('recognition', 'comprehension', 'application', 'mastery');--> statement-breakpoint
CREATE TYPE "public"."attempt_kind" AS ENUM('lesson', 'remedial', 'review', 'mock_exam');--> statement-breakpoint
CREATE TYPE "public"."locale" AS ENUM('en', 'id');--> statement-breakpoint
CREATE TYPE "public"."mastery_status" AS ENUM('in_progress', 'remediation', 'mastered', 'needs_review');--> statement-breakpoint
CREATE TYPE "public"."publish_status" AS ENUM('draft', 'review', 'approved', 'published');--> statement-breakpoint
CREATE TYPE "public"."question_type" AS ENUM('single_choice', 'multiple_choice', 'text_input', 'ordering', 'matching', 'listening_choice', 'calculation');--> statement-breakpoint
CREATE TYPE "public"."source_type" AS ENUM('book', 'website', 'video', 'publication', 'official_guideline', 'other');--> statement-breakpoint
CREATE TYPE "public"."curriculum_stage" AS ENUM('foundation', 'elementary', 'intermediate', 'exam', 'ssw');--> statement-breakpoint
CREATE TYPE "public"."track" AS ENUM('jlpt_n4', 'jft_a2', 'ssw_food');--> statement-breakpoint
CREATE TYPE "public"."verification_status" AS ENUM('unverified', 'verified');--> statement-breakpoint
CREATE TABLE "app_user" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"auth_user_id" text NOT NULL,
	"email" text NOT NULL,
	"name" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "app_user_auth_user_id_unique" UNIQUE("auth_user_id")
);
--> statement-breakpoint
CREATE TABLE "assessment_attempt" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"lesson_id" uuid,
	"kind" "attempt_kind" NOT NULL,
	"submission_key" uuid NOT NULL,
	"score" numeric(5, 2),
	"critical_total" integer,
	"critical_correct" integer,
	"passed" boolean,
	"policy_snapshot" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"submitted_at" timestamp with time zone,
	CONSTRAINT "assessment_attempt_submission_key_unique" UNIQUE("submission_key"),
	CONSTRAINT "score_range" CHECK ("assessment_attempt"."score" is null or "assessment_attempt"."score" between 0 and 100),
	CONSTRAINT "passed_requires_all_critical" CHECK ("assessment_attempt"."passed" is not true or "assessment_attempt"."critical_correct" = "assessment_attempt"."critical_total")
);
--> statement-breakpoint
CREATE TABLE "assessment_response" (
	"attempt_id" uuid NOT NULL,
	"question_id" uuid NOT NULL,
	"response" jsonb,
	"is_correct" boolean,
	"was_critical" boolean NOT NULL,
	CONSTRAINT "assessment_response_attempt_id_question_id_pk" PRIMARY KEY("attempt_id","question_id")
);
--> statement-breakpoint
CREATE TABLE "competency" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"title_en" text NOT NULL,
	"title_id" text NOT NULL,
	CONSTRAINT "competency_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "competency_prerequisite" (
	"competency_id" uuid NOT NULL,
	"prerequisite_id" uuid NOT NULL,
	CONSTRAINT "competency_prerequisite_competency_id_prerequisite_id_pk" PRIMARY KEY("competency_id","prerequisite_id"),
	CONSTRAINT "competency_not_own_prerequisite" CHECK ("competency_prerequisite"."competency_id" <> "competency_prerequisite"."prerequisite_id")
);
--> statement-breakpoint
CREATE TABLE "course" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"stage" "curriculum_stage" NOT NULL,
	"title_en" text NOT NULL,
	"title_id" text NOT NULL,
	"description_en" text DEFAULT '' NOT NULL,
	"description_id" text DEFAULT '' NOT NULL,
	"status" "publish_status" DEFAULT 'draft' NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "course_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "exam_format" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"track" "track" NOT NULL,
	"version" text NOT NULL,
	"structure" jsonb NOT NULL,
	"reference_id" uuid
);
--> statement-breakpoint
CREATE TABLE "exercise_question" (
	"exercise_id" uuid NOT NULL,
	"question_id" uuid NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "exercise_question_exercise_id_question_id_pk" PRIMARY KEY("exercise_id","question_id")
);
--> statement-breakpoint
CREATE TABLE "exercise" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lesson_id" uuid NOT NULL,
	"stage" "assessment_stage" NOT NULL,
	"title_en" text NOT NULL,
	"title_id" text NOT NULL,
	"position" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "grammar" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pattern" text NOT NULL,
	"explanation_en" text NOT NULL,
	"explanation_id" text NOT NULL,
	"status" "publish_status" DEFAULT 'draft' NOT NULL,
	CONSTRAINT "grammar_pattern_unique" UNIQUE("pattern")
);
--> statement-breakpoint
CREATE TABLE "kanji" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"character" text NOT NULL,
	"onyomi" text[] DEFAULT '{}'::text[] NOT NULL,
	"kunyomi" text[] DEFAULT '{}'::text[] NOT NULL,
	"meaning_en" text NOT NULL,
	"meaning_id" text NOT NULL,
	"stroke_count" integer,
	"status" "publish_status" DEFAULT 'draft' NOT NULL,
	CONSTRAINT "kanji_character_unique" UNIQUE("character")
);
--> statement-breakpoint
CREATE TABLE "learning_content" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lesson_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"body" jsonb NOT NULL,
	"audio_url" text,
	"image_url" text,
	"position" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "learning_goal" (
	"user_id" uuid NOT NULL,
	"track" "track" NOT NULL,
	"target_date" date,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "learning_goal_user_id_track_pk" PRIMARY KEY("user_id","track")
);
--> statement-breakpoint
CREATE TABLE "learning_reference" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"author" text,
	"publisher" text,
	"source_type" "source_type" NOT NULL,
	"url" text,
	"isbn" text,
	"edition" text,
	"chapter" text,
	"page" text,
	"video_timestamp" text,
	"accessed_on" date,
	"notes" text,
	"verification" "verification_status" DEFAULT 'unverified' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "learning_session" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"lesson_id" uuid,
	"activity" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ended_at" timestamp with time zone,
	"active_seconds" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "active_seconds_positive" CHECK ("learning_session"."active_seconds" >= 0)
);
--> statement-breakpoint
CREATE TABLE "lesson_competency" (
	"lesson_id" uuid NOT NULL,
	"competency_id" uuid NOT NULL,
	CONSTRAINT "lesson_competency_lesson_id_competency_id_pk" PRIMARY KEY("lesson_id","competency_id")
);
--> statement-breakpoint
CREATE TABLE "lesson_grammar" (
	"lesson_id" uuid NOT NULL,
	"grammar_id" uuid NOT NULL,
	CONSTRAINT "lesson_grammar_lesson_id_grammar_id_pk" PRIMARY KEY("lesson_id","grammar_id")
);
--> statement-breakpoint
CREATE TABLE "lesson_kanji" (
	"lesson_id" uuid NOT NULL,
	"kanji_id" uuid NOT NULL,
	CONSTRAINT "lesson_kanji_lesson_id_kanji_id_pk" PRIMARY KEY("lesson_id","kanji_id")
);
--> statement-breakpoint
CREATE TABLE "lesson_prerequisite" (
	"lesson_id" uuid NOT NULL,
	"prerequisite_id" uuid NOT NULL,
	CONSTRAINT "lesson_prerequisite_lesson_id_prerequisite_id_pk" PRIMARY KEY("lesson_id","prerequisite_id"),
	CONSTRAINT "lesson_not_own_prerequisite" CHECK ("lesson_prerequisite"."lesson_id" <> "lesson_prerequisite"."prerequisite_id")
);
--> statement-breakpoint
CREATE TABLE "lesson_reference" (
	"lesson_id" uuid NOT NULL,
	"reference_id" uuid NOT NULL,
	CONSTRAINT "lesson_reference_lesson_id_reference_id_pk" PRIMARY KEY("lesson_id","reference_id")
);
--> statement-breakpoint
CREATE TABLE "lesson_track" (
	"lesson_id" uuid NOT NULL,
	"track" "track" NOT NULL,
	CONSTRAINT "lesson_track_lesson_id_track_pk" PRIMARY KEY("lesson_id","track")
);
--> statement-breakpoint
CREATE TABLE "lesson_vocabulary" (
	"lesson_id" uuid NOT NULL,
	"vocabulary_id" uuid NOT NULL,
	CONSTRAINT "lesson_vocabulary_lesson_id_vocabulary_id_pk" PRIMARY KEY("lesson_id","vocabulary_id")
);
--> statement-breakpoint
CREATE TABLE "lesson" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"module_id" uuid NOT NULL,
	"slug" text NOT NULL,
	"title_en" text NOT NULL,
	"title_id" text NOT NULL,
	"status" "publish_status" DEFAULT 'draft' NOT NULL,
	"estimated_minutes" integer DEFAULT 30 NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "lesson_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "mastery_record" (
	"user_id" uuid NOT NULL,
	"lesson_id" uuid NOT NULL,
	"status" "mastery_status" DEFAULT 'in_progress' NOT NULL,
	"last_attempt_id" uuid,
	"mastered_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "mastery_record_user_id_lesson_id_pk" PRIMARY KEY("user_id","lesson_id")
);
--> statement-breakpoint
CREATE TABLE "module_prerequisite" (
	"module_id" uuid NOT NULL,
	"prerequisite_id" uuid NOT NULL,
	CONSTRAINT "module_prerequisite_module_id_prerequisite_id_pk" PRIMARY KEY("module_id","prerequisite_id"),
	CONSTRAINT "module_not_own_prerequisite" CHECK ("module_prerequisite"."module_id" <> "module_prerequisite"."prerequisite_id")
);
--> statement-breakpoint
CREATE TABLE "module" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"course_id" uuid NOT NULL,
	"slug" text NOT NULL,
	"title_en" text NOT NULL,
	"title_id" text NOT NULL,
	"status" "publish_status" DEFAULT 'draft' NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "module_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "question" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"competency_id" uuid NOT NULL,
	"lesson_id" uuid,
	"stage" "assessment_stage" NOT NULL,
	"type" "question_type" NOT NULL,
	"prompt" jsonb NOT NULL,
	"choices" jsonb,
	"answer_key" jsonb NOT NULL,
	"explanation_en" text NOT NULL,
	"explanation_id" text NOT NULL,
	"is_critical" boolean DEFAULT false NOT NULL,
	"variant_group" text,
	"status" "publish_status" DEFAULT 'draft' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "review_schedule" (
	"user_id" uuid NOT NULL,
	"competency_id" uuid NOT NULL,
	"due_at" timestamp with time zone NOT NULL,
	"interval_days" integer DEFAULT 1 NOT NULL,
	"last_score" numeric(5, 2),
	CONSTRAINT "review_schedule_user_id_competency_id_pk" PRIMARY KEY("user_id","competency_id")
);
--> statement-breakpoint
CREATE TABLE "ssw_assessment" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"field_id" uuid NOT NULL,
	"format_id" uuid,
	"title_en" text NOT NULL,
	"title_id" text NOT NULL,
	"status" "publish_status" DEFAULT 'draft' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ssw_field" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name_ja" text NOT NULL,
	"name_en" text NOT NULL,
	"name_id" text NOT NULL,
	CONSTRAINT "ssw_field_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "ssw_module" (
	"field_id" uuid NOT NULL,
	"module_id" uuid NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "ssw_module_field_id_module_id_pk" PRIMARY KEY("field_id","module_id")
);
--> statement-breakpoint
CREATE TABLE "study_schedule" (
	"user_id" uuid NOT NULL,
	"study_date" date NOT NULL,
	"plan" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "study_schedule_user_id_study_date_pk" PRIMARY KEY("user_id","study_date")
);
--> statement-breakpoint
CREATE TABLE "user_settings" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"ui_locale" "locale" DEFAULT 'en' NOT NULL,
	"explanation_locale" "locale" DEFAULT 'en' NOT NULL,
	"show_furigana" boolean DEFAULT true NOT NULL,
	"show_romaji" boolean DEFAULT false NOT NULL,
	"timezone" text DEFAULT 'Asia/Tokyo' NOT NULL,
	"min_mastery_score" integer DEFAULT 85 NOT NULL,
	"daily_min_minutes" integer DEFAULT 120 NOT NULL,
	"daily_max_minutes" integer DEFAULT 180 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "mastery_score_range" CHECK ("user_settings"."min_mastery_score" between 85 and 100),
	CONSTRAINT "daily_minutes_range" CHECK ("user_settings"."daily_min_minutes" >= 15 and "user_settings"."daily_max_minutes" <= 600 and "user_settings"."daily_min_minutes" <= "user_settings"."daily_max_minutes")
);
--> statement-breakpoint
CREATE TABLE "vocabulary" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"japanese" text NOT NULL,
	"reading" text NOT NULL,
	"romaji" text,
	"meaning_en" text NOT NULL,
	"meaning_id" text NOT NULL,
	"audio_url" text,
	"status" "publish_status" DEFAULT 'draft' NOT NULL
);
--> statement-breakpoint
ALTER TABLE "assessment_attempt" ADD CONSTRAINT "assessment_attempt_user_id_app_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."app_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_attempt" ADD CONSTRAINT "assessment_attempt_lesson_id_lesson_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lesson"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_response" ADD CONSTRAINT "assessment_response_attempt_id_assessment_attempt_id_fk" FOREIGN KEY ("attempt_id") REFERENCES "public"."assessment_attempt"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_response" ADD CONSTRAINT "assessment_response_question_id_question_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."question"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "competency_prerequisite" ADD CONSTRAINT "competency_prerequisite_competency_id_competency_id_fk" FOREIGN KEY ("competency_id") REFERENCES "public"."competency"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "competency_prerequisite" ADD CONSTRAINT "competency_prerequisite_prerequisite_id_competency_id_fk" FOREIGN KEY ("prerequisite_id") REFERENCES "public"."competency"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exam_format" ADD CONSTRAINT "exam_format_reference_id_learning_reference_id_fk" FOREIGN KEY ("reference_id") REFERENCES "public"."learning_reference"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercise_question" ADD CONSTRAINT "exercise_question_exercise_id_exercise_id_fk" FOREIGN KEY ("exercise_id") REFERENCES "public"."exercise"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercise_question" ADD CONSTRAINT "exercise_question_question_id_question_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."question"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercise" ADD CONSTRAINT "exercise_lesson_id_lesson_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lesson"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learning_content" ADD CONSTRAINT "learning_content_lesson_id_lesson_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lesson"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learning_goal" ADD CONSTRAINT "learning_goal_user_id_app_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."app_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learning_session" ADD CONSTRAINT "learning_session_user_id_app_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."app_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learning_session" ADD CONSTRAINT "learning_session_lesson_id_lesson_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lesson"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_competency" ADD CONSTRAINT "lesson_competency_lesson_id_lesson_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lesson"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_competency" ADD CONSTRAINT "lesson_competency_competency_id_competency_id_fk" FOREIGN KEY ("competency_id") REFERENCES "public"."competency"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_grammar" ADD CONSTRAINT "lesson_grammar_lesson_id_lesson_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lesson"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_grammar" ADD CONSTRAINT "lesson_grammar_grammar_id_grammar_id_fk" FOREIGN KEY ("grammar_id") REFERENCES "public"."grammar"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_kanji" ADD CONSTRAINT "lesson_kanji_lesson_id_lesson_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lesson"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_kanji" ADD CONSTRAINT "lesson_kanji_kanji_id_kanji_id_fk" FOREIGN KEY ("kanji_id") REFERENCES "public"."kanji"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_prerequisite" ADD CONSTRAINT "lesson_prerequisite_lesson_id_lesson_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lesson"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_prerequisite" ADD CONSTRAINT "lesson_prerequisite_prerequisite_id_lesson_id_fk" FOREIGN KEY ("prerequisite_id") REFERENCES "public"."lesson"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_reference" ADD CONSTRAINT "lesson_reference_lesson_id_lesson_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lesson"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_reference" ADD CONSTRAINT "lesson_reference_reference_id_learning_reference_id_fk" FOREIGN KEY ("reference_id") REFERENCES "public"."learning_reference"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_track" ADD CONSTRAINT "lesson_track_lesson_id_lesson_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lesson"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_vocabulary" ADD CONSTRAINT "lesson_vocabulary_lesson_id_lesson_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lesson"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_vocabulary" ADD CONSTRAINT "lesson_vocabulary_vocabulary_id_vocabulary_id_fk" FOREIGN KEY ("vocabulary_id") REFERENCES "public"."vocabulary"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson" ADD CONSTRAINT "lesson_module_id_module_id_fk" FOREIGN KEY ("module_id") REFERENCES "public"."module"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mastery_record" ADD CONSTRAINT "mastery_record_user_id_app_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."app_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mastery_record" ADD CONSTRAINT "mastery_record_lesson_id_lesson_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lesson"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mastery_record" ADD CONSTRAINT "mastery_record_last_attempt_id_assessment_attempt_id_fk" FOREIGN KEY ("last_attempt_id") REFERENCES "public"."assessment_attempt"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "module_prerequisite" ADD CONSTRAINT "module_prerequisite_module_id_module_id_fk" FOREIGN KEY ("module_id") REFERENCES "public"."module"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "module_prerequisite" ADD CONSTRAINT "module_prerequisite_prerequisite_id_module_id_fk" FOREIGN KEY ("prerequisite_id") REFERENCES "public"."module"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "module" ADD CONSTRAINT "module_course_id_course_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."course"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question" ADD CONSTRAINT "question_competency_id_competency_id_fk" FOREIGN KEY ("competency_id") REFERENCES "public"."competency"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question" ADD CONSTRAINT "question_lesson_id_lesson_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lesson"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "review_schedule" ADD CONSTRAINT "review_schedule_user_id_app_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."app_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "review_schedule" ADD CONSTRAINT "review_schedule_competency_id_competency_id_fk" FOREIGN KEY ("competency_id") REFERENCES "public"."competency"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ssw_assessment" ADD CONSTRAINT "ssw_assessment_field_id_ssw_field_id_fk" FOREIGN KEY ("field_id") REFERENCES "public"."ssw_field"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ssw_assessment" ADD CONSTRAINT "ssw_assessment_format_id_exam_format_id_fk" FOREIGN KEY ("format_id") REFERENCES "public"."exam_format"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ssw_module" ADD CONSTRAINT "ssw_module_field_id_ssw_field_id_fk" FOREIGN KEY ("field_id") REFERENCES "public"."ssw_field"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ssw_module" ADD CONSTRAINT "ssw_module_module_id_module_id_fk" FOREIGN KEY ("module_id") REFERENCES "public"."module"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "study_schedule" ADD CONSTRAINT "study_schedule_user_id_app_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."app_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_settings" ADD CONSTRAINT "user_settings_user_id_app_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."app_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "attempt_user_lesson_idx" ON "assessment_attempt" USING btree ("user_id","lesson_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "exam_format_version_idx" ON "exam_format" USING btree ("track","version");--> statement-breakpoint
CREATE INDEX "content_lesson_idx" ON "learning_content" USING btree ("lesson_id","position");--> statement-breakpoint
CREATE INDEX "session_user_idx" ON "learning_session" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "lesson_module_idx" ON "lesson" USING btree ("module_id","position");--> statement-breakpoint
CREATE INDEX "module_course_idx" ON "module" USING btree ("course_id","position");--> statement-breakpoint
CREATE INDEX "question_lesson_idx" ON "question" USING btree ("lesson_id","stage");--> statement-breakpoint
CREATE INDEX "question_competency_idx" ON "question" USING btree ("competency_id");--> statement-breakpoint
CREATE INDEX "review_due_idx" ON "review_schedule" USING btree ("user_id","due_at");--> statement-breakpoint
CREATE UNIQUE INDEX "vocabulary_word_idx" ON "vocabulary" USING btree ("japanese","reading");
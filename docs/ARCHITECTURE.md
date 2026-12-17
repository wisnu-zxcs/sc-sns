# SNS architecture and plan (spec §18)

## Architecture
One Next.js App Router application (modular monolith), deployed to Vercel in Singapore (`sin1`), next to the database.

| Folder | Holds |
| --- | --- |
| `app/` | Pages. Server Components by default; client only for forms and navigation |
| `lib/auth/` | Access rule, data access layer (`requireOwner`), sign-in actions |
| `lib/config/` | Learning policy defaults and limits |
| `lib/i18n/` | All interface text, English and Indonesian |
| `lib/settings/` | Validation, server action, persistence |
| `db/`, `drizzle/` | Schema and versioned migrations |

**Access:** `proxy.ts` finishes sign-in and redirects strangers. `requireOwner()` is the authority and runs in every
protected page and action: session checked with Neon Auth, verified email equal to `ALLOWED_EMAIL`, Google account and
no password account. Password sign-up is also off in Neon Auth. No `/api/auth` proxy is exposed, so the app offers no sign-up route.

## Database
- **User:** `app_user`, `user_settings`, `learning_goal`
- **Curriculum:** `course` → `module` → `lesson`; `lesson_track` (shared across tracks); lesson, module and competency prerequisites
- **Content:** `learning_content`, `vocabulary`, `kanji`, `grammar` and their lesson links
- **Assessment:** `question`, `exercise`, `assessment_attempt`, `assessment_response`, `mastery_record`
- **Study:** `learning_session`, `study_schedule`, `review_schedule`
- **Sources:** `learning_reference`, `lesson_reference`
- **SSW and exams:** `ssw_field`, `ssw_module`, `ssw_assessment`, `exam_format`

The database itself rejects a mastery threshold below 85 and a "passed" attempt with a wrong critical answer.
Phase 3 must still compute results on the server and never send `question.answer_key` to the browser.

## Dependencies
Next.js 16, React 19, Tailwind 4, shadcn-style components, React Hook Form, Zod, Drizzle, `pg`, `@neondatabase/auth`, Vitest.

## Risks
| Risk | Response |
| --- | --- |
| `@neondatabase/auth` is beta | Pinned; used only in `lib/auth`. `overrides` in `package.json` patch its `better-auth` and `zod` |
| Content accuracy (spec §6) | References default to unverified; published content needs human review |
| Audio and listening material | Source and licence to be decided before Phase 5 |
| Official exam formats change | Versioned in `exam_format`, each tied to a source |
| Scale of curriculum writing | Largest workload of the project; build lesson by lesson after Phase 2 |
| Short database restore window | Manual snapshots and dumps (README) |
| Neon Auth shared Google credentials | Fine for private use; own OAuth client can be added later |

## Decisions on ambiguities
- The mastery score can be raised from 85, not lowered. Critical accuracy is fixed at 100% (§4.2).
- Daily target defaults to 120–180 minutes and accepts 15–600.
- shadcn/ui components are written by hand in its pattern; `components.json` lets the CLI add more.

## Phases
1. Foundation (this release)
2. Curriculum engine and content management
3. Assessment and mastery engine
4. Daily learning system
5. Japanese core curriculum
6. Exam preparation
7. SSW Food Manufacturing
8. PWA and quality assurance

## Curriculum rules (Phase 2)
- Learners see a lesson only when it, its module and its course are published.
- A lesson stays locked until its prerequisite lessons, and every published lesson of its module's prerequisite
  modules, are mastered. A locked lesson's content is never sent to the browser. Mastery arrives in Phase 3, so until
  then every lesson with a prerequisite stays closed; `/admin` previews ignore locks.
- Publishing needs content complete in both languages and published prerequisites. Circular prerequisites are refused.
- Only unpublished, unused lessons can be deleted. References start unverified.

## Status
**Phase 1 (live):** setup, schema, owner-only Google sign-in (confirmed in production), shell, languages, settings.

**Phase 2:** curriculum explorer, lesson workspace (furigana, romaji, device-voice pronunciation, Learning References),
content editor for courses, modules, lessons, blocks, prerequisites and references, and five Hiragana drafts awaiting
the owner's review.

**Outstanding:** competencies, exercises and questions (Phase 3); vocabulary, kanji and grammar libraries (Phase 5,
lessons use vocabulary blocks meanwhile); deleting courses, modules and references; onboarding screen; PWA (Phase 8).

**Verified:** unit tests (access, settings, translations, database rules, locking, cycles, publishing, starter
lessons); type check, lint, build; browser run of publishing, locking, editing and phone layout with a stand-in sign-in
service and an in-memory Postgres.

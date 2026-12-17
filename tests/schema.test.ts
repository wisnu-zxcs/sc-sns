import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { beforeAll, describe, expect, it } from "vitest";

const db = new PGlite();
const rows = async (query: string) => (await db.query<Record<string, unknown>>(query)).rows;

beforeAll(async () => {
  await migrate(drizzle(db), { migrationsFolder: "drizzle" });
  await db.exec(`insert into app_user (id, auth_user_id, email) values ('00000000-0000-0000-0000-000000000001', 'a', 'a@example.com')`);
});

const user = "'00000000-0000-0000-0000-000000000001'";

describe("database rules", () => {
  it("applies all migrations and seeds the first SSW field", async () => {
    expect(await rows("select name_ja from ssw_field")).toEqual([{ name_ja: "飲食料品製造業" }]);
  });
  it("uses the policy defaults", async () => {
    await db.exec(`insert into user_settings (user_id) values (${user})`);
    expect(await rows("select min_mastery_score, daily_min_minutes, daily_max_minutes from user_settings")).toEqual([
      { min_mastery_score: 85, daily_min_minutes: 120, daily_max_minutes: 180 },
    ]);
  });
  it("refuses a mastery score below 85", async () => {
    await expect(db.exec("update user_settings set min_mastery_score = 50")).rejects.toThrow(/mastery_score_range/);
  });
  it("refuses a passed attempt with a wrong critical answer", async () => {
    await expect(
      db.exec(`insert into assessment_attempt (user_id, kind, submission_key, score, critical_total, critical_correct, passed, policy_snapshot)
               values (${user}, 'lesson', gen_random_uuid(), 99, 3, 2, true, '{}')`),
    ).rejects.toThrow(/passed_requires_all_critical/);
  });
});

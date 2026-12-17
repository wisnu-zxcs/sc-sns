import { describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { blockSchema, isBlockComplete } from "../lib/curriculum/blocks";
import { parseFurigana, spokenJapanese } from "../lib/curriculum/furigana";
import { createsCycle, lockState, type Graph } from "../lib/curriculum/rules";
import { referenceSchema } from "../lib/curriculum/schema";

const lesson = (id: string, moduleId = "m1", published = true) => ({ id, moduleId, published });
const graph = (patch: Partial<Graph> = {}): Graph => ({
  lessons: [lesson("a"), lesson("b"), lesson("c", "m2")],
  lessonPrerequisites: [{ id: "b", prerequisiteId: "a" }],
  modulePrerequisites: [{ id: "m2", prerequisiteId: "m1" }],
  ...patch,
});

describe("locking", () => {
  const missing = (mastered: string[], g = graph()) => Object.fromEntries(lockState(g, new Set(mastered)));
  it("opens only what has no unmet prerequisite", () => expect(missing([])).toEqual({ a: [], b: ["a"], c: ["a", "b"] }));
  it("opens dependants once mastered", () => expect(missing(["a", "b"])).toEqual({ a: [], b: [], c: [] }));
  it("stays closed when a required module has nothing published", () => {
    const g = graph({ lessons: [lesson("a", "m1", false), lesson("c", "m2")], lessonPrerequisites: [] });
    expect(missing([], g).c).toEqual(["module:m1"]);
  });
  it("finds direct, module and mixed cycles", () => {
    expect(createsCycle(graph())).toBe(false);
    expect(createsCycle(graph({ lessonPrerequisites: [{ id: "a", prerequisiteId: "b" }, { id: "b", prerequisiteId: "a" }] }))).toBe(true);
    expect(createsCycle(graph({ modulePrerequisites: [{ id: "m1", prerequisiteId: "m2" }, { id: "m2", prerequisiteId: "m1" }] }))).toBe(true);
    expect(createsCycle(graph({ lessonPrerequisites: [{ id: "a", prerequisiteId: "c" }] }))).toBe(true);
  });
});

describe("content", () => {
  it("parses furigana", () => {
    expect(parseFurigana("{日本|にほん}の")).toEqual([{ text: "日本", reading: "にほん" }, { text: "の" }]);
    expect(spokenJapanese("{日本|にほん}の")).toBe("にほんの");
  });
  it("accepts only https media", () => {
    const image = (url: string) => blockSchema.safeParse({ type: "image", url, altEn: "a", altId: "a" }).success;
    expect(image("https://example.com/a.png")).toBe(true);
    expect(image("javascript:alert(1)")).toBe(false);
  });
  it("needs both languages to publish", () => {
    expect(isBlockComplete({ type: "explanation", textEn: "x", textId: "" })).toBe(false);
  });
  it("cannot mark an untraceable reference as verified", () => {
    const base = { title: "T", sourceType: "book", author: "", publisher: "", isbn: "", edition: "", chapter: "", page: "",
      videoTimestamp: "", url: "", accessedOn: "", notes: "" };
    expect(referenceSchema.safeParse({ ...base, verification: "unverified" }).success).toBe(true);
    expect(referenceSchema.safeParse({ ...base, verification: "verified" }).success).toBe(false);
  });
});

describe("starter lessons", () => {
  it("are complete, chained drafts with references", async () => {
    const db = new PGlite();
    await migrate(drizzle(db), { migrationsFolder: "drizzle" });
    const rows = async (q: string) => (await db.query<Record<string, unknown>>(q)).rows;
    expect(await rows("select status, count(*)::int n from lesson group by status")).toEqual([{ status: "draft", n: 5 }]);
    expect(await rows("select count(*)::int n from lesson_prerequisite")).toEqual([{ n: 4 }]);
    expect(await rows("select count(*)::int n from lesson_reference")).toEqual([{ n: 10 }]);
    for (const row of await rows("select kind, body from learning_content")) {
      const block = blockSchema.parse({ ...(row.body as object), type: row.kind });
      expect(isBlockComplete(block)).toBe(true);
    }
  });
});

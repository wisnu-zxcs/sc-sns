import "server-only";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { learningGoals, userSettings } from "@/db/schema";
import type { SettingsValues } from "./schema";

export async function saveSettings(userId: string, { goals, ...values }: SettingsValues) {
  await getDb().transaction(async (tx) => {
    await tx.update(userSettings).set(values).where(eq(userSettings.userId, userId));
    await tx.delete(learningGoals).where(eq(learningGoals.userId, userId));
    const active = new Map(goals.filter((g) => g.active).map((g) => [g.track, g.targetDate || null]));
    if (active.size) {
      await tx.insert(learningGoals).values([...active].map(([track, targetDate]) => ({ userId, track, targetDate })));
    }
  });
}

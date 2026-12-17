import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import { getDb } from "@/db";
import { learningGoals } from "@/db/schema";
import { requireOwner } from "@/lib/auth/dal";
import { TRACKS } from "@/lib/config/policy";
import { getMessages } from "@/lib/i18n";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { user, settings } = await requireOwner();
  const t = getMessages(settings.uiLocale);
  const goals = await getDb().select().from(learningGoals).where(eq(learningGoals.userId, user.id));
  return (
    <>
      <h1 className="text-2xl font-semibold">{t.settings.title}</h1>
      <SettingsForm
        labels={t.settings}
        trackLabels={t.tracks}
        defaults={{
          uiLocale: settings.uiLocale,
          explanationLocale: settings.explanationLocale,
          showFurigana: settings.showFurigana,
          showRomaji: settings.showRomaji,
          timezone: settings.timezone,
          minMasteryScore: settings.minMasteryScore,
          dailyMinMinutes: settings.dailyMinMinutes,
          dailyMaxMinutes: settings.dailyMaxMinutes,
          goals: TRACKS.map((track) => {
            const goal = goals.find((g) => g.track === track);
            return { track, active: Boolean(goal), targetDate: goal?.targetDate ?? "" };
          }),
        }}
      />
    </>
  );
}

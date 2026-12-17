import { z } from "zod";
import { LOCALES, POLICY, TRACKS } from "../config/policy";

const isTimezone = (value: string) => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
};
const minutes = z.number().int().min(POLICY.dailyMinutes.floor).max(POLICY.dailyMinutes.ceiling);

/** Shared by the form (client) and the server action. The server result is the one that counts. */
export const settingsSchema = z
  .object({
    uiLocale: z.enum(LOCALES),
    explanationLocale: z.enum(LOCALES),
    showFurigana: z.boolean(),
    showRomaji: z.boolean(),
    timezone: z.string().refine(isTimezone),
    minMasteryScore: z.number().int().min(POLICY.minMasteryScore.floor).max(POLICY.minMasteryScore.max),
    dailyMinMinutes: minutes,
    dailyMaxMinutes: minutes,
    goals: z.array(
      z.object({ track: z.enum(TRACKS), active: z.boolean(), targetDate: z.union([z.iso.date(), z.literal("")]) }),
    ).max(TRACKS.length),
  })
  .refine((v) => v.dailyMaxMinutes >= v.dailyMinMinutes, { path: ["dailyMaxMinutes"], message: "order" });

export type SettingsValues = z.infer<typeof settingsSchema>;

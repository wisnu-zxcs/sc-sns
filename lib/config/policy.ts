/** Learning policy (spec §4.1). The single source of truth for defaults and limits. */
export const POLICY = {
  minMasteryScore: { default: 85, floor: 85, max: 100 },
  /** Fixed by spec §4.2: a high score never compensates for a wrong critical answer. */
  criticalAccuracy: 100,
  dailyMinutes: { min: 120, max: 180, floor: 15, ceiling: 600 },
} as const;

export const TRACKS = ["jlpt_n4", "jft_a2", "ssw_food"] as const;
export type Track = (typeof TRACKS)[number];

export const LOCALES = ["en", "id"] as const;
export type Locale = (typeof LOCALES)[number];

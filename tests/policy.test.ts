import { describe, expect, it } from "vitest";
import { checkAccess } from "../lib/auth/policy";
import { dictionaries } from "../lib/i18n";
import { settingsSchema, type SettingsValues } from "../lib/settings/schema";

const owner = { id: "1", email: "owner@example.com", emailVerified: true };

describe("private access", () => {
  const check = (user = owner, providers = ["google"], allowed: string | undefined = "Owner@Example.com") =>
    checkAccess(user, providers, allowed);
  it("admits the owner with Google", () => expect(check()).toBeNull());
  it("fails closed without ALLOWED_EMAIL", () => expect(checkAccess(owner, ["google"], undefined)).toBe("not_configured"));
  it("rejects other emails", () => expect(check({ ...owner, email: "x@example.com" })).toBe("wrong_email"));
  it("rejects unverified emails", () => expect(check({ ...owner, emailVerified: false })).toBe("unverified"));
  it("rejects password accounts, even when linked to Google", () => {
    expect(check(owner, ["credential"])).toBe("wrong_provider");
    expect(check(owner, ["google", "credential"])).toBe("wrong_provider");
  });
});

const valid: SettingsValues = {
  uiLocale: "en", explanationLocale: "id", showFurigana: true, showRomaji: false, timezone: "Asia/Tokyo",
  minMasteryScore: 85, dailyMinMinutes: 120, dailyMaxMinutes: 180, goals: [],
};

describe("settings validation", () => {
  const ok = (patch: object) => settingsSchema.safeParse({ ...valid, ...patch }).success;
  it("accepts the defaults", () => expect(ok({})).toBe(true));
  it("never allows a mastery score below 85", () => expect(ok({ minMasteryScore: 84 })).toBe(false));
  it("rejects a maximum below the minimum", () => expect(ok({ dailyMaxMinutes: 60 })).toBe(false));
  it("rejects unknown time zones and dates", () => {
    expect(ok({ timezone: "Mars/Base" })).toBe(false);
    expect(ok({ goals: [{ track: "jlpt_n4", active: true, targetDate: "2027-13-40" }] })).toBe(false);
  });
});

describe("localisation", () => {
  const keys = (o: object, prefix = ""): string[] =>
    Object.entries(o).flatMap(([k, v]) => (typeof v === "string" ? [prefix + k] : keys(v, `${prefix}${k}.`)));
  it("has the same keys in English and Indonesian", () => expect(keys(dictionaries.id)).toEqual(keys(dictionaries.en)));
});

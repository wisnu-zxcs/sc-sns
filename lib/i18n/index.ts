import type { Locale } from "../config/policy";
import { en, type Messages } from "./en";
import { id } from "./id";

export const dictionaries: Record<Locale, Messages> = { en, id };
export const getMessages = (locale: Locale = "en") => dictionaries[locale];
export const format = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (match, key) => String(values[key] ?? match));
export type { Messages };

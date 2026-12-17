"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/auth/dal";
import { saveSettings } from "./save";
import { settingsSchema } from "./schema";

export async function updateSettings(input: unknown): Promise<"saved" | "invalid" | "failed"> {
  const { user } = await requireOwner();
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return "invalid";
  try {
    await saveSettings(user.id, parsed.data);
  } catch (error) {
    console.error("Saving settings failed", error);
    return "failed";
  }
  revalidatePath("/", "layout");
  return "saved";
}

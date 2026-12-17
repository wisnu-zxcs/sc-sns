import "server-only";
import { sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getDb } from "@/db";
import { appUsers, userSettings } from "@/db/schema";
import { checkAccess, type AuthUser, type Denial } from "./policy";
import { isAuthConfigured } from "./server";

/**
 * Asks Neon Auth on every request, so a revoked session stops working at once.
 * Read only: unlike the SDK's getSession it never tries to set cookies during rendering.
 */
async function fetchSessionUser(): Promise<AuthUser | null> {
  const jar = await cookies();
  const header = jar
    .getAll()
    .filter((c) => c.name.includes("neon-auth"))
    .map((c) => `${c.name}=${c.value}`)
    .join("; ");
  if (!header) return null;

  const base = process.env.NEON_AUTH_BASE_URL!.replace(/\/$/, "");
  const response = await fetch(`${base}/get-session`, { headers: { Cookie: header }, cache: "no-store" });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`Sign-in service returned ${response.status}`);
  const body = (await response.json()) as { user?: AuthUser } | null;
  return body?.user ?? null;
}

export type Access =
  | { status: "signed_out" }
  | { status: "denied"; reason: Denial }
  | { status: "ok"; user: typeof appUsers.$inferSelect; settings: typeof userSettings.$inferSelect };

export const getAccess = cache(async (): Promise<Access> => {
  // Read cookies first: this marks every caller as rendered per request.
  await cookies();
  if (!isAuthConfigured()) return { status: "denied", reason: "not_configured" };

  const sessionUser = await fetchSessionUser();
  if (!sessionUser) return { status: "signed_out" };

  const db = getDb();
  const linked = await db.execute<{ providerId: string }>(
    sql`select "providerId" from neon_auth.account where "userId"::text = ${sessionUser.id}`,
  );
  const reason = checkAccess(sessionUser, linked.rows.map((r) => r.providerId), process.env.ALLOWED_EMAIL);
  if (reason) return { status: "denied", reason };

  const [user] = await db
    .insert(appUsers)
    .values({ authUserId: sessionUser.id, email: sessionUser.email, name: sessionUser.name ?? "" })
    .onConflictDoUpdate({
      target: appUsers.authUserId,
      set: { email: sessionUser.email, name: sessionUser.name ?? "" },
    })
    .returning();
  await db.insert(userSettings).values({ userId: user.id }).onConflictDoNothing();
  const settings = await db.query.userSettings.findFirst({
    where: (s, { eq }) => eq(s.userId, user.id),
  });
  return { status: "ok", user, settings: settings! };
});

/** Call in every protected page and server action. */
export async function requireOwner() {
  const access = await getAccess();
  if (access.status === "ok") return access;
  redirect(access.status === "denied" ? `/sign-in?error=${access.reason}` : "/sign-in");
}

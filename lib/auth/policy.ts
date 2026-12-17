/** Who may use this private app. Pure functions, so they can be tested directly. */
export type AuthUser = { id: string; email: string; name?: string | null; emailVerified?: boolean };
export type Denial = "not_configured" | "wrong_email" | "unverified" | "wrong_provider";

export function checkAccess(
  user: AuthUser,
  providers: string[],
  allowedEmail: string | undefined,
): Denial | null {
  const allowed = allowedEmail?.trim().toLowerCase();
  if (!allowed) return "not_configured";
  if (user.email.trim().toLowerCase() !== allowed) return "wrong_email";
  if (user.emailVerified !== true) return "unverified";
  // A password account on the same user would be a second way in that Google does not guard.
  if (!providers.includes("google") || providers.includes("credential")) return "wrong_provider";
  return null;
}

import "server-only";
import { createNeonAuth } from "@neondatabase/auth/next/server";

let auth: ReturnType<typeof createNeonAuth> | undefined;

export function isAuthConfigured() {
  return Boolean(
    process.env.NEON_AUTH_BASE_URL &&
      (process.env.NEON_AUTH_COOKIE_SECRET?.length ?? 0) >= 32 &&
      process.env.ALLOWED_EMAIL &&
      process.env.DATABASE_URL,
  );
}

/** Lazy, so that `next build` does not need secrets. */
export function getAuth() {
  auth ??= createNeonAuth({
    baseUrl: process.env.NEON_AUTH_BASE_URL!,
    cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET! },
  });
  return auth;
}

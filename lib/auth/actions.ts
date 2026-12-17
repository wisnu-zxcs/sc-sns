"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth, isAuthConfigured } from "./server";

export async function signInWithGoogle() {
  if (!isAuthConfigured()) redirect("/sign-in?error=not_configured");
  const origin = (await headers()).get("origin");
  const { data, error } = await getAuth().signIn.social({
    provider: "google",
    callbackURL: `${origin}/dashboard`,
  });
  if (error || !data?.url) {
    console.error("Google sign-in failed to start", error);
    redirect("/sign-in?error=sign_in_failed");
  }
  redirect(data.url);
}

export async function signOut() {
  await getAuth().signOut();
  redirect("/sign-in");
}

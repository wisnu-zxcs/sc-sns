import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { signInWithGoogle, signOut } from "@/lib/auth/actions";
import { getAccess } from "@/lib/auth/dal";
import { getMessages } from "@/lib/i18n";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignIn({ searchParams }: PageProps<"/sign-in">) {
  const access = await getAccess();
  if (access.status === "ok") redirect("/dashboard");

  const t = getMessages().signIn;
  const code = access.status === "denied" ? access.reason : (await searchParams).error;
  const error = typeof code === "string" && Object.hasOwn(t.errors, code) ? t.errors[code as keyof typeof t.errors] : null;
  const canSignOut = access.status === "denied" && access.reason !== "not_configured";

  return (
    <main className="mx-auto flex min-h-dvh max-w-md items-center px-4">
      <Card className="w-full space-y-4">
        <h1 className="text-xl font-semibold">{t.title}</h1>
        <p className="text-sm text-muted-foreground">{t.note}</p>
        {error && <p role="alert" className="rounded-md border border-error p-3 text-sm">{error}</p>}
        {access.status === "signed_out" && (
          <form action={signInWithGoogle}><Button className="w-full">{t.google}</Button></form>
        )}
        {canSignOut && (
          <form action={signOut}><Button variant="outline" className="w-full">{t.signOutFirst}</Button></form>
        )}
      </Card>
    </main>
  );
}

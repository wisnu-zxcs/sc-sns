import { count, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { getDb } from "@/db";
import { learningGoals, lessons } from "@/db/schema";
import { requireOwner } from "@/lib/auth/dal";
import { format, getMessages } from "@/lib/i18n";

export const metadata: Metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const { user, settings } = await requireOwner();
  const t = getMessages(settings.uiLocale);
  const d = t.dashboard;
  const db = getDb();
  const [goals, [published]] = await Promise.all([
    db.select().from(learningGoals).where(eq(learningGoals.userId, user.id)),
    db.select({ total: count() }).from(lessons).where(eq(lessons.status, "published")),
  ]);

  return (
    <>
      <h1 className="text-2xl font-semibold">{d.greeting}{user.name ? `, ${user.name}` : ""}</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardTitle>{d.goals}</CardTitle>
          {goals.length === 0 ? (
            <p className="mb-4 text-muted-foreground">{d.noGoals}</p>
          ) : (
            <ul className="mb-4 space-y-2">
              {goals.map((goal) => (
                <li key={goal.track} className="flex justify-between gap-4">
                  <span className="font-medium">{t.tracks[goal.track]}</span>
                  <span className="text-muted-foreground">{goal.targetDate ?? d.noDate}</span>
                </li>
              ))}
            </ul>
          )}
          <Button asChild variant="outline"><Link href="/settings">{d.chooseGoals}</Link></Button>
        </Card>
        <Card>
          <CardTitle>{d.target}</CardTitle>
          <p className="text-3xl font-semibold tabular-nums">{settings.dailyMinMinutes}–{settings.dailyMaxMinutes}</p>
          <p className="text-muted-foreground">{d.minutes}</p>
        </Card>
        <Card>
          <CardTitle>{d.mastery}</CardTitle>
          <p>{format(d.masteryRule, { score: settings.minMasteryScore })}</p>
        </Card>
        <Card>
          <CardTitle>{d.curriculum}</CardTitle>
          <p className="text-3xl font-semibold tabular-nums">{published.total}</p>
          {published.total === 0 && <p className="text-muted-foreground">{d.noLessons}</p>}
        </Card>
      </div>
    </>
  );
}

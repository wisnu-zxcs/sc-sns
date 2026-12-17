import type { learningReferences } from "@/db/schema";
import type { Messages } from "@/lib/i18n";
import { Card, CardTitle } from "@/components/ui/card";

type Reference = typeof learningReferences.$inferSelect;

export function References({ items, t, c }: { items: Reference[]; t: Messages["curriculum"]; c: Messages["content"] }) {
  return (
    <Card>
      <CardTitle>{t.references}</CardTitle>
      {items.length === 0 ? (
        <p className="text-muted-foreground">{t.noReferences}</p>
      ) : (
        <ol className="list-decimal space-y-3 pl-5 text-sm">
          {items.map((r) => (
            <li key={r.id}>
              <p>
                {[r.author, r.publisher].filter(Boolean).join(", ")}
                {(r.author || r.publisher) && ". "}
                <cite className="font-medium">{r.title}</cite>. {c.sourceTypes[r.sourceType]}.
                {[
                  r.edition && `${c.reference.edition} ${r.edition}`,
                  r.chapter && `${c.reference.chapter} ${r.chapter}`,
                  r.page && `${c.reference.page} ${r.page}`,
                  r.videoTimestamp && `${c.reference.videoTimestamp} ${r.videoTimestamp}`,
                  r.isbn && `ISBN ${r.isbn}`,
                ].filter(Boolean).map((part) => ` ${part}.`)}
              </p>
              {r.url && <a href={r.url} target="_blank" rel="noreferrer" className="break-all text-primary underline">{r.url}</a>}
              <p className="text-muted-foreground">
                {r.verification === "verified" ? t.verified : t.unverified}
                {r.accessedOn && ` · ${t.accessed} ${r.accessedOn}`}
                {r.notes && ` · ${r.notes}`}
              </p>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-4 text-xs text-muted-foreground">{t.original}</p>
    </Card>
  );
}

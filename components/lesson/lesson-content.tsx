import type { Block } from "@/lib/curriculum/blocks";
import { parseFurigana, spokenJapanese } from "@/lib/curriculum/furigana";
import type { Locale } from "@/lib/config/policy";
import { Card } from "@/components/ui/card";
import { SpeakButton } from "./speak-button";

export type DisplayOptions = { locale: Locale; showFurigana: boolean; showRomaji: boolean; playLabel: string };

function Japanese({ text, furigana }: { text: string; furigana: boolean }) {
  return (
    <span lang="ja">
      {parseFurigana(text).map((s, i) =>
        s.reading && furigana ? <ruby key={i}>{s.text}<rp>(</rp><rt>{s.reading}</rt><rp>)</rp></ruby> : <span key={i}>{s.text}</span>,
      )}
    </span>
  );
}

export function LessonContent({ blocks, options }: { blocks: Block[]; options: DisplayOptions }) {
  const { locale, showFurigana, showRomaji, playLabel } = options;
  const pick = (en: string, id: string) => (locale === "id" ? id || en : en || id);
  const speak = (text: string) => <SpeakButton text={spokenJapanese(text)} label={playLabel} />;

  return (
    <div className="space-y-4" lang={locale}>
      {blocks.map((block, index) => {
        switch (block.type) {
          case "explanation":
            return <Card key={index}><p className="whitespace-pre-line leading-7">{pick(block.textEn, block.textId)}</p></Card>;
          case "note":
            return <p key={index} className="whitespace-pre-line rounded-md border-l-4 border-warning bg-card p-4 leading-7">{pick(block.textEn, block.textId)}</p>;
          case "kana":
            return (
              <ul key={index} className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                {block.items.map((item, i) => (
                  <li key={i} className="rounded-lg border border-border bg-card p-4 text-center">
                    <p lang="ja" className="text-5xl">{item.kana}</p>
                    {/* Kana lessons teach the sound, so their romaji is always shown. */}
                    <p className="mt-2 font-semibold">{item.romaji}</p>
                    <p className="text-sm text-muted-foreground">{pick(item.noteEn, item.noteId)}</p>
                    {speak(item.kana)}
                  </li>
                ))}
              </ul>
            );
          case "example":
            return (
              <Card key={index} className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-2xl leading-loose"><Japanese text={block.japanese} furigana={showFurigana} /></p>
                  {showRomaji && block.romaji && <p className="text-sm italic">{block.romaji}</p>}
                  <p className="text-muted-foreground">{pick(block.translationEn, block.translationId)}</p>
                </div>
                {speak(block.japanese)}
              </Card>
            );
          case "vocabulary":
            return (
              <Card key={index} className="divide-y divide-border py-2">
                {block.items.map((item, i) => (
                  <div key={i} className="flex items-center justify-between gap-3 py-2">
                    <p className="text-xl"><Japanese text={item.japanese} furigana={showFurigana} /></p>
                    <p className="flex-1 text-right">
                      {pick(item.meaningEn, item.meaningId)}
                      {showRomaji && <span className="block text-sm italic text-muted-foreground">{item.reading}</span>}
                    </p>
                    {speak(item.japanese)}
                  </div>
                ))}
              </Card>
            );
          case "image":
            // eslint-disable-next-line @next/next/no-img-element -- remote hosts are chosen by the author
            return block.url ? <img key={index} src={block.url} alt={pick(block.altEn, block.altId)} className="max-w-full rounded-lg" /> : null;
          case "audio":
            return block.url ? (
              <figure key={index} className="space-y-1">
                <figcaption className="text-sm font-medium">{pick(block.labelEn, block.labelId)}</figcaption>
                <audio controls preload="none" src={block.url} className="w-full" />
              </figure>
            ) : null;
        }
      })}
    </div>
  );
}

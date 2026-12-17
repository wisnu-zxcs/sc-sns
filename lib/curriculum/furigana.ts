export type Segment = { text: string; reading?: string };

/** `{漢字|かんじ}` marks the reading of a word. Everything else is plain text. */
export function parseFurigana(input: string): Segment[] {
  return input
    .split(/(\{[^{}|]+\|[^{}|]+\})/)
    .filter(Boolean)
    .map((part) => {
      const match = /^\{([^{}|]+)\|([^{}|]+)\}$/.exec(part);
      return match ? { text: match[1], reading: match[2] } : { text: part };
    });
}

export const plainJapanese = (input: string) => parseFurigana(input).map((s) => s.text).join("");
/** What a speech voice should read: the readings, not the kanji. */
export const spokenJapanese = (input: string) => parseFurigana(input).map((s) => s.reading ?? s.text).join("");

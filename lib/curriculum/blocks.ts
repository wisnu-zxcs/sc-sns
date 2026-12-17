import { z } from "zod";

const text = z.string().trim().max(5000);
const short = z.string().trim().max(300);
// Only https, so content can never carry a script or data URL.
const mediaUrl = z.union([z.literal(""), z.url({ protocol: /^https$/ }).max(1000)]);

export const blockSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("explanation"), textEn: text, textId: text }),
  z.object({ type: z.literal("note"), textEn: text, textId: text }),
  z.object({
    type: z.literal("kana"),
    items: z.array(z.object({ kana: short, romaji: short, noteEn: short, noteId: short })).max(120),
  }),
  z.object({ type: z.literal("example"), japanese: short, romaji: short, translationEn: short, translationId: short }),
  z.object({
    type: z.literal("vocabulary"),
    items: z.array(z.object({ japanese: short, reading: short, meaningEn: short, meaningId: short })).max(200),
  }),
  z.object({ type: z.literal("image"), url: mediaUrl, altEn: short, altId: short }),
  z.object({ type: z.literal("audio"), url: mediaUrl, labelEn: short, labelId: short }),
]);

export type Block = z.infer<typeof blockSchema>;
export type BlockType = Block["type"];
export const BLOCK_TYPES: BlockType[] = ["explanation", "note", "kana", "example", "vocabulary", "image", "audio"];

export function emptyBlock(type: BlockType): Block {
  switch (type) {
    case "explanation":
    case "note":
      return { type, textEn: "", textId: "" };
    case "kana":
      return { type, items: [{ kana: "", romaji: "", noteEn: "", noteId: "" }] };
    case "example":
      return { type, japanese: "", romaji: "", translationEn: "", translationId: "" };
    case "vocabulary":
      return { type, items: [{ japanese: "", reading: "", meaningEn: "", meaningId: "" }] };
    case "image":
      return { type, url: "", altEn: "", altId: "" };
    case "audio":
      return { type, url: "", labelEn: "", labelId: "" };
  }
}

/** Publishing needs every block filled in both languages (spec §7). Notes and romaji are optional. */
export function isBlockComplete(block: Block): boolean {
  switch (block.type) {
    case "explanation":
    case "note":
      return Boolean(block.textEn && block.textId);
    case "kana":
      return block.items.length > 0 && block.items.every((i) => i.kana && i.romaji && Boolean(i.noteEn) === Boolean(i.noteId));
    case "example":
      return Boolean(block.japanese && block.translationEn && block.translationId);
    case "vocabulary":
      return block.items.length > 0 && block.items.every((i) => i.japanese && i.reading && i.meaningEn && i.meaningId);
    case "image":
      return Boolean(block.url && block.altEn && block.altId);
    case "audio":
      return Boolean(block.url && block.labelEn && block.labelId);
  }
}

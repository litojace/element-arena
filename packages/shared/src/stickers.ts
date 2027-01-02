/**
 * Comic stickers: Story mode's emotes (docs/story-stickers.md). Each chapter
 * gives one pack, four faces from its comic, in its first star chest, and an
 * achievement milestone gives one of medals (Medal Moods). A pack is a
 * reward-only item (arena_shop_items: never sold, worn in no slot); owning it
 * is owning its stickers. Shared by the server (which checks the sender owns
 * one) and the client (which draws it).
 *
 * On the wire a sticker is a quick line with one more field: `quick` is its
 * stand-in emote, `sticker` its id. An app from before stickers reads the
 * emote and shows that; the rules of an emote (who sees it in a battle,
 * "Mute others", the pace, the Plaza's pop) are its rules, unchanged.
 */
import type { ChatEmote, ChatQuick } from "./chat.js";

/** The emotes the Plaza can pop over a head too (PLAZA_EMOTES). */
export type StickerStandIn = Exclude<ChatEmote, "party" | "smile" | "sparkle">;

export interface Sticker {
  /** On the wire and in friends' kept messages: at most 24 characters. */
  id: string;
  /** The emote an app without stickers shows instead. */
  standIn: StickerStandIn;
}
export interface StickerPack {
  /** Its item (arena_shop_items). */
  item: string;
  /** The Story chapter that gives it (story/chapters); none for a pack that
   *  an achievement milestone gives (achievements/catalogue.ts). */
  chapter?: string;
  name: string;
  description: string;
  /** The Keeper's colour (its roster colour), for its reward window. */
  color: string;
  /**
   * It gives the story's end away (Fawnfare): only someone who finished its
   * chapter ever sees its pictures, name or that it is there
   * (story/stickers/secret-packs.ts). Everyone else sees the stand-ins.
   */
  secret?: true;
  stickers: readonly Sticker[];
}

/** One pack a chapter, in the story's order, then the achievements' pack. */
export const STICKER_PACKS: readonly StickerPack[] = [
  {
    item: "stickers-c1",
    chapter: "c1",
    name: "Stonewool stickers",
    description:
      "Four faces from chapter 1's comic, for chat, battles and the Plaza. The hmph is free",
    color: "#d9a35b",
    stickers: [
      { id: "c1-hmph", standIn: "cool" },
      { id: "c1-nap", standIn: "laugh" },
      { id: "c1-hello", standIn: "wave" },
      { id: "c1-dizzy", standIn: "clap" },
    ],
  },
  {
    item: "stickers-c2",
    chapter: "c2",
    name: "Low Tide stickers",
    description:
      "Four faces from chapter 2's comic, for chat, battles and the Plaza. By royal order, mostly",
    color: "#4fd6c8",
    stickers: [
      { id: "c2-awkward", standIn: "laugh" },
      { id: "c2-royal", standIn: "cool" },
      { id: "c2-oops", standIn: "laugh" },
      { id: "c2-stay", standIn: "heart" },
    ],
  },
  {
    item: "stickers-c3",
    chapter: "c3",
    name: "Lantern Yard stickers",
    description:
      "Four faces from chapter 3's comic, for chat, battles and the Plaza. One of them is not cute. It said so",
    color: "#9c7bff",
    stickers: [
      { id: "c3-boo", standIn: "wave" },
      { id: "c3-which", standIn: "cool" },
      { id: "c3-sneaky", standIn: "cool" },
      { id: "c3-not-cute", standIn: "fire" },
    ],
  },
  {
    item: "stickers-c4",
    chapter: "c4",
    name: "Dreamy stickers",
    description:
      "Four faces from chapter 4's comic, for chat, battles and the Plaza. Snack included, nap optional",
    color: "#c9a3ff",
    stickers: [
      { id: "c4-yawn", standIn: "cool" },
      { id: "c4-mochi", standIn: "heart" },
      { id: "c4-surprise", standIn: "laugh" },
      { id: "c4-help", standIn: "laugh" },
    ],
  },
  {
    item: "stickers-c5",
    chapter: "c5",
    name: "Promenade stickers",
    description:
      "Four faces from chapter 5's comic, for chat, battles and the Plaza. No photos, darling. These are fine",
    color: "#ffe27a",
    stickers: [
      { id: "c5-shiny", standIn: "heart" },
      { id: "c5-not-worried", standIn: "cool" },
      { id: "c5-iconic", standIn: "clap" },
      { id: "c5-no-photos", standIn: "laugh" },
    ],
  },
  {
    item: "stickers-c6",
    chapter: "c6",
    name: "Candlewax stickers",
    description:
      "Four faces from chapter 6's comic, for chat, battles and the Plaza. One of them is sorry. It said so twice",
    color: "#ff8a4f",
    stickers: [
      { id: "c6-hah", standIn: "laugh" },
      { id: "c6-sorry", standIn: "heart" },
      { id: "c6-look-good", standIn: "cool" },
      { id: "c6-brave", standIn: "clap" },
    ],
  },
  {
    item: "stickers-c7",
    chapter: "c7",
    name: "Coilworks stickers",
    description:
      "Four faces from chapter 7's comic, for chat, battles and the Plaza. Missing a sock? Check these first",
    color: "#ffd65b",
    stickers: [
      { id: "c7-go", standIn: "fire" },
      { id: "c7-stuck", standIn: "heart" },
      { id: "c7-sigh", standIn: "cool" },
      { id: "c7-sock", standIn: "laugh" },
    ],
  },
  {
    item: "stickers-finale",
    chapter: "finale",
    name: "High Note stickers",
    description:
      "Four faces from the finale's comic, for chat, battles and the Plaza. You know who. No spoilers",
    color: "#7fcf6a",
    secret: true,
    stickers: [
      { id: "finale-note", standIn: "clap" },
      { id: "finale-hug", standIn: "heart" },
      { id: "finale-hic", standIn: "laugh" },
      { id: "finale-bump", standIn: "fire" },
    ],
  },
  {
    item: "stickers-medal-moods",
    name: "Medal Moods",
    description:
      "Four medals with a lot to say, for chat, battles and the Plaza. The wooden one tried its best. Earn 55 medals and they're yours",
    color: "#ffc93f",
    stickers: [
      { id: "medal-smug", standIn: "cool" },
      { id: "medal-tears", standIn: "heart" },
      { id: "medal-wow", standIn: "clap" },
      { id: "medal-tried", standIn: "laugh" },
    ],
  },
];

/** Most stickers in a battle's menu and on the Plaza's wheel. */
export const STICKER_PICKS = 4;

const PACK_BY_ITEM = new Map(STICKER_PACKS.map((p) => [p.item, p]));
const STICKER_BY_ID = new Map(
  STICKER_PACKS.flatMap((pack) =>
    pack.stickers.map((sticker) => [sticker.id, { sticker, pack }] as const),
  ),
);

/** A sticker and its pack, or null when the id isn't one. */
export const stickerById = (id: unknown) =>
  (typeof id === "string" && STICKER_BY_ID.get(id)) || null;

/** The pack an item is, or null when it is something else. */
export const stickerPack = (item: string) => PACK_BY_ITEM.get(item) ?? null;

/** A chapter's pack, for its first star chest; an error if it has none. */
export function stickerPackOf(chapter: string): StickerPack {
  const pack = STICKER_PACKS.find((p) => p.chapter === chapter);
  if (!pack) throw new Error(`stickers: chapter "${chapter}" has no pack`);
  return pack;
}

/** Every sticker of the packs among these owned items, in story order. */
export const stickersOwned = (owned: readonly string[]): Sticker[] =>
  STICKER_PACKS.filter((p) => owned.includes(p.item)).flatMap((p) => [
    ...p.stickers,
  ]);

/** The same stickers, the newest chapter's pack first, each pack in order. */
export const newestFirst = (stickers: readonly Sticker[]): Sticker[] =>
  [...STICKER_PACKS]
    .reverse()
    .flatMap((p) => p.stickers.filter((s) => stickers.includes(s)));

/** What a quick line says: a preset line, or a sticker over its stand-in. */
export interface QuickSaid {
  quick: ChatQuick;
  sticker?: string;
}
/**
 * A friends' message keeps one id (arena_chat_dms.quick): a sticker's own,
 * or the preset's. `keptQuick` writes it, `saidQuick` reads it back.
 */
export const keptQuick = (said: QuickSaid): string =>
  said.sticker ?? said.quick;
export function saidQuick(kept: string): QuickSaid {
  const found = stickerById(kept);
  return found
    ? { quick: found.sticker.standIn, sticker: found.sticker.id }
    : { quick: kept as ChatQuick };
}

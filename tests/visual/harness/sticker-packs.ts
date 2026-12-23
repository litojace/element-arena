// A sticker pack's large preview, as the story map opens it from a chest's
// card, for every pack.
// Loaded in the page with `await import("/sticker-packs.ts")`.
import { STICKER_PACKS } from "../../../packages/shared/src/stickers";
import { STORY_CHAPTERS } from "../../../packages/shared/src/story/catalog";
import { FINALE_CHAPTER } from "../../../packages/shared/src/story/drafts/finale";
import { openItemPreview } from "../../../apps/client/src/item-preview";
import { noteStoryState } from "../../../apps/client/src/story/finished-chapters";
import { chapterLabel } from "../../../apps/client/src/story/world/chapter-label";
import { prizePreview } from "../../../apps/client/src/story/world/reward-view";

/** The chapters in this build, and the finale while it is a draft. */
const CHAPTERS = [
  ...STORY_CHAPTERS.filter((c) => c.id !== FINALE_CHAPTER.id),
  FINALE_CHAPTER,
];

export function openPack(item: string) {
  const pack = STICKER_PACKS.find((pack) => pack.item === item);
  if (!pack) throw new Error(`no sticker pack "${item}"`);
  const chapter = CHAPTERS.find((c) => c.id === pack.chapter);
  if (!chapter) throw new Error(`no chapter "${pack.chapter}" for "${item}"`);
  const { stars } = chapter.chests[0]!;
  openItemPreview(
    prizePreview(
      { item },
      { kind: "chest", stars, claimed: false },
      chapterLabel(chapter),
      "terradon",
    ),
  );
}

/** The finale finished while the game is open, as its last win tells it. */
export const finishFinale = () =>
  noteStoryState({
    content: 1,
    chapters: [
      {
        id: "finale",
        open: true,
        done: true,
        stars: 3,
        stages: [],
        chests: [],
      },
    ],
    needsUpdate: [],
    upcoming: [],
  });

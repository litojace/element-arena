// A sticker pack's large preview, as the story map opens it from a chest's
// card, for every pack: also those whose chapter isn't in this build yet.
// Loaded in the page with `await import("/sticker-packs.ts")`.
import { STICKER_PACKS } from "../../../packages/shared/src/stickers";
import { STORY_CHAPTERS } from "../../../packages/shared/src/story/catalog";
import { t } from "../../../apps/client/src/i18n";
import { openItemPreview } from "../../../apps/client/src/item-preview";
import { noteStoryState } from "../../../apps/client/src/story/finished-chapters";
import { stickerPicture } from "../../../apps/client/src/story/stickers/sticker-pictures";
import { prizePreview } from "../../../apps/client/src/story/world/reward-view";

/** What its chest's card reads: from its chapter's data once this build has
 * it, else as its chapter will say (docs/story/, claude/story-design). */
const TO_COME = {
  c2: { order: 2, element: "water", stars: 6 },
  c3: { order: 3, element: "shadow", stars: 6 },
  c4: { order: 4, element: "psychic", stars: 6 },
  c5: { order: 5, element: "light", stars: 6 },
  c6: { order: 6, element: "fire", stars: 6 },
  c7: { order: 7, element: "electric", stars: 6 },
  finale: { order: 8, element: "nature", stars: 5 },
} as const;
function chapterOf(id?: string) {
  // An achievement's pack has no chapter: shown as chapter 1's chest would.
  if (!id) return { order: 1, element: "earth" as const, stars: 6 };
  const chapter = STORY_CHAPTERS.find((c) => c.id === id);
  if (!chapter) return TO_COME[id as keyof typeof TO_COME];
  return {
    order: chapter.order,
    element: chapter.element.toLowerCase() as "earth",
    stars: chapter.chests[0]!.stars,
  };
}

export function openPack(item: string) {
  const pack = STICKER_PACKS.find((pack) => pack.item === item);
  if (!pack) throw new Error(`no sticker pack "${item}"`);
  const { order, element, stars } = chapterOf(pack.chapter);
  openItemPreview(
    prizePreview(
      { item },
      { kind: "chest", stars, claimed: false },
      t("storymap.chapter", {
        n: order,
        element: t(`fighters.element.${element}`),
      }),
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

/** The picture a match's loading screen waited for, as it is now. */
export function keptPicture(id: string) {
  const kept = stickerPicture(id);
  return (
    kept && {
      complete: kept.complete,
      width: kept.naturalWidth,
      src: kept.currentSrc,
    }
  );
}

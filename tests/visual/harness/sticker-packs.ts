// A sticker pack's large preview, as the story map opens it from a chest's
// card, for every pack: also those whose chapter isn't in this build yet.
// Loaded in the page with `await import("/sticker-packs.ts")`.
import { STICKER_PACKS } from "../../../packages/shared/src/stickers";
import { t } from "../../../apps/client/src/i18n";
import { openItemPreview } from "../../../apps/client/src/item-preview";
import { noteStoryState } from "../../../apps/client/src/story/finished-chapters";
import { prizePreview } from "../../../apps/client/src/story/world/reward-view";

export function openPack(item: string) {
  const pack = STICKER_PACKS.find((pack) => pack.item === item);
  if (!pack) throw new Error(`no sticker pack "${item}"`);
  openItemPreview(
    prizePreview(
      { item },
      { kind: "chest", stars: 6, claimed: false },
      t("storymap.chapter", {
        // "c4" is chapter 4; the finale, the eighth.
        n: Number(pack.chapter.slice(1)) || 8,
        element: t("fighters.element.earth"),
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

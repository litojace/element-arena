// A sticker pack's large preview, as the story map opens it from a chest's
// card, for every pack: also those whose chapter isn't in this build yet.
// Loaded in the page with `await import("/sticker-packs.ts")`.
import { STICKER_PACKS } from "../../../packages/shared/src/stickers";
import { t } from "../../../apps/client/src/i18n";
import { openItemPreview } from "../../../apps/client/src/item-preview";
import { prizePreview } from "../../../apps/client/src/story/world/reward-view";

export function openPack(item: string) {
  const at = STICKER_PACKS.findIndex((pack) => pack.item === item);
  if (at < 0) throw new Error(`no sticker pack "${item}"`);
  openItemPreview(
    prizePreview(
      { item },
      { kind: "chest", stars: 6, claimed: false },
      t("storymap.chapter", {
        n: at + 1,
        element: t("fighters.element.earth"),
      }),
      "terradon",
    ),
  );
}

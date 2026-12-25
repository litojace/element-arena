/**
 * The packs a player has but hasn't looked at in the chat's sticker tray:
 * their stickers wear the "new" mark there until the tray has been opened
 * with them in it (kept on this device). A pack owned but still hidden
 * (secret-packs.ts) isn't in the tray, so it is new on the day it shows.
 */
import {
  stickerById,
  type Sticker,
} from "../../../../../packages/shared/src/stickers";
import { savedIds, saveIds } from "./saved-ids";

const KEY = "ea-sticker-packs-seen";
let seen: string[] = savedIds(KEY) ?? [];

const packOf = ({ id }: Sticker) => stickerById(id)!.pack.item;

/** Those of a pack not looked at yet. */
export const newStickers = (shown: readonly Sticker[]) =>
  shown.filter((s) => !seen.includes(packOf(s)));

/** The tray showed them. */
export function noteStickersSeen(shown: readonly Sticker[]) {
  const packs = new Set([...seen, ...shown.map(packOf)]);
  if (packs.size === seen.length) return;
  seen = [...packs];
  saveIds(KEY, seen);
}

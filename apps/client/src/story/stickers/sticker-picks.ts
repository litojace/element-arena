/**
 * The stickers a player keeps at hand: up to four, in the battle's quick
 * chat and on the Plaza's wheel (docs/story-stickers.md). Picked in the
 * chat's sticker tray and kept on this device, like the battle's mute. Until
 * they pick, the newest pack's.
 */
import {
  newestFirst,
  STICKER_PICKS,
  type Sticker,
} from "../../../../../packages/shared/src/stickers";
import { stickerUrl } from "./sticker-pictures";

const KEY = "ea-sticker-picks";
/** The picks by id, oldest first; null until this player picks. */
let picks: string[] | null = read();

function read(): string[] | null {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return Array.isArray(saved)
      ? saved.filter((id): id is string => typeof id === "string")
      : null;
  } catch {
    return null;
  }
}

/** The stickers at hand, of those this player owns and this build shows. */
export function pickedStickers(owned: readonly Sticker[]): Sticker[] {
  const shown = owned.filter((s) => stickerUrl(s.id));
  if (!picks) return newestFirst(shown).slice(0, STICKER_PICKS);
  return picks.flatMap((id) => shown.find((s) => s.id === id) ?? []);
}

/** Pick a sticker, or let it go. A fifth takes the place of the oldest. */
export function togglePick(owned: readonly Sticker[], id: string) {
  const now = pickedStickers(owned).map((s) => s.id);
  picks = now.includes(id)
    ? now.filter((x) => x !== id)
    : [...now, id].slice(-STICKER_PICKS);
  try {
    localStorage.setItem(KEY, JSON.stringify(picks));
  } catch {
    /* No storage: for this visit. */
  }
}

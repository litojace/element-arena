/** What the Keepers' notes are called, and whose each one is. */
import type {
  KeeperNote,
  KeeperNoteId,
} from "../../../../../packages/shared/src/keeper-notes";
import { t } from "../../i18n";
import { bossName } from "../../raid-words";

export const noteName = (id: KeeperNoteId) => t(`storynotes.name.${id}`);

/** …set as a word, not shouted: Do, Rê, ミ (on the notes and their keys). */
export function spokenName(id: KeeperNoteId) {
  const name = noteName(id);
  return name.charAt(0) + name.slice(1).toLowerCase();
}

/** Whose a note is, and what wins it. */
export function noteWonBy({ id, keeper }: KeeperNote) {
  if (!keeper) return t("storynotes.locked.finale", { note: noteName(id) });
  return t("storynotes.locked", {
    note: noteName(id),
    name: bossName(keeper),
  });
}

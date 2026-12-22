/**
 * The Keeper's note a stage gives (docs/keeper-notes.md): the first clear of
 * a chapter's last stage. Shown with the stage's other prizes on the world
 * map's card and on the stage's results.
 */
import {
  keeperNote,
  notesWon,
} from "../../../../../packages/shared/src/keeper-notes";
import { STORY_CHAPTERS } from "../../../../../packages/shared/src/story/catalog";
import { t } from "../../i18n";
import { hubIcon } from "../../hub-art/icons";
import { noteName } from "../../plaza/notes/notes-bar";
import { esc } from "../../ui/components";

/** `won`: just won (the results), else still to win or won before. */
export function notePrize(stageId: string, won = false) {
  return notesWon([stageId], STORY_CHAPTERS)
    .map(
      (id) =>
        `<span class="note-prize"><i style="--note:${keeperNote(id).color}">${hubIcon("note")}</i><span>${esc(t(won ? "storynotes.prize.won" : "storynotes.prize.card", { note: noteName(id) }))}</span></span>`,
    )
    .join("");
}

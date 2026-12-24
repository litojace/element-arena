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
import { noteMarkSvg } from "../../plaza/notes/note-mark";
import { noteName } from "../../plaza/notes/note-names";
import { esc } from "../../ui/components";

/** The notes a stage's first clear gives, each through `draw`. */
const notesOf = (
  stageId: string,
  draw: (mark: string, name: string) => string,
) =>
  notesWon([stageId], STORY_CHAPTERS)
    .map((id) => draw(noteMarkSvg(keeperNote(id).color), noteName(id)))
    .join("");

/**
 * On the stage's card: the mark and the note's name, small enough to sit
 * beside the coins, so a phone's card keeps PLAY in view. What it is for is
 * read aloud and in the tooltip; the results say it in full.
 */
export const noteChip = (stageId: string) =>
  notesOf(stageId, (mark, name) => {
    const what = esc(t("storynotes.prize.card", { note: name }));
    return `<span class="note-chip" role="img" aria-label="${what}" title="${what}">${mark}<b>${esc(name)}</b></span>`;
  });

/** On the results: just won, and where to play it. */
export const noteWon = (stageId: string) =>
  notesOf(
    stageId,
    (mark, name) =>
      `<span class="note-prize">${mark}<span>${esc(t("storynotes.prize.won", { note: name }))}</span></span>`,
  );

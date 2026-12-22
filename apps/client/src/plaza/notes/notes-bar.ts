/**
 * The eight keys you play your notes on by the Plaza's fountain, a little
 * xylophone along the bottom (docs/keeper-notes.md, "The keys"). A note you
 * haven't won is a locked key; a tap on it says whose it is.
 */
import {
  KEEPER_NOTES,
  type KeeperNote,
  type KeeperNoteId,
} from "../../../../../packages/shared/src/keeper-notes";
import { RAID_BOSSES } from "../../../../../packages/shared/src/raid-roster";
import { t } from "../../i18n";
import { menuIcon } from "../../menu-icons";
import { esc, iconButton } from "../../ui/components";

export const noteName = (id: KeeperNoteId) => t(`storynotes.name.${id}`);

/** Whose a note is, and what wins it. */
export function noteWonBy({ id, keeper }: KeeperNote) {
  if (!keeper) return t("storynotes.locked.finale", { note: noteName(id) });
  return t("storynotes.locked", {
    note: noteName(id),
    name: RAID_BOSSES[keeper].name,
  });
}

function keyMarkup(note: KeeperNote, mine: boolean) {
  const octave = note.semitone === 12 ? ' class="is-high"' : "";
  const label = mine ? noteName(note.id) : noteWonBy(note);
  return `<button type="button" class="pz-note${mine ? "" : " is-locked"}" data-note="${note.id}" style="--note:${note.color}" aria-label="${esc(label)}">${mine ? "" : menuIcon("lock")}<b${octave}>${esc(noteName(note.id))}</b></button>`;
}

/** Left between the keys and whoever stands over them (px). */
const KEY_AIR = 4;

export interface NotesBar {
  readonly open: boolean;
  show(mine: ReadonlySet<KeeperNoteId>): void;
  hide(): void;
  /** How much of the screen's bottom the open keys cover (px). */
  covers(): number;
  /** Its key moves, as a struck bar does. */
  strike(note: KeeperNoteId): void;
  /** Marks the notes that ring at the fountain now. */
  ringing(notes: ReadonlySet<KeeperNoteId>): void;
}

export function notesBar(
  host: Element,
  { press, close }: { press: (note: KeeperNote) => void; close: () => void },
): NotesBar {
  const bar = document.createElement("div");
  bar.className = "pz-notes";
  bar.hidden = true;
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", t("storynotes.aria"));
  host.append(bar);
  const keyOf = (id: KeeperNoteId) =>
    bar.querySelector<HTMLElement>(`[data-note="${id}"]`);
  const pressed = (e: Event) => {
    const key =
      e.target instanceof Element &&
      e.target.closest<HTMLElement>("[data-note]");
    const note = key && KEEPER_NOTES.find((n) => n.id === key.dataset.note);
    if (note) press(note);
  };
  // A note sounds as the finger lands; a click without one (detail 0) is a
  // keyboard's or a screen reader's.
  bar.addEventListener("pointerdown", pressed);
  bar.addEventListener("click", (e) => {
    if (e.target instanceof Element && e.target.closest("[data-notes-close]"))
      close();
    else if (e.detail === 0) pressed(e);
  });
  return {
    get open() {
      return !bar.hidden;
    },
    show(mine) {
      bar.innerHTML =
        KEEPER_NOTES.map((n) => keyMarkup(n, mine.has(n.id))).join("") +
        iconButton("cancel", t("storynotes.close"), {
          class: "pz-notes-close",
          "data-notes-close": "",
        });
      bar.hidden = false;
    },
    hide() {
      bar.hidden = true;
    },
    covers: () =>
      bar.hidden ? 0 : host.clientHeight - bar.offsetTop + KEY_AIR,
    strike(id) {
      keyOf(id)?.animate(
        [
          { transform: "translateY(4px)", filter: "brightness(1.25)" },
          { transform: "none", filter: "none" },
        ],
        { duration: 260, easing: "ease-out" },
      );
    },
    ringing(notes) {
      for (const { id } of KEEPER_NOTES)
        keyOf(id)?.classList.toggle("is-ringing", notes.has(id));
    },
  };
}

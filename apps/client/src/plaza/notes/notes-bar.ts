/**
 * The eight keys you play your notes on by the Plaza's fountain: crystal
 * orbs under a night sky, along the bottom (star-orbs.ts;
 * docs/keeper-notes.md, "The keys"). A note you haven't won is a clouded,
 * locked orb; a tap on it says whose it is.
 */
import {
  KEEPER_NOTES,
  noteAudience,
  type KeeperNote,
  type KeeperNoteId,
  type NoteAudience,
} from "../../../../../packages/shared/src/keeper-notes";
import { t } from "../../i18n";
import { menuIcon } from "../../menu-icons";
import { esc, iconButton } from "../../ui/components";
import { hearersMarkup, pickHearers } from "./hearers";
import { noteName, noteWonBy, spokenName } from "./note-names";
import { orbSvg, skySvg } from "./star-orbs";

function keyMarkup(note: KeeperNote, step: number, mine: boolean) {
  const octave = note.semitone === 12 ? ' class="is-high"' : "";
  const label = mine ? noteName(note.id) : noteWonBy(note);
  return `<button type="button" class="pz-note${mine ? "" : " is-locked"}" data-note="${note.id}" style="--note:${note.color}" aria-label="${esc(label)}">${orbSvg(note.id, step, mine)}${mine ? "" : menuIcon("lock")}<b${octave}>${esc(spokenName(note.id))}</b></button>`;
}

/** Left between the keys and whoever stands over them (px). */
const KEY_AIR = 4;

export interface NotesBar {
  readonly open: boolean;
  show(mine: ReadonlySet<KeeperNoteId>): void;
  hide(): void;
  /** Where the open keys start, down the screen, less a little air (px). */
  top(): number;
  /** Its orb dips, struck. */
  strike(note: KeeperNoteId): void;
  /** Marks the notes that ring at the fountain now; `others`: those somebody
   * else played last. */
  ringing(
    notes: ReadonlySet<KeeperNoteId>,
    others: ReadonlySet<KeeperNoteId>,
  ): void;
  /** You have played all the server lets through for now. */
  resting(on: boolean): void;
}

export function notesBar(
  host: Element,
  {
    press,
    close,
    picked,
  }: {
    press: (note: KeeperNote) => void;
    close: () => void;
    /** Who hears you was picked on the tray (hearers.ts). */
    picked: (who: NoteAudience) => void;
  },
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
  const choose = (choice: HTMLElement) => {
    const who = noteAudience(choice.dataset.uiHearers);
    pickHearers(who);
    bar
      .querySelectorAll("[data-ui-hearers]")
      .forEach((b) => b.setAttribute("aria-pressed", String(b === choice)));
    picked(who);
  };
  // A note sounds as the finger lands; a click without one (detail 0) is a
  // keyboard's or a screen reader's.
  bar.addEventListener("pointerdown", pressed);
  bar.addEventListener("click", (e) => {
    if (e.target instanceof Element && e.target.closest("[data-notes-close]"))
      close();
    else if (
      e.target instanceof Element &&
      e.target.closest("[data-ui-hearers]")
    )
      choose(e.target.closest<HTMLElement>("[data-ui-hearers]")!);
    else if (e.detail === 0) pressed(e);
  });
  return {
    get open() {
      return !bar.hidden;
    },
    show(mine) {
      bar.innerHTML =
        KEEPER_NOTES.map((n, step) => keyMarkup(n, step, mine.has(n.id))).join(
          "",
        ) +
        iconButton("cancel", t("storynotes.close"), {
          class: "pz-notes-close",
          "data-notes-close": "",
        }) +
        skySvg(KEEPER_NOTES, mine) +
        hearersMarkup();
      bar.hidden = false;
    },
    hide() {
      bar.hidden = true;
    },
    // (The choice of who hears stands on the tray's top edge.)
    top: () =>
      bar.offsetTop +
      bar.querySelector<HTMLElement>(".pz-hearers")!.offsetTop -
      KEY_AIR,
    strike(id) {
      keyOf(id)?.animate(
        [
          { transform: "translateY(3px)", filter: "brightness(1.18)" },
          { transform: "none", filter: "none" },
        ],
        { duration: 420, easing: "ease-out" },
      );
    },
    ringing(notes, others) {
      for (const { id } of KEEPER_NOTES) {
        const key = keyOf(id),
          rings = notes.has(id);
        key?.classList.toggle("is-ringing", rings);
        key?.classList.toggle("is-others", rings && others.has(id));
      }
    },
    resting(on) {
      bar.classList.toggle("is-resting", on);
    },
  };
}

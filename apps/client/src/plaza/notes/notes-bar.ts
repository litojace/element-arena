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
import { noteStyle } from "./note-look";
import { chimesTray, glassTray } from "./note-trays";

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
    name: RAID_BOSSES[keeper].name,
  });
}

/**
 * A tumbler of the glass harp: the deeper its water, the lower it sings
 * (`step`: how far up the scale). Locked: dry and frosted.
 */
function glassSvg(step: number, mine: boolean) {
  const top = 15 + step * 1.7,
    // The glass narrows to its foot: half its width at a height.
    half = (y: number) => 19 - ((y - 6) / 44) * 3.4,
    wall = 1.7,
    w = half(top) - wall,
    foot = half(47) - wall;
  const water = `<path class="gl-water" d="M${22 - w} ${top}L${22 - foot} 46Q${22 - foot + 0.6} 50.4 22 50.4T${22 + foot} 46L${22 + w} ${top}Z"/><path class="gl-deep" d="M${22 - foot - 0.1} 45L${22 - foot} 46Q${22 - foot + 0.6} 50.4 22 50.4T${22 + foot} 46L${22 + foot + 0.1} 45Q22 49 ${22 - foot - 0.1} 45Z"/><ellipse class="gl-top" cx="22" cy="${top}" rx="${w}" ry="3"/><ellipse class="gl-ripple" cx="22" cy="${top}" rx="${w * 0.56}" ry="1.5"/>`;
  return `<svg class="gl" viewBox="0 0 44 56" aria-hidden="true"><path class="gl-body" d="M3 6L5.9 47Q6.6 53.4 22 53.4T38.1 47L41 6Z"/>${mine ? water : ""}<path class="gl-shine" d="M8.2 13L10 36"/><ellipse class="gl-rim" cx="22" cy="6" rx="19" ry="3.6"/></svg>`;
}

function keyMarkup(note: KeeperNote, step: number, mine: boolean) {
  const octave = note.semitone === 12 ? ' class="is-high"' : "";
  const label = mine ? noteName(note.id) : noteWonBy(note);
  const glass = noteStyle("keys") === "glass" ? glassSvg(step, mine) : "";
  return `<button type="button" class="pz-note${mine ? "" : " is-locked"}" data-note="${note.id}" style="--note:${note.color};--step:${step}" aria-label="${esc(label)}">${glass}${mine ? "" : menuIcon("lock")}<b${octave}>${esc(spokenName(note.id))}</b></button>`;
}

/** Left between the keys and whoever stands over them (px). */
const KEY_AIR = 4;
/** The empty edge of the way out's touch area, round its disc (px). */
const CLOSE_AIR = 10;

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
  bar.dataset.look = noteStyle("keys");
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
        KEEPER_NOTES.map((n, step) => keyMarkup(n, step, mine.has(n.id))).join(
          "",
        ) +
        iconButton("cancel", t("storynotes.close"), {
          class: "pz-notes-close",
          "data-notes-close": "",
        }) +
        (noteStyle("keys") === "glass"
          ? glassTray(KEEPER_NOTES, mine)
          : chimesTray());
      bar.hidden = false;
    },
    hide() {
      bar.hidden = true;
    },
    covers() {
      if (bar.hidden) return 0;
      // The way out may stand over the tray's edge: its disc counts too.
      const close = bar.querySelector<HTMLElement>("[data-notes-close]"),
        over = Math.min(0, (close?.offsetTop ?? 0) + CLOSE_AIR);
      return host.clientHeight - bar.offsetTop - over + KEY_AIR;
    },
    strike(id) {
      keyOf(id)?.animate(
        [
          { transform: "translateY(3px)", filter: "brightness(1.18)" },
          { transform: "none", filter: "none" },
        ],
        { duration: 420, easing: "ease-out" },
      );
    },
    ringing(notes) {
      for (const { id } of KEEPER_NOTES)
        keyOf(id)?.classList.toggle("is-ringing", notes.has(id));
    },
  };
}

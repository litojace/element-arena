/**
 * A floor game's eight notes, in a strip of night sky with a brass edge
 * (docs/story-finale.md, "The row of notes"): the Plaza's crystal balls
 * (plaza/notes/note-orb.ts) on one line of stars. Every look of every note is
 * made once, as the HUD is built behind the loading screen; in the fight a
 * note's `data-lit` fades one in over another (themes/poster/note-row.css),
 * and nothing in the strip moves or grows: each name's room is held from the
 * start by the name itself, unseen (`data-room`).
 */
import type { Snapshot } from "@arena/shared";
import { NOTE_IDS } from "../../../../../packages/shared/src/keeper-notes";
import { setHudAttribute, setHudText } from "../../hud-dom";
import { t } from "../../i18n";
import {
  frostedOrb,
  litOrb,
  pearlOrb,
  wakingOrb,
} from "../../plaza/notes/note-orb";
import { partsMarkup } from "../../plaza/notes/picture-parts";
import { noteTone } from "../octave/note-colours";
import { noteName } from "../octave/note-words";
import { eighthButton, floorNotes } from "./floor-rules";

/** A note in the row: not played yet, being played, just missed (the same
 * note comes again), or held. */
export type NoteLit = "no" | "now" | "sour" | "yes";

const EIGHTH = NOTE_IDS.length - 1;

/** How each of the eight stands in this room. */
export function rowNotes(state: Pick<Snapshot, "story" | "players">) {
  const { held, playing } = floorNotes(state),
    missed = state.story?.octave?.step === "sour",
    asks = eighthButton(state) === "asks";
  return NOTE_IDS.map((_, i): NoteLit => {
    if (i < held) return "yes";
    if (i === playing) return missed ? "sour" : "now";
    return i === EIGHTH && asks ? "now" : "no";
  });
}

/** Its name is known once its Keeper plays it; the eighth's, once it rings. */
const nameOf = (i: number, lit: NoteLit) =>
  lit === "no" || (i === EIGHTH && lit !== "yes") ? "?" : noteName(i);

const layer = (look: string, markup: string) =>
  `<svg class="${look}" viewBox="-20 -20 40 40" aria-hidden="true">${markup}</svg>`;
const star = (x: number, y: number, size: number) =>
  `<path class="nr-star" transform="translate(${x} ${y}) scale(${size})" d="M0 -5L1.2 -1.2L5 0L1.2 1.2L0 5L-1.2 1.2L-5 0L-1.2 -1.2Z"/>`;
const RING = `<circle class="nr-ring-edge" r="14.6"/><circle class="nr-ring-line" r="14.6"/>${star(0, -14.6, 1)}`;

/** The row, empty of news: `row` is the HUD's list. */
export function buildNoteRow(row: HTMLElement) {
  row.setAttribute("aria-label", t("story.notes.label"));
  row.innerHTML = NOTE_IDS.map((id, i) => {
    const last = i === EIGHTH,
      orb =
        layer("nr-rest", partsMarkup(last ? pearlOrb() : frostedOrb())) +
        (last ? "" : layer("nr-now", partsMarkup(wakingOrb(id)))) +
        layer("nr-held", partsMarkup(litOrb(id)) + star(9.6, -9.6, 0.9)) +
        layer("nr-ring", RING);
    return `<li class="story-note" style="--note:${noteTone(i)}"><span class="nr-orb"><i class="nr-halo"></i>${orb}</span><span class="nr-name" data-room="${noteName(i)}"><i class="nr-line"></i><b></b></span></li>`;
  }).join("");
}

/** What changed since the last snapshot, written once. */
export function paintNoteRow(row: HTMLElement, notes: readonly NoteLit[]) {
  row.querySelectorAll<HTMLElement>(".story-note").forEach((note, i) => {
    setHudAttribute(note, "data-lit", notes[i]!);
    setHudText(note.querySelector("b")!, nameOf(i, notes[i]!));
  });
}

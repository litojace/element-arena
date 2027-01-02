/**
 * The HUD of a floor game, in the raid HUD's place: the eight notes in a
 * row (note-row.ts) and the room's line under them. No bar and no clock: nobody is beaten
 * here, and nobody is hurried.
 */
import type { Snapshot } from "@arena/shared";
import { setHudText } from "../../hud-dom";
import { storyLine } from "../story-lines";
import { eighthButton } from "./floor-rules";
import { watchFloorWords } from "./floor-words";
import { buildNoteRow, paintNoteRow, rowNotes } from "./note-row";

export const showsFloorHud = (state: Snapshot) => !!eighthButton(state);

const built = new WeakSet<Element>();
function build(hud: HTMLElement) {
  const first = hud.firstElementChild;
  if (first && built.has(first)) return;
  hud.innerHTML =
    `<ol class="story-notes" data-notes></ol>` +
    `<p class="raid-callout" role="status" data-line></p>`;
  const row = hud.querySelector<HTMLElement>("[data-notes]")!;
  buildNoteRow(row);
  built.add(row);
  watchFloorWords(hud, document.getElementById("game")!.parentElement!);
}

export function paintFloorHud(hud: HTMLElement, state: Snapshot) {
  build(hud);
  paintNoteRow(hud.querySelector("[data-notes]")!, rowNotes(state));
  const line = state.raid?.message ?? "";
  setHudText(
    hud.querySelector<HTMLElement>("[data-line]")!,
    line ? storyLine(line) : "",
  );
}

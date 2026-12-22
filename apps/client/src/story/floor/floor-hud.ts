/**
 * The HUD of a floor game, in the raid HUD's place: the eight notes in a
 * row (the seven that hold, and the eighth, a cream "?" until it sounds)
 * and the room's line under them. No bar and no clock: nobody is beaten
 * here, and nobody is hurried.
 */
import type { Snapshot } from "@arena/shared";
import { OCTAVE_NOTES } from "../../../../../packages/shared/src/story/octave";
import { setHudAttribute, setHudText } from "../../hud-dom";
import { t } from "../../i18n";
import { noteName } from "../octave/note-words";
import { storyLine } from "../story-lines";
import { eighthButton } from "./floor-rules";

export const showsFloorHud = (state: Snapshot) => !!eighthButton(state);

/** Which notes show as sounded: the eighth is the last. */
const sounded = (state: Snapshot) =>
  eighthButton(state) === "sounds"
    ? OCTAVE_NOTES.length + 1
    : OCTAVE_NOTES.length;

const built = new WeakSet<Element>();
function build(hud: HTMLElement) {
  const first = hud.firstElementChild;
  if (first && built.has(first)) return;
  hud.innerHTML =
    `<ol class="story-notes" data-notes></ol>` +
    `<p class="raid-callout" role="status" data-line></p>`;
  const row = hud.querySelector("[data-notes]")!;
  for (let i = 0; i <= OCTAVE_NOTES.length; i++) {
    const chip = document.createElement("li");
    chip.className = "story-note";
    chip.dataset.note = `${i + 1}`;
    row.append(chip);
  }
  row.setAttribute("aria-label", t("story.notes.label"));
  built.add(row);
}

export function paintFloorHud(hud: HTMLElement, state: Snapshot) {
  build(hud);
  const lit = sounded(state);
  hud.querySelectorAll<HTMLElement>(".story-note").forEach((chip, i) => {
    const on = i < lit;
    setHudAttribute(chip, "data-lit", on ? "yes" : "no");
    setHudText(chip, on ? noteName(i) : "?");
  });
  const line = state.raid?.message ?? "";
  setHudText(
    hud.querySelector<HTMLElement>("[data-line]")!,
    line ? storyLine(line) : "",
  );
}

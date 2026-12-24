/**
 * The HUD of a floor game, in the raid HUD's place: the eight notes in a
 * row (those that hold, the one a Keeper is playing, and a cream "?" for what
 * hasn't sounded, the eighth last)
 * and the room's line under them. No bar and no clock: nobody is beaten
 * here, and nobody is hurried.
 */
import type { Snapshot } from "@arena/shared";
import { OCTAVE_NOTES } from "../../../../../packages/shared/src/story/octave";
import { setHudAttribute, setHudText } from "../../hud-dom";
import { t } from "../../i18n";
import { noteTone } from "../octave/note-colours";
import { noteName } from "../octave/note-words";
import { storyLine } from "../story-lines";
import { eighthButton, floorNotes } from "./floor-rules";
import { watchFloorWords } from "./floor-words";

export const showsFloorHud = (state: Snapshot) => !!eighthButton(state);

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
    chip.style.setProperty("--note", noteTone(i));
    row.append(chip);
  }
  row.setAttribute("aria-label", t("story.notes.label"));
  built.add(row);
  watchFloorWords(hud, document.getElementById("game")!.parentElement!);
}

export function paintFloorHud(hud: HTMLElement, state: Snapshot) {
  build(hud);
  const { held, playing } = floorNotes(state);
  hud.querySelectorAll<HTMLElement>(".story-note").forEach((chip, i) => {
    const lit = i < held ? "yes" : i === playing ? "now" : "no";
    setHudAttribute(chip, "data-lit", lit);
    // Its place on the ring is known; its name comes with its Keeper.
    setHudText(chip, lit === "no" ? "?" : noteName(i));
  });
  const line = state.raid?.message ?? "";
  setHudText(
    hud.querySelector<HTMLElement>("[data-line]")!,
    line ? storyLine(line) : "",
  );
}

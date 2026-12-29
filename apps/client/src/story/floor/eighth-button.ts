/**
 * The eighth note's button, on a desktop's skill row and among a phone's
 * touch buttons (themes/poster/story-notes.css): "?" while it rests, the
 * note's name when it is yours to sound. Written only when it changes.
 */
import type { Snapshot } from "@arena/shared";
import { setHudAttribute } from "../../hud-dom";
import { OCTAVE_NOTES } from "../../../../../packages/shared/src/story/octave";
import { noteName } from "../octave/note-words";
import { eighthButton, nobodyIsHurt } from "./floor-rules";

export function showEighthButton(state: Snapshot) {
  const eighth = eighthButton(state);
  const mark = (name: string, on: boolean) => {
    if (document.body.classList.contains(name) !== on)
      document.body.classList.toggle(name, on);
  };
  mark("story-floor", !!eighth);
  mark("story-holds", eighth === "asks" || eighth === "sounds");
  mark("story-sung", eighth === "sounds");
  mark("story-unhurt", nobodyIsHurt(state));
  if (eighth) {
    const word = eighth === "rests" ? "?" : noteName(OCTAVE_NOTES.length);
    document
      .querySelectorAll<HTMLElement>(
        "#ability-3, .touch-buttons button.touch-ultimate",
      )
      .forEach((button) => {
        setHudAttribute(button, "data-note", word);
        setHudAttribute(button, "data-eighth", eighth);
      });
  }
  return eighth;
}

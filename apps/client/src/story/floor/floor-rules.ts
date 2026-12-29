/**
 * What a floor game changes in your hands (docs/story/finale.md, section
 * 8), read live from the snapshot; the server enforces each rule
 * (apps/server/src/story/floor/), this shows and predicts it:
 *
 * - the skills and the ultimate rest: their buttons become the notes, and
 *   the ultimate's is the eighth, a cream "?";
 * - when the last note is yours, that button alone lights, and everything
 *   else holds.
 */
import type { Input, Snapshot } from "../../../../../packages/shared/src/index";
import { OCTAVE_NOTES } from "../../../../../packages/shared/src/story/octave";

type Told = Pick<Snapshot, "story" | "players"> | undefined;

/** The eighth button: resting, asking for the last note, or sounding it. */
export type EighthButton = "rests" | "asks" | "sounds";

/** Undefined where the skills are your own. */
export function eighthButton(state: Told): EighthButton | undefined {
  const { tussle, octave } = state?.story ?? {};
  if (octave) return "rests";
  if (!tussle) return undefined;
  if (tussle.step === "bonk") return "asks";
  return tussle.step === "note" ? "sounds" : "rests";
}

/** Nothing in this room hurts anyone: no health is shown, nor who is off screen. */
export const nobodyIsHurt = (state: Told) => !!state?.story?.octave;

/** Which of the eight notes a room holds, and the one it is playing now. */
export interface FloorNotes {
  held: number;
  playing?: number;
}
export function floorNotes(state: Told): FloorNotes {
  const octave = state?.story?.octave;
  if (!octave)
    return {
      held: OCTAVE_NOTES.length + (eighthButton(state) === "sounds" ? 1 : 0),
    };
  const { note, step } = octave;
  const sounded = step === "ring" || step === "hang";
  return sounded ? { held: note + 1 } : { held: note, playing: note };
}

/** Your input as the room will play it, for your own screen's prediction. */
export function floorInput(state: Told, input: Input): Input {
  const eighth = eighthButton(state);
  if (!eighth) return input;
  const rested: Input = { ...input, skill: -1 };
  delete rested.ex;
  if (eighth === "rests") return rested;
  // Everything holds, eye to eye.
  const other = state?.players.find((p) => p.body);
  return {
    ...rested,
    ...(other ? { aimX: other.x, aimY: other.y } : {}),
    dx: 0,
    dy: 0,
    basic: false,
    dash: false,
    jump: false,
  };
}

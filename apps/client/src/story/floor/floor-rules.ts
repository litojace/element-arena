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

type Told = Pick<Snapshot, "story" | "players"> | undefined;

/** The eighth button: resting, asking for the last note, or sounding it. */
export type EighthButton = "rests" | "asks" | "sounds";

/** Undefined where the skills are your own. */
export function eighthButton(state: Told): EighthButton | undefined {
  const tussle = state?.story?.tussle;
  if (!tussle) return undefined;
  if (tussle.step === "bonk") return "asks";
  return tussle.step === "note" ? "sounds" : "rests";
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

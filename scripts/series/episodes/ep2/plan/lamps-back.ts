/** The lamps that come back in shot 63, one after another, from beside the one
 *  over the box away from us to the oven: when, and how each is heard. Read by
 *  the picture and by the sound, so that no lamp lights without its own. */
import { FPS } from "../../../engine/scene";
import { ease } from "../../../engine/time";
import type { Sound } from "./sounds";

export const LAMPS_BACK = {
  /** On shot 63's own clock. */
  first: 0.35,
  every: 0.55,
  /** Each is so long about it, and hums from then on. */
  over: 0.4,
  /** From the nearest to the farthest. */
  names: ["the nearest", "the second", "the third", "the farthest"],
} as const;
export const LAMPS_START: readonly number[] = LAMPS_BACK.names.map(
  (_, i) => LAMPS_BACK.first + i * LAMPS_BACK.every,
);
/** How many of them are lit at `t` seconds of it; a half is one coming on. */
export const litSoFar = (t: number) =>
  LAMPS_START.reduce((sum, at) => sum + ease(t, at, at + LAMPS_BACK.over), 0);
/** The first picture with any light of it: at its start there is none yet. */
const seenFrom = (start: number) => (Math.floor(start * FPS + 1e-6) + 1) / FPS;

/** Softly, with more glass in it, or with clearer clunks. */
export type LampsSound = "soft" | "clear";
export const LAMPS_SOUND: LampsSound = "soft";
/** Against a voice, in dB: the nearest lamp's clunk, how much less each one
 *  farther off has, and the hum of each. */
const HOW_LOUD: Readonly<
  Record<LampsSound, { clunk: number; farther: number; hum: number }>
> = {
  soft: { clunk: -12, farther: 1.5, hum: -22 },
  clear: { clunk: -6.5, farther: 1.5, hum: -21 },
};
export const wakes = (name: string, how: LampsSound) =>
  `a lamp wakes, ${name}: ${how === "soft" ? "a tink of glass" : "a clunk"} and a short buzz`;
export const stays = (name: string) => `its hum stays, ${name}`;

/** Their sounds, until shot 63 freezes at `until`. */
export function lampsSounds(until: number): readonly Sound[] {
  const { clunk, farther, hum } = HOW_LOUD[LAMPS_SOUND];
  return LAMPS_BACK.names.flatMap((name, i): Sound[] => {
    const at = seenFrom(LAMPS_START[i]);
    return [
      [wakes(name, LAMPS_SOUND), at, at + LAMPS_BACK.over, clunk - farther * i],
      [stays(name), at, until, hum],
    ];
  });
}

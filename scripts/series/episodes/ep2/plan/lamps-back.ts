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

/** Against a voice, in dB: each lamp's contact, from the nearest on, and the
 *  hum of each. (The softer ones farther off would be lost under the hums.) */
const HOW_LOUD = { contacts: [-9, -10.5, -11, -12.5], hum: -22 } as const;
export const wakes = (name: string) =>
  `a lamp wakes, ${name}: a tink of glass and a short buzz`;
export const stays = (name: string) => `its hum stays, ${name}`;

/** Their sounds, until shot 63 freezes at `until`. The owner's choice: A2, the
 *  soft one, of 31 December. */
export function lampsSounds(until: number): readonly Sound[] {
  const { contacts, hum } = HOW_LOUD;
  return LAMPS_BACK.names.flatMap((name, i): Sound[] => {
    const at = seenFrom(LAMPS_START[i]);
    return [
      [wakes(name), at, at + LAMPS_BACK.over, contacts[i]],
      [stays(name), at, until, hum],
    ];
  });
}

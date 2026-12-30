/** What lets a phone's small speaker give a low note: its own overtones, from
 *  about 200 to 500 Hz. The ear hears the low note they belong to. */
import type { Stretch } from "../../engine/scene";
import { ease } from "../../engine/time";
import { filter } from "../dsp";

/** Their middle in Hz, and how narrow: in step with the note there, so laid
 *  over it they add to it and never take away. */
const OVER = { hz: 315, narrow: 0.75 } as const;
export function overtonesOf(low: Float32Array) {
  const band = filter("band", OVER.hz, OVER.narrow);
  return low.map((v) => band.run(v));
}

/** How long before a word they are gone, and after it they come back. */
const MAKES_ROOM_S = 0.08;
/** 1 where nobody speaks, 0 under words. */
export const roomFrom =
  (words: readonly Stretch[]) =>
  (t: number): number =>
    words.reduce(
      (room, { from, to }) =>
        Math.min(
          room,
          1 -
            ease(t, from - MAKES_ROOM_S, from) *
              (1 - ease(t, to, to + MAKES_ROOM_S)),
        ),
      1,
    );

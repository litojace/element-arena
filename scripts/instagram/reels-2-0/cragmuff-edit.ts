/**
 * The Cragmuff fight (cragmuff-reel.ts) whole, cut twice: with its wide camera
 * and with the closer one, for the owner to choose between.
 */
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import { CRAGMUFF_REEL } from "./cragmuff-reel";
import { FPS } from "./plan";
import { PLAY_FREE, type Reel } from "./reel";

/** `turns`: how far down (px) the second line lies on bare floor. */
function cut(film: string, turns: number): Reel {
  const { blow, seconds } = CRAGMUFF_REEL[film];
  if (blow === undefined) throw new Error(`${film}: its scene has no blow`);
  return {
    // The first bonk opens bar 20.
    song: {
      track: "raid",
      from: songFrom("raid", 20 * 4, Math.round(blow * FPS)),
    },
    hits: [PLAY_FREE],
    shots: [{ film, from: 0, seconds, sound: 0 }],
    lines: [
      { text: "Hide behind a pillar.", on: [0, 0], stays: 1 },
      // Once the crack it tore in the floor has faded from under them.
      { text: "It turns!", on: [0, 0], after: 6.1, stays: 0.75, top: turns },
    ],
    end: { colour: token("--mode-raids"), seconds: 2.2 },
  };
}

export const CRAGMUFF_EDITS: Record<string, Reel> = {
  "cragmuff-wide": cut("cragmuff-pillars", 1200),
  "cragmuff-close": cut("cragmuff-closer", 1290),
};

/**
 * The 2 Jan Reel on main, cut (README.md here): the two-charge Cragmuff fight
 * (cragmuff-reel.ts) whole, its two lines, the raid song, the fight's own
 * sounds, the end card.
 */
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import { CRAGMUFF_REEL } from "./cragmuff-reel";
import { FPS } from "./plan";
import { PLAY_FREE, type Reel } from "./reel";

const FILM = "cragmuff-pillars";
const { blow, seconds } = CRAGMUFF_REEL[FILM];

export const CRAGMUFF_EDITS: Record<string, Reel> = {
  "cragmuff-2jan": {
    // The first bonk on the downbeat of bar 20.
    song: {
      track: "raid",
      from: songFrom("raid", 20 * 4, Math.round((blow ?? 0) * FPS)),
    },
    hits: [PLAY_FREE],
    shots: [{ film: FILM, from: 0, seconds, sound: 0 }],
    lines: [
      // Over the first bait, gone before the ram runs under it.
      { text: "HIDE BEHIND A PILLAR.", on: [0, 0], stays: 1.0, top: 400 },
      // As it turns round at the wall (5.5 s in the fight).
      { text: "IT TURNS!", on: [0, 0], after: 5.45, stays: 1.1 },
    ],
    end: { colour: token("--mode-raids"), seconds: 2.2 },
  },
};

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
      // Over the first bait, on the bare floor above the NE pillar.
      { text: "HIDE BEHIND A PILLAR.", on: [0, 0], stays: 1.0 },
      // As it turns round at the top wall (5.7 s), on the bare floor below
      // the NE pillar, beside its lane.
      { text: "IT TURNS!", on: [0, 0], after: 5.65, stays: 1.1, top: 1200 },
    ],
    end: { colour: token("--mode-raids"), seconds: 2.2 },
  },
};

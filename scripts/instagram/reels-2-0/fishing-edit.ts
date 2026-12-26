/**
 * "Gone fishing" (Tue 5 Jan), cut (README.md here) from one film
 * (fishing.spec.ts): the fight's close-up is the game's own and lasts about
 * seven seconds; the Reel shows two of them, near the catch.
 */
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import type { Reel } from "./reel";

/** Frames of the film: the reel just after the "!"; out of the close-up on
 *  a thrash that is whole in the picture; into the leap already under way; the end. */
const REELED = 176,
  THRASH = 342,
  LEAPING = 387,
  END = 525;
/** The close-up shown, to that thrash. */
const FIGHT = 64;
/** The bite's first frame. */
const BITE = 153;

export const FISHING_EDITS: Record<string, Reel> = {
  "fishing-5jan": {
    // The "!" on a bar's first beat.
    song: { track: "pvp", from: songFrom("pvp", 8 * 4, BITE) },
    // Fishing plays no sound in the game (plaza-fishing.ts): the song alone.
    hits: [],
    shots: [
      { film: "fishing", from: 0, seconds: REELED / 30 },
      {
        film: "fishing",
        from: (THRASH - FIGHT) / 30,
        seconds: FIGHT / 30,
        cut: true,
      },
      {
        film: "fishing",
        from: LEAPING / 30,
        seconds: (END - LEAPING) / 30,
        cut: true,
      },
    ],
    lines: [
      // On the grass over the pond, while they wait; gone before the friend
      // turns.
      { text: "WAIT FOR IT…", on: [0, 0], after: 0.8, stays: 2.2, top: 470 },
    ],
    end: { colour: token("--pz-act"), seconds: 2.2 },
  },
};

import { INKPURR_SHEET } from "../../sounds/game/inkpurr";
import type { BossSounds } from "../boss-kit";
import { GAME_LEVEL } from "../levels";

/** Inkpurr, a cat of ink and paper: rustles, blots and a purr. */
export const INKPURR_SOUNDS: BossSounds = {
  sheet: INKPURR_SHEET,
  hides: true,
  attacks: {
    // Lane: claws over paper, faster and faster; one swipe a lane.
    lunge: {
      warning: { clips: ["lunge-warn"], db: GAME_LEVEL.warning },
      hit: {
        clips: ["lunge-hit-1", "lunge-hit-2", "lunge-hit-3"],
        db: GAME_LEVEL.moment,
      },
    },
    // Room: the whole floor whispers.
    hands: {
      warning: { clips: ["hands-warn"], db: GAME_LEVEL.warning },
      hit: { clips: ["hands-hit"], db: GAME_LEVEL.moment },
    },
    // Circle: tink-tink on a lantern, and its light sinks.
    snuff: {
      warning: {
        clips: ["snuff-warn", "snuff-quick-warn"],
        db: GAME_LEVEL.warning - 1,
      },
      hit: { clips: ["snuff-hit"], db: GAME_LEVEL.moment },
    },
    // Circle, on somebody: two blots of ink, and a whisper.
    curse: {
      warning: { clips: ["curse-warn"], db: GAME_LEVEL.warning - 0.5 },
    },
    // Its own: a sheet torn in two.
    split: {
      warning: { clips: ["split-warn"], db: GAME_LEVEL.warning - 1 },
      hit: { clips: ["split-hit"], db: GAME_LEVEL.moment },
    },
    // Jump: one long "mrrow?" that winds up and springs.
    pulse: {
      warning: { clips: ["pulse-warn"], db: GAME_LEVEL.warning - 0.5 },
      hit: { clips: ["pulse-hit"], db: GAME_LEVEL.moment + 0.5 },
    },
    // Its Ascendant form's own (the Spire's boss floors).
    // Room: night falls, and a bell in the moonlight says where to be.
    nightfall: {
      warning: { clips: ["night-warn"], db: GAME_LEVEL.warning },
      hit: { clips: ["night-hit"], db: GAME_LEVEL.moment + 0.5 },
    },
    // Circle, from above: every body leaps, all alike.
    pounce: {
      warning: { clips: ["pounce-warn"], db: GAME_LEVEL.warning - 0.5 },
      hit: {
        clips: ["pounce-hit-1", "pounce-hit-2", "pounce-hit-3"],
        db: GAME_LEVEL.moment - 0.5,
      },
    },
  },
  moments: {
    chapter: { clips: ["chapter"], db: GAME_LEVEL.moment + 0.5 },
    beaten: { clips: ["beaten"], db: GAME_LEVEL.moment + 4 },
  },
  props: {
    flip: { clips: ["flip"], db: GAME_LEVEL.moment },
    relit: { clips: ["relit"], db: GAME_LEVEL.moment - 1 },
    // Your own: a warning as much as any.
    haunted: { clips: ["haunted"], db: GAME_LEVEL.warning - 0.5 },
    "copy-pops": {
      clips: ["copy-1", "copy-2", "copy-3"],
      db: GAME_LEVEL.moment - 2,
    },
  },
};

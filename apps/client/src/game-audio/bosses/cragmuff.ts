import { CRAGMUFF_SHEET } from "../../sounds/game/cragmuff";
import type { BossSounds } from "../boss-kit";
import { GAME_LEVEL } from "../levels";

/** Cragmuff, all stone: hooves, pebbles, and a very cross boulder. */
export const CRAGMUFF_SOUNDS: BossSounds = {
  sheet: CRAGMUFF_SHEET,
  attacks: {
    // Lane: a gallop faster and faster, then the run itself.
    charge: {
      warning: {
        clips: ["charge-warn", "charge-back-warn"],
        db: GAME_LEVEL.warning,
      },
      run: { clips: ["charge-run"], db: -18 },
    },
    // Lane: a rattle of pebbles.
    volley: {
      warning: { clips: ["volley-warn"], db: GAME_LEVEL.warning - 0.5 },
      hit: { clips: ["volley-hit"], db: GAME_LEVEL.moment - 1 },
    },
    // Jump: one breath in that snaps up.
    slam: {
      warning: { clips: ["slam-warn"], db: GAME_LEVEL.warning - 0.5 },
      hit: { clips: ["slam-hit"], db: GAME_LEVEL.moment + 1 },
    },
    // Circle, from above: knock-knock, and a rock whistles down.
    debris: {
      warning: { clips: ["debris-warn"], db: GAME_LEVEL.warning - 1 },
      hit: {
        clips: ["debris-hit-1", "debris-hit-2", "debris-hit-3"],
        db: GAME_LEVEL.moment - 1.5,
      },
    },
    // Circle, from below: knock-knock, and the ground shakes; three bursts,
    // each a step higher.
    eruption: {
      warning: {
        clips: ["eruption-warn", "eruption-next-warn"],
        db: GAME_LEVEL.warning - 0.5,
      },
      hit: {
        clips: ["eruption-hit-1", "eruption-hit-2", "eruption-hit-3"],
        db: GAME_LEVEL.moment - 1,
        pick: "nth",
      },
    },
    // Together: a warm toll once a second.
    share: {
      warning: { clips: ["share-warn"], db: GAME_LEVEL.warning - 1 },
      hit: { clips: ["share-hit"], db: GAME_LEVEL.moment + 1 },
    },
    // Its Ascendant form's own (the Spire's boss floors).
    // Lane: the gallop; then the lane it ran splits and bursts.
    avalanche: {
      warning: { clips: ["charge-warn"], db: GAME_LEVEL.warning },
      run: { clips: ["charge-run"], db: -18 },
    },
    fissure: {
      warning: { clips: ["eruption-warn"], db: GAME_LEVEL.warning - 0.5 },
      hit: { clips: ["fissure-hit"], db: GAME_LEVEL.moment },
    },
    // Jump, and jump again: two heaves, two rings.
    "twin-slam": {
      warning: { clips: ["twin-warn"], db: GAME_LEVEL.warning - 0.5 },
      hit: { clips: ["slam-hit"], db: GAME_LEVEL.moment + 1 },
    },
  },
  moments: {
    pillar: { clips: ["pillar"], db: GAME_LEVEL.moment },
    ring: { clips: ["ring"], db: -20 },
    chapter: { clips: ["chapter"], db: GAME_LEVEL.moment + 0.5 },
    // The end of the raid: at least as loud as the fall it replaces.
    beaten: { clips: ["beaten"], db: GAME_LEVEL.moment + 4 },
  },
};

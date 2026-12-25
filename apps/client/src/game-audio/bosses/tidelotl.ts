import { TIDELOTL_SHEET } from "../../sounds/game/tidelotl";
import type { BossSounds } from "../boss-kit";
import { GAME_LEVEL } from "../levels";

/** Tidelotl, all water: bubbles, splashes and a gulp for a voice. */
export const TIDELOTL_SOUNDS: BossSounds = {
  sheet: TIDELOTL_SHEET,
  attacks: {
    // Circle, from below: bloop-bloop, and it comes up at you. (Swimming
    // home, which hurts nobody, has no sound.)
    dive: {
      warning: { clips: ["dive-warn"], db: GAME_LEVEL.warning },
      hit: { clips: ["dive-hit"], db: GAME_LEVEL.moment + 1 },
    },
    // Jump: its tail, as a strand runs out.
    slam: {
      warning: { clips: ["tail-warn"], db: GAME_LEVEL.warning - 0.5 },
      hit: { clips: ["tail-hit"], db: GAME_LEVEL.moment },
    },
    // Room, three times: the sea rears up, fills up, or drains away.
    wave: {
      warning: { clips: ["wave-warn"], db: GAME_LEVEL.warning },
      hit: { clips: ["wave-hit"], db: GAME_LEVEL.moment - 1 },
    },
    hightide: {
      warning: { clips: ["tide-warn"], db: GAME_LEVEL.warning },
      hit: { clips: ["tide-hit"], db: GAME_LEVEL.moment },
    },
    undertow: {
      warning: { clips: ["undertow-warn"], db: GAME_LEVEL.warning - 0.5 },
      run: { clips: ["pull"], db: -22 },
    },
    bubbles: {
      warning: { clips: ["bubbles-warn"], db: GAME_LEVEL.warning - 1 },
    },
    // Circle: a bubble is blown up round somebody.
    prison: {
      warning: { clips: ["prison-warn"], db: GAME_LEVEL.warning },
      hit: { clips: ["prison-hit"], db: GAME_LEVEL.moment },
    },
    // Its Ascendant form's own (the Spire's boss floors).
    // Room, and no jump clears it: find the calm lane.
    breaker: {
      warning: { clips: ["breaker-warn"], db: GAME_LEVEL.warning },
      hit: { clips: ["wave-hit"], db: GAME_LEVEL.moment },
    },
    // Circle, from below: three in a row, each higher.
    geyser: {
      warning: { clips: ["geyser-warn"], db: GAME_LEVEL.warning - 0.5 },
      hit: {
        clips: ["geyser-hit-1", "geyser-hit-2", "geyser-hit-3"],
        db: GAME_LEVEL.moment - 1,
        pick: "nth",
      },
    },
  },
  moments: {
    chapter: { clips: ["chapter"], db: GAME_LEVEL.moment + 0.5 },
    beaten: { clips: ["beaten"], db: GAME_LEVEL.moment + 4 },
  },
  props: {
    pop: { clips: ["pop-1", "pop-2", "pop-3"], db: -22 },
    // Everyone's: only the others can get them out in time.
    hurry: {
      clips: ["hurry-1", "hurry-2", "hurry-3"],
      db: GAME_LEVEL.moment,
      pick: "nth",
    },
    freed: { clips: ["freed"], db: GAME_LEVEL.moment - 1 },
    sinks: { clips: ["sinks"], db: GAME_LEVEL.moment - 1 },
    ebb: { clips: ["ebb"], db: GAME_LEVEL.moment - 2 },
  },
};

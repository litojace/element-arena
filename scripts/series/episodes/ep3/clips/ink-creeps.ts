/** Shot 57: Coilemur turns, and ink comes over the wet floor from the black
 *  under the tank. */
import { alive, blinks } from "../../../engine/acting";
import { bump, ease, mix } from "../../../engine/time";
import { leansBack, tilts } from "../../ep2/cast/leaning";
import { inkOnFloor, type Spill } from "../props/ink-on-floor";
import { underTheTank } from "../props/under-the-tank";
import { SECOND_VISITOR, SPILLS } from "../shots/second-visitor";
import { shotOf, type Clip } from "./clip";

const SECONDS = 2,
  /** One ear hears it, then the head, then the body. */
  HEARS = [0.24, 0.44] as const,
  HEAD_TURNS = [0.55, 0.82] as const,
  TURNS_AT = 1.02;
/** The dark swells and its pool runs out with it; the fingers come after. */
const SWELLS = [0, 1.35] as const,
  FINGERS = [0.75, 1.95] as const;
const SMALL = 0.5;
/** Below 1 the pool is wider than the dark. */
const POOL_AHEAD = 0.25;
/** The near finger lies under the dark's foot from the first, so that its
 *  corner never shows: how far that corner comes over the roof while the dark
 *  swells from nothing, and how thin the finger is before it creeps. */
const FOOT = { comes: 0.29, thin: 0.4, x: 2.14 } as const;

const [POOL, NEAR, FAR] = SPILLS;
const grown = (it: Spill, k: number): Spill => ({
  ...it,
  ...{ rx: it.rx * k, ry: it.ry * k },
  // (Out of the pool.)
  x: mix(POOL.x, it.x, k),
  y: mix(POOL.y, it.y, k),
});
function spillsAt(t: number, swells: number): Spill[] {
  const creeps = ease(t, ...FINGERS);
  return [
    grown(POOL, swells ** POOL_AHEAD),
    {
      ...NEAR,
      x: mix(FOOT.x, NEAR.x, creeps),
      y: NEAR.y + FOOT.comes * (1 - swells),
      rx: NEAR.rx * mix(FOOT.thin, 1, creeps),
    },
    grown(FAR, mix(0.1, 1, creeps)),
  ];
}

export const INK_CREEPS: Clip = {
  shot: shotOf(SECOND_VISITOR, 57),
  seconds: SECONDS,
  faces: {
    coilemur: [
      { from: 0, mood: "happy" },
      { from: HEARS[0], mood: "normal", gaze: "left" },
      { from: TURNS_AT, mood: "surprised" },
    ],
  },
  moves(t, { who }) {
    const swells = mix(SMALL, 1, ease(t, ...SWELLS)),
      turned = t >= TURNS_AT;
    return {
      things: [inkOnFloor(spillsAt(t, swells))],
      before: underTheTank({ open: 0, swells }),
      who: who.map((it) => ({
        ...it,
        facing: turned ? it.facing : "down",
        mood: turned ? it.mood : t < HEARS[0] ? "happy" : "normal",
        gaze: turned || t < HEARS[0] ? it.gaze : "left",
        mouth: turned ? it.mouth : ("shut" as const),
        act(s) {
          alive(s, t, 3, 0.8);
          if (!turned) {
            s.p.ears.rotation -= 0.16 * ease(t, ...HEARS);
            tilts(s, -5 * ease(t, ...HEAD_TURNS));
          }
          // It turns on a small hop.
          s.move(0, -4 * bump(t, TURNS_AT - 0.1, TURNS_AT + 0.14));
          s.shut(blinks(t, [TURNS_AT - 0.08], 0.16));
          if (turned) leansBack(s, 4 * ease(t, TURNS_AT + 0.1, TURNS_AT + 0.5));
        },
      })),
    };
  },
};
